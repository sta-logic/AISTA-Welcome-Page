'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./helpers/load');

const { safe } = loadScripts(['js/core.js']).AWP;

test('escapeHtml', () => assert.equal(safe.escapeHtml(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;'));
test('safeColor', () => {
    assert.equal(safe.safeColor('#abc'), '#aabbcc');
    assert.equal(safe.safeColor('#11223344'), '#112233');
    assert.equal(safe.safeColor('red;x'), '#FF007A');
});
test('safeUrl blocks javascript:', () => assert.equal(safe.safeUrl('javascript:alert(1)'), '#'));
test('safeUrl keeps https', () => assert.equal(safe.safeUrl('https://a.com/'), 'https://a.com/'));
test('safeImageUrl allows data png', () => assert.ok(safe.safeImageUrl('data:image/png;base64,AA').startsWith('data:image/png')));
test('safeIconClass strips', () => assert.equal(safe.safeIconClass('fa-solid fa-x"><script>'), 'fa-solid fa-xscript'));
test('accentName', () => assert.equal(safe.accentName('STA VERTEX'), 'STA <span class="text-primary">VERTEX</span>'));
test('cssUrl none for bad', () => assert.equal(safe.cssUrl('javascript:x'), 'none'));
test('accentVars uses safe colour', () => assert.ok(safe.accentVars('red;x').startsWith('--accent:#FF007A;')));
