(function (AWP) {
    'use strict';

    const PREFIX = 'awp.';
    const APP_KEYS = [
        'topIcons', 'footerIcons', 'middleWidgets', 'aiWidgets', 'engineWidgets',
        'hubWidget', 'tasks', 'moodboardz', 'appConfigs', 'theme'
    ];
    const LEGACY_PATHS = { 'assets/images/white-bg3.jpg': 'assets/images/background.jpg' };
    const EXPORT_APP = 'aista-welcome-page';
    const PRE_IMPORT_KEY = PREFIX + 'preImport';
    // Set after a failed legacy migration; never exported, imported or snapshotted.
    const PENDING_KEY = PREFIX + 'migrationPending';
    const MAX_IMAGE_LENGTH = 100000;
    const IMAGE_PREFIX = 'data:image/png;base64,';
    const COLLECTION_KEYS = ['topIcons', 'footerIcons', 'middleWidgets', 'aiWidgets', 'engineWidgets', 'hubWidget'];

    function defaultLs() {
        return window.localStorage;
    }

    function has(obj, key) {
        return Object.prototype.hasOwnProperty.call(obj, key);
    }

    function isPlainObject(v) {
        return v !== null && typeof v === 'object' && !Array.isArray(v);
    }

    function readRaw(key, ls) {
        try {
            return (ls || defaultLs()).getItem(PREFIX + key);
        } catch (e) {
            console.warn(`[awp] storage read failed ("${key}").`, e);
            return null;
        }
    }

    // A single corrupt entry must never throw and kill the whole page.
    function read(key, fallback, ls) {
        if (key === 'theme') {
            const raw = readRaw(key, ls);
            return raw === null ? fallback : raw;
        }
        const raw = readRaw(key, ls);
        if (raw === null) return fallback;
        try {
            const parsed = JSON.parse(raw);
            if (parsed === null || typeof parsed !== 'object') return fallback;
            // An array must stay an array and an object an object.
            if (Array.isArray(fallback) !== Array.isArray(parsed)) return fallback;
            return parsed;
        } catch (e) {
            console.warn(`[awp] "${key}" is corrupt, using the default.`, e);
            return fallback;
        }
    }

    function write(key, value, ls) {
        try {
            const raw = key === 'theme' ? String(value) : JSON.stringify(value);
            (ls || defaultLs()).setItem(PREFIX + key, raw);
            return true;
        } catch (e) {
            console.error(`[awp] "${key}" could not be saved (storage may be full).`, e);
            return false;
        }
    }

    function rewriteLegacyPaths(cfg) {
        const out = Object.assign({}, cfg);
        ['bgImage', 'logoPath'].forEach(field => {
            const v = out[field];
            if (typeof v === 'string' && has(LEGACY_PATHS, v)) out[field] = LEGACY_PATHS[v];
        });
        return out;
    }

    function listKeys(ls) {
        const keys = [];
        for (let i = 0; i < ls.length; i++) {
            const k = ls.key(i);
            if (k !== null) keys.push(k);
        }
        return keys;
    }

    // Copies the old unprefixed keys once, and only when they look like this app's data.
    // Returns 'migrated', 'skipped' (not applicable) or 'failed'. A failed run
    // restores whatever it overwrote and sets PENDING_KEY, so the next load
    // retries even though the page has written awp.* keys (theme, edits) since.
    function migrateLegacy(ls) {
        const previous = {};
        try {
            ls = ls || defaultLs();
            const pending = ls.getItem(PENDING_KEY) !== null;
            if (!pending && listKeys(ls).some(k => k.startsWith(PREFIX) && k !== PENDING_KEY)) return 'skipped';

            let configs;
            let icons;
            try {
                configs = JSON.parse(ls.getItem('appConfigs'));
                icons = JSON.parse(ls.getItem('topIcons'));
            } catch (e) {
                configs = null;
            }
            if (!isPlainObject(configs) || !Array.isArray(icons)) {
                // Nothing left to retry: the legacy data is gone or unrecognisable.
                if (pending) removeQuietly(ls, PENDING_KEY);
                return 'skipped';
            }

            APP_KEYS.forEach(key => {
                const raw = ls.getItem(key);
                if (raw === null) return;
                const full = PREFIX + key;
                const value = key === 'appConfigs' ? JSON.stringify(rewriteLegacyPaths(configs)) : raw;
                if (!has(previous, full)) previous[full] = ls.getItem(full);
                ls.setItem(full, value);
            });
            if (pending) removeQuietly(ls, PENDING_KEY);
            return 'migrated';
        } catch (e) {
            console.error('[awp] legacy migration failed.', e);
            Object.keys(previous).forEach(full => {
                try {
                    if (previous[full] === null) ls.removeItem(full);
                    else ls.setItem(full, previous[full]);
                } catch (err) { /* nothing more to do */ }
            });
            try { ls.setItem(PENDING_KEY, '1'); } catch (err) { /* best effort */ }
            return 'failed';
        }
    }

    function removeQuietly(ls, key) {
        try { ls.removeItem(key); } catch (e) { /* best effort */ }
    }

    function buildExport(ls) {
        const data = {};
        APP_KEYS.forEach(key => {
            const raw = readRaw(key, ls);
            if (raw !== null) data[key] = raw;
        });
        return { app: EXPORT_APP, version: 1, data };
    }

    function cleanImages(list) {
        return list.map(item => {
            if (!isPlainObject(item) || !has(item, 'image')) return item;
            const img = item.image;
            if (typeof img === 'string' && img.length <= MAX_IMAGE_LENGTH && img.startsWith(IMAGE_PREFIX)) return item;
            const copy = Object.assign({}, item);
            delete copy.image;
            return copy;
        });
    }

    // Renderers dereference every list entry, so a null or a string inside an
    // imported list would break the page on every load.
    function plainObjects(list) {
        return list.filter(isPlainObject);
    }

    function cleanMenu(cfg) {
        if (!Array.isArray(cfg.menu)) return cfg;
        const menu = plainObjects(cfg.menu).map(item =>
            Array.isArray(item.sub) ? Object.assign({}, item, { sub: plainObjects(item.sub) }) : item);
        return Object.assign({}, cfg, { menu });
    }

    function normalizeImport(obj) {
        const entries = {};
        const accepted = [];
        const rejected = [];
        if (!isPlainObject(obj)) return { entries, accepted, rejected };

        const source = obj.app === EXPORT_APP ? obj.data : obj;
        if (!isPlainObject(source)) return { entries, accepted, rejected };

        APP_KEYS.forEach(key => {
            if (!has(source, key)) return;
            const value = source[key];
            if (typeof value !== 'string') { rejected.push(key); return; }
            if (key === 'theme') {
                if (value === 'dark' || value === 'light') { entries[key] = value; accepted.push(key); }
                else rejected.push(key);
                return;
            }
            let parsed;
            try {
                parsed = JSON.parse(value);
            } catch (e) {
                rejected.push(key);
                return;
            }
            if (key === 'appConfigs') {
                if (!isPlainObject(parsed)) { rejected.push(key); return; }
                entries[key] = JSON.stringify(cleanMenu(rewriteLegacyPaths(parsed)));
            } else if (Array.isArray(parsed)) {
                const items = plainObjects(parsed);
                entries[key] = JSON.stringify(COLLECTION_KEYS.indexOf(key) !== -1 ? cleanImages(items) : items);
            } else {
                entries[key] = value;
            }
            accepted.push(key);
        });
        return { entries, accepted, rejected };
    }

    function applyImport(entries, ls) {
        const previous = {};
        try {
            ls = ls || defaultLs();
            const snapshot = {};
            listKeys(ls).forEach(k => {
                if (k.startsWith(PREFIX) && k !== PRE_IMPORT_KEY && k !== PENDING_KEY) snapshot[k] = ls.getItem(k);
            });
            ls.setItem(PRE_IMPORT_KEY, JSON.stringify(snapshot));
            Object.keys(entries).forEach(key => {
                const full = PREFIX + key;
                previous[full] = has(snapshot, full) ? snapshot[full] : null;
                ls.setItem(full, entries[key]);
            });
            // The user chose this data explicitly; a pending legacy retry must
            // not overwrite it on the next load.
            removeQuietly(ls, PENDING_KEY);
            return true;
        } catch (e) {
            console.error('[awp] import could not be written; restoring previous data.', e);
            Object.keys(previous).forEach(full => {
                try {
                    if (previous[full] === null) ls.removeItem(full);
                    else ls.setItem(full, previous[full]);
                } catch (err) { /* best effort */ }
            });
            return false;
        }
    }

    AWP.storage = {
        PREFIX, APP_KEYS, LEGACY_PATHS,
        read, readRaw, write, migrateLegacy, rewriteLegacyPaths,
        buildExport, normalizeImport, applyImport
    };
})(window.AWP = window.AWP || {});
