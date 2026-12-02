(function (AWP) {
    'use strict';

    const { escapeHtml } = AWP.safe;
    // Escaped: every use below lands inside markup or an attribute.
    const t = (key) => escapeHtml(AWP.i18n.t(key));

    function render() {
        const container = document.getElementById('menu-editor-container');
        if (!container) return;
        const appConfigs = AWP.state.appConfigs;
        container.innerHTML = appConfigs.menu.map((group, gi) => `
            <div class="bg-gray-200 dark:bg-black/40 border border-gray-300 dark:border-white/10 rounded-xl p-3 space-y-2" data-menu-group="${gi}">
                <div class="flex items-center gap-2">
                    <input type="text" value="${escapeHtml(group.label)}" placeholder="${t('menu.groupPlaceholder')}"
                        class="flex-grow bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg py-2 px-3 text-xs text-slate-900 dark:text-white font-bold focus:outline-none focus:border-primary"
                        data-menu-field="label" data-menu-idx="${gi}">
                    <button class="text-red-400 hover:text-red-500 transition-colors p-1 text-xs" data-action="remove-menu-group" data-menu-idx="${gi}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
                <div class="space-y-1.5 pl-3 border-l-2 border-primary/20 ml-1">
                    ${(Array.isArray(group.sub) ? group.sub : []).map((sub, si) => `
                        <div class="flex items-center gap-2">
                            <input type="text" value="${escapeHtml(sub.label)}" placeholder="${t('menu.subPlaceholder')}"
                                class="flex-grow bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg py-1.5 px-2 text-[10px] text-slate-900 dark:text-white focus:outline-none focus:border-secondary"
                                data-sub-field="label" data-parent-idx="${gi}" data-sub-idx="${si}">
                            <input type="text" value="${escapeHtml(sub.url)}" placeholder="URL"
                                class="w-40 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg py-1.5 px-2 text-[10px] text-slate-900 dark:text-white font-mono focus:outline-none focus:border-secondary"
                                data-sub-field="url" data-parent-idx="${gi}" data-sub-idx="${si}">
                            <label class="flex-shrink-0 cursor-pointer p-1" title="${t('menu.openInNewTab')}">
                                <input type="checkbox" class="peer sr-only"
                                    ${(typeof sub.newTab === 'boolean' ? sub.newTab : appConfigs.openInNewTab) ? 'checked' : ''}
                                    data-sub-field="newTab" data-parent-idx="${gi}" data-sub-idx="${si}">
                                <i class="fa-solid fa-arrow-up-right-from-square text-[10px] text-gray-500 peer-checked:text-primary transition-colors"></i>
                            </label>
                    <button class="text-red-400 hover:text-red-500 transition-colors p-1 text-[10px] flex-shrink-0" data-action="remove-sub-item" data-parent-idx="${gi}" data-sub-idx="${si}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                        </div>
                    `).join('')}
                    <button class="text-[9px] text-primary/60 hover:text-primary transition-colors font-medium mt-1" data-action="add-sub-item" data-parent-idx="${gi}">
                        <i class="fa-solid fa-plus mr-1"></i>${t('menu.addSub')}
                    </button>
                </div>
            </div>
        `).join('');
    }

    function sync() {
        const appConfigs = AWP.state.appConfigs;
        document.querySelectorAll('[data-menu-field="label"]').forEach(input => {
            const gi = parseInt(input.dataset.menuIdx);
            if (appConfigs.menu[gi]) appConfigs.menu[gi].label = input.value;
        });
        document.querySelectorAll('[data-sub-field="label"]').forEach(input => {
            const gi = parseInt(input.dataset.parentIdx);
            const si = parseInt(input.dataset.subIdx);
            if (appConfigs.menu[gi] && appConfigs.menu[gi].sub && appConfigs.menu[gi].sub[si]) {
                appConfigs.menu[gi].sub[si].label = input.value;
            }
        });
        document.querySelectorAll('[data-sub-field="newTab"]').forEach(input => {
            const gi = parseInt(input.dataset.parentIdx);
            const si = parseInt(input.dataset.subIdx);
            if (appConfigs.menu[gi] && appConfigs.menu[gi].sub && appConfigs.menu[gi].sub[si]) {
                appConfigs.menu[gi].sub[si].newTab = input.checked;
            }
        });
        document.querySelectorAll('[data-sub-field="url"]').forEach(input => {
            const gi = parseInt(input.dataset.parentIdx);
            const si = parseInt(input.dataset.subIdx);
            if (appConfigs.menu[gi] && appConfigs.menu[gi].sub && appConfigs.menu[gi].sub[si]) {
                appConfigs.menu[gi].sub[si].url = input.value;
            }
        });
    }

    function addGroup() {
        sync();
        AWP.state.appConfigs.menu.push({ label: AWP.i18n.t('menu.newGroup'), sub: [] });
        render();
    }

    function removeGroup(gi) {
        sync();
        AWP.state.appConfigs.menu.splice(gi, 1);
        render();
    }

    function addSub(gi) {
        sync();
        const appConfigs = AWP.state.appConfigs;
        if (!appConfigs.menu[gi].sub) appConfigs.menu[gi].sub = [];
        appConfigs.menu[gi].sub.push({ label: AWP.i18n.t('menu.newSub'), url: '#', newTab: appConfigs.openInNewTab });
        render();
    }

    function removeSub(gi, si) {
        sync();
        AWP.state.appConfigs.menu[gi].sub.splice(si, 1);
        render();
    }

    AWP.menuEditor = { render, sync, addGroup, removeGroup, addSub, removeSub };
})(window.AWP = window.AWP || {});
