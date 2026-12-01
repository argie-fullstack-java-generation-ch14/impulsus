const API_BASE_URL = "http://localhost:8080/api";

async function apiRequest(path, { method = "GET", body } = {}) {
  const options = { method, headers: {} };

  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch (error) {
    throw new Error(
      "No se pudo conectar con el backend. Verifica que esté corriendo en http://localhost:8080."
    );
  }

  if (response.status === 204) return null;

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const details = Array.isArray(data?.details) ? ` ${data.details.join(", ")}` : "";
    throw new Error(`${data?.message || `Error ${response.status}`}${details}`.trim());
  }

  return data;
}

const api = {
  listTasks(status) {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return apiRequest(`/tasks${query}`);
  },
  getTask(id) {
    return apiRequest(`/tasks/${id}`);
  },
  createTask(task) {
    return apiRequest("/tasks", { method: "POST", body: task });
  },
  updateTask(id, task) {
    return apiRequest(`/tasks/${id}`, { method: "PUT", body: task });
  },
  deleteTask(id) {
    return apiRequest(`/tasks/${id}`, { method: "DELETE" });
  },
  listUsers() {
    return apiRequest("/users");
  },
  listCategories() {
    return apiRequest("/categories");
  },
  listStatuses() {
    return apiRequest("/statuses");
  },
  getMetrics() {
    return apiRequest("/metrics");
  },
  addComment(taskId, text) {
    return apiRequest(`/tasks/${taskId}/comments`, { method: "POST", body: { text } });
  },
  updateComment(taskId, commentId, text) {
    return apiRequest(`/tasks/${taskId}/comments/${encodeURIComponent(commentId)}`, {
      method: "PUT",
      body: { text },
    });
  },
  deleteComment(taskId, commentId) {
    return apiRequest(`/tasks/${taskId}/comments/${encodeURIComponent(commentId)}`, {
      method: "DELETE",
    });
  },
};

function reportApiError(error) {
  console.error(error);
  window.alert(error?.message || "Ocurrió un error al comunicarse con el backend.");
}
