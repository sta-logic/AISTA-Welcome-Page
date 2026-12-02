'use strict';
// Loads plain browser scripts into one shared vm context, in order.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');

// Web Storage lookalike: values are always stored as strings.
function createFakeLocalStorage(seed) {
    const map = new Map();
    for (const [k, v] of Object.entries(seed || {})) map.set(String(k), String(v));
    return {
        getItem: k => (map.has(String(k)) ? map.get(String(k)) : null),
        setItem: (k, v) => { map.set(String(k), String(v)); },
        removeItem: k => { map.delete(String(k)); },
        key: i => (i >= 0 && i < map.size ? Array.from(map.keys())[i] : null),
        clear: () => { map.clear(); },
        get length() { return map.size; }
    };
}

function loadScripts(files, env) {
    const opts = env || {};
    const window = {
        localStorage: opts.localStorage || createFakeLocalStorage(),
        navigator: opts.navigator || { language: 'en-US', languages: ['en-US'] },
        location: { href: 'file:///x/welcomepage.html', protocol: 'file:' }
    };
    // Optional: only tests that load DOM-facing modules need one.
    if (opts.document) window.document = opts.document;
    window.window = window;
    window.self = window;
    window.globalThis = window;
    window.console = console;
    window.URL = URL;
    vm.createContext(window);
    for (const file of files) {
        const full = path.join(ROOT, file);
        vm.runInContext(fs.readFileSync(full, 'utf8'), window, { filename: full });
    }
    return window;
}

module.exports = { loadScripts, createFakeLocalStorage };
