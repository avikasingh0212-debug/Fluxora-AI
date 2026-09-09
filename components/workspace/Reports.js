(function () {
    const registry = window.FluxoraWorkspaceRegistry;
    if (!registry) return;
    registry.register("reports", function (container, state) {
        const analysis = state.analysis;
        const uploaded = state.uploadedData;
        if (!analysis || !uploaded) {
            container.innerHTML = `
            <div class="workspace-shell">
                <section class="panel">
                    <div class="section-head">
                        <h3>Reports</h3>
                        <span class="tag">Executive</span>
                    </div>
                    <div class="empty-state">
                        <h2>📄 No Report Available</h2>
                        <p>
                            Upload and analyze a dataset before generating reports.
                        </p>
                        <div style="margin-top:20px;">
                            <button
                                class="primary-btn"
                                onclick="window.FluxoraWorkspaceManager.switchWorkspace('upload')">
                                Upload Dataset
                            </button>
                        </div>
                    </div>
                </section>
            </div>
            `;
            return;
        }
        container.innerHTML = `
        <div class="workspace-shell">
            <section class="panel">
                <div class="section-head">
                    <h3>Executive Report</h3>
                    <span class="tag"> Generated</span>
                </div>
                <div class="hero-actions">
                    <buttonid="printReportBtn"class="primary-btn">Print</button>
                    <buttonid="exportHtmlBtn"class="ghost-btn">Export HTML</button>
                    <buttonid="exportCsvBtn"class="ghost-btn">Export CSV</button>
                </div>
            </section>
            <section class="panel-grid">
                <article class="panel">
                    <div class="section-head">
                        <h3> Dataset Information</h3>
                        <span class="tag">Metadata</span>
                    </div>
                    <div class="insight-list">
                        <div class="insight-item">
                            <strong>Filename</strong>
                            <div>${uploaded.name}</div>
                        </div>
                        <div class="insight-item">
                            <strong>Dataset Type</strong>
                            <div>${analysis.datasetType}</div>
                        </div>
                        <div class="insight-item">
                            <strong>Total Rows</strong>
                            <div>${analysis.totalRows}</div>
                        </div>
                        <div class="insight-item">
                            <strong>Total Columns</strong>
                            <div>${analysis.totalColumns}</div>
                        </div>
                    </div>
                </article>
                <article class="panel">
                    <div class="section-head">
                        <h3>Executive Summary</h3>
                        <span class="tag"> AI</span>
                    </div>
                    <div class="insight-item">${analysis.executiveSummary}</div>
                </article>
            </section>
            <section class="panel">
                <div class="section-head">
                    <h3>KPI Overview</h3>
                    <span class="tag"> Analytics</span>
                </div>
                <div class="kpi-grid">
                    ${(analysis.kpis || []).map(kpi => `
                        <div class="kpi-card">
                            <div class="kpi-label">
                                ${kpi.label}
                            </div>
                            <div class="kpi-value">
                                ${kpi.value}
                            </div>
                        </div>
                    `).join("")}
                </div>
            </section>
        </div>
        `;
        const printBtn =container.querySelector("#printReportBtn");
        const htmlBtn =container.querySelector("#exportHtmlBtn");
        const csvBtn =container.querySelector("#exportCsvBtn");
        const insights=analysis.insights||[],
          trends=analysis.trends||[],
          risks=analysis.risks||[],
          recommendations=analysis.recommendations||[];
        container.querySelector(".workspace-shell").insertAdjacentHTML("beforeend",`
        <section class="panel-grid">
          <article class="panel">
            <div class="section-head">
              <h3>AI Insights</h3>
              <span class="tag">AI</span>
            </div>
            <div class="insight-list">
              ${insights.length?insights.map(i=>`
                <div class="insight-item">
                  <strong>${i.title}</strong>
                  <div>${i.detail}</div>
                </div>
              `).join(""):`<div class="insight-item">No insights available.</div>`}
            </div>
          </article>
          <article class="panel">
            <div class="section-head">
              <h3>Market Trends</h3>
              <span class="tag">Analysis</span>
            </div>
            <div class="insight-list">
              ${trends.length?trends.map(t=>`
                <div class="insight-item">
                  <strong>${t.title}</strong>
                  <div>${t.detail}</div>
                </div>
              `).join(""):`<div class="insight-item">No trends detected.</div>`}
            </div>
          </article>
        </section>
        <section class="panel-grid">
          <article class="panel">
            <div class="section-head">
              <h3>Risk Assessment</h3>
              <span class="tag">AI</span>
            </div>
            <div class="insight-list">
              ${risks.length?risks.map(r=>`
                <div class="insight-item" style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <strong>${r.name}</strong>
                    <div>${r.description||""}</div>
                  </div>
                  <span class="${
                    r.level==="High"?"negative":
                    r.level==="Medium"?"warning":"positive"
                  }">${r.level}</span>
                </div>
              `).join(""):`<div class="insight-item">No risks detected.</div>`}
            </div>
          </article>
          <article class="panel">
            <div class="section-head">
              <h3>Recommendations</h3>
              <span class="tag">AI</span>
            </div>
            <div class="insight-list">
              ${recommendations.length?recommendations.map(r=>`
                <div class="insight-item">✔ ${r.text}</div>
              `).join(""):`<div class="insight-item">No recommendations available.</div>`}
            </div>
          </article>
        </section>
        <section class="panel-grid">
          <article class="panel">
            <div class="section-head">
              <h3>Forecast</h3>
              <span class="tag">Prediction</span>
            </div>
            <div class="forecast-card">
              <div class="kpi-value">${analysis.forecast?.value||0}</div>
              <ul>
                ${(analysis.forecast?.summary||[]).map(i=>`<li>${i}</li>`).join("")}
              </ul>
            </div>
          </article>
          <article class="panel">
            <div class="section-head">
              <h3>Report Details</h3>
              <span class="tag">Metadata</span>
            </div>
            <div class="insight-list">
              <div class="insight-item">
                <strong>Generated</strong>
                <div>${new Date().toLocaleString()}</div>
              </div>
              <div class="insight-item">
                <strong>Dataset</strong>
                <div>${uploaded.name}</div>
              </div>
              <div class="insight-item">
                <strong>Rows</strong>
                <div>${analysis.totalRows}</div>
              </div>
              <div class="insight-item">
                <strong>Columns</strong>
                <div>${analysis.totalColumns}</div>
              </div>
            </div>
          </article>
        </section>
      `);
      function download(name,content,type){
        const blob=new Blob([content],{type}),
        url=URL.createObjectURL(blob),
        a=document.createElement("a");
        a.href=url;
        a.download=name;
        a.click();
        URL.revokeObjectURL(url);
      }
      printBtn.onclick=()=>window.print();
      htmlBtn.onclick=()=>{
        const html=`<!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Fluxora Report</title>
          <style>
            body{font-family:Arial,sans-serif;padding:40px;background:#fff;color:#222}
            h1,h2{margin-bottom:10px}
            table{width:100%;border-collapse:collapse;margin:20px 0}
            th,td{border:1px solid #ddd;padding:10px;text-align:left}
            ul{padding-left:20px}
          </style>
        </head>
        <body>
          <h1>Fluxora Executive Report</h1>
          <h2>Dataset</h2>
          <table>
            <tr><th>Filename</th><td>${uploaded.name}</td></tr>
            <tr><th>Type</th><td>${analysis.datasetType}</td></tr>
            <tr><th>Rows</th><td>${analysis.totalRows}</td></tr>
            <tr><th>Columns</th><td>${analysis.totalColumns}</td></tr>
            <tr><th>Generated</th><td>${new Date().toLocaleString()}</td></tr>
          </table>
          <h2>Executive Summary</h2>
          <p>${analysis.executiveSummary||""}</p>
          <h2>KPIs</h2>
          <table>
            <tr><th>KPI</th><th>Value</th></tr>
            ${(analysis.kpis||[]).map(k=>`<tr><td>${k.label}</td><td>${k.value}</td></tr>`).join("")}
          </table>
          <h2>Recommendations</h2>
          <ul>
            ${recommendations.map(r=>`<li>${r.text}</li>`).join("")}
          </ul>
        </body>
      </html>`;
      download("Fluxora_Report.html",html,"text/html");
    };
    csvBtn.onclick=()=>{
      const rows=[
        ["Metric","Value"],
        ["Filename",uploaded.name],
        ["Dataset Type",analysis.datasetType],
        ["Rows",analysis.totalRows],
        ["Columns",analysis.totalColumns],
        ["Quality Score",analysis.qualityScore||""],
        ["Forecast",analysis.forecast?.value||""]
      ];
      (analysis.kpis||[]).forEach(k=>rows.push([k.label,k.value]));
      const csv=rows
      .map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(","))
      .join("\n");
      download("Fluxora_Report.csv",csv,"text/csv");
    };
    const footer = document.createElement("section")
        footer.className = "panel";
        footer.innerHTML = `
            <div class="section-head">
                <h3>Report Status</h3>
                <span class="tag">Complete</span>
            </div>
            <div class="insight-list">
                <div class="insight-item">
                    <strong>Generated By</strong>
                    <div>Fluxora AI Analytics Engine</div>
                </div>
                <div class="insight-item">
                    <strong>Generated On</strong>
                    <div>${new Date().toLocaleString()}</div>
                </div>
                <div class="insight-item">
                    <strong>Dataset</strong>
                    <div>${uploaded.name}</div>
                </div>
                <div class="insight-item">
                    <strong>Status</strong>
                    <div class="positive">Ready for Export</div>
                </div>
            </div>
        `;
        container.querySelector(".workspace-shell").appendChild(footer);
        if (!document.getElementById("fluxora-print-style")) {
            const style = document.createElement("style");
            style.id = "fluxora-print-style";
            style.textContent = `
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #workspaceContainer,
                    #workspaceContainer * {
                        visibility: visible;
                    }
                    #workspaceContainer {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        background: #fff;
                    }
                    .hero-actions,
                    button {
                        display: none !important;
                    }
                    .panel {
                        box-shadow: none !important;
                        border: 1px solid #ddd;
                        page-break-inside: avoid;
                    }
                    .panel-grid {
                        display: block;
                    }
                    .panel {
                        margin-bottom: 20px;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        console.log("Reports workspace rendered.");
    });
})();
