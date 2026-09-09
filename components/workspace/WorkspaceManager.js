(function () {
  "use strict";
  /* ===========================================================
     Fluxora Workspace Registry
  =========================================================== */
  const registry =
    window.FluxoraWorkspaceRegistry =
    window.FluxoraWorkspaceRegistry || {
      modules: new Map(),
      register(name, factory) {
        if (!name || typeof factory !== "function") return;
        this.modules.set(String(name).toLowerCase(), factory);
      },
      get(name) {
        return this.modules.get(String(name).toLowerCase());
      },
      has(name) {
        return this.modules.has(String(name).toLowerCase());
      }
    };
  /* ===========================================================
     Workspace Files
  =========================================================== */
  const MODULE_FILES = Object.freeze({
    dashboard: "Dashboard.js",
    upload: "Upload.js",
    analysis: "AIAnalysis.js",
    visualization: "Visualization.js",
    sql: "SQLWorkspace.js",
    reports: "Reports.js",
    forecast: "Forecast.js",
    risk: "Risk.js",
    chat: "Chat.js",
    team: "Team.js",
    settings: "Settings.js",
    profile: "Profile.js"
  });
  /* ===========================================================
     Restore Saved State
  =========================================================== */
  let savedState = null;
  try {
    savedState = JSON.parse(
      localStorage.getItem("fluxora_state") || "null"
    );
  } catch (err) {
    console.warn("Unable to restore saved state.", err);
    savedState = null;
  }
  /* ===========================================================
     Global Application State
  =========================================================== */
  const appState =
    window.FluxoraAppState =
    window.FluxoraAppState || {
      activeWorkspace: "dashboard",
      sidebarCollapsed: false,
      theme:
        localStorage.getItem("fluxora-theme") ||
        "light",
      uploadedData: null,
      analysis: null,
      rows: [],
      charts: [],
      filters: {},
      forecast: null,
      aiConversation: [],
      sqlHistory: [],
      preferences: {},
      builderState: {
        widgets: [],
        dashboards: [],
        activeName: "Executive Dashboard"
      }
    };
  if (savedState && typeof savedState === "object") {
    // Don't restore an invalid workspace
    if (
        savedState.activeWorkspace &&
        !registry.has(savedState.activeWorkspace)
    ) {
        savedState.activeWorkspace = "dashboard";
    }
    Object.assign(appState, savedState);
  }
  /* ===========================================================
     Workspace Titles
  =========================================================== */
  const WORKSPACE_TITLES = Object.freeze({
    dashboard: "Dashboard",
    upload: "Upload Dataset",
    analysis: "AI Analysis",
    visualization: "Visualization",
    sql: "SQL Workspace",
    reports: "Reports",
    forecast: "Forecast",
    risk: "Risk Analysis",
    chat: "AI Chat",
    team: "Team Workspace",
    settings: "Settings",
    profile: "Profile"
  });
  /* ===========================================================
     Internal Cache
  =========================================================== */
  const loadedScripts = new Set();
  let renderLock = false;
  let renderQueue = null;
  let currentWorkspace = appState.activeWorkspace;
  /* ===========================================================
     Helpers
  =========================================================== */
  function normalizeWorkspace(name) {
    const key = String(name || "").toLowerCase();
    const aliases = {
      home: "dashboard",
      dashboard: "dashboard",
      upload: "upload",
      "upload-dataset": "upload",
      analysis: "analysis",
      "ai-analysis": "analysis",
      visualization: "visualization",
      reports: "reports",
      sql: "sql",
      "sql-workspace": "sql",
      forecast: "forecast",
      forecasting: "forecast",
      risk: "risk",
      "risk-analysis": "risk",
      chat: "chat",
      "ai-chat": "chat",
      settings: "settings",
      profile: "profile",
      team: "team"
    };
    return aliases[key] || "dashboard";
  }
  function getModuleFile(route) {
    return MODULE_FILES[normalizeWorkspace(route)] || null;
  }
  function saveState() {
    try {
      localStorage.setItem(
        "fluxora_state",
        JSON.stringify(appState)
      );
    }
    catch (err) {
      console.warn("Unable to save application state.", err);
    }
  }
  /* ===========================================================
     Toolbar
  =========================================================== */
  function updateToolbar(route) {
    const title =
      WORKSPACE_TITLES[route] || "Dashboard";
    const pill =
      document.querySelector(".pill");
    if (pill) {
      pill.textContent =
        `Workspace · ${title}`;
    }
    const heading =
      document.querySelector(".hero-copy h1");
    if (heading && route !== "dashboard") {
      heading.textContent = title;
    }
    document
      .querySelectorAll(".nav-item")
      .forEach(item => {
        const active =
          item.dataset.route === route;
        item.classList.toggle(
          "active",
          active
        );
      });
    const container =
      document.getElementById(
        "workspaceContainer"
      );
    if (container) {
      container.dataset.workspace =
        route;
    }
  }
  /* ===========================================================
     Error Screen
  =========================================================== */
  function showError(message) {
    const container =
      document.getElementById(
        "workspaceContainer"
      );
    if (!container) return;
    container.innerHTML = `
      <div class="panel">
          <div class="section-head">
              <h3>Workspace Error</h3>
              <span class="tag">
                  Module
              </span>
          </div>
          <div class="insight-item">
              <strong>
                  Unable to load workspace
              </strong>
              <div>
                  ${message}
              </div>
          </div>
      </div>
    `;
  }
  /* ===========================================================
     Dynamic Script Loader
  =========================================================== */
  function loadModule(route) {
    return new Promise((resolve, reject) => {
      const normalized =
        normalizeWorkspace(route);
      if (registry.has(normalized)) {
        resolve();
        return;
      }
      if (loadedScripts.has(normalized)) {
        resolve();
        return;
      }
      const file =
        getModuleFile(normalized);
      if (!file) {
        reject("Module not found.");
        return;
      }
      const script =
        document.createElement("script");
      script.src =
        `components/workspace/${file}`;
      script.defer = true;
      script.dataset.workspace =
        normalized;
      script.onload = () => {
        loadedScripts.add(normalized);
        resolve();
      };
      script.onerror = () => {
        reject(file);
      };
      document.head.appendChild(script);
    });
  }
  /* ===========================================================
     Render Workspace
  =========================================================== */
  async function renderWorkspace(route) {
    if (renderLock) {
      renderQueue = route;
      return;
    }
    renderLock = true;
    const normalized =
      normalizeWorkspace(route);
    currentWorkspace =
      normalized;
    appState.activeWorkspace =
      normalized;
    saveState();
    const container =
      document.getElementById(
        "workspaceContainer"
      );
    if (!container) {
      renderLock = false;
      return;
    }
    updateToolbar(normalized);
    container.innerHTML = `
      <div class="panel">
          <div class="section-head">
              <h3>Loading</h3>
              <span class="tag">
                  Workspace
              </span>
          </div>
          <div class="insight-item">
              Preparing ${normalized}...
          </div>
      </div>
    `;
    try {
      await loadModule(normalized);
      const factory = registry.get(normalized);
      console.log("Workspace:", normalized);
      console.log("Factory:", factory);
      if (!factory) {
        throw new Error("Factory missing: " + normalized);
      }
      factory(
        container,
        appState,
        window.FluxoraWorkspaceManager
      );
    }
    catch (err) {
      console.error(err);
      showError(err);
    }
    renderLock = false;
    if (renderQueue) {
      const queued = renderQueue;
      renderQueue = null;
      renderWorkspace(queued);
    }
  }
    /* ===========================================================
     Browser Navigation
  =========================================================== */
  function handlePopState() {
    const params = new URLSearchParams(window.location.search);
    const route = normalizeWorkspace(
      params.get("module") || "dashboard"
    );
    if (route !== currentWorkspace) {
      renderWorkspace(route);
    }
  }
  /* ===========================================================
     Public API
  =========================================================== */
  window.FluxoraWorkspaceManager = {
    switchWorkspace(route) {
      const next = normalizeWorkspace(route);
      if (next === currentWorkspace) {
        renderWorkspace(next);
        return;
      }
      const params = new URLSearchParams(
        window.location.search
      );
      params.set("module", next);
      history.replaceState(
        {
          module: next
        },
        "",
        `${window.location.pathname}?${params.toString()}`
      );
      renderWorkspace(next);
    },
    renderCurrent() {
      renderWorkspace(currentWorkspace);
    },
    getState() {
      return appState;
    },
    setState(patch = {}) {
      Object.assign(appState, patch);
      saveState();
      return appState;
    },
    getModuleFile(route) {
      return getModuleFile(route);
    },
    reload() {
      renderWorkspace(currentWorkspace);
    },
    clearState() {
      localStorage.removeItem("fluxora_state");
      location.reload();
    }
  };
  /* ===========================================================
     Events
  =========================================================== */
  window.addEventListener("popstate",handlePopState);
  document.addEventListener("DOMContentLoaded",() => {
      const container =document.getElementById("workspaceContainer");
      if (!container) return;
      const params =new URLSearchParams(window.location.search);
      const route =normalizeWorkspace(params.get("module") ||appState.activeWorkspace);
      currentWorkspace = route;
      console.log("Fluxora initialized:",route);
      console.log("Route before render:", route);
      renderWorkspace(route);
    }
  );
})();