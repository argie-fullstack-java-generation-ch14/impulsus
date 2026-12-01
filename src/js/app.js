const taskManager = new TaskManager();

//  para debuggear
window.taskManager = taskManager;

document.addEventListener("DOMContentLoaded", async () => {
  await loadUsers();

  await renderPartial("#sidebar", "sidebar/bar/index.html");
  await renderPartial("#header", "header/index.html");
  await renderPartial("#taskColumnsStatus", "task-columns-status/index.html");
  await renderPartial("#taskFormModalMount", "task-form/index.html");
  await renderPartial("#taskCommentsPanel", "task-comments/index.html");

  await taskManager.load();
});
