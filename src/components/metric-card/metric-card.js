let metricsByStatus = {};

async function refreshMetrics() {
  try {
    const metrics = await api.getMetrics();
    metricsByStatus = metrics?.byStatus || {};
  } catch (error) {
    console.error("No se pudieron cargar las métricas desde el backend", error);
  }
  renderMetricCards();
}

function getMetricsData() {
  return [
    { icon: "fa-solid fa-chart-line", title: "To Do", value: metricsByStatus.pending || 0 },
    { icon: "fa-solid fa-chart-line", title: "En Progreso", value: metricsByStatus["in-progress"] || 0 },
    { icon: "fa-solid fa-chart-line", title: "En Revisión", value: metricsByStatus["in-review"] || 0 },
    { icon: "fa-solid fa-chart-line", title: "Completado", value: metricsByStatus.done || 0 },
  ];
}

function metricCardTemplate({ icon, title, value }) {
  return `
    <div class="metric-card">
      <div class="metric-info">
        <i class="${icon} metric-icon"></i>
        <span class="metric-title">${title}</span>
      </div>
      <div class="metric-value">${value}</div>
    </div>
  `;
}

function renderMetricCards() {
  const mount = document.getElementById("metricCards");
  if (!mount) return false;

  const metrics = getMetricsData();
  mount.innerHTML = metrics.map(metricCardTemplate).join("");
  return true;
}

if (!renderMetricCards()) {
  const observer = new MutationObserver(() => {
    if (renderMetricCards()) observer.disconnect();
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

if (typeof taskManager !== "undefined") {
  taskManager.subscribe(refreshMetrics);
}
