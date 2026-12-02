(function (AWP) {
    'use strict';

    // Everything below exists because widget data can come from an imported
    // .json backup, i.e. from an untrusted source.

    const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

    // Every value that reaches innerHTML must pass through this.
    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);
    }

    // Font Awesome class strings only: letters, digits, space, dash, underscore.
    function safeIconClass(value) {
        return String(value ?? '').replace(/[^a-zA-Z0-9 _-]/g, '').trim();
    }

    // Normalised to #RRGGBB so alpha suffixes stay valid, and so a colour field
    // can never break out of the style attribute.
    const FALLBACK_COLOR = '#FF007A';
    function safeColor(value) {
        const raw = String(value ?? '').trim();
        if (/^#[0-9a-f]{3}$/i.test(raw)) return '#' + raw.slice(1).split('').map(c => c + c).join('');
        if (/^#[0-9a-f]{6}$/i.test(raw)) return raw;
        if (/^#[0-9a-f]{8}$/i.test(raw)) return raw.slice(0, 7);
        return FALLBACK_COLOR;
    }

    // Feeds the .accent-* rules in welcomepage.html, which replaced the inline
    // onmouseenter/onmouseleave handlers that MV3's CSP blocks.
    function accentVars(value) {
        const c = safeColor(value);
        return `--accent:${c};--accent-soft:${c}33;--accent-glow:${c}4d;--accent-strong:${c}80;`;
    }

    // Protocol allowlist (evaluated per call): blocks javascript:, data: and vbscript: URLs.
    function safeUrl(value) {
        const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:', window.location.protocol];
        const raw = String(value ?? '').trim();
        if (raw === '' || raw === '#') return '#';
        try {
            const parsed = new URL(raw, window.location.href);
            return ALLOWED_PROTOCOLS.includes(parsed.protocol) ? parsed.href : '#';
        } catch (e) {
            return '#';
        }
    }

    // Images may legitimately be data: URIs (a pasted base64 logo), which safeUrl
    // rejects. Scripts inside an SVG do not run via <img src> or a CSS background.
    function safeImageUrl(value) {
        const raw = String(value ?? '').trim();
        if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml);/i.test(raw)) return raw;
        return safeUrl(raw);
    }

    // Quote/paren/backslash escaped so the value cannot terminate the url() token.
    function cssUrl(value) {
        const url = safeImageUrl(value);
        if (url === '#') return 'none';
        return `url("${url.replace(/["'()\\\s]/g, encodeURIComponent)}")`;
    }

    // "STA VERTEX" -> STA <span class="text-primary">VERTEX</span>
    // Replaces name.replace(' ', '<span ...>'), which emitted an unclosed span
    // whenever the name had no space, and mis-wrapped names with several.
    function accentName(value) {
        const parts = String(value ?? '').trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return '';
        const head = escapeHtml(parts.shift());
        if (parts.length === 0) return head;
        return `${head} <span class="text-primary">${escapeHtml(parts.join(' '))}</span>`;
    }

    AWP.safe = { escapeHtml, safeIconClass, safeColor, accentVars, safeUrl, safeImageUrl, cssUrl, accentName };
})(window.AWP = window.AWP || {});
