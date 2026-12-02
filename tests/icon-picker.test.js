'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts } = require('./helpers/load');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'welcomepage.html'), 'utf8');

function load() {
    return loadScripts([
        'js/core.js', 'js/locales/tr.js', 'js/locales/en.js', 'js/i18n.js',
        'js/data/icons.js', 'js/icon-utils.js', 'js/edit-modal.js', 'js/icon-picker.js'
    ]).AWP;
}

test('listIcons: empty query lists the curated set, filtered by category', () => {
    const AWP = load();
    const { listIcons } = AWP.iconPicker._logic;
    const curated = Array.from(AWP.iconData.curated);
    assert.deepEqual(Array.from(listIcons('', 'all')), curated.map(e => e.c));
    assert.deepEqual(Array.from(listIcons('   ', 'all')), curated.map(e => e.c));

    const brands = listIcons('', 'brands');
    assert.equal(brands.length, curated.filter(e => e.cat === 'brands').length);
    assert.ok(brands.length > 0);
    assert.deepEqual(Array.from(brands), curated.filter(e => e.cat === 'brands').map(e => e.c));

    for (const cat of ['general', 'work', 'media', 'dev', 'communication']) {
        const list = listIcons('', cat);
        assert.ok(list.length > 0, cat);
        assert.ok(list.every(c => curated.find(e => e.c === c).cat === cat), cat);
    }
});

test('listIcons: a search query ignores the category', () => {
    const AWP = load();
    const { listIcons } = AWP.iconPicker._logic;
    const hits = listIcons('çöp', 'brands');
    assert.ok(hits.includes('fa-solid fa-trash'));
    assert.deepEqual(Array.from(hits), Array.from(AWP.icons.searchIcons('çöp')));
    assert.ok(listIcons('a', 'all').length <= 120);
});

test('codeResult: accepts pasted Font Awesome code and rejects anything else', () => {
    const { codeResult } = load().iconPicker._logic;
    assert.deepEqual({ ...codeResult('<i class="fa-solid fa-headphones"></i>') }, { icon: 'fa-solid fa-headphones' });
    assert.deepEqual({ ...codeResult('fa-brands fa-github') }, { icon: 'fa-brands fa-github' });
    for (const bad of ['<script>alert(1)</script>', '', '   ', 'fa-solid', 'hello world', null, undefined]) {
        assert.deepEqual({ ...codeResult(bad) }, { error: 'picker.invalidCode' }, String(bad));
    }
});

test('imageErrorKey: known resize errors get their own text, anything else a generic one', () => {
    const { imageErrorKey } = load().iconPicker._logic;
    assert.equal(imageErrorKey(new Error('unsupported')), 'picker.unsupported');
    assert.equal(imageErrorKey(new Error('too-large')), 'picker.tooLarge');
    assert.equal(imageErrorKey(new TypeError('The source image cannot be decoded.')), 'picker.imageFailed');
    assert.equal(imageErrorKey(undefined), 'picker.imageFailed');
    assert.equal(imageErrorKey('unsupported'), 'picker.imageFailed');
});

test('editModal.applyPick: an icon clears the image, an image keeps the icon as fallback', () => {
    const { applyPick } = load().editModal;
    const PNG = 'data:image/png;base64,iVBORw0KGgo=';
    const fields = { icon: 'fa-solid fa-star', image: PNG };
    assert.deepEqual({ ...applyPick(fields, { icon: 'fa-solid fa-trash' }) }, { icon: 'fa-solid fa-trash', image: '' });
    assert.deepEqual({ ...applyPick({ icon: 'fa-solid fa-star', image: '' }, { image: PNG }) }, { icon: 'fa-solid fa-star', image: PNG });
    assert.deepEqual({ ...applyPick(fields, { image: null }) }, { icon: 'fa-solid fa-star', image: '' });
    assert.deepEqual({ ...applyPick(fields, {}) }, { ...fields });
    assert.deepEqual({ ...applyPick(fields, null) }, { ...fields });
});

test('picker markup: three tabs, chips, 8-column grid and the exact file accept list', () => {
    for (const id of ['btn-open-icon-picker', 'edit-icon-preview', 'icon-picker', 'picker-tab-icons', 'picker-tab-code',
        'picker-tab-image', 'picker-search', 'picker-grid', 'picker-code', 'picker-file']) {
        assert.match(html, new RegExp(`\\sid="${id}"`), id);
    }
    assert.match(html, /<input type="file" id="picker-file"[^>]*\saccept="image\/png,image\/jpeg,image\/webp,image\/svg\+xml"/);
    assert.match(html, /id="picker-grid"[^>]*grid-cols-8|grid-cols-8[^>]*id="picker-grid"/);
    for (const cat of ['all', 'general', 'work', 'media', 'dev', 'communication', 'brands']) {
        assert.match(html, new RegExp(`data-action="picker-cat" data-cat="${cat}"`), cat);
    }
    // The preview and the Choose button hide together with the icon field.
    const iconField = html.match(/<div data-field="icon">([\s\S]*?)<div data-field="color">/);
    assert.ok(iconField && iconField[1].includes('btn-open-icon-picker') && iconField[1].includes('edit-icon-preview'));
});
