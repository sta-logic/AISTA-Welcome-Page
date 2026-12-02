(function (AWP) {
    'use strict';

    // Icon picker panel inside the edit modal: Icons, Custom code and Your image
    // tabs. While open it replaces the modal's fields; results go back through
    // the onPick callback given to open().
    //
    // Language switch: every static label carries data-i18n, and an inline error
    // gets data-i18n set together with its text, so the applyStatic() call that a
    // language switch already makes re-translates the open picker too.

    const t = (key, params) => AWP.i18n.t(key, params);
    const TABS = ['icons', 'code', 'image'];
    const SEARCH_DELAY = 150;
    const IMAGE_ERROR_KEYS = { 'unsupported': 'picker.unsupported', 'too-large': 'picker.tooLarge' };

    // --- Pure logic (tested in node) ---

    // With a query the category is ignored and searchIcons decides (it caps at
    // its own limit). Without one, the curated set is shown, filtered by chip.
    function listIcons(query, category) {
        if (String(query ?? '').trim()) return AWP.icons.searchIcons(query);
        const curated = AWP.iconData.curated;
        const list = category && category !== 'all' ? curated.filter(e => e.cat === category) : curated;
        return list.map(e => e.c);
    }

    function codeResult(input) {
        const icon = AWP.icons.extractIconClass(input);
        return icon ? { icon } : { error: 'picker.invalidCode' };
    }

    // resizeImageToDataUrl rejects with 'unsupported' or 'too-large', but a
    // browser can also reject with its own error (e.g. an SVG without a size).
    function imageErrorKey(err) {
        const message = err && typeof err.message === 'string' ? err.message : '';
        return Object.prototype.hasOwnProperty.call(IMAGE_ERROR_KEYS, message) ? IMAGE_ERROR_KEYS[message] : 'picker.imageFailed';
    }

    // --- UI ---

    let onPickCallback = null;
    let current = { icon: '', image: null };
    let category = 'all';
    let searchTimer = null;
    // Bumped on every open and close, so a slow image resize that finishes
    // after the picker moved on cannot write into another item.
    let session = 0;

    const el = id => document.getElementById(id);

    function isOpen() {
        const panel = el('icon-picker');
        return !!panel && !panel.classList.contains('hidden');
    }

    function emit(result) {
        if (onPickCallback) onPickCallback(result);
    }

    function showError(id, key) {
        const box = el(id);
        box.setAttribute('data-i18n', key);
        box.textContent = t(key);
        box.classList.remove('hidden');
    }

    function hideError(id) {
        el(id).classList.add('hidden');
    }

    function open(currentValue, onPick) {
        session++;
        current = {
            icon: (currentValue && currentValue.icon) || '',
            image: (currentValue && currentValue.image) || null
        };
        onPickCallback = typeof onPick === 'function' ? onPick : null;
        category = 'all';
        clearTimeout(searchTimer);

        el('picker-search').value = '';
        el('picker-code').value = current.icon;
        el('picker-file').value = '';
        hideError('picker-code-error');
        hideError('picker-image-error');
        updateCodePreview();
        updateImagePreview();
        renderGrid();

        el('modal-fields').classList.add('hidden');
        el('modal-actions').classList.add('hidden');
        el('icon-picker').classList.remove('hidden');
        const hasImage = isPngImage(current.image);
        showTab(hasImage ? 'image' : 'icons');
        (hasImage ? el('picker-tab-image') : el('picker-search')).focus();
    }

    function close() {
        session++;
        clearTimeout(searchTimer);
        onPickCallback = null;
        const wasOpen = isOpen();
        el('icon-picker').classList.add('hidden');
        el('modal-fields').classList.remove('hidden');
        el('modal-actions').classList.remove('hidden');
        if (wasOpen && AWP.editModal.isOpen()) el('btn-open-icon-picker').focus();
    }

    function showTab(tab) {
        if (!TABS.includes(tab)) return;
        TABS.forEach(name => {
            el('picker-tab-' + name).setAttribute('aria-selected', String(name === tab));
            el('picker-panel-' + name).classList.toggle('hidden', name !== tab);
        });
    }

    // A chip clears the search: chips only filter the curated (empty-search) view.
    function setCategory(cat) {
        category = cat || 'all';
        clearTimeout(searchTimer);
        el('picker-search').value = '';
        renderGrid();
    }

    function onSearchInput() {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(renderGrid, SEARCH_DELAY);
    }

    function renderGrid() {
        const { escapeHtml } = AWP.safe;
        const query = el('picker-search').value;
        // Typing searches every icon, so the chips fall back to "All".
        if (query.trim()) category = 'all';
        document.querySelectorAll('#icon-picker [data-action="picker-cat"]').forEach(chip => {
            chip.setAttribute('aria-pressed', String(chip.dataset.cat === category));
        });

        const icons = listIcons(query, category);
        el('picker-grid').innerHTML = icons.map(cls => {
            const safe = escapeHtml(cls);
            const selected = cls === current.icon ? ' ring-2 ring-primary' : '';
            return `<button type="button" class="icon-box w-full h-auto aspect-square text-base hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary${selected}" data-action="picker-pick" data-icon="${safe}" title="${safe}"><i class="${safe} pointer-events-none"></i></button>`;
        }).join('');
        el('picker-no-results').classList.toggle('hidden', icons.length > 0);
    }

    function pick(cls) {
        const icon = AWP.icons.extractIconClass(cls);
        if (!icon) return;
        emit({ icon });
        close();
    }

    function updateCodePreview() {
        const icon = AWP.icons.extractIconClass(el('picker-code').value);
        el('picker-code-preview').innerHTML = icon ? `<i class="${AWP.safe.escapeHtml(icon)}"></i>` : '';
    }

    function onCodeInput() {
        hideError('picker-code-error');
        updateCodePreview();
    }

    // An invalid code shows an inline warning and changes nothing.
    function applyCode() {
        const result = codeResult(el('picker-code').value);
        if (result.error) {
            showError('picker-code-error', result.error);
            return;
        }
        emit({ icon: result.icon });
        close();
    }

    function isPngImage(value) {
        return AWP.safe.safeImageUrl(value || '').startsWith('data:image/png');
    }

    function updateImagePreview() {
        const img = el('picker-image-preview');
        const has = isPngImage(current.image);
        if (has) img.src = current.image;
        else img.removeAttribute('src');
        img.classList.toggle('hidden', !has);
        el('picker-image-placeholder').classList.toggle('hidden', has);
        el('picker-image-remove').disabled = !has;
    }

    async function onFileChange(e) {
        const input = e.target;
        const file = input.files && input.files[0];
        // Cleared so choosing the same file again still fires "change".
        input.value = '';
        if (!file) return;
        hideError('picker-image-error');
        const started = session;
        try {
            const image = await AWP.icons.resizeImageToDataUrl(file);
            if (started !== session) return;
            current.image = image;
            updateImagePreview();
            emit({ image });
        } catch (err) {
            if (started !== session) return;
            showError('picker-image-error', imageErrorKey(err));
        }
    }

    function removeImage() {
        current.image = null;
        hideError('picker-image-error');
        updateImagePreview();
        emit({ image: null });
    }

    AWP.iconPicker = {
        open, close, isOpen, showTab, setCategory, onSearchInput, pick,
        onCodeInput, applyCode, onFileChange, removeImage,
        _logic: { listIcons, codeResult, imageErrorKey }
    };
})(window.AWP = window.AWP || {});
