(function (AWP) {
    'use strict';

    const STYLE_TOKENS = new Set(['fa', 'fas', 'far', 'fab', 'fa-solid', 'fa-regular', 'fa-brands']);
    const PLAIN_TOKENS = new Set(['fa', 'fas', 'far', 'fab']);
    // Size, fixed-width and animation helpers: valid tokens, but not an icon name.
    const MODIFIER = /^fa-(?:\d+x|[2-9]?xs|sm|lg|[2-9]?xl|fw|spin|spin-pulse|pulse|beat|beat-fade|bounce|fade|flip|shake|border|inverse|pull-left|pull-right|rotate-\d+|flip-horizontal|flip-vertical|flip-both|stack|stack-\d+x|li|ul)$/;

    // Accepts a bare class string or a pasted <i class="..."> snippet and returns
    // only Font Awesome tokens, or '' when there is no style plus icon pair.
    function extractIconClass(input) {
        const text = String(input ?? '');
        const m = /(?:^|[\s<])class\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(text);
        const source = m ? (m[1] !== undefined ? m[1] : m[2]) : text;
        const tokens = AWP.safe.safeIconClass(source).split(/\s+/)
            .filter(t => PLAIN_TOKENS.has(t) || t.startsWith('fa-'));
        const hasStyle = tokens.some(t => STYLE_TOKENS.has(t));
        const hasIcon = tokens.some(t => t.startsWith('fa-') && !STYLE_TOKENS.has(t) && !MODIFIER.test(t));
        return hasStyle && hasIcon ? tokens.join(' ') : '';
    }

    // Turkish lower-casing turns a typed "I" into a dotless "i", so both the
    // query and the index fold it back to a plain "i" before comparing.
    function fold(value) {
        return String(value ?? '').toLocaleLowerCase('tr').replace(/\u0131/g, 'i');
    }

    const STYLE_CLASS = [['s', 'fa-solid'], ['r', 'fa-regular'], ['b', 'fa-brands']];

    function classOf(name, styles) {
        for (const [code, cls] of STYLE_CLASS) {
            if (styles.includes(code)) return cls + ' fa-' + name;
        }
        return '';
    }

    // Folded search text, built on first search so loading stays cheap.
    let curatedKeys = null;
    let allKeys = null;

    function searchIcons(query, limit = 120) {
        const data = AWP.iconData;
        const q = fold(query).trim();
        if (!q) return data.curated.map(e => e.c);
        if (!curatedKeys) {
            curatedKeys = data.curated.map(e => fold(e.k));
            allKeys = data.all.map(row => [fold(row[0]), fold(row[2] || '')]);
        }
        const tokens = q.split(/\s+/);
        const out = [];
        const seen = new Set();
        const push = cls => {
            if (cls && !seen.has(cls)) { seen.add(cls); out.push(cls); }
        };
        data.curated.forEach((e, i) => {
            if (tokens.every(t => curatedKeys[i].includes(t))) push(e.c);
        });
        // Name matches before matches that only hit an English search term.
        const byName = [];
        const byTerm = [];
        data.all.forEach((row, i) => {
            const [name, terms] = allKeys[i];
            if (tokens.every(t => name.includes(t))) byName.push(row);
            else if (tokens.every(t => (name + ' ' + terms).includes(t))) byTerm.push(row);
        });
        for (const row of byName.concat(byTerm)) {
            if (out.length >= limit) break;
            push(classOf(row[0], row[1]));
        }
        return out.slice(0, limit);
    }

    // --- Custom image support ---
    const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

    function isSupportedImageType(type) {
        return IMAGE_TYPES.includes(type);
    }

    function isImageTooLarge(bytes) {
        return bytes > MAX_IMAGE_BYTES;
    }

    // "Contain" fit: scales (w, h) to fit inside a size x size square, keeps the
    // aspect ratio and centres it. Degenerate input fills the square.
    function containRect(w, h, size) {
        if (!(w > 0) || !(h > 0)) return { x: 0, y: 0, w: size, h: size };
        const scale = Math.min(size / w, size / h);
        const dw = w * scale;
        const dh = h * scale;
        return { x: (size - dw) / 2, y: (size - dh) / 2, w: dw, h: dh };
    }

    // Browser only. Resolves to a size x size transparent PNG data URL.
    function resizeImageToDataUrl(file, size = 64) {
        if (!file || !isSupportedImageType(file.type)) return Promise.reject(new Error('unsupported'));
        if (isImageTooLarge(file.size)) return Promise.reject(new Error('too-large'));
        return new Promise((resolve, reject) => {
            const objectUrl = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = size;
                    canvas.height = size;
                    const r = containRect(img.naturalWidth, img.naturalHeight, size);
                    canvas.getContext('2d').drawImage(img, r.x, r.y, r.w, r.h);
                    resolve(canvas.toDataURL('image/png'));
                } catch (e) {
                    reject(e);
                } finally {
                    URL.revokeObjectURL(objectUrl);
                }
            };
            img.onerror = () => {
                URL.revokeObjectURL(objectUrl);
                reject(new Error('unsupported'));
            };
            img.src = objectUrl;
        });
    }

    AWP.icons = Object.assign(AWP.icons || {}, {
        extractIconClass, searchIcons, resizeImageToDataUrl,
        _image: { isSupportedImageType, isImageTooLarge, containRect }
    });
})(window.AWP = window.AWP || {});
