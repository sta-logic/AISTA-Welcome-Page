(function (AWP) {
    'use strict';

    // Drag & drop reordering (edit mode only). main.js registers these handlers
    // on document, because render.all() replaces the item nodes wholesale.
    let dragState = null;

    function clearDropMarkers() {
        document.querySelectorAll('.drop-before, .drop-after')
            .forEach(el => el.classList.remove('drop-before', 'drop-after'));
    }

    function reorderItem(collection, sourceId, targetEl, clientX) {
        const targetId = targetEl.dataset.id;
        if (sourceId === targetId) return;

        const meta = AWP.collections.COLLECTIONS[collection];
        if (!meta) return;

        const list = [...meta.get()];
        const from = list.findIndex(i => i.id === sourceId);
        if (from < 0) return;

        const rect = targetEl.getBoundingClientRect();
        const dropAfter = clientX > rect.left + rect.width / 2;

        const [moved] = list.splice(from, 1);
        let insertAt = list.findIndex(i => i.id === targetId);
        if (insertAt < 0) return;
        if (dropAfter) insertAt += 1;
        list.splice(insertAt, 0, moved);

        AWP.collections.persistCollection(collection, list);
        AWP.render.all();
    }

    function onDragStart(e) {
        const item = e.target.closest('[data-collection][data-id]');
        if (!AWP.state.isEditMode || !item) return;
        dragState = { collection: item.dataset.collection, id: item.dataset.id };
        e.dataTransfer.effectAllowed = 'move';
        // Firefox refuses to start a drag without payload.
        e.dataTransfer.setData('text/plain', item.dataset.id);
        item.classList.add('drag-source');
    }

    function onDragOver(e) {
        if (!dragState) return;
        const item = e.target.closest('[data-collection][data-id]');
        if (!item || item.dataset.collection !== dragState.collection) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        clearDropMarkers();
        if (item.dataset.id === dragState.id) return;
        const rect = item.getBoundingClientRect();
        item.classList.add(e.clientX > rect.left + rect.width / 2 ? 'drop-after' : 'drop-before');
    }

    function onDrop(e) {
        if (!dragState) return;
        const item = e.target.closest('[data-collection][data-id]');
        if (!item || item.dataset.collection !== dragState.collection) return;
        e.preventDefault();
        const { collection, id } = dragState;
        dragState = null;
        clearDropMarkers();
        reorderItem(collection, id, item, e.clientX);
    }

    function onDragEnd() {
        dragState = null;
        clearDropMarkers();
        document.querySelectorAll('.drag-source').forEach(el => el.classList.remove('drag-source'));
    }

    AWP.dragdrop = { onDragStart, onDragOver, onDrop, onDragEnd };
})(window.AWP = window.AWP || {});
