document.addEventListener('DOMContentLoaded', () => {
  const featureCards = document.querySelectorAll('.feature-card');
  const summaryCards = document.querySelectorAll('.metric-card');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  featureCards.forEach(card => observer.observe(card));

  if (summaryCards.length) {
    let currentCard = 0;
    setInterval(() => {
      summaryCards.forEach(card => card.classList.remove('active'));
      summaryCards[currentCard].classList.add('active');
      currentCard = (currentCard + 1) % summaryCards.length;
    }, 1400);
  }

  const particleLayer = document.createElement('div');
  particleLayer.className = 'particle-layer';
  document.body.appendChild(particleLayer);

  for (let i = 0; i < 18; i++) {
    const particle = document.createElement('span');
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    particle.style.animationDuration = (6 + Math.random() * 6) + 's';
    particle.style.animationDelay = Math.random() * 4 + 's';
    particleLayer.appendChild(particle);
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('email')?.value.trim();
      const password = document.getElementById('password')?.value.trim();
      const msg = document.getElementById('msg');

      const valid = (email === 'demo@fluxora.com' && password === 'demo123') ||
        (email === 'admin@fluxora.com' && password === 'admin123');

      if (!email || !password) {
        if (msg) msg.textContent = 'Please enter both email and password.';
        return;
      }

      if (!valid) {
        if (msg) msg.textContent = 'Invalid email or password. Please try again.';
        return;
      }

      localStorage.setItem('fluxora_login', 'true');
      localStorage.setItem('fluxora_user', email);
      window.location.href = 'page.html';
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('fluxora_login');
      localStorage.removeItem('fluxora_user');
      window.location.href = 'p2.html';
    });
  }

  const body = document.body;
  if (body.classList.contains('dashboard-body')) {
    const dashboardPanels = document.querySelectorAll('.dashboard-panel');
    dashboardPanels.forEach((panel, index) => {
      setTimeout(() => panel.classList.add('animate-in'), 120 * index);
    });

    const chatLog = document.querySelector('.dashboard-chat-log');
    if (chatLog) {
      setTimeout(() => chatLog.classList.add('animate-in'), 300);
    }

    const dashboardTabs = document.querySelectorAll('.dashboard-tabs button');
    dashboardTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        dashboardTabs.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.dashboard-input-area').forEach(area => area.classList.remove('active'));
        document.getElementById('tab-' + btn.dataset.tab)?.classList.add('active');
      });
    });
  }
});
