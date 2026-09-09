(function () {
  const registry = window.FluxoraWorkspaceRegistry;
  if (!registry) return;
  console.log("AIAnalysis workspace rendered");
  registry.register('analysis', function (container, state) {
    console.log("Analysis State:", state);
    console.log("Analysis Object:", state.analysis);
    const analysis = state.analysis;
    // Empty State
    if (!analysis) {
      container.innerHTML = `
        <div class="workspace-shell">
          <section class="panel empty-state">
            <h2>No Analysis Available</h2>
            <p>
              Upload a dataset first to generate AI insights.
            </p>
            <button
              class="primary-btn"
              onclick="window.FluxoraWorkspaceManager.switchWorkspace('upload')">
              Upload Dataset
            </button>
          </section>
        </div>
      `;
      return;
    }
    // Safety checks
    const insights = analysis.insights || [];
    const risks = analysis.risks || [];
    const qualityScore = analysis.qualityScore ?? 0;
    const datasetType = analysis.datasetType || "Unknown";
    container.innerHTML = `
      <div class="workspace-shell">
        <!-- Dataset Overview -->
        <section class="panel">
          <div class="section-head">
            <h3>Dataset Overview</h3>
            <span class="tag">
              ${datasetType}
            </span>
          </div>
          <div class="insight-item">
            <strong>
              Quality Score
            </strong>
            <div>
              ${qualityScore}/100
            </div>
          </div>
          <div class="insight-item">
            <strong>
              Insights Found
            </strong>
            <div>
              ${insights.length}
            </div>
          </div>
          <div class="insight-item">
            <strong>
              Risks Detected
            </strong>
            <div>
              ${risks.length}
            </div>
          </div>
        </section>
        <!-- AI Analysis -->
        <section class="panel" style="margin-top:16px;">
          <div class="section-head">
            <h3>
              AI Analysis
            </h3>
            <span class="tag">
              Model Insight
            </span>
          </div>
          <div class="insight-list">
            ${
              insights.length
              ?
              insights.map(item => `
                <div class="insight-item">
                  <strong>
                    ${item.title || "Insight"}
                  </strong>
                  <div>
                    ${item.detail || "No details available"}
                  </div>
                </div>
              `).join("")
              :
              `
              <div class="insight-item">
                No insights generated.
              </div>
              `
            }
          </div>
        </section>
        <!-- Risk Review -->
        <section class="panel" style="margin-top:16px;">
          <div class="section-head">
            <h3>
              Risk Review
            </h3>
            <span class="tag">
              Shared State
            </span>
          </div>
          <div class="risk-list">
          ${
            risks.length
            ?
            risks.map(risk => `
              <div class="risk-item">
                <div class="risk-left">
                  <div 
                    class="risk-ring"
                    style="
                    --value:${risk.score || 0};
                    --ring-color:${risk.color || '#10b981'};
                    ">
                    <span>
                      ${risk.score || 0}%
                    </span>
                  </div>
                  <div>
                    <strong>
                      ${risk.name || "Risk"}
                    </strong>
                    <div>
                      ${risk.level || "Unknown"} severity
                    </div>
                  </div>
                </div>
                <span class="
                  ${
                    risk.level === "High"
                    ? "negative"
                    : "positive"
                  }
                ">
                  ${risk.level || "Low"}
                </span>
              </div>
            `).join("")
            :
            `
            <div class="insight-item">
              No risks detected.
            </div>
            `
          }
          </div>
        </section>
      </div>
    `;
  });
})();