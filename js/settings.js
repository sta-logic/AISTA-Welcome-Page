(function (AWP) {
    'use strict';

    const { escapeHtml, safeUrl, safeImageUrl, cssUrl } = AWP.safe;

    function apply() {
        const appConfigs = AWP.state.appConfigs;
        const bgLayer = document.getElementById('dynamic-bg');
        const ambientLayers = document.getElementById('ambient-layers');
        bgLayer.style.backgroundImage = '';
        bgLayer.style.backgroundColor = '';
        ambientLayers.classList.add('hidden');

        if (appConfigs.bgMode === 'ambient') {
            ambientLayers.classList.remove('hidden');
            bgLayer.style.backgroundColor = '#000';
        } else if (appConfigs.bgMode === 'gradient') {
            bgLayer.style.backgroundImage = appConfigs.bgValue;
        } else if (appConfigs.bgMode === 'image') {
            bgLayer.style.backgroundImage = cssUrl(appConfigs.bgImage);
            bgLayer.style.backgroundSize = 'cover';
        }

        const clock = document.getElementById('clock');
        if (appConfigs.clockColor.includes('gradient')) {
            clock.style.backgroundImage = appConfigs.clockColor;
            clock.style.webkitBackgroundClip = 'text';
            clock.style.webkitTextFillColor = 'transparent';
        } else {
            clock.style.color = appConfigs.clockColor;
            clock.style.backgroundImage = 'none';
            clock.style.webkitBackgroundClip = 'initial';
            clock.style.webkitTextFillColor = 'initial';
        }

        const navContainer = document.getElementById('nav-container');
        // rel is kept on same-tab links too: harmless there, and it survives if
        // the user flips the setting without a reload.
        const linkTarget = (link) => {
            const newTab = typeof link.newTab === 'boolean' ? link.newTab : appConfigs.openInNewTab;
            return `target="${newTab ? '_blank' : '_self'}" rel="noopener noreferrer"`;
        };
        navContainer.innerHTML = appConfigs.menu.map(item => {
            const subs = Array.isArray(item.sub) ? item.sub : null;
            const subCount = subs ? subs.length : 0;
            return `
            <div class="dropdown group h-full">
                <button class="nav-link h-full">${escapeHtml(item.label)} ${subs ? '<i class="fa-solid fa-chevron-down text-[10px] ml-1"></i>' : ''}</button>
                ${subs ? `<div class="dropdown-menu ${subCount > 6 ? 'multi-col' : ''}">${subs.map(sub => `<a class="dropdown-item" href="${escapeHtml(safeUrl(sub.url))}" ${linkTarget(sub)}>${escapeHtml(sub.label)}</a>`).join('')}</div>` : ''}
            </div>`;
        }).join('');

        const logoImg = document.getElementById('app-logo');
        const logoFallback = document.getElementById('app-logo-fallback');
        if (appConfigs.logoPath && appConfigs.logoPath.trim() !== '') {
            logoImg.style.height = `${appConfigs.logoHeight}px`;
            logoImg.classList.remove('hidden');
            logoFallback.classList.add('hidden');
            logoImg.onerror = function() {
                logoImg.classList.add('hidden');
                logoFallback.classList.remove('hidden');
            };
            logoImg.src = safeImageUrl(appConfigs.logoPath);
        } else {
            logoImg.classList.add('hidden');
            logoFallback.classList.remove('hidden');
        }

        const bgGradientInput = document.getElementById('bg-gradient-input');
        if (bgGradientInput) bgGradientInput.value = appConfigs.bgValue;
        document.getElementById('bg-image-input').value = appConfigs.bgImage;
        document.getElementById('clock-color-input').value = appConfigs.clockColor;
        document.getElementById('menu-json-input').value = JSON.stringify(appConfigs.menu, null, 2);
        document.getElementById('logo-path-input').value = appConfigs.logoPath;
        document.getElementById('logo-height-slider').value = appConfigs.logoHeight;
        document.getElementById('logo-height-text').value = appConfigs.logoHeight;
        const newTabToggle = document.getElementById('open-new-tab-toggle');
        if (newTabToggle) newTabToggle.checked = appConfigs.openInNewTab;

        // Update UI State
        document.querySelectorAll('.bg-settings-btn').forEach(btn => btn.classList.remove('border-primary', 'bg-white/5'));
        const activeBtn = document.getElementById(`btn-bg-${appConfigs.bgMode}`);
        if (activeBtn) activeBtn.classList.add('border-primary', 'bg-white/5');
        const lang = AWP.i18n.getLanguage();
        document.querySelectorAll('.lang-settings-btn').forEach(btn => {
            const active = btn.dataset.lang === lang;
            btn.classList.toggle('border-primary', active);
            btn.classList.toggle('bg-white/5', active);
        });
    }

    function save() {
        AWP.menuEditor.sync();
        const appConfigs = AWP.state.appConfigs;
        appConfigs.bgValue = document.getElementById('bg-gradient-input').value;
        appConfigs.bgImage = document.getElementById('bg-image-input').value;
        appConfigs.clockColor = document.getElementById('clock-color-input').value;
        appConfigs.logoPath = document.getElementById('logo-path-input').value;
        appConfigs.logoHeight = document.getElementById('logo-height-text').value;
        const newTabToggle = document.getElementById('open-new-tab-toggle');
        if (newTabToggle) appConfigs.openInNewTab = newTabToggle.checked;
        const jsonView = document.getElementById('json-view-container');
        if (jsonView && !jsonView.classList.contains('hidden')) {
            try { appConfigs.menu = JSON.parse(document.getElementById('menu-json-input').value); } catch (e) { }
        }
        AWP.collections.persistJson('appConfigs', appConfigs);
        apply();
    }

    function updateBgMode(mode) {
        // Persist straight away: the mode is chosen by clicking, with no field to
        // "commit", so a reload before SAVE used to silently discard the choice.
        AWP.state.appConfigs.bgMode = mode;
        save();
    }

    // Start-up: a saved choice wins, otherwise the browser language decides.
    // Nothing is persisted here, so an undecided profile keeps following the browser.
    function initLanguage() {
        const i18n = AWP.i18n;
        i18n.setLanguage(i18n.detectLanguage(AWP.state.appConfigs.language, navigator.language));
    }

    // Switches the whole page without a reload. User content (shortcut names,
    // tasks, notes, menu labels) is never translated, only the interface.
    function setLanguage(lang) {
        const i18n = AWP.i18n;
        i18n.setLanguage(lang);
        AWP.state.appConfigs.language = i18n.getLanguage();
        // Static texts first: a save-failure alert opened by save() must not
        // have its title overwritten by the static pass afterwards.
        i18n.applyStatic(document);
        save(); // persists through the normal path and calls apply()
        AWP.render.all();
        const sidebar = document.getElementById('settings-sidebar');
        if (sidebar && !sidebar.classList.contains('translate-x-full')) AWP.menuEditor.render();
        if (AWP.editModal.isOpen()) AWP.editModal.relabel();
        AWP.clock.update();
    }

    AWP.settings = { apply, save, updateBgMode, initLanguage, setLanguage };
})(window.AWP = window.AWP || {});
