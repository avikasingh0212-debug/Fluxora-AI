(function () {
    function getDashboardData(state) {
        if (state.analysis) return state.analysis;
        return {
            fileName: null,
            datasetType: "No Dataset",
            totalRows: 0,
            totalColumns: 0,
            qualityScore: 0,
            executiveSummary:
                "Upload a dataset to begin AI powered analysis.",
            kpis: [],
            insights: [],
            trends: [],
            risks: [],
            recommendations: [],
            forecast: {
                value: 0,
                summary: []
            }
        };
    }
    function formatNumber(value) {
        if (value === undefined || value === null)
            return "--";
        if (typeof value !== "number")
            return value;
        return value.toLocaleString();
    }
    function createKPI(kpi) {
        const suffix = kpi.suffix || "";
        const prefix = kpi.prefix || "";
        let badge = "";
        if (kpi.type === "percentage") {
            badge = `<span class="positive">Growth</span>`;
        }
        else if (kpi.type === "risk") {
            badge = `<span class="negative">Risk</span>`;
        }
        else {
            badge = `<span class="positive">Live</span>`;
        }
        return `
        <article class="kpi-card">
            <div class="kpi-head">
                <span>${kpi.name}</span>
                ${badge}
            </div>
            <div class="kpi-value">
                ${prefix}${formatNumber(kpi.value)}${suffix}
            </div>
            <div class="kpi-meta">
                <div class="sparks">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <span>AI Generated</span>
            </div>
        </article>
        `;
    }
    const registry = window.FluxoraWorkspaceRegistry;
    if (!registry) return;
    registry.register("dashboard", function (container, state) {
        const analysis = getDashboardData(state);
        const uploaded = state.uploadedData;
        const fileName = uploaded
            ? uploaded.name
            : "No dataset uploaded";
        const quality = analysis.qualityScore || 0;
        const totalRows = analysis.totalRows || 0;
        const totalColumns = analysis.totalColumns || 0;
        const executiveSummary =
            analysis.executiveSummary ||
            "AI summary unavailable.";
        const kpis =
            analysis.kpis?.length
                ? analysis.kpis
                : [
                    {
                        name: "Quality",
                        value: quality,
                        suffix: "/100",
                        type: "risk"
                    }
                ];
        const insights =
            analysis.insights || [];
        const risks =
            analysis.risks || [];
        const recommendations =
            analysis.recommendations || [];
        const trends =
            analysis.trends || [];
                    container.innerHTML = `
        <div class="workspace-shell">
            <section class="hero-card">
                <div class="hero-copy">
                    <p class="eyebrow">
                        Fluxora AI Workspace
                    </p>
                    <h1>
                        ${analysis.datasetType} Intelligence Dashboard
                    </h1>
                    <p>
                        ${executiveSummary}
                    </p>
                    <div class="hero-actions">
                        <button
                            class="primary-btn"
                            onclick="window.FluxoraWorkspaceManager.switchWorkspace('analysis')">
                            Open AI Analysis
                        </button>
                        <button
                            class="ghost-btn"
                            onclick="window.FluxoraWorkspaceManager.switchWorkspace('upload')">
                            Upload Dataset
                        </button>
                    </div>
                </div>
                <div class="hero-badge">
                    <div class="hero-score">
                        <span class="score-label">
                            Data Quality
                        </span>
                        <div class="score-value">
                            ${quality}/100
                        </div>
                    </div>
                </div>
            </section>
            <section class="kpi-grid">
                ${kpis.map(createKPI).join("")}
            </section>
            <section class="panel-grid">
                <article class="panel">
                    <div class="section-head">
                        <h3>
                            Dataset Overview
                        </h3>
                        <span class="tag">
                            Live
                        </span>
                    </div>
                    <div class="insight-item">
                        <strong>
                            Dataset
                        </strong>
                        <div>
                            ${fileName}
                        </div>
                    </div>
                    <div class="insight-item">
                        <strong>
                            Dataset Type
                        </strong>
                        <div>
                            ${analysis.datasetType}
                        </div>
                    </div>
                    <div class="insight-item">
                        <strong>
                            Total Rows
                        </strong>
                        <div>
                            ${formatNumber(totalRows)}
                        </div>
                    </div>
                    <div class="insight-item">
                        <strong>
                            Total Columns
                        </strong>
                        <div>
                            ${formatNumber(totalColumns)}
                        </div>
                    </div>
                    <div class="insight-item">
                        <strong>
                            Quality Score
                        </strong>
                        <div>
                            ${quality}/100
                        </div>
                    </div>
                </article>
                <article class="panel">
                    <div class="section-head">
                        <h3>
                            Executive Summary
                        </h3>
                        <span class="tag">
                            AI
                        </span>
                    </div>
                    <div class="insight-item">
                        ${executiveSummary}
                    </div>
                </article>
            </section>
            <section class="panel-grid">
                <article class="panel">
                    <div class="section-head">
                        <h3>
                            AI Insights
                        </h3>
                        <span class="tag">
                            ${insights.length}
                        </span>
                    </div>
                    <div class="insight-list">
                        ${
                            insights.length
                            ?
                            insights.map(item=>`
                            <div class="insight-item">
                                <strong>
                                    ${item.title}
                                </strong>
                                <div>
                                    ${item.detail}
                                </div>
                            </div>
                            `).join("")
                            :
                            `<div class="insight-item">
                                No insights available.
                            </div>`
                        }
                    </div>
                </article>
                <article class="panel">
                    <div class="section-head">
                        <h3>
                            Trends
                        </h3>
                        <span class="tag">
                            Live
                        </span>
                    </div>
                    <div class="insight-list">
                        ${
                            trends.length
                            ?
                            trends.map(item=>`
                            <div class="insight-item">
                                <strong>
                                    ${item.label}
                                </strong>
                                <div>
                                    ${item.detail}
                                </div>
                            </div>
                            `).join("")
                            :
                            `<div class="insight-item">
                                No trends detected.
                            </div>`
                        }
                    </div>
                </article>
            </section>
                        <section class="panel-grid">
                <article class="panel">
                    <div class="section-head">
                        <h3>Risk Assessment</h3>
                        <span class="tag">${risks.length}</span>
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
                                            ${risk.name}
                                        </strong>
                                        <div>
                                            ${risk.reason || ""}
                                        </div>
                                    </div>
                                </div>
                                <span class="${
                                    risk.level === "High"
                                    ? "negative"
                                    : risk.level === "Medium"
                                    ? "warning"
                                    : "positive"
                                }">
                                    ${risk.level}
                                </span>
                            </div>
                            `).join("")
                            :
                            `<div class="insight-item">
                                No risks detected.
                            </div>`
                        }
                    </div>
                </article>
                <article class="panel">
                    <div class="section-head">
                        <h3>Recommendations</h3>
                        <span class="tag">
                            AI
                        </span>
                    </div>
                    <div class="insight-list">
                        ${
                            recommendations.length
                            ? 
                            recommendations.map(item => `
                            <div class="insight-item">
                                ✔ ${item.text}
                            </div>
                            `).join("")
                            :
                            `<div class="insight-item">
                                No recommendations available.
                            </div>`
                        }
                    </div>
                </article>
            </section>
            <section class="panel-grid">
                <article class="panel">
                    <div class="section-head">
                        <h3>
                            Forecast
                        </h3>
                        <span class="tag">
                            AI Prediction
                        </span>
                    </div>
                    <div class="forecast-card">
                        <div class="kpi-value">
                            ${formatNumber(analysis.forecast?.value || 0)}
                        </div>
                        <ul>
                            ${(analysis.forecast?.summary || []).map(line => `
                                <li>${line}</li>
                            `).join("")}
                        </ul>
                    </div>
                </article>
                <article class="panel">
                    <div class="section-head">
                        <h3>
                            Quick Actions
                        </h3>
                        <span class="tag">
                            Workspace
                        </span>
                    </div>
                    <div class="hero-actions">
                        <button
                            class="primary-btn"
                            onclick="window.FluxoraWorkspaceManager.switchWorkspace('visualization')">
                            Visualizations
                        </button>
                        <button
                            class="ghost-btn"
                            onclick="window.FluxoraWorkspaceManager.switchWorkspace('reports')">
                            Reports
                        </button>
                    </div>
                    <div style="height:12px;"></div>
                    <div class="hero-actions">
                        <button
                            class="ghost-btn"
                            onclick="window.FluxoraWorkspaceManager.switchWorkspace('forecast')">
                            Forecast
                        </button>
                        <button
                            class="ghost-btn"
                            onclick="window.FluxoraWorkspaceManager.switchWorkspace('chat')">
                            AI Chat
                        </button>
                    </div>
                </article>
            </section>
        </div>
        `;
    });
})();