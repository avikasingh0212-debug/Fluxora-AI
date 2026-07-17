(function () {
  const registry = window.FluxoraWorkspaceRegistry;
  if (!registry) return;

  registry.register('visualization', function (container) {
    container.innerHTML = `
      <div class="workspace-shell">
        <section class="panel">
          <div class="section-head"><h3>Visualization</h3><span class="tag">Chart workspace</span></div>
          <div class="chart-grid">
            <div class="chart-card"><canvas></canvas></div>
            <div class="chart-card"><canvas></canvas></div>
          </div>
        </section>
      </div>
    `;
  });
})();
