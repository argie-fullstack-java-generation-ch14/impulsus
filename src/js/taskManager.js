function toTaskModel(task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    assignee: task.assignee || null,
    dueDate: task.dueDate || null,
    status: task.status,
    category: task.category || null,
    tags: Array.isArray(task.tags) ? task.tags : [],
    comments: Array.isArray(task.comments) ? task.comments : [],
    createdAt: task.createdAt || null,
    updatedAt: task.updatedAt || null,
  };
}

function toTaskRequest(task) {
  return {
    title: task.title,
    description: task.description,
    userId: task.assignee?.id ?? null,
    dueDate: task.dueDate || null,
    status: task.status,
    category: task.category || null,
    tags: Array.isArray(task.tags) ? task.tags : [],
  };
}

class TaskManager {

  constructor() {
    this.listeners = new Set();
    this.taskList = [];
    this.idTask = 0;
  }

  async load() {
    try {
      const tasks = await api.listTasks();
      this.taskList = tasks.map(toTaskModel);
      this.idTask = this.taskList.reduce(
        (max, task) => Math.max(max, Number(task.id) || 0),
        0
      );
    } catch (error) {
      console.error("No se pudieron cargar las tareas", error);
    }
    this.notify();
    return this.taskList;
  }

  getAllTasks() {
    return this.taskList;
  }

  getTasksWithStatus(status) {
    return this.taskList.filter(task => task.status === status)
  }

  getTaskById(taskId) {
    return this.taskList.find(task => String(task.id) === String(taskId)) || null;
  }

  async addTask(task) {
    const created = toTaskModel(await api.createTask(toTaskRequest(task)));
    this.taskList.push(created);
    this.idTask = Math.max(this.idTask, Number(created.id) || 0);
    this.notify();
    return created;
  }

  async deleteTask(taskId) {
    await api.deleteTask(taskId);
    this.taskList = this.taskList.filter(task => String(task.id) !== String(taskId));
    this.notify();
  }

  async updateTask(taskId, newTask) {
    const updated = toTaskModel(await api.updateTask(taskId, toTaskRequest(newTask)));
    const index = this.taskList.findIndex(task => String(task.id) === String(taskId));
    if (index >= 0) {
      this.taskList[index] = updated;
    } else {
      this.taskList.push(updated);
    }
    this.notify();
    return updated;
  }

  async addComment(taskId, text) {
    await api.addComment(taskId, text);
    return this.refreshTask(taskId);
  }

  async updateComment(taskId, commentId, text) {
    await api.updateComment(taskId, commentId, text);
    return this.refreshTask(taskId);
  }

  async deleteComment(taskId, commentId) {
    await api.deleteComment(taskId, commentId);
    return this.refreshTask(taskId);
  }

  async refreshTask(taskId) {
    const updated = toTaskModel(await api.getTask(taskId));
    const index = this.taskList.findIndex(task => String(task.id) === String(taskId));
    if (index >= 0) {
      this.taskList[index] = updated;
    } else {
      this.taskList.push(updated);
    }
    this.notify();
    return updated;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(listener => listener(this.taskList))
  }
}
