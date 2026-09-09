(function () {
  const storageKey = 'fluxora_sidebar_collapsed';

  function getRouteKey() {
    const pathname = window.location.pathname.split('/').pop() || 'page.html';
    if (pathname === 'page.html' || pathname === 'dashboard.html' || pathname === 'dashboard') return 'dashboard';
    if (pathname === 'upload.html' || pathname === 'upload') return 'upload';
    if (pathname === 'analysis.html' || pathname === 'analysis') return 'analysis';
    if (pathname === 'sql.html' || pathname === 'sql') return 'sql';
    if (pathname === 'visualization.html' || pathname === 'visualization') return 'visualization';
    if (pathname === 'reports.html' || pathname === 'reports') return 'reports';
    if (pathname === 'forecast.html' || pathname === 'forecast') return 'forecast';
    if (pathname === 'risk.html' || pathname === 'risk') return 'risk';
    if (pathname === 'chat.html' || pathname === 'chat') return 'chat';
    if (pathname === 'team.html' || pathname === 'team') return 'team';
    if (pathname === 'settings.html' || pathname === 'settings') return 'settings';
    if (pathname === 'profile.html' || pathname === 'profile') return 'profile';
    return 'dashboard';
  }

  function updateActiveState(navItems) {
    const routeKey =
    window.FluxoraWorkspaceManager?.getState()?.activeWorkspace ||
    getRouteKey();
    navItems.forEach((item) => {
      const itemKey = item.getAttribute('data-route');
      item.classList.toggle('active', itemKey === routeKey);
      item.setAttribute('aria-current', itemKey === routeKey ? 'page' : 'false');
    });
  }

  function applyCollapsed(sidebar, overlay, collapsed) {
    sidebar.classList.toggle('collapsed', collapsed);
    sidebar.setAttribute('data-collapsed', collapsed ? 'true' : 'false');
    if (overlay) {
      overlay.classList.toggle('active', !collapsed && window.innerWidth <= 860);
      overlay.style.pointerEvents = !collapsed && window.innerWidth <= 860 ? 'auto' : 'none';
    }
    document.body.classList.toggle('sidebar-open', !collapsed && window.innerWidth <= 860);
  }

  function bindSidebar() {
    if (window.__fluxoraSidebarBound) return;
    window.__fluxoraSidebarBound = true;

    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const toggles = [document.getElementById('sidebarToggle'), document.getElementById('mobileToggle')].filter(Boolean);
    const navItems = Array.from(document.querySelectorAll('.nav-item'));

    if (!sidebar) return;

    updateActiveState(navItems);

    toggles.forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        const nextCollapsed = !sidebar.classList.contains('collapsed');
        applyCollapsed(sidebar, overlay, nextCollapsed);
        localStorage.setItem(storageKey, String(nextCollapsed));
      });
    });

    navItems.forEach((item) => {
        item.addEventListener("click", (event) => {
        event.preventDefault();

        const route = item.dataset.route;
        if (!route) return;

            window.FluxoraWorkspaceManager.switchWorkspace(route);

            updateActiveState(navItems);

            if (window.innerWidth <= 860) {
             applyCollapsed(sidebar, overlay, true);
            }
        });
    });

    if (overlay) {
      overlay.addEventListener('click', () => {
        applyCollapsed(sidebar, overlay, true);
        localStorage.setItem(storageKey, String(true));
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && window.innerWidth <= 860) {
        applyCollapsed(sidebar, overlay, true);
        localStorage.setItem(storageKey, String(true));
      }
    });

    document.addEventListener('click', (event) => {
      if (window.innerWidth <= 860 && !sidebar.contains(event.target) && !event.target.closest('.mobile-toggle') && !sidebar.classList.contains('collapsed')) {
        applyCollapsed(sidebar, overlay, true);
        localStorage.setItem(storageKey, String(true));
      }
    });

    window.addEventListener('resize', () => {
      const savedCollapsed = localStorage.getItem(storageKey) === 'true';
      if (window.innerWidth > 860) {
        applyCollapsed(sidebar, overlay, false);
      } else {
        applyCollapsed(sidebar, overlay, savedCollapsed);
      }
    });

    const savedCollapsed = localStorage.getItem(storageKey) === 'true';
    if (window.innerWidth > 860) {
      applyCollapsed(sidebar, overlay, false);
    } else {
      applyCollapsed(sidebar, overlay, savedCollapsed);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindSidebar);
  } else {
    bindSidebar();
  }
})();