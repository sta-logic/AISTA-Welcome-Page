(function (AWP) {
    'use strict';

    const { escapeHtml, safeIconClass, safeColor, accentVars, safeUrl, safeImageUrl, accentName } = AWP.safe;

    // Shared per-item attributes. In edit mode items become draggable so they
    // can be reordered within their own collection.
    function itemAttrs(collection, item) {
        return `data-action="icon-click" data-collection="${collection}" ` +
            `data-id="${escapeHtml(item.id)}" data-url="${escapeHtml(safeUrl(item.url))}"` +
            (AWP.state.isEditMode ? ' draggable="true" data-draggable="true"' : '');
    }

    // The trailing "+" slot, shown only in edit mode and only where the
    // collection can actually grow.
    function addTile(collection, classes) {
        const meta = AWP.collections.COLLECTIONS[collection];
        if (!AWP.state.isEditMode || !meta || !meta.addable) return '';
        return `
            <div class="add-tile ${classes} flex items-center justify-center cursor-pointer"
                 data-action="add-item" data-collection="${collection}"
                 role="button" tabindex="0" title="${escapeHtml(AWP.i18n.t('collection.addTitle', { label: meta.label }))}">
                <i class="fa-solid fa-plus pointer-events-none"></i>
            </div>`;
    }

    // The icon of a shortcut: its own PNG image when `image` holds one, else the
    // Font Awesome glyph. Only data:image/png is accepted here, the same rule
    // storage.normalizeImport applies. `classes` goes on the <i> (text-lg ...),
    // `imageClasses` on the <img> (a w-/h- pair matching the glyph's size) and
    // `colorOverride`, when given, replaces the glyph colour.
    function iconMarkup(item, classes, colorOverride, imageClasses) {
        const image = safeImageUrl(item.image);
        if (image.startsWith('data:image/png')) {
            const size = imageClasses || 'w-6 h-6';
            return `<img src="${escapeHtml(image)}" class="${escapeHtml(size)} object-contain pointer-events-none" alt="">`;
        }
        const extra = classes ? ` ${classes}` : '';
        const color = colorOverride || safeColor(item.color);
        return `<i class="${escapeHtml(safeIconClass(item.icon))}${extra}" style="color: ${color}"></i>`;
    }

    function all() {
        const toolbar = document.getElementById('top-toolbar');
        const footer = document.getElementById('footer-icons');
        const middle = document.getElementById('middle-widgets');
        const ai = document.getElementById('ai-widgets');
        const engines = document.getElementById('engine-widgets');
        const hub = document.getElementById('hub-widget-container');

        tasks();
        moodboardz();

        // Read once per render; nothing below can change them mid-render.
        const { isEditMode, topIcons, footerIcons, middleWidgets, aiWidgets, engineWidgets, hubWidget } = AWP.state;

        const editBadge = () => isEditMode ? `<div class="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-[8px] text-white shadow-lg animate-bounce pointer-events-none"><i class="fa-solid fa-pen"></i></div>` : '';
        const editBadgeSmall = () => isEditMode ? `<div class="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center text-[7px] text-white shadow-lg pointer-events-none"><i class="fa-solid fa-pen"></i></div>` : '';

        toolbar.innerHTML = topIcons.map(icon => `
            <div class="flex flex-col items-center gap-2 group cursor-pointer min-w-[64px] relative" ${itemAttrs('top', icon)}>
                <div class="icon-box accent-ring transition-all pointer-events-none" style="${accentVars(icon.color)}${isEditMode ? 'border-color: var(--accent);' : ''}">
                    ${iconMarkup(icon, '', null, 'w-4 h-4')}
                </div>
                <span class="text-[11px] font-medium text-slate-600 dark:text-white group-hover:text-slate-900 dark:group-hover:text-white transition-colors pointer-events-none">${escapeHtml(icon.name)}</span>
                ${editBadge()}
            </div>
        `).join('') + addTile('top', 'w-12 h-12 rounded-full self-start');

        footer.innerHTML = footerIcons.map(icon => `
            <div class="flex flex-col items-center gap-1.5 group cursor-pointer transition-all relative" ${itemAttrs('footer', icon)}>
                <div class="w-12 h-12 glass-panel accent-ring rounded-xl flex items-center justify-center group-hover:-translate-y-1.5 shadow-sm pointer-events-none" style="${accentVars(icon.color)}${isEditMode ? 'border-color: var(--accent);' : ''}">
                    ${iconMarkup(icon, 'text-xl transition-colors', isEditMode || safeColor(icon.color) !== '#00FF7F' ? null : '#666', 'w-5 h-5')}
                </div>
                <span class="text-[10px] font-bold uppercase tracking-tighter text-slate-600 dark:text-white group-hover:text-slate-900 dark:group-hover:text-white transition-colors pointer-events-none">${escapeHtml(icon.name)}</span>
                ${editBadgeSmall()}
            </div>
        `).join('') + addTile('footer', 'w-12 h-12 rounded-xl self-start');

        middle.innerHTML = middleWidgets.map(w => `
            <div class="glass-panel accent-card p-4 rounded-xl cursor-pointer flex flex-col items-center justify-center text-center h-24 relative group"
                style="${accentVars(w.color)}" ${itemAttrs('middle', w)}>
                <div class="text-[0.6rem] uppercase tracking-widest text-slate-600 dark:text-white mb-1 pointer-events-none">${escapeHtml(w.name)}</div>
                <div class="font-black text-xs uppercase pointer-events-none" style="color: ${safeColor(w.color)}">${escapeHtml(w.subtitle || '')}</div>
                ${editBadge()}
            </div>
        `).join('') + addTile('middle', 'h-24 rounded-xl w-full');

        ai.innerHTML = aiWidgets.map(w => `
            <div class="w-24 h-24 glass-panel accent-tile rounded-2xl flex flex-col items-center justify-center group cursor-pointer shadow-premium relative"
                 style="${accentVars(w.color)}" ${itemAttrs('ai', w)}>
                <div class="w-10 h-10 rounded-xl flex items-center justify-center mb-1 group-hover:scale-110 transition-transform pointer-events-none" style="background-color: ${safeColor(w.color)}1a">
                    ${iconMarkup(w, 'text-lg', null, 'w-5 h-5')}
                </div>
                <span class="text-[9px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors pointer-events-none">${escapeHtml(w.name)}</span>
                ${editBadge()}
            </div>
        `).join('') + addTile('ai', 'w-24 h-24 rounded-2xl');

        engines.innerHTML = engineWidgets.map(w => `
            <button
                class="glass-panel accent-btn py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all relative group w-full"
                style="${accentVars(w.color)}" ${itemAttrs('engine', w)}>
                ${escapeHtml(w.name)}
                ${editBadge()}
            </button>
        `).join('') + addTile('engine', 'py-2 rounded-xl w-full text-xs font-bold uppercase tracking-widest');

        hub.innerHTML = hubWidget.map(w => `
            <div class="glass-panel border-primary/30 p-6 rounded-2xl flex flex-col items-center justify-center h-full w-full relative group cursor-pointer"
                 ${itemAttrs('hub', w)}>
                <div class="text-3xl font-black tracking-tighter text-slate-900 dark:text-white whitespace-pre pointer-events-none">${accentName(w.name)}</div>
                <div class="text-[9px] font-bold uppercase tracking-[0.4em] text-gray-500 dark:text-gray-400 mt-2 pointer-events-none" style="color: ${safeColor(w.color)}">${escapeHtml(w.subtitle || '')}</div>
                <div class="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none"></div>
                ${editBadge()}
            </div>
        `).join('');
    }

    // Text of a task or note: the user's own `text`, else the locale string
    // behind `textKey` (seed items), so seeds follow the active language.
    // Returns plain text; callers escape it.
    function itemText(item) {
        if (typeof item.text === 'string' && item.text !== '') return item.text;
        return typeof item.textKey === 'string' ? AWP.i18n.t(item.textKey) : '';
    }

    function tasks() {
        const container = document.getElementById('task-list');
        container.innerHTML = AWP.state.tasks.map(task => `
             <li class="flex items-center gap-3 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer group/item justify-between">
                <div class="flex items-center gap-3 flex-grow" data-action="toggle-task" data-id="${escapeHtml(task.id)}">
                    <span class="w-1.5 h-1.5 rounded-full transition-colors ${task.completed ? 'bg-red-500' : 'bg-secondary shadow-glow-green'} pointer-events-none"></span>
                    <span class="${task.completed ? 'line-through opacity-50 text-gray-500' : ''} pointer-events-none">${escapeHtml(itemText(task))}</span>
                </div>
                <i class="fa-solid fa-trash text-[10px] text-red-500 opacity-0 group-hover/item:opacity-100 transition-opacity hover:scale-110 px-2" data-action="delete-task" data-id="${escapeHtml(task.id)}"></i>
            </li>
        `).join('');
    }

    function moodboardz() {
        const container = document.getElementById('moodboard-list');
        container.innerHTML = AWP.state.moodboardz.map(item => `
            <div class="p-3 bg-black/5 dark:bg-white/5 rounded-xl border border-black/5 dark:border-white/5 hover:border-primary/30 transition-all cursor-pointer group/item relative">
                <p class="text-[10px] leading-relaxed text-slate-600 dark:text-white group-hover/item:text-slate-900 dark:group-hover/item:text-white pr-4">
                    ${escapeHtml(itemText(item))}
                </p>
                <i class="fa-solid fa-trash text-[10px] text-red-500 absolute top-2 right-2 opacity-0 group-hover/item:opacity-100 transition-opacity hover:scale-110 cursor-pointer" data-action="delete-moodboard" data-id="${escapeHtml(item.id)}"></i>
            </div>
        `).join('');
    }

    AWP.render = { all, tasks, moodboardz, iconMarkup, itemText };
})(window.AWP = window.AWP || {});
