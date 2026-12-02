'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, createFakeLocalStorage } = require('./helpers/load');

// The script order is taken from the page itself, so this also checks the HTML.
const html = fs.readFileSync(path.join(__dirname, '..', 'welcomepage.html'), 'utf8');
const SCRIPTS = Array.from(html.matchAll(/<script src="([^"]+)"><\/script>/g), m => m[1]);

// A document that only allows addEventListener and records everything else.
function createDocumentStub() {
    const listeners = [];
    const touched = [];
    const target = { addEventListener: (type) => { listeners.push(type); } };
    const document = new Proxy(target, {
        get(obj, prop) {
            if (prop !== 'addEventListener') touched.push(String(prop));
            return obj[prop];
        },
        set(obj, prop) {
            touched.push('set ' + String(prop));
            return true;
        }
    });
    return { document, listeners, touched };
}

function loadAll(seed) {
    const stub = createDocumentStub();
    const win = loadScripts(SCRIPTS, { document: stub.document, localStorage: createFakeLocalStorage(seed) });
    return { win, AWP: win.AWP, stub };
}

test('page loads every module, core first and main last', () => {
    assert.equal(SCRIPTS[0], 'js/core.js');
    assert.equal(SCRIPTS[SCRIPTS.length - 1], 'js/main.js');
    assert.ok(!SCRIPTS.includes('app.js'));
    for (const src of SCRIPTS) assert.ok(fs.existsSync(path.join(__dirname, '..', src)), src);
});

test('loading touches no DOM and only registers DOMContentLoaded', () => {
    const { stub } = loadAll();
    assert.deepEqual(stub.touched, []);
    assert.equal(JSON.stringify(stub.listeners), JSON.stringify(['DOMContentLoaded']));
});

// Enough DOM for main.js init(): every element accepts listeners.
function createInitDocument() {
    const elements = new Map();
    const classList = () => {
        const set = new Set();
        return { add: (...c) => c.forEach(x => set.add(x)), remove: (...c) => c.forEach(x => set.delete(x)),
            toggle: c => set.has(c) ? (set.delete(c), false) : (set.add(c), true), contains: c => set.has(c) };
    };
    const listeners = {};
    const document = {
        getElementById: id => {
            if (!elements.has(id)) elements.set(id, { id, classList: classList(), style: {}, dataset: {}, value: '', innerHTML: '', textContent: '', addEventListener() {} });
            return elements.get(id);
        },
        querySelectorAll: () => [],
        body: { addEventListener() {} },
        documentElement: { lang: '', classList: classList() },
        addEventListener: (type, fn) => { listeners[type] = fn; }
    };
    return { document, listeners };
}

test('init still starts the clock and spotlight when stored data breaks rendering', () => {
    const { document, listeners } = createInitDocument();
    const ls = createFakeLocalStorage({ 'awp.tasks': '[null]', 'awp.appConfigs': JSON.stringify({ menu: [null] }) });
    const AWP = loadScripts(SCRIPTS, { document, localStorage: ls }).AWP;
    const started = [];
    AWP.clock.start = () => started.push('clock');
    AWP.spotlight.start = () => started.push('spotlight');
    const errors = [];
    const realError = console.error;
    console.error = (...args) => errors.push(args[0]);
    try {
        listeners.DOMContentLoaded();
    } finally {
        console.error = realError;
    }
    assert.deepEqual(started, ['clock', 'spotlight']);
    assert.deepEqual(errors, ['[awp] render failed.', '[awp] applying settings failed.']);
});

test('every interface from the brief exists', () => {
    const { AWP } = loadAll();
    const fns = {
        collections: ['persistCollection', 'findItem', 'newId', 'load', 'persistJson', 'notifySaveFailed'],
        dialogs: ['open', 'alert', 'confirm', 'prompt', 'close', 'isOpen'],
        nav: ['openTarget', 'performSearch'],
        render: ['all', 'tasks', 'moodboardz', 'iconMarkup'],
        widgets: ['addTask', 'toggleTask', 'deleteTask', 'addMoodboard', 'deleteMoodboard'],
        editModal: ['open', 'close', 'save', 'remove', 'isOpen', 'relabel', 'refreshPreview', 'openPicker', 'applyPick'],
        iconPicker: ['open', 'close', 'isOpen'],
        dragdrop: ['onDragStart', 'onDragOver', 'onDrop', 'onDragEnd'],
        settings: ['apply', 'save', 'updateBgMode', 'initLanguage', 'setLanguage'],
        menuEditor: ['render', 'sync', 'addGroup', 'removeGroup', 'addSub', 'removeSub'],
        backup: ['exportData', 'triggerImport', 'importData'],
        clock: ['start', 'update'],
        spotlight: ['start']
    };
    for (const [ns, names] of Object.entries(fns)) {
        for (const name of names) assert.equal(typeof AWP[ns][name], 'function', `AWP.${ns}.${name}`);
    }
    assert.equal(typeof AWP.collections.COLLECTIONS, 'object');
    assert.deepEqual(Object.keys(AWP.collections.COLLECTIONS), ['top', 'footer', 'middle', 'ai', 'engine', 'hub']);

    const defaultKeys = ['topIcons', 'footerIcons', 'middleWidgets', 'aiWidgets', 'engineWidgets', 'hubWidget', 'tasks', 'moodboardz'];
    for (const key of defaultKeys) assert.ok(Array.isArray(AWP.defaults[key]), `AWP.defaults.${key}`);
    assert.equal(typeof AWP.defaults.appConfigs, 'object');

    for (const key of defaultKeys.concat('appConfigs', 'isEditMode')) {
        assert.ok(Object.prototype.hasOwnProperty.call(AWP.state, key), `AWP.state.${key}`);
    }
    assert.equal(AWP.state.isEditMode, false);
});

test('collections.load fills state from defaults without sharing them', () => {
    const { AWP } = loadAll();
    AWP.collections.load();
    assert.equal(AWP.collections.findItem('top', 't1').name, 'Google');
    assert.equal(AWP.collections.findItem('top', 'tsk1'), undefined);
    assert.equal(AWP.collections.findItem('nope', 't1'), undefined);
    assert.match(AWP.collections.newId('top'), /^top-[0-9a-z]+-1$/);
    assert.notEqual(AWP.state.tasks, AWP.defaults.tasks);
    AWP.state.tasks.push({ id: 'x', text: 'x', completed: false });
    AWP.state.appConfigs.menu.push({ label: 'x', sub: [] });
    assert.equal(AWP.defaults.tasks.length, 1);
    assert.equal(AWP.defaults.appConfigs.menu.length, 3);
});

test('collections.load reads prefixed storage and fills missing config keys', () => {
    const { AWP } = loadAll({
        'awp.topIcons': JSON.stringify([{ id: 'a', name: 'A', icon: 'fa-solid fa-a', color: '#000000', url: '#' }]),
        'awp.appConfigs': JSON.stringify({ bgMode: 'ambient', logoHeight: 30 })
    });
    AWP.collections.load();
    assert.equal(AWP.state.topIcons.length, 1);
    assert.equal(AWP.state.appConfigs.bgMode, 'ambient');
    assert.equal(AWP.state.appConfigs.logoHeight, '25');
    assert.equal(AWP.state.appConfigs.openInNewTab, true);
    assert.equal(AWP.state.appConfigs.menu.length, 3);
});

test('render.iconMarkup matches the inline top-toolbar and AI tile glyphs', () => {
    const { AWP } = loadAll();
    const item = { icon: 'fa-solid fa-bolt"><x', color: '#abc' };
    assert.equal(AWP.render.iconMarkup(item), '<i class="fa-solid fa-boltx" style="color: #aabbcc"></i>');
    assert.equal(AWP.render.iconMarkup(item, 'text-lg'), '<i class="fa-solid fa-boltx text-lg" style="color: #aabbcc"></i>');
});

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

test('render.iconMarkup renders a custom PNG as <img> and falls back to <i> otherwise', () => {
    const { AWP } = loadAll();
    const base = { icon: 'fa-solid fa-bolt', color: '#abc' };
    assert.equal(
        AWP.render.iconMarkup({ ...base, image: PNG }, 'text-lg', null, 'w-5 h-5'),
        `<img src="${PNG}" class="w-5 h-5 object-contain pointer-events-none" alt="">`
    );
    assert.match(AWP.render.iconMarkup({ ...base, image: PNG }), /class="w-6 h-6 object-contain/);
    const fallback = '<i class="fa-solid fa-bolt" style="color: #aabbcc"></i>';
    for (const image of ['javascript:x', 'data:image/svg+xml;base64,AA', 'data:image/jpeg;base64,AA', 'https://x.test/a.png', '', null, undefined]) {
        assert.equal(AWP.render.iconMarkup({ ...base, image }), fallback, String(image));
    }
    // A quote in the data URL cannot break out of the attribute.
    assert.ok(!AWP.render.iconMarkup({ ...base, image: 'data:image/png;base64,A"onerror="x' }).includes('"onerror'));
});

test('render.iconMarkup colour override replaces the glyph colour only', () => {
    const { AWP } = loadAll();
    const item = { icon: 'fa-solid fa-bolt', color: '#00FF7F' };
    assert.equal(
        AWP.render.iconMarkup(item, 'text-xl transition-colors', '#666'),
        '<i class="fa-solid fa-bolt text-xl transition-colors" style="color: #666"></i>'
    );
    assert.match(AWP.render.iconMarkup({ ...item, image: PNG }, '', '#666'), /^<img /);
});

test('icons image helpers: type, size and contain geometry', () => {
    const { AWP } = loadAll();
    const h = AWP.icons._image;
    for (const type of ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']) assert.equal(h.isSupportedImageType(type), true, type);
    for (const type of ['image/gif', 'text/html', '', undefined]) assert.equal(h.isSupportedImageType(type), false, String(type));
    assert.equal(h.isImageTooLarge(5 * 1024 * 1024), false);
    assert.equal(h.isImageTooLarge(5 * 1024 * 1024 + 1), true);
    assert.equal(JSON.stringify(h.containRect(128, 64, 64)), JSON.stringify({ x: 0, y: 16, w: 64, h: 32 }));
    assert.equal(JSON.stringify(h.containRect(32, 64, 64)), JSON.stringify({ x: 16, y: 0, w: 32, h: 64 }));
    assert.equal(JSON.stringify(h.containRect(0, 0, 64)), JSON.stringify({ x: 0, y: 0, w: 64, h: 64 }));
});

test('resizeImageToDataUrl rejects unsupported and oversized files before touching the DOM', async () => {
    const { AWP } = loadAll();
    await assert.rejects(AWP.icons.resizeImageToDataUrl({ type: 'image/gif', size: 10 }), { message: 'unsupported' });
    await assert.rejects(AWP.icons.resizeImageToDataUrl({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }), { message: 'too-large' });
});
