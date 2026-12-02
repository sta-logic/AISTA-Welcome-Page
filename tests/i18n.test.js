'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./helpers/load');

const FILES = ['js/locales/tr.js', 'js/locales/en.js', 'js/i18n.js'];

function setup(extra) {
    const AWP = loadScripts(FILES).AWP;
    if (extra) {
        Object.assign(AWP.locales.tr, extra.tr || {});
        Object.assign(AWP.locales.en, extra.en || {});
    }
    return { AWP, i18n: AWP.i18n };
}

const dicts = {
    tr: { 'test.hello': 'Merhaba {name}', 'test.multi': '{a}-{a}-{b}-{c}' },
    en: { 'test.hello': 'Hello {name}', 'test.onlyEn': 'only en', 'test.multi': '' }
};

test('detect', () => {
    const d = setup().i18n.detectLanguage;
    assert.equal(d(undefined, 'tr-TR'), 'tr'); assert.equal(d(undefined, 'TR'), 'tr');
    assert.equal(d(undefined, 'en-GB'), 'en'); assert.equal(d(undefined, 'de-DE'), 'en');
    assert.equal(d(undefined, undefined), 'en'); assert.equal(d(undefined, ''), 'en');
    assert.equal(d('fr', 'tr-TR'), 'tr'); assert.equal(d('en', 'tr-TR'), 'en');
});

test('t with params and fallback', () => {
    const { i18n } = setup(dicts);
    i18n.setLanguage('tr');
    assert.equal(i18n.t('test.hello', { name: 'Sta' }), 'Merhaba Sta');
    assert.equal(i18n.t('test.onlyEn'), 'only en');
    assert.equal(i18n.t('missing.key'), 'missing.key');
});

test('t replaces every occurrence and keeps unknown placeholders', () => {
    const { i18n } = setup(dicts);
    i18n.setLanguage('tr');
    assert.equal(i18n.t('test.multi', { a: 'x', b: 0 }), 'x-x-0-{c}');
    i18n.setLanguage('en');
    assert.equal(i18n.t('test.hello', { name: 'Sta' }), 'Hello Sta');
});

test('language state and date locale', () => {
    const { i18n } = setup();
    assert.deepEqual(Array.from(i18n.SUPPORTED), ['tr', 'en']);
    i18n.setLanguage('tr');
    assert.equal(i18n.getLanguage(), 'tr');
    assert.equal(i18n.dateLocale(), 'tr-TR');
    i18n.setLanguage('en');
    assert.equal(i18n.dateLocale(), 'en-US');
    i18n.setLanguage('fr');
    assert.equal(i18n.getLanguage(), 'en');
});

test('applyStatic fills text, placeholder, title and html lang', () => {
    const { i18n } = setup(dicts);
    i18n.setLanguage('tr');
    const mk = () => ({ dataset: {}, attrs: {} });
    const a = mk(), b = mk(), c = mk();
    const map = { '[data-i18n]': [[a, 'test.hello']], '[data-i18n-placeholder]': [[b, 'test.onlyEn']], '[data-i18n-title]': [[c, 'test.hello']] };
    const attr = { '[data-i18n]': 'data-i18n', '[data-i18n-placeholder]': 'data-i18n-placeholder', '[data-i18n-title]': 'data-i18n-title' };
    const root = {
        querySelectorAll: sel => map[sel].map(([el, key]) => {
            el.getAttribute = n => (n === attr[sel] ? key : null);
            return el;
        })
    };
    const doc = { documentElement: { lang: '' } };
    i18n.applyStatic(root, doc);
    assert.equal(a.textContent, 'Merhaba {name}');
    assert.equal(b.placeholder, 'only en');
    assert.equal(c.title, 'Merhaba {name}');
    assert.equal(doc.documentElement.lang, 'tr');
});

test('locales have identical key sets', () => {
    const AWP = loadScripts(FILES).AWP;
    const keys = l => Object.keys(AWP.locales[l]).filter(k => !k.startsWith('test.')).sort();
    assert.deepEqual(keys('tr'), keys('en'));
});
