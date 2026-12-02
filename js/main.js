(function (AWP) {
    'use strict';

    // Event wiring and start-up. Every listener of the page is registered here,
    // except the spotlight's mousemove (see spotlight.js).

    function handleIconClick(collection, id, url) {
        if (AWP.state.isEditMode) {
            AWP.editModal.open(collection, id);
            return;
        }
        // safeUrl runs again inside openTarget: data-url is attacker-reachable
        // through an imported backup, so it is never trusted from the DOM alone.
        const item = AWP.collections.findItem(collection, id);
        AWP.nav.openTarget(url, item && item.newTab);
    }

    function bindEvents(htmlElement) {
        const { dialogs, editModal, iconPicker, menuEditor, settings, backup, widgets, dragdrop, nav, storage } = AWP;

        // 1. Global Delegation
        document.body.addEventListener('click', (e) => {
            const target = e.target.closest('[data-action]');
            if (!target) return;

            const action = target.dataset.action;
            const id = target.dataset.id;
            const url = target.dataset.url;

            switch (action) {
                case 'icon-click':
                    handleIconClick(target.dataset.collection, id, url);
                    break;
                case 'add-item':
                    editModal.open(target.dataset.collection, null);
                    break;
                case 'toggle-task':
                    widgets.toggleTask(id);
                    break;
                case 'delete-task':
                    widgets.deleteTask(id);
                    break;
                case 'delete-moodboard':
                    widgets.deleteMoodboard(id);
                    break;
                case 'remove-menu-group': {
                    e.stopPropagation();
                    const groupIdx = parseInt(target.dataset.menuIdx);
                    dialogs.confirm({
                        title: AWP.i18n.t('menu.deleteGroupTitle'),
                        message: AWP.i18n.t('menu.deleteGroupMessage', { label: AWP.state.appConfigs.menu[groupIdx]?.label }),
                        confirmLabel: AWP.i18n.t('dialog.delete'),
                        danger: true
                    }).then(ok => { if (ok) menuEditor.removeGroup(groupIdx); });
                    break;
                }
                case 'add-sub-item':
                    e.stopPropagation();
                    menuEditor.addSub(parseInt(target.dataset.parentIdx));
                    break;
                case 'remove-sub-item':
                    e.stopPropagation();
                    menuEditor.removeSub(parseInt(target.dataset.parentIdx), parseInt(target.dataset.subIdx));
                    break;
                case 'open-icon-picker':
                    editModal.openPicker();
                    break;
                case 'close-icon-picker':
                    iconPicker.close();
                    break;
                case 'picker-tab':
                    iconPicker.showTab(target.dataset.tab);
                    break;
                case 'picker-cat':
                    iconPicker.setCategory(target.dataset.cat);
                    break;
                case 'picker-pick':
                    iconPicker.pick(target.dataset.icon);
                    break;
                case 'picker-apply-code':
                    iconPicker.applyCode();
                    break;
                case 'picker-remove-image':
                    iconPicker.removeImage();
                    break;
            }
        });

        // 2. Static Element Listeners
        // Use optional chaining or checks in case elements are missing
        document.getElementById('theme-toggle')?.addEventListener('click', () => {
            htmlElement.classList.toggle('dark');
            if (!storage.write('theme', htmlElement.classList.contains('dark') ? 'dark' : 'light')) AWP.collections.notifySaveFailed();
        });

        document.getElementById('search-btn')?.addEventListener('click', nav.performSearch);
        document.getElementById('search-input')?.addEventListener('keypress', (e) => { if (e.key === 'Enter') nav.performSearch(); });
        document.getElementById('edit-mode-toggle-btn')?.addEventListener('click', () => {
            AWP.state.isEditMode = !AWP.state.isEditMode;
            document.getElementById('edit-mode-toggle-btn').classList.toggle('text-primary', AWP.state.isEditMode);
            AWP.render.all();
        });
        document.getElementById('open-settings-btn')?.addEventListener('click', () => {
            document.getElementById('settings-sidebar').classList.remove('translate-x-full');
            menuEditor.render();
        });
        document.getElementById('btn-close-settings')?.addEventListener('click', () => document.getElementById('settings-sidebar').classList.add('translate-x-full'));
        document.getElementById('btn-save-settings')?.addEventListener('click', () => { settings.save(); document.getElementById('settings-sidebar').classList.add('translate-x-full'); });
        document.getElementById('btn-add-menu-group')?.addEventListener('click', menuEditor.addGroup);
        document.getElementById('btn-toggle-json-view')?.addEventListener('click', () => {
            document.getElementById('json-view-container').classList.toggle('hidden');
        });

        // Settings Panel
        document.getElementById('btn-bg-ambient')?.addEventListener('click', () => settings.updateBgMode('ambient'));
        document.getElementById('btn-bg-gradient')?.addEventListener('click', () => settings.updateBgMode('gradient'));
        document.getElementById('btn-bg-image')?.addEventListener('click', () => settings.updateBgMode('image'));
        document.getElementById('btn-lang-tr')?.addEventListener('click', () => settings.setLanguage('tr'));
        document.getElementById('btn-lang-en')?.addEventListener('click', () => settings.setLanguage('en'));
        document.getElementById('bg-gradient-input')?.addEventListener('change', settings.save);
        document.getElementById('bg-image-input')?.addEventListener('change', settings.save);
        document.getElementById('clock-color-input')?.addEventListener('input', settings.apply);
        // Persist straight away: a checkbox has no separate "commit" step, so waiting
        // for SAVE would silently discard the choice on reload.
        document.getElementById('open-new-tab-toggle')?.addEventListener('change', settings.save);
        document.getElementById('menu-json-input')?.addEventListener('change', settings.save);
        document.getElementById('logo-path-input')?.addEventListener('change', settings.save);
        document.getElementById('logo-height-slider')?.addEventListener('input', function () { document.getElementById('logo-height-text').value = this.value; settings.apply(); });
        document.getElementById('logo-height-text')?.addEventListener('change', function () { document.getElementById('logo-height-slider').value = this.value; settings.save(); });

        // Backup
        document.getElementById('btn-export-data')?.addEventListener('click', backup.exportData);
        document.getElementById('btn-header-export')?.addEventListener('click', (e) => { e.preventDefault(); backup.exportData(); });
        document.getElementById('btn-trigger-import')?.addEventListener('click', backup.triggerImport);
        document.getElementById('import-file')?.addEventListener('change', backup.importData);

        // Add Buttons
        document.getElementById('btn-add-task')?.addEventListener('click', widgets.addTask);
        document.getElementById('btn-add-moodboard')?.addEventListener('click', widgets.addMoodboard);

        // Modal
        document.getElementById('btn-close-modal')?.addEventListener('click', editModal.close);
        document.getElementById('btn-save-icon')?.addEventListener('click', editModal.save);
        document.getElementById('btn-delete-icon')?.addEventListener('click', editModal.remove);
        document.getElementById('icon-edit-modal')?.addEventListener('mousedown', (e) => {
            if (e.target.id === 'icon-edit-modal') editModal.close();
        });
        document.getElementById('edit-icon')?.addEventListener('input', editModal.refreshPreview);

        // Icon picker: clicks go through the data-action switch above; typing
        // and the file input are delegated from the picker panel.
        document.getElementById('icon-picker')?.addEventListener('input', (e) => {
            if (e.target.id === 'picker-search') iconPicker.onSearchInput();
            else if (e.target.id === 'picker-code') iconPicker.onCodeInput();
        });
        document.getElementById('icon-picker')?.addEventListener('change', (e) => {
            if (e.target.id === 'picker-file') iconPicker.onFileChange(e);
        });

        // Dialog
        document.getElementById('ui-dialog-confirm')?.addEventListener('click', () => {
            const wantsInput = !document.getElementById('ui-dialog-input-wrap').classList.contains('hidden');
            dialogs.close(wantsInput ? document.getElementById('ui-dialog-input').value : true);
        });
        document.getElementById('ui-dialog-cancel')?.addEventListener('click', () => dialogs.close(null));
        document.getElementById('ui-dialog')?.addEventListener('mousedown', (e) => {
            if (e.target.id === 'ui-dialog') dialogs.close(null);
        });
        document.getElementById('ui-dialog-input')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); dialogs.close(e.target.value); }
        });

        // Escape closes the topmost open layer.
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            if (dialogs.isOpen()) { dialogs.close(null); return; }
            if (iconPicker.isOpen()) { iconPicker.close(); return; }
            if (editModal.isOpen()) { editModal.close(); return; }
            const sidebar = document.getElementById('settings-sidebar');
            if (sidebar && !sidebar.classList.contains('translate-x-full')) {
                sidebar.classList.add('translate-x-full');
            }
        });

        // Keyboard activation for the div-based "+" tiles.
        document.body.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const target = e.target.closest('[data-action][role="button"]');
            if (!target) return;
            e.preventDefault();
            target.click();
        });

        // Drag & drop reordering (edit mode only).
        document.addEventListener('dragstart', dragdrop.onDragStart);
        document.addEventListener('dragover', dragdrop.onDragOver);
        document.addEventListener('drop', dragdrop.onDrop);
        document.addEventListener('dragend', dragdrop.onDragEnd);

        document.getElementById('edit-color-picker')?.addEventListener('input', (e) => { document.getElementById('edit-color-text').value = e.target.value; editModal.refreshPreview(); });
        document.getElementById('edit-color-text')?.addEventListener('input', (e) => { if (/^#[0-9A-F]{6}$/i.test(e.target.value)) document.getElementById('edit-color-picker').value = e.target.value; editModal.refreshPreview(); });
    }

    function init() {
        const htmlElement = document.documentElement;
        const storage = AWP.storage;

        // Copies pre-3.0 unprefixed data once, before the first read.
        const migration = storage.migrateLegacy();
        if (migration === 'failed') {
            // t() runs inside the callback, after the language is set below.
            setTimeout(() => AWP.dialogs.alert(AWP.i18n.t('errors.migrationFailedTitle'), AWP.i18n.t('errors.migrationFailedMessage'), 'fa-solid fa-triangle-exclamation'), 0);
        }

        AWP.collections.load();
        AWP.settings.initLanguage();
        AWP.i18n.applyStatic(document);
        bindEvents(htmlElement);

        // Theme
        if (storage.readRaw('theme') === null) storage.write('theme', 'dark');
        if (storage.read('theme', 'dark') === 'light') htmlElement.classList.remove('dark');

        // A bad stored entry must not leave the clock, background and spotlight
        // dead too: each step that reads user data fails on its own.
        try { AWP.render.all(); } catch (e) { console.error('[awp] render failed.', e); }
        try { AWP.settings.apply(); } catch (e) { console.error('[awp] applying settings failed.', e); }
        AWP.clock.start();
        AWP.spotlight.start();
    }

    document.addEventListener('DOMContentLoaded', init);
})(window.AWP = window.AWP || {});
