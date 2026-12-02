(function (AWP) {
    'use strict';

    // The one mutable copy of everything the page shows. Modules always read
    // fields through AWP.state at call time: several of them are reassigned
    // (e.g. tasks after a delete), so a cached reference would go stale.
    // The object itself is never replaced.
    AWP.state = {
        topIcons: [],
        footerIcons: [],
        middleWidgets: [],
        aiWidgets: [],
        engineWidgets: [],
        hubWidget: [],
        tasks: [],
        moodboardz: [],
        appConfigs: {},
        isEditMode: false
    };

    const state = AWP.state;

    // A fresh copy, so in-place edits (tasks.push, the menu editor) never
    // reach AWP.defaults.
    function cloneDefault(key) {
        return JSON.parse(JSON.stringify(AWP.defaults[key]));
    }

    // Must run after storage.migrateLegacy(), so it is called from main.js
    // rather than when this file loads.
    function load() {
        const storage = AWP.storage;
        state.topIcons = storage.read('topIcons', cloneDefault('topIcons'));
        state.footerIcons = storage.read('footerIcons', cloneDefault('footerIcons'));
        state.middleWidgets = storage.read('middleWidgets', cloneDefault('middleWidgets'));
        state.aiWidgets = storage.read('aiWidgets', cloneDefault('aiWidgets'));
        state.engineWidgets = storage.read('engineWidgets', cloneDefault('engineWidgets'));
        state.hubWidget = storage.read('hubWidget', cloneDefault('hubWidget'));
        state.tasks = storage.read('tasks', cloneDefault('tasks'));
        state.moodboardz = storage.read('moodboardz', cloneDefault('moodboardz'));

        // Merged, not replaced: a stored config written by an older build is missing
        // any key added since, and the renderers assume every key is present.
        const defaultAppConfigs = cloneDefault('appConfigs');
        const appConfigs = { ...defaultAppConfigs, ...storage.read('appConfigs', {}) };
        if (!Array.isArray(appConfigs.menu)) appConfigs.menu = defaultAppConfigs.menu;
        ['bgMode', 'bgValue', 'bgImage', 'clockColor', 'logoPath', 'logoHeight'].forEach(key => {
            if (typeof appConfigs[key] !== 'string') appConfigs[key] = defaultAppConfigs[key];
        });
        if (typeof appConfigs.openInNewTab !== 'boolean') {
            appConfigs.openInNewTab = defaultAppConfigs.openInNewTab;
        }
        state.appConfigs = appConfigs;
    }

    // --- COLLECTION REGISTRY ---
    // Replaces the old id.startsWith('t' / 'f' / 'mw' / ...) routing, which could
    // not distinguish 't1' from 'tsk1' and left no room for generated ids.
    // `fields` is the single source of truth for what the edit modal shows and
    // what the edit modal's save is allowed to write.
    // `label` and `defaults` are getters so they always follow the active
    // language: `{ ...meta.defaults }` reads them when an item is created.
    const t = (key) => AWP.i18n.t(key);
    const COLLECTIONS = {
        top: {
            get label() { return t('collection.top'); }, key: 'topIcons',
            get: () => state.topIcons, set: v => { state.topIcons = v; },
            fields: ['name', 'icon', 'image', 'color', 'url', 'newTab'],
            addable: true, get defaults() { return { name: t('collection.defaultName'), icon: 'fa-solid fa-star', color: '#FF007A', url: '' }; }
        },
        footer: {
            get label() { return t('collection.footer'); }, key: 'footerIcons',
            get: () => state.footerIcons, set: v => { state.footerIcons = v; },
            fields: ['name', 'icon', 'image', 'color', 'url', 'newTab'],
            addable: true, get defaults() { return { name: t('collection.defaultName'), icon: 'fa-solid fa-star', color: '#00FF7F', url: '' }; }
        },
        middle: {
            get label() { return t('collection.middle'); }, key: 'middleWidgets',
            get: () => state.middleWidgets, set: v => { state.middleWidgets = v; },
            fields: ['name', 'subtitle', 'color', 'url', 'newTab'],
            addable: true, get defaults() { return { name: t('collection.defaultName'), subtitle: t('collection.defaultSubtitle'), color: '#00E5FF', url: '' }; }
        },
        ai: {
            get label() { return t('collection.ai'); }, key: 'aiWidgets',
            get: () => state.aiWidgets, set: v => { state.aiWidgets = v; },
            fields: ['name', 'icon', 'image', 'color', 'url', 'newTab'],
            addable: true, get defaults() { return { name: t('collection.defaultName'), icon: 'fa-solid fa-robot', color: '#FF007A', url: '' }; }
        },
        engine: {
            get label() { return t('collection.engine'); }, key: 'engineWidgets',
            get: () => state.engineWidgets, set: v => { state.engineWidgets = v; },
            fields: ['name', 'color', 'url', 'newTab'],
            addable: true, get defaults() { return { name: t('collection.defaultEngineName'), color: '#FF007A', url: '' }; }
        },
        hub: {
            get label() { return t('collection.hub'); }, key: 'hubWidget',
            get: () => state.hubWidget, set: v => { state.hubWidget = v; },
            fields: ['name', 'subtitle', 'color', 'url', 'newTab'],
            // Single slot: a second one would overflow its grid column, so this
            // collection is edit-only (no add tile, no delete button).
            addable: false, defaults: {}
        }
    };

    function persistJson(key, value) {
        if (!AWP.storage.write(key, value)) notifySaveFailed();
    }

    function notifySaveFailed() {
        AWP.dialogs.alert(t('errors.saveFailedTitle'), t('errors.saveFailedMessage'), 'fa-solid fa-triangle-exclamation');
    }

    function persistCollection(name, list) {
        const meta = COLLECTIONS[name];
        if (!meta) return;
        meta.set(list);
        persistJson(meta.key, list);
    }

    function findItem(name, id) {
        const meta = COLLECTIONS[name];
        return meta ? meta.get().find(i => i.id === id) : undefined;
    }

    let idCounter = 0;
    function newId(name) {
        idCounter += 1;
        return `${name}-${Date.now().toString(36)}-${idCounter}`;
    }

    AWP.collections = { COLLECTIONS, load, persistJson, notifySaveFailed, persistCollection, findItem, newId };
})(window.AWP = window.AWP || {});
