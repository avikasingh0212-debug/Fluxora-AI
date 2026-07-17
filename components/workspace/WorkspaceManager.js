(function () {
  const registry = window.FluxoraWorkspaceRegistry = window.FluxoraWorkspaceRegistry || {
    modules: new Map(),
    register(name, factory) {
      this.modules.set(name, factory);
    }
  };

  const MODULE_FILES = {
    dashboard: 'Dashboard.js',
    upload: 'Upload.js',
    analysis: 'AIAnalysis.js',
    sql: 'SQLWorkspace.js',
    visualization: 'Visualization.js',
    reports: 'Reports.js',
    forecast: 'Forecast.js',
    risk: 'Risk.js',
    chat: 'Chat.js',
    team: 'Team.js',
    settings: 'Settings.js',
    profile: 'Profile.js'
  };

  const appState = window.FluxoraAppState = window.FluxoraAppState || {
    activeWorkspace: 'dashboard',
    sidebarCollapsed: false,
    theme: localStorage.getItem('fluxora-theme') || 'light',
    rows: [],
    analysis: null,
    charts: [],
    builderState: {
      widgets: [],
      dashboards: [],
      activeName: 'Executive dashboard'
    },
    uploadedData: null,
    filters: {},
    aiConversation: [],
    forecast: null,
    sqlHistory: [],
    preferences: {}
  };

  const workspaceTitles = {
    dashboard: 'Dashboard',
    upload: 'Upload Dataset',
    analysis: 'AI Analysis',
    sql: 'SQL Workspace',
    visualization: 'Visualization',
    reports: 'Reports',
    forecast: 'Forecasting',
    risk: 'Risk Analysis',
    chat: 'AI Chat',
    team: 'Team Workspace',
    settings: 'Settings',
    profile: 'Profile'
  };

  function normalizeWorkspace(name) {
    const key = String(name || '').toLowerCase();
    const aliases = {
      dashboard: 'dashboard',
      home: 'dashboard',
      upload: 'upload',
      'upload-dataset': 'upload',
      analysis: 'analysis',
      'ai-analysis': 'analysis',
      sql: 'sql',
      'sql-workspace': 'sql',
      visualization: 'visualization',
      reports: 'reports',
      forecast: 'forecast',
      forecasting: 'forecast',
      risk: 'risk',
      'risk-analysis': 'risk',
      chat: 'chat',
      'ai-chat': 'chat',
      team: 'team',
      'team-workspace': 'team',
      settings: 'settings',
      profile: 'profile'
    };
    return aliases[key] || 'dashboard';
  }

  function getModuleFile(route) {
    return MODULE_FILES[normalizeWorkspace(route)] || null;
  }

  function updateTopbarTitle(route) {
    const title = workspaceTitles[route] || 'Dashboard';
    const workspacePill = document.querySelector('.pill');
    if (workspacePill) {
      workspacePill.textContent = `Workspace · ${title}`;
    }
    const mainTitle = document.querySelector('.hero-copy h1');
    if (mainTitle && route !== 'dashboard') {
      mainTitle.textContent = `${title}`;
    }
  }

  function updateActiveNav(route) {
    document.querySelectorAll('.nav-item').forEach((item) => {
      const isActive = item.getAttribute('data-route') === route;
      item.classList.toggle('active', isActive);
      item.setAttribute('aria-current', isActive ? 'page' : 'false');
    });
  }

  function updateToolbarState(route) {
    updateTopbarTitle(route);
    updateActiveNav(route);
    const container = document.getElementById('workspaceContainer');
    container?.setAttribute('data-workspace', route);
  }

  function isLegacyShell() {
    const container = document.getElementById('workspaceContainer');
    return container?.hasAttribute('data-legacy-shell') === true;
  }

  function showWorkspaceError(message) {
    const container = document.getElementById('workspaceContainer');
    if (!container) return;
    container.innerHTML = `<div class="panel"><h3>Workspace unavailable</h3><p>${message}</p></div>`;
  }

  function loadModuleScript(route, callback) {
    const normalized = normalizeWorkspace(route);
    const moduleFile = getModuleFile(normalized);
    if (!moduleFile) {
      showWorkspaceError('This workspace module is not available.');
      return;
    }

    const scriptPath = `components/workspace/${moduleFile}`;
    if (document.querySelector(`script[data-workspace-script="${normalized}"]`)) {
      callback();
      return;
    }

    const script = document.createElement('script');
    script.src = scriptPath;
    script.setAttribute('data-workspace-script', normalized);
    script.onload = callback;
    script.onerror = () => {
      showWorkspaceError('Unable to load this module right now.');
    };
    document.head.appendChild(script);
  }

  function renderWorkspace(route) {
    const normalized = normalizeWorkspace(route);
    appState.activeWorkspace = normalized;

    const container = document.getElementById('workspaceContainer');
    if (!container) return;

    if (isLegacyShell()) {
      container.setAttribute('data-workspace', normalized);
      return;
    }

    updateToolbarState(normalized);

    container.classList.add('workspace-shell');
    container.innerHTML = '<div class="panel"><div class="section-head"><h3>Loading workspace</h3><span class="tag">Please wait</span></div><div class="insight-item"><strong>Preparing your workspace</strong><div>The selected module is loading instantly.</div></div></div>';

    const moduleFactory = registry.modules.get(normalized);
    if (moduleFactory) {
      moduleFactory(container, appState, window.FluxoraWorkspaceManager);
      return;
    }

    loadModuleScript(normalized, () => {
      const factory = registry.modules.get(normalized);
      if (factory) {
        factory(container, appState, window.FluxoraWorkspaceManager);
      } else {
        showWorkspaceError('This workspace module is not available.');
      }
    });
  }

  function handlePopState() {
    if (isLegacyShell()) return;

    const params = new URLSearchParams(window.location.search);
    const route = normalizeWorkspace(params.get('module') || appState.activeWorkspace);
    if (route !== appState.activeWorkspace) {
      renderWorkspace(route);
    } else {
      updateToolbarState(route);
    }
  }

  window.FluxoraWorkspaceManager = {
    switchWorkspace(route) {
      const nextRoute = normalizeWorkspace(route);
      if (isLegacyShell()) {
        appState.activeWorkspace = nextRoute;
        const container = document.getElementById('workspaceContainer');
        container?.setAttribute('data-workspace', nextRoute);
        return;
      }
      if (appState.activeWorkspace === nextRoute) {
        updateToolbarState(nextRoute);
        return;
      }
      renderWorkspace(nextRoute);
      const params = new URLSearchParams(window.location.search);
      params.set('module', nextRoute);
      const nextUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState({ module: nextRoute }, '', nextUrl);
    },
    getState() {
      return appState;
    },
    setState(patch) {
      Object.assign(appState, patch);
      return appState;
    },
    renderCurrent() {
      renderWorkspace(appState.activeWorkspace);
    },
    getModuleFile(route) {
      return getModuleFile(route);
    }
  };

  window.addEventListener('popstate', handlePopState);

  document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('workspaceContainer');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const initialRoute = normalizeWorkspace(params.get('module') || appState.activeWorkspace);
    appState.activeWorkspace = initialRoute;

    if (isLegacyShell()) {
      container.setAttribute('data-workspace', initialRoute);
      return;
    }

    renderWorkspace(initialRoute);
  });
})();
