(function (AWP) {
    'use strict';

    const { safeIconClass, safeColor } = AWP.safe;
    const t = (key, params) => AWP.i18n.t(key, params);

    // currentTarget.id === null means "creating a new item in this collection".
    let currentTarget = null;

    function open(collection, id) {
        const meta = AWP.collections.COLLECTIONS[collection];
        if (!meta) return;

        const isNew = !id;
        const item = isNew ? { ...meta.defaults } : AWP.collections.findItem(collection, id);
        if (!item) return;

        currentTarget = { collection, id: isNew ? null : id };

        AWP.iconPicker.close();
        relabel();
        document.getElementById('edit-name').value = item.name || '';
        document.getElementById('edit-subtitle').value = item.subtitle || '';
        document.getElementById('edit-icon').value = item.icon || '';
        document.getElementById('edit-image').value = item.image || '';
        document.getElementById('edit-color-picker').value = safeColor(item.color);
        document.getElementById('edit-color-text').value = safeColor(item.color);
        document.getElementById('edit-url').value = item.url || '';
        document.getElementById('edit-new-tab').checked =
            typeof item.newTab === 'boolean' ? item.newTab : AWP.state.appConfigs.openInNewTab;
        refreshPreview();

        // Show only the fields this collection actually renders.
        document.querySelectorAll('#icon-edit-modal [data-field]').forEach(group => {
            group.classList.toggle('hidden', !meta.fields.includes(group.dataset.field));
        });
        // Nothing to delete when creating, and the hub is a fixed single slot.
        document.getElementById('btn-delete-icon').classList.toggle('hidden', isNew || !meta.addable);

        document.getElementById('icon-edit-modal').classList.remove('opacity-0', 'pointer-events-none');
        document.getElementById('modal-content').classList.remove('scale-95');
        setTimeout(() => document.getElementById('edit-name').focus(), 60);
    }

    // Also called on a language switch while the modal is open: the title is
    // built here rather than tagged with data-i18n, because it names the collection.
    function relabel() {
        if (!currentTarget) return;
        const meta = AWP.collections.COLLECTIONS[currentTarget.collection];
        const key = currentTarget.id === null ? 'collection.newTitle' : 'collection.editTitle';
        document.getElementById('modal-title').textContent = t(key, { label: meta.label });
    }

    function close() {
        document.getElementById('icon-edit-modal').classList.add('opacity-0', 'pointer-events-none');
        document.getElementById('modal-content').classList.add('scale-95');
        AWP.iconPicker.close();
        currentTarget = null;
    }

    // The box next to the icon field: the custom image when one is set, else
    // the glyph. iconMarkup applies the same data:image/png rule as the page.
    function refreshPreview() {
        document.getElementById('edit-icon-preview').innerHTML = AWP.render.iconMarkup({
            icon: document.getElementById('edit-icon').value,
            image: document.getElementById('edit-image').value,
            color: document.getElementById('edit-color-text').value
        }, 'text-lg', null, 'w-6 h-6');
    }

    // How a picker result changes the icon/image pair: choosing an icon drops
    // the image, choosing an image keeps the icon as the fallback.
    function applyPick(fields, result) {
        if (result && typeof result.icon === 'string') return { icon: result.icon, image: '' };
        if (result && Object.prototype.hasOwnProperty.call(result, 'image')) {
            return { icon: fields.icon, image: result.image || '' };
        }
        return { icon: fields.icon, image: fields.image };
    }

    function openPicker() {
        const iconInput = document.getElementById('edit-icon');
        const imageInput = document.getElementById('edit-image');
        AWP.iconPicker.open({ icon: iconInput.value, image: imageInput.value || null }, result => {
            const next = applyPick({ icon: iconInput.value, image: imageInput.value }, result);
            iconInput.value = next.icon;
            imageInput.value = next.image;
            refreshPreview();
        });
    }

    function isOpen() {
        return !document.getElementById('icon-edit-modal').classList.contains('pointer-events-none');
    }

    function save() {
        if (!currentTarget) return;
        const meta = AWP.collections.COLLECTIONS[currentTarget.collection];
        if (!meta) return;

        const values = {
            name: document.getElementById('edit-name').value.trim(),
            subtitle: document.getElementById('edit-subtitle').value.trim(),
            icon: safeIconClass(document.getElementById('edit-icon').value),
            image: document.getElementById('edit-image').value || null,
            color: safeColor(document.getElementById('edit-color-text').value),
            url: document.getElementById('edit-url').value.trim(),
            newTab: document.getElementById('edit-new-tab').checked
        };
        // Never write a field this collection does not render.
        const patch = {};
        meta.fields.forEach(field => { patch[field] = values[field]; });

        const list = [...meta.get()];
        if (currentTarget.id === null) {
            list.push({ id: AWP.collections.newId(currentTarget.collection), ...patch });
        } else {
            const index = list.findIndex(i => i.id === currentTarget.id);
            if (index < 0) return;
            list[index] = { ...list[index], ...patch };
        }

        AWP.collections.persistCollection(currentTarget.collection, list);
        AWP.render.all();
        close();
    }

    async function remove() {
        if (!currentTarget || currentTarget.id === null) return;
        const { collection, id } = currentTarget;
        const meta = AWP.collections.COLLECTIONS[collection];
        const item = AWP.collections.findItem(collection, id);

        const confirmed = await AWP.dialogs.confirm({
            title: t('collection.deleteTitle', { label: meta.label }),
            message: t('collection.deleteMessage', { name: (item && item.name) || t('collection.thisItem') }),
            confirmLabel: t('dialog.delete'),
            danger: true
        });
        if (!confirmed) return;

        AWP.collections.persistCollection(collection, meta.get().filter(i => i.id !== id));
        AWP.render.all();
        close();
    }

    AWP.editModal = { open, close, save, remove, isOpen, relabel, refreshPreview, openPicker, applyPick };
})(window.AWP = window.AWP || {});
