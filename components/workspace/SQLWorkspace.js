(function () {
  const registry = window.FluxoraWorkspaceRegistry;
  if (!registry) return;

  registry.register('sql', function (container, state) {
    state.sqlHistory = state.sqlHistory || [];
    container.innerHTML = `
      <div class="workspace-shell">
        <section class="panel">
          <div class="section-head"><h3>SQL Workspace</h3><span class="tag">Query runner</span></div>
          <textarea class="sql-box" id="sqlEditor">SELECT region, SUM(revenue) AS revenue FROM sales GROUP BY region ORDER BY revenue DESC;</textarea>
          <div class="hero-actions" style="margin-top:10px;">
            <button class="primary-btn" id="runSqlBtn">Run query</button>
            <button class="ghost-btn" id="saveSqlBtn">Save query</button>
          </div>
          <table class="result-table">
            <thead><tr><th>Region</th><th>Revenue</th></tr></thead>
            <tbody>
              <tr><td>North America</td><td>$3.4M</td></tr>
              <tr><td>Europe</td><td>$2.8M</td></tr>
              <tr><td>APAC</td><td>$2.1M</td></tr>
            </tbody>
          </table>
        </section>
        <section class="panel" style="margin-top:16px;">
          <div class="section-head"><h3>SQL history</h3><span class="tag">Persistent</span></div>
          <div class="notification-list">
            ${(state.sqlHistory.length ? state.sqlHistory : ['No saved queries yet']).map((entry) => `<div class="notification-item"><strong>${entry}</strong></div>`).join('')}
          </div>
        </section>
      </div>
    `;

    document.getElementById('runSqlBtn')?.addEventListener('click', () => {
      const text = document.getElementById('sqlEditor')?.value || '';
      state.sqlHistory = [text, ...state.sqlHistory].slice(0, 4);
      window.FluxoraWorkspaceManager.renderCurrent();
    });

    document.getElementById('saveSqlBtn')?.addEventListener('click', () => {
      const text = document.getElementById('sqlEditor')?.value || '';
      state.sqlHistory = [text, ...state.sqlHistory].slice(0, 4);
      window.FluxoraWorkspaceManager.renderCurrent();
    });
  });
})();
