'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts } = require('./helpers/load');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'welcomepage.html'), 'utf8');
const { locales } = loadScripts(['js/locales/tr.js', 'js/locales/en.js']).AWP;

function jsFiles(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return jsFiles(full);
        return entry.name.endsWith('.js') ? [full] : [];
    });
}
const JS_FILES = jsFiles(path.join(ROOT, 'js'));
const rel = file => path.relative(ROOT, file).split(path.sep).join('/');

// Keys built at runtime cannot be seen by the scan below; list them here.
// js/icon-picker.js passes these error keys to t() through a variable, and
// the seed task and note in js/defaults.js name theirs in `textKey`.
const DYNAMIC_KEYS = ['picker.invalidCode', 'picker.unsupported', 'picker.tooLarge', 'picker.imageFailed',
    'seed.task1', 'seed.note1'];

function htmlKeys() {
    return Array.from(html.matchAll(/data-i18n(?:-placeholder|-title)?="([^"]+)"/g), m => m[1]);
}

function jsKeys() {
    const keys = [];
    for (const file of JS_FILES) {
        const src = fs.readFileSync(file, 'utf8');
        for (const m of src.matchAll(/\bt\(\s*(['"])([^'"]+)\1/g)) keys.push({ file: rel(file), key: m[2] });
    }
    return keys;
}

function assertInBoth(key, where) {
    for (const lang of ['tr', 'en']) {
        assert.ok(Object.prototype.hasOwnProperty.call(locales[lang], key), `${where}: "${key}" missing in ${lang}`);
    }
}

test('every data-i18n key in welcomepage.html exists in tr and en', () => {
    const keys = htmlKeys();
    assert.ok(keys.length > 20, `expected the page to be tagged, found ${keys.length} keys`);
    for (const key of keys) assertInBoth(key, 'welcomepage.html');
});

test('every t() key used in js/ exists in tr and en', () => {
    const keys = jsKeys();
    assert.ok(keys.length > 20, `expected t() calls in js/, found ${keys.length}`);
    for (const { file, key } of keys) assertInBoth(key, file);
    for (const key of DYNAMIC_KEYS) assertInBoth(key, 'DYNAMIC_KEYS');
});

test('data-i18n elements hold plain text only', () => {
    // applyStatic sets textContent, which would wipe any child icon.
    for (const m of html.matchAll(/<(\w+)[^>]*\sdata-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)) {
        assert.ok(!m[3].includes('<'), `data-i18n="${m[2]}" wraps markup`);
    }
});

test('user-content containers opt out of the page language', () => {
    // With <html lang="tr">, CSS uppercase maps i to İ. Containers holding user
    // content (shortcut names, menu labels, tasks, notes) carry lang="" so their
    // casing stays exactly as it was before the page language existed.
    const ids = ['top-toolbar', 'footer-icons', 'middle-widgets', 'ai-widgets', 'engine-widgets',
        'hub-widget-container', 'nav-container', 'task-list', 'moodboard-list'];
    for (const id of ids) {
        const tag = html.match(new RegExp(`<[^>]*\\sid="${id}"[^>]*>`));
        assert.ok(tag, `#${id} missing`);
        assert.match(tag[0], /\slang=""/, `#${id} needs lang=""`);
    }
});

test('no Turkish-specific characters in js/ string literals outside tr.js', () => {
    // Method: every line of every js/**/*.js file except js/locales/tr.js,
    // skipping comment lines (trimmed text starting with // or *). Code
    // identifiers are ASCII, so a Turkish character left on a code line can
    // only sit in a string or template literal.
    const turkish = /[çğıİöşüÇĞÖŞÜ]/;
    const hits = [];
    for (const file of JS_FILES) {
        if (rel(file) === 'js/locales/tr.js') continue;
        fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
            const trimmed = line.trim();
            if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;
            if (turkish.test(line)) hits.push(`${rel(file)}:${i + 1}: ${trimmed}`);
        });
    }
    assert.deepEqual(hits, []);
});
