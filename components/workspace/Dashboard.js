(function () {
  const registry = window.FluxoraWorkspaceRegistry;
  if (!registry) return;

  registry.register('dashboard', function (container, state) {
    const analysis = state.analysis || {
      datasetType: 'Retail',
      qualityScore: 86,
      insights: [
        { title: 'Momentum is improving', detail: 'The latest trend shows healthy growth and a stronger outlook.' },
        { title: 'Data quality is healthy', detail: 'The current dataset is well structured for analysis.' }
      ],
      risks: [
        { name: 'Forecast variance', score: 18, level: 'Low', color: '#10b981' },
        { name: 'Coverage drift', score: 29, level: 'Medium', color: '#f59e0b' }
      ],
      forecast: { value: 1420000, summary: ['Positive outlook for the next 90 days', 'Confidence remains above 80%'] }
    };

    container.innerHTML = `
      <div class="workspace-shell">
        <section class="hero-card">
          <div class="hero-copy">
            <p class="eyebrow">Fluxora workspace</p>
            <h1>${analysis.datasetType} intelligence workspace</h1>
            <p>Monitor growth, risk, and AI recommendations from one premium operating workspace.</p>
            <div class="hero-actions">
              <button class="primary-btn" onclick="window.FluxoraWorkspaceManager.switchWorkspace('reports')">Open reports</button>
              <button class="ghost-btn" onclick="window.FluxoraWorkspaceManager.switchWorkspace('analysis')">Launch AI analysis</button>
            </div>
          </div>
          <div class="hero-badge"></div>
        </section>

        <section class="kpi-grid">
          <article class="kpi-card">
            <div class="kpi-head"><span>Revenue</span><span class="positive">+18%</span></div>
            <div class="kpi-value">$12.4M</div>
            <div class="kpi-meta"><div class="sparks"><span></span><span></span><span></span><span></span><span></span></div><span>Monthly</span></div>
          </article>
          <article class="kpi-card">
            <div class="kpi-head"><span>Profit</span><span class="positive">+9%</span></div>
            <div class="kpi-value">$3.6M</div>
            <div class="kpi-meta"><div class="sparks"><span></span><span></span><span></span><span></span><span></span></div><span>Stable</span></div>
          </article>
          <article class="kpi-card">
            <div class="kpi-head"><span>Growth</span><span class="positive">+14%</span></div>
            <div class="kpi-value">14.2%</div>
            <div class="kpi-meta"><div class="sparks"><span></span><span></span><span></span><span></span><span></span></div><span>YoY</span></div>
          </article>
          <article class="kpi-card">
            <div class="kpi-head"><span>Risk Score</span><span class="negative">-6%</span></div>
            <div class="kpi-value">24/100</div>
            <div class="kpi-meta"><div class="sparks"><span></span><span></span><span></span><span></span><span></span></div><span>Low</span></div>
          </article>
        </section>

        <section class="panel-grid">
          <article class="panel">
            <div class="section-head"><h3>AI insights</h3><span class="tag">Live</span></div>
            <div class="insight-list">
              ${analysis.insights.map((item) => `<div class="insight-item"><strong>${item.title}</strong><div>${item.detail}</div></div>`).join('')}
            </div>
          </article>
          <article class="panel">
            <div class="section-head"><h3>Dataset summary</h3><span class="tag">${analysis.qualityScore}/100 quality</span></div>
            <div class="insight-item"><strong>Current workspace state</strong><div>${state.uploadedData ? 'A dataset has been loaded and is ready for analysis.' : 'Upload a dataset to unlock the full analytics engine.'}</div></div>
            <div class="forecast-card">
              <strong>Forecast preview</strong>
              <div class="kpi-value">${analysis.forecast.value.toLocaleString()}</div>
              <ul>${analysis.forecast.summary.map((item) => `<li>${item}</li>`).join('')}</ul>
            </div>
          </article>
        </section>
      </div>
    `;
  });
})();
