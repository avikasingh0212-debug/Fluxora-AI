(function () {
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function isBlank(value) {
    return value === null || value === undefined || String(value).trim() === '';
  }

  function toNumber(value) {
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
  }

  function formatValue(value, type) {
    if (type === 'percentage') return `${value.toFixed(1)}%`;
    if (type === 'currency') return `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    return value.toFixed(1);
  }

  function animateCounter(element, targetValue, prefix = '', suffix = '', decimals = 1) {
    const target = Number(targetValue) || 0;
    const safeDecimals = Number.isInteger(target) ? 0 : decimals;
    const start = 0;
    const duration = 1100;
    const stepTime = 16;
    const steps = Math.ceil(duration / stepTime);
    let step = 0;
    const tick = () => {
      step += 1;
      const progress = Math.min(step / steps, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = start + (target - start) * eased;
      element.textContent = prefix + value.toFixed(safeDecimals) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    tick();
  }

  window.FluxoraUtils = {
    clamp,
    isBlank,
    toNumber,
    formatValue,
    animateCounter
  };
})();
