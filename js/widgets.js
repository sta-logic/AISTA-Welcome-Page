(function (AWP) {
    'use strict';

    // Tasks and moodboard notes: add, toggle, delete.
    const t = (key) => AWP.i18n.t(key);

    async function addTask() {
        const text = await AWP.dialogs.prompt({ title: t('task.newTitle'), placeholder: t('task.placeholder') });
        if (!text || !text.trim()) return;
        AWP.state.tasks.push({ id: 'tsk' + Date.now(), text: text.trim(), completed: false });
        AWP.collections.persistJson('tasks', AWP.state.tasks);
        AWP.render.tasks();
    }

    function toggleTask(id) {
        const task = AWP.state.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            AWP.collections.persistJson('tasks', AWP.state.tasks);
            AWP.render.tasks();
        }
    }

    async function deleteTask(id) {
        const task = AWP.state.tasks.find(t => t.id === id);
        const confirmed = await AWP.dialogs.confirm({
            title: t('task.deleteTitle'),
            message: task ? `"${AWP.render.itemText(task)}"` : '',
            confirmLabel: t('dialog.delete'),
            danger: true
        });
        if (!confirmed) return;
        AWP.state.tasks = AWP.state.tasks.filter(t => t.id !== id);
        AWP.collections.persistJson('tasks', AWP.state.tasks);
        AWP.render.tasks();
    }

    async function addMoodboard() {
        const text = await AWP.dialogs.prompt({ title: t('mood.newTitle'), placeholder: t('mood.placeholder') });
        if (!text || !text.trim()) return;
        AWP.state.moodboardz.push({ id: 'mb' + Date.now(), text: text.trim() });
        AWP.collections.persistJson('moodboardz', AWP.state.moodboardz);
        AWP.render.moodboardz();
    }

    async function deleteMoodboard(id) {
        const note = AWP.state.moodboardz.find(m => m.id === id);
        const confirmed = await AWP.dialogs.confirm({
            title: t('mood.deleteTitle'),
            message: note ? `"${AWP.render.itemText(note)}"` : '',
            confirmLabel: t('dialog.delete'),
            danger: true
        });
        if (!confirmed) return;
        AWP.state.moodboardz = AWP.state.moodboardz.filter(m => m.id !== id);
        AWP.collections.persistJson('moodboardz', AWP.state.moodboardz);
        AWP.render.moodboardz();
    }

    AWP.widgets = { addTask, toggleTask, deleteTask, addMoodboard, deleteMoodboard };
})(window.AWP = window.AWP || {});
