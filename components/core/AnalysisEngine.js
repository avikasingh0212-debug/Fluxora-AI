(function () {
  const utils = window.FluxoraUtils;
  if (!utils) return;
  const { clamp, isBlank, toNumber, formatValue } = utils;
  function inferColumnType(columnName, values) {
    const name = columnName.toLowerCase();
    const sample = values.filter((v) => !isBlank(v)).slice(0, 20);
    const numericValues = sample.map((v) => toNumber(v)).filter((v) => v !== null);
    const isNumeric = numericValues.length > sample.length * 0.6;
    const isDate = /(date|time|day|month|year|created|updated|timestamp|period)/.test(name);
    if (isDate) return 'date';
    if (/(id|key|code|sku|customer|product|order|invoice|employee|account)/.test(name)) return 'id';
    if (/(amount|price|revenue|sales|cost|expense|profit|income|salary|budget|fee|cash|value|margin|return|growth|rate|roi|balance)/.test(name)) {
      if (/(percent|rate|ratio|margin|growth|return)/.test(name)) return 'percentage';
      return 'currency';
    }
    if ((numericValues.length > sample.length * 0.8) || isNumeric) return 'numeric';
    if (/(category|segment|region|status|department|city|country|channel|source|plan|product|type|industry|group)/.test(name)) return 'categorical';
    return 'text';
  }
  function detectDatasetType(columnProfiles) {
    const text = columnProfiles.map((c) => `${c.name} ${c.type}`).join(' ').toLowerCase();
    if (/(revenue|sales|product|customer|order|inventory|return|profit)/.test(text)) return 'Retail';
    if (/(salary|attrition|hiring|retention|employee|department)/.test(text)) return 'HR';
    if (/(expense|cash|roi|finance|loan|investment|budget)/.test(text)) return 'Finance';
    if (/(patient|clinical|diagnosis|treatment|care)/.test(text)) return 'Healthcare';
    if (/(manufacturing|factory|plant|production|defect|machine)/.test(text)) return 'Manufacturing';
    if (/(campaign|lead|conversion|channel|marketing|impression|click)/.test(text)) return 'Marketing';
    if (/(student|course|grade|school|teacher|exam)/.test(text)) return 'Education';
    if (/(claim|policy|premium|coverage|insured)/.test(text)) return 'Insurance';
    if (/(shipment|delivery|route|warehouse|logistics|supply)/.test(text)) return 'Logistics';
    return 'General Dataset';
  }
  function getRowSignature(row) {
    return JSON.stringify(Object.entries(row).map(([key, value]) => [key, isBlank(value) ? '' : String(value).trim()]));
  }
  function parseDataset(text, fileName) {
    let rows = [];
    if (fileName.toLowerCase().endsWith('.json')) {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) rows = parsed;
      else if (parsed && Array.isArray(parsed.data)) rows = parsed.data;
      else if (parsed && Array.isArray(parsed.records)) rows = parsed.records;
      else if (parsed && typeof parsed === 'object') rows = [parsed];
    } else {
      const result = Papa.parse(text.trim(), { header: true, skipEmptyLines: true, dynamicTyping: false });
      rows = result.data || [];
    }
    return rows.filter((row) => row && typeof row === 'object');
  }
  function getColumnValues(rows, columnName) {
    if (!columnName) return [];
    return rows.map((row) => toNumber(row[columnName])).filter((v) => v !== null && Number.isFinite(v));
  }
  function getSeriesValues(rows, dateColumn, metricColumn) {
    if (!metricColumn) return [];
    const values = rows.map((row) => toNumber(row[metricColumn])).filter((v) => v !== null && Number.isFinite(v));
    return values;
  }
  function sumNumeric(values) {
    return values.reduce((total, value) => total + value, 0);
  }
  function getSlope(values) {
    if (values.length < 2) return 0;
    const n = values.length;
    const meanX = (n - 1) / 2;
    const meanY = values.reduce((sum, v) => sum + v, 0) / n;
    const numerator = values.reduce((sum, value, index) => sum + (index - meanX) * (value - meanY), 0);
    const denominator = values.reduce((sum, value, index) => sum + (index - meanX) ** 2, 0);
    return denominator ? numerator / denominator : 0;
  }
  function summarizeByCategory(rows, columnName, metricColumn) {
    if (!columnName || !metricColumn) return null;
    const groups = {};
    rows.forEach((row) => {
      const key = String(row[columnName] || 'Unknown').trim();
      const value = toNumber(row[metricColumn]);
      if (!groups[key]) groups[key] = 0;
      if (value !== null) groups[key] += value;
    });
    const entries = Object.entries(groups).sort((a, b) => b[1] - a[1]);
    const [label, value] = entries[0] || [];
    return label ? { label, value } : null;
  }
  function topCategoryLabel(rows, columnName, metricColumn) {
    const result = summarizeByCategory(rows, columnName, metricColumn);
    return result?.label || 'the leading category';
  }
  function analyzeDataset(rows, fileName) {
    const normalizedRows = rows.map((row) => {
      const normalized = {};
      Object.keys(row).forEach((key) => {
        normalized[key] = row[key];
      });
      return normalized;
    });
    const columns = Object.keys(normalizedRows[0] || {});
    const columnProfiles = columns.map((columnName) => {
      const values = normalizedRows.map((row) => row[columnName]).filter((v) => !isBlank(v));
      const type = inferColumnType(columnName, values);
      const uniqueValues = new Set(values.map((v) => String(v).trim())).size;
      const role = type === 'date' ? 'date' : type === 'id' ? 'identifier' : type === 'currency' || type === 'numeric' || type === 'percentage' ? 'measure' : 'dimension';
      return { name: columnName, type, role, uniqueValues };
    });
    const datasetType = detectDatasetType(columnProfiles);
    let missingValues = 0;
    let invalidValues = 0;
    let negativeValues = 0;
    let duplicateRows = 0;
    let blankRecords = 0;
    const seen = new Set();
    normalizedRows.forEach((row) => {
      const values = Object.values(row);
      const filled = values.filter((v) => !isBlank(v)).length;
      if (filled === 0) blankRecords += 1;
      const signature = getRowSignature(row);
      if (seen.has(signature)) duplicateRows += 1;
      seen.add(signature);
      Object.entries(row).forEach(([key, value]) => {
        if (isBlank(value)) {
          missingValues += 1;
          return;
        }
        const col = columnProfiles.find((entry) => entry.name === key);
        if (col?.type === 'date') {
          const date = new Date(value);
          if (Number.isNaN(date.getTime())) invalidValues += 1;
        }
        if (col?.type === 'currency' || col?.type === 'numeric' || col?.type === 'percentage') {
          const num = toNumber(value);
          if (num === null) invalidValues += 1;
          else if (num < 0) negativeValues += 1;
        }
      });
    });
    const totalCells = normalizedRows.length * columns.length;
    const completeness = totalCells ? ((totalCells - missingValues) / totalCells) * 100 : 100;
    const consistency = totalCells ? (100 - (invalidValues / totalCells) * 100 - (duplicateRows / Math.max(1, normalizedRows.length)) * 20) : 100;
    const qualityScore = clamp(Math.round(completeness * 0.6 + consistency * 0.4), 0, 100);
    const measures = columnProfiles.filter((col) => col.role === 'measure' || col.type === 'currency' || col.type === 'numeric' || col.type === 'percentage');
    const primaryMeasure = measures.find((col) => /revenue|sales|profit|amount|income|value|total/i.test(col.name)) || measures[0];
    const categoryColumn = columnProfiles.find((col) => col.type === 'categorical' && col.uniqueValues > 1);
    const dateColumn = columnProfiles.find((col) => col.type === 'date');
    const revenueColumn = columnProfiles.find((col) => /revenue|sales|income|amount/i.test(col.name));
    const profitColumn = columnProfiles.find((col) => /profit|margin|gain/i.test(col.name));
    const orderColumn = columnProfiles.find((col) => /order|qty|quantity|units/i.test(col.name));
    const customerColumn = columnProfiles.find((col) => /customer|user|client|employee/i.test(col.name));
    let revenueValue = 0;
    let profitValue = 0;
    let growthValue = 0;
    let riskScore = 0;
    let forecastValue = 0;
    const revenueValues = getColumnValues(normalizedRows, revenueColumn?.name);
    if (revenueValues.length) revenueValue = sumNumeric(revenueValues);
    const profitValues = getColumnValues(normalizedRows, profitColumn?.name);
    if (profitValues.length) profitValue = sumNumeric(profitValues);
    const orders = getColumnValues(normalizedRows, orderColumn?.name);
    const growthSeries = getSeriesValues(normalizedRows, dateColumn, primaryMeasure?.name);
    if (growthSeries.length > 1) {
      const first = growthSeries[0];
      const last = growthSeries[growthSeries.length - 1];
      growthValue = first ? ((last - first) / first) * 100 : 0;
    }
    const trendDirection = growthValue >= 0 ? 'up' : 'down';
    riskScore = clamp(Math.round((missingValues / Math.max(1, totalCells)) * 60 + (negativeValues / Math.max(1, totalCells)) * 80 + (duplicateRows / Math.max(1, normalizedRows.length)) * 40 + Math.max(0, -growthValue) * 0.6), 0, 100);
    const forecastBase = growthSeries.length > 1 ? growthSeries[growthSeries.length - 1] : Math.max(revenueValue, 1);
    forecastValue = forecastBase + (growthSeries.length > 1 ? (growthSeries[growthSeries.length - 1] - growthSeries[0]) / Math.max(1, growthSeries.length - 1) : 0);
    const kpis = [
      { name: 'Revenue', value: revenueValue, prefix: '$', suffix: '', type: 'currency' },
      { name: 'Profit', value: profitValue || revenueValue * 0.22, prefix: '$', suffix: '', type: 'currency' },
      { name: 'Growth', value: Number(growthValue.toFixed(1)), prefix: '', suffix: '%', type: 'percentage' },
      { name: 'Risk', value: riskScore, prefix: '', suffix: '/100', type: 'risk' }
    ];
    const insights = [];
    if (primaryMeasure) {
      const topCategory = summarizeByCategory(normalizedRows, categoryColumn?.name, primaryMeasure.name);
      if (topCategory) {
        const share = (topCategory.value / Math.max(1, revenueValue || topCategory.value)) * 100;
        insights.push({ title: `${topCategory.label} dominates the dataset`, detail: `${topCategory.label} contributes roughly ${share.toFixed(1)}% of the selected metric.` });
      }
    }
    if (growthSeries.length > 1) {
      const change = ((growthSeries[growthSeries.length - 1] - growthSeries[0]) / Math.max(1, growthSeries[0])) * 100;
      insights.push({ title: trendDirection === 'up' ? 'Momentum is improving' : 'Momentum is weakening', detail: `The latest values are ${change.toFixed(1)}% ${trendDirection === 'up' ? 'above' : 'below'} the starting point.` });
    }
    if (qualityScore < 80) {
      insights.push({ title: 'Data quality needs attention', detail: `Missing values and invalid cells are reducing confidence; cleaning the dataset should raise quality above ${qualityScore + 10}.` });
    }
    insights.push({ title: 'Automatic KPI detection completed', detail: `${datasetType} KPIs were inferred from the available columns and metrics.` });
    const trends = [];
    if (growthSeries.length > 1) {
      const slope = getSlope(growthSeries);
      const change = ((growthSeries[growthSeries.length - 1] - growthSeries[0]) / Math.max(1, growthSeries[0])) * 100;
      if (slope > 0) trends.push({ label: 'Growth', detail: `Positive trend detected with a ${change.toFixed(1)}% lift.` });
      else trends.push({ label: 'Decline', detail: `Negative trend detected with a ${Math.abs(change).toFixed(1)}% drop.` });
    }
    if (negativeValues > 0) trends.push({ label: 'Negative values', detail: `Found ${negativeValues} negative values that may distort the analysis.` });
    if (duplicateRows > 0) trends.push({ label: 'Duplicate rows', detail: `Detected ${duplicateRows} repeated records that should be reviewed.` });
    const risks = [
      { name: 'Data quality risk', score: clamp(Math.round(qualityScore < 80 ? 60 : 35), 0, 100), level: qualityScore < 80 ? 'High' : 'Medium', color: qualityScore < 80 ? '#ef4444' : '#f59e0b', reason: `${missingValues} missing values and ${invalidValues} invalid cells detected.` },
      { name: 'Trend risk', score: clamp(Math.round(Math.max(0, -growthValue) * 1.1 + 20), 0, 100), level: growthValue < 0 ? 'High' : 'Medium', color: growthValue < 0 ? '#ef4444' : '#10b981', reason: growthValue >= 0 ? 'The trend is steady and improving.' : 'Recent values suggest a short-term decline.' },
      { name: 'Operational risk', score: clamp(Math.round((duplicateRows / Math.max(1, normalizedRows.length)) * 100 + 10), 0, 100), level: duplicateRows > 0 ? 'High' : 'Low', color: duplicateRows > 0 ? '#f59e0b' : '#10b981', reason: duplicateRows > 0 ? 'Duplicate records may distort reporting.' : 'Records appear consistent.' }
    ];
    const recommendations = [];
    if (qualityScore < 85) recommendations.push({ text: 'Clean and standardize missing values before sharing the report.' });
    if (growthValue < 0) recommendations.push({ text: 'Focus on the weakest segments and protect margin on the sharpest decline.' });
    if (categoryColumn) recommendations.push({ text: `Prioritize ${topCategoryLabel(normalizedRows, categoryColumn.name, primaryMeasure?.name)} for the next growth campaign.` });
    if (recommendations.length < 2) recommendations.push({ text: 'Use the forecast panel to guide high-confidence next steps.' });
    const forecastSummary = [
      `${datasetType} forecast: ${formatValue(forecastValue, primaryMeasure?.type || 'currency')}`,
      `Confidence: ${clamp(84 - qualityScore * 0.2, 60, 95).toFixed(0)}%`,
      `Trend direction: ${trendDirection === 'up' ? 'expanding' : 'contraction'}`
    ];
    const executiveSummary = `The ${datasetType} dataset contains ${normalizedRows.length} rows, ${columns.length} columns, and a ${qualityScore}/100 quality score. The strongest signal is ${insights[0]?.title || 'stable performance'} with ${insights[1]?.title || 'maintained momentum'}.`;
    return {
      fileName,
      totalRows: normalizedRows.length,
      totalColumns: columns.length,
      datasetType,
      qualityScore,
      quality: { missingValues, invalidValues, negativeValues, duplicateRows, blankRecords, completeness: completeness.toFixed(1), consistency: consistency.toFixed(1) },
      columnProfiles,
      kpis,
      insights,
      trends,
      risks,
      recommendations,
      forecast: { value: forecastValue, summary: forecastSummary },
      executiveSummary,
      primaryMeasure,
      categoryColumn,
      dateColumn,
      metricValues: growthSeries
    };
  }
  function analyze(fileContent, fileName) {
    const rows = parseDataset(fileContent, fileName);
    return analyzeDataset(rows, fileName);
  }
  window.FluxoraAnalysisEngine = {
    analyze,
    parseDataset,
    analyzeDataset,
    inferColumnType,
    detectDatasetType,
    summarizeByCategory,
    topCategoryLabel,
    getColumnValues,
    getSeriesValues,
    sumNumeric,
    getSlope
  };
})();
