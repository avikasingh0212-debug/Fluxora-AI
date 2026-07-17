(function () {
  const registry = window.FluxoraWorkspaceRegistry;
  if (!registry) return;

  registry.register('reports', function (container, state) {
    container.innerHTML = `
      <div class="workspace-shell">
        <section class="panel">
          <div class="section-head"><h3>Reports</h3><span class="tag">Export ready</span></div>
          <div class="report-actions">
            <button>Export PDF</button>
            <button>Export Excel</button>
            <button>Share report</button>
          </div>
          <div class="insight-item"><strong>Current state</strong><div>${state.analysis ? 'The shared analysis state is available to this module.' : 'No analysis is active yet.'}</div></div>
        </section>
      </div>
    `;
  });
})();