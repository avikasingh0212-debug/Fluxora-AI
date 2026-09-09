(function () {
    const registry = window.FluxoraWorkspaceRegistry;
    if (!registry) return;
    registry.register("visualization", function (container, state) {
        const analysis = state.analysis;
        const uploadedData = state.uploadedData;
        if (!analysis || !uploadedData) {
            container.innerHTML = `
            <div class="workspace-shell">
                <section class="panel">
                    <div class="section-head">
                        <h3>Visualization</h3>
                        <span class="tag">Charts</span>
                    </div>
                    <div class="empty-state">
                        <h2>📂 No Dataset Loaded</h2>
                        <p>
                            Upload a CSV, Excel or JSON file to generate
                            interactive visualizations.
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
                    <h3>Visualization Dashboard</h3>
                    <span class="tag">
                        Interactive Charts
                    </span>
                </div>
                <div class="kpi-grid">
                    <div class="kpi-card">
                        <div class="kpi-label">
                            Dataset
                        </div>
                        <div class="kpi-value">
                            ${analysis.datasetType}
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-label">
                            Rows
                        </div>
                        <div class="kpi-value">
                            ${analysis.totalRows}
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-label">
                            Columns
                        </div>
                        <div class="kpi-value">
                            ${analysis.totalColumns}
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-label">
                            Quality
                        </div>
                        <div class="kpi-value">
                            ${analysis.qualityScore}%
                        </div>
                    </div>
                </div>
            </section>
            <section class="panel">
                <div class="section-head">
                    <h3>Chart Controls</h3>
                    <span class="tag">
                        Interactive
                    </span>
                </div>
                <div class="hero-actions">
                    <select id="chartType">
                        <option value="bar">Bar Chart</option>
                        <option value="line">Line Chart</option>
                        <option value="pie">Pie Chart</option>
                        <option value="doughnut">Doughnut</option>
                        <option value="radar">Radar</option>
                        <option value="polarArea">Polar Area</option>
                    </select>
                    <button
                        id="refreshChartBtn"
                        class="primary-btn">
                        Refresh
                    </button>
                    <button
                        id="exportChartBtn"
                        class="ghost-btn">
                        Export PNG
                    </button>
                </div>
            </section>
            <section class="panel">
                <div class="chart-grid">
                    <div class="chart-card">
                        <canvas id="primaryChart"></canvas>
                    </div>
                    <div class="chart-card">
                        <canvas id="secondaryChart"></canvas>
                    </div>
                </div>
            </section>
            <section class="panel">
                <div class="section-head">
                    <h3>Dataset Summary</h3>
                    <span class="tag">
                        AI
                    </span>
                </div>
                <div class="insight-list">
                    <div class="insight-item">
                        <strong>Executive Summary</strong>
                        <div>
                            ${analysis.executiveSummary}
                        </div>
                    </div>
                </div>
            </section>
        </div>
        `;
        const chartType =
            container.querySelector("#chartType");
        const refreshBtn =
            container.querySelector("#refreshChartBtn");
        const exportBtn =
            container.querySelector("#exportChartBtn");
        const primaryCanvas =
            container.querySelector("#primaryChart");
        const secondaryCanvas =
            container.querySelector("#secondaryChart");
        let primaryChart = null;
        let secondaryChart = null;
        function destroyCharts() {
            if (primaryChart) {
                primaryChart.destroy();
                primaryChart = null;
            }
            if (secondaryChart) {
                secondaryChart.destroy();
                secondaryChart = null;
            }
        }
        function buildChartData() {
            const rows = uploadedData.content || [];
            if (!rows.length) {
                return {
                    labels: [],
                    values: []
                };
            }
            const columns = Object.keys(rows[0]);
            const categoryColumn =
                analysis.categoryColumn?.name ||
                columns[0];
            const metricColumn =
                analysis.primaryMeasure?.name ||
                columns.find(col =>
                    typeof rows[0][col] === "number"
                ) ||
                columns[1];
            const labels = [];
            const values = [];
            rows.slice(0, 25).forEach(row => {
                labels.push(
                    String(
                        row[categoryColumn] ??
                        "Unknown"
                    )
                );
                const value =
                    Number(row[metricColumn]);
                values.push(
                    Number.isFinite(value)
                        ? value
                        : 0
                );
            });
            return {
                labels,
                values,
                categoryColumn,
                metricColumn
            };
        }
        function randomColors(count) {
            const colors = [];
            for (let i = 0; i < count; i++) {
                const hue =
                    Math.round(
                        (360 / count) * i
                    );
                colors.push(
                    `hsl(${hue},70%,55%)`
                );
            }
            return colors;
        }
        function renderCharts() {
            destroyCharts();
            const chartData =
                buildChartData();
            if (
                !chartData.labels.length
            ) {
                return;
            }
            const colors =
                randomColors(
                    chartData.labels.length
                );
            const selectedType =
                chartType.value;
            primaryChart =
                new Chart(
                    primaryCanvas,
                    {
                        type: selectedType,
                        data: {
                            labels:
                                chartData.labels,
                            datasets: [
                                {
                                    label:
                                        chartData.metricColumn,
                                    data:
                                        chartData.values,
                                    backgroundColor:
                                        colors,
                                    borderColor:
                                        colors,
                                    borderWidth: 2,
                                    fill:
                                        selectedType ===
                                        "line"
                                }
                            ]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    display: true
                                }
                            }
                        }
                    }
                );
            secondaryChart =
                new Chart(
                    secondaryCanvas,
                    {
                        type: "doughnut",
                        data: {
                            labels:
                                chartData.labels,
                            datasets: [
                                {
                                    data:
                                        chartData.values,
                                    backgroundColor:
                                        colors
                                }
                            ]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false
                        }
                    }
                );
        }
                function exportChart() {
            if (!primaryChart)
                return;
            const link = document.createElement("a");
            link.download =
                `${analysis.datasetType}_chart.png`;
            link.href =
                primaryChart.toBase64Image();
            link.click();
        }
        function recommendChart() {
            if (
                analysis.datasetType === "Retail" ||
                analysis.datasetType === "Finance"
            ) {
                chartType.value = "bar";
            }
            else if (
                analysis.datasetType === "Marketing"
            ) {
                chartType.value = "line";
            }
            else if (
                analysis.datasetType === "HR"
            ) {
                chartType.value = "doughnut";
            }
            else {
                chartType.value = "bar";
            }
        }
        function showChartSummary() {
            const summaryCard =
                container.querySelector(".insight-list");
            if (!summaryCard)
                return;
            summaryCard.innerHTML = `
                <div class="insight-item">
                    <strong>Dataset Type</strong>
                    <div>${analysis.datasetType}</div>
                </div>
                <div class="insight-item">
                    <strong>Primary Metric</strong>
                    <div>
                        ${analysis.primaryMeasure?.name || "Not detected"}
                    </div>
                </div>
                <div class="insight-item">
                    <strong>Category Column</strong>
                    <div>
                        ${analysis.categoryColumn?.name || "Not detected"}
                    </div>
                </div>
                <div class="insight-item">
                    <strong>Quality Score</strong>
                    <div>
                        ${analysis.qualityScore}%
                    </div>
                </div>
                <div class="insight-item">
                    <strong>Forecast</strong>
                    <div>
                        ${analysis.forecast?.summary?.[0] || "Unavailable"}
                    </div>
                </div>
            `;
        }
        function bindEvents() {
            chartType.addEventListener(
                "change",
                renderCharts
            );
            refreshBtn.addEventListener(
                "click",
                renderCharts
            );
            exportBtn.addEventListener(
                "click",
                exportChart
            );
        }
        recommendChart();
        renderCharts();
        showChartSummary();
        bindEvents();
                function handleResize() {
            if (primaryChart) {
                primaryChart.resize();
            }
            if (secondaryChart) {
                secondaryChart.resize();
            }
        }
        window.addEventListener(
            "resize",
            handleResize
        );
        container.cleanup = function () {
            window.removeEventListener(
                "resize",
                handleResize
            );
            destroyCharts();
        };
    });
})();