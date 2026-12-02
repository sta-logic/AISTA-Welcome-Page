'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, createFakeLocalStorage } = require('./helpers/load');

// Every module, in the order the page loads them.
const html = fs.readFileSync(path.join(__dirname, '..', 'welcomepage.html'), 'utf8');
const SCRIPTS = Array.from(html.matchAll(/<script src="([^"]+)"><\/script>/g), m => m[1]);

// Just enough DOM for settings.apply/save, render.all, the menu editor and the
// clock: every id resolves to a plain object that remembers what was written.
function createFakeDocument() {
    const elements = new Map();
    function classList() {
        const set = new Set();
        return {
            add: (...c) => c.forEach(x => set.add(x)),
            remove: (...c) => c.forEach(x => set.delete(x)),
            toggle: (c, force) => {
                const on = force === undefined ? !set.has(c) : !!force;
                if (on) set.add(c); else set.delete(c);
                return on;
            },
            contains: c => set.has(c)
        };
    }
    function byId(id) {
        if (!elements.has(id)) {
            elements.set(id, { id, classList: classList(), style: {}, dataset: {}, value: '', checked: false, textContent: '', innerHTML: '', focus() {} });
        }
        return elements.get(id);
    }
    byId('btn-lang-tr').dataset.lang = 'tr';
    byId('btn-lang-en').dataset.lang = 'en';
    byId('icon-edit-modal').classList.add('pointer-events-none');
    const lists = { '.lang-settings-btn': [byId('btn-lang-tr'), byId('btn-lang-en')] };
    return {
        getElementById: byId,
        querySelectorAll: sel => lists[sel] || [],
        documentElement: { lang: '' },
        addEventListener() {}
    };
}

function boot(localStorage, language) {
    const document = createFakeDocument();
    const win = loadScripts(SCRIPTS, { localStorage, document, navigator: { language, languages: [language] } });
    const AWP = win.AWP;
    AWP.collections.load();
    AWP.settings.initLanguage();
    return { AWP, document, win };
}

test('an empty profile with an English browser starts in English', () => {
    const { AWP } = boot(createFakeLocalStorage(), 'en-US');
    assert.equal(AWP.i18n.getLanguage(), 'en');
    assert.equal(AWP.i18n.t('settings.title'), 'SETTINGS');
    assert.equal(AWP.collections.COLLECTIONS.top.label, 'Top Shortcut');
});

test('an empty profile with a Turkish browser starts in Turkish', () => {
    const { AWP } = boot(createFakeLocalStorage(), 'tr-TR');
    assert.equal(AWP.i18n.getLanguage(), 'tr');
});

test('a saved language wins over the browser language', () => {
    const ls = createFakeLocalStorage({ 'awp.appConfigs': JSON.stringify({ language: 'tr' }) });
    const { AWP } = boot(ls, 'en-US');
    assert.equal(AWP.i18n.getLanguage(), 'tr');
    assert.equal(AWP.state.appConfigs.language, 'tr');
});

test('start-up detection does not persist a language', () => {
    const ls = createFakeLocalStorage();
    boot(ls, 'en-US');
    assert.equal(ls.getItem('awp.appConfigs'), null);
});

test('seed task and note follow the active language; user text is never translated', () => {
    const ls = createFakeLocalStorage();
    const { AWP, document } = boot(ls, 'en-US');
    AWP.settings.apply();
    AWP.render.tasks();
    AWP.render.moodboardz();
    assert.match(document.getElementById('task-list').innerHTML, /Click the pencil icon to edit your shortcuts/);
    assert.match(document.getElementById('moodboard-list').innerHTML, /Tip: Settings \(gear icon\)/);

    AWP.settings.setLanguage('tr');
    assert.match(document.getElementById('task-list').innerHTML, /Kısayollarınızı düzenlemek için kalem simgesine tıklayın/);
    assert.match(document.getElementById('moodboard-list').innerHTML, /İpucu: Ayarlar \(dişli simgesi\)/);
    assert.doesNotMatch(document.getElementById('task-list').innerHTML, /pencil/);

    assert.equal(AWP.render.itemText({ text: 'Mine', textKey: 'seed.task1' }), 'Mine');
    assert.equal(AWP.render.itemText({ text: '', textKey: 'seed.task1' }), AWP.i18n.t('seed.task1'));
    assert.equal(AWP.render.itemText({}), '');
    AWP.state.tasks = [{ id: 'x', text: '<b>' }];
    AWP.render.tasks();
    assert.match(document.getElementById('task-list').innerHTML, /&lt;b&gt;/);
});

test('a save failure during setLanguage keeps its alert title', () => {
    const ls = createFakeLocalStorage();
    const { AWP, document, win } = boot(ls, 'en-US');
    AWP.settings.apply();
    win.setTimeout = () => {}; // dialogs.open focuses a button later
    // The static pass must reach the dialog title, as it does on the real page.
    const title = document.getElementById('ui-dialog-title');
    title.getAttribute = name => (name === 'data-i18n' ? 'dialog.confirmTitle' : null);
    const realQuery = document.querySelectorAll;
    document.querySelectorAll = sel => (sel === '[data-i18n]' ? [title] : realQuery(sel));
    ls.setItem = () => { throw new Error('QuotaExceededError'); };

    AWP.settings.setLanguage('tr');
    assert.equal(title.textContent, AWP.i18n.t('errors.saveFailedTitle'));
});

test('setLanguage switches the page, persists the choice and survives a reload', () => {
    const ls = createFakeLocalStorage();
    const { AWP, document } = boot(ls, 'en-US');
    AWP.settings.apply();
    AWP.settings.setLanguage('tr');

    assert.equal(AWP.i18n.getLanguage(), 'tr');
    assert.equal(document.documentElement.lang, 'tr');
    const saved = JSON.parse(ls.getItem('awp.appConfigs'));
    assert.equal(saved.language, 'tr');
    // The save path read the form back, so other settings were kept.
    assert.equal(saved.bgImage, 'assets/images/background.jpg');
    assert.ok(document.getElementById('btn-lang-tr').classList.contains('border-primary'));
    assert.ok(!document.getElementById('btn-lang-en').classList.contains('border-primary'));
    assert.equal(document.getElementById('day-display').textContent,
        new Date().toLocaleDateString('tr-TR', { weekday: 'long' }));
    assert.equal(AWP.collections.COLLECTIONS.top.label, 'Üst Kısayol');
    assert.equal(AWP.collections.COLLECTIONS.engine.defaults.name, 'Yeni Motor');
    assert.match(document.getElementById('menu-editor-container').innerHTML, /Alt Menü Ekle/);

    const reloaded = boot(ls, 'en-US').AWP;
    assert.equal(reloaded.i18n.getLanguage(), 'tr');
});
