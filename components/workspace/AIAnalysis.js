(function () {
  const registry = window.FluxoraWorkspaceRegistry;
  if (!registry) return;

  registry.register('analysis', function (container, state) {
    const analysis = state.analysis || {
      datasetType: 'Retail',
      qualityScore: 86,
      insights: [
        { title: 'Data patterns look healthy', detail: 'The live workspace is ready to support forecasting and reporting.' }
      ],
      risks: [
        { name: 'Coverage drift', score: 22, level: 'Medium', color: '#f59e0b' }
      ]
    };

    container.innerHTML = `
      <div class="workspace-shell">
        <section class="panel">
          <div class="section-head"><h3>AI Analysis</h3><span class="tag">Model insight</span></div>
          <div class="insight-list">
            ${analysis.insights.map((item) => `<div class="insight-item"><strong>${item.title}</strong><div>${item.detail}</div></div>`).join('')}
          </div>
        </section>
        <section class="panel" style="margin-top:16px;">
          <div class="section-head"><h3>Risk review</h3><span class="tag">Shared state</span></div>
          <div class="risk-list">
            ${analysis.risks.map((risk) => `<div class="risk-item"><div class="risk-left"><div class="risk-ring" style="--value:${risk.score}; --ring-color:${risk.color};"><span>${risk.score}%</span></div><div><strong>${risk.name}</strong><div>${risk.level} severity</div></div></div><span class="${risk.level === 'High' ? 'negative' : 'positive'}">${risk.level}</span></div>`).join('')}
          </div>
        </section>
      </div>
    `;
  });
})();
