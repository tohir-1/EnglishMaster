/**
 * EnglishMaster — Unified Navbar
 * Barcha sahifalarda bir xil header
 */

const Navbar = {
  render() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    const isAdmin = window.location.pathname.includes('/admin/');
    // Admin panel keeps its own layout
    if (isAdmin) return;
    const base = '';

    const links = [
      { href: 'index.html', key: 'nav_home', label: 'Bosh sahifa' },
      { href: 'courses.html', key: 'nav_courses', label: 'Kurslar' },
      { href: 'vocabulary.html', key: 'nav_vocabulary', label: "Lug'at" },
      { href: 'grammar.html', key: 'nav_grammar', label: 'Grammatika' },
      { href: 'listening.html', key: 'nav_listening', label: 'Listening' },
      { href: 'speaking.html', key: 'nav_speaking', label: 'Speaking' },
      { href: 'ielts.html', key: 'nav_ielts', label: 'IELTS' },
      { href: 'leaderboard.html', key: 'nav_leaderboard', label: 'Reyting' }
    ];

    const navLinksHtml = links.map(l => {
      const active = path === l.href ? ' active' : '';
      return `<a href="${base}${l.href}" class="nav-link${active}" data-i18n="${l.key}">${l.label}</a>`;
    }).join('');

    const mobileLinksHtml = links.map(l => {
      const active = path === l.href ? ' active' : '';
      return `<a href="${base}${l.href}" class="nav-link${active}" data-i18n="${l.key}">${l.label}</a>`;
    }).join('') + `
      <a href="${base}dashboard.html" class="nav-link auth-user hidden" data-i18n="nav_dashboard">Kabinet</a>
      <a href="${base}login.html" class="nav-link auth-guest" data-i18n="nav_login">Kirish</a>
      <a href="${base}register.html" class="nav-link auth-guest" data-i18n="nav_register">Ro'yxatdan o'tish</a>
    `;

    const html = `
    <nav class="navbar" id="mainNavbar">
      <div class="container">
        <a href="${base}index.html" class="logo">
          <div class="logo-icon">EM</div>
          <span>EnglishMaster</span>
        </a>

        <div class="nav-links">
          ${navLinksHtml}
        </div>

        <div class="nav-actions">
          <div class="lang-switcher">
            <button class="lang-btn" aria-label="Language" type="button">
              <span class="lang-current">🇺🇿</span>
            </button>
            <div class="lang-dropdown">
              <button class="lang-option" data-lang="uz" type="button">🇺🇿 O'zbek</button>
              <button class="lang-option" data-lang="ru" type="button">🇷🇺 Русский</button>
              <button class="lang-option" data-lang="en" type="button">🇬🇧 English</button>
            </div>
          </div>

          <button class="theme-btn" aria-label="Toggle theme" type="button">
            <span class="theme-icon">🌙</span>
          </button>

          <div class="auth-guest flex gap-1">
            <a href="${base}login.html" class="btn btn-secondary btn-sm" data-i18n="nav_login">Kirish</a>
            <a href="${base}register.html" class="btn btn-primary btn-sm" data-i18n="nav_register">Ro'yxatdan o'tish</a>
          </div>
          <div class="auth-user hidden flex gap-1 items-center">
            <a href="${base}dashboard.html" class="btn btn-primary btn-sm">
              <span data-i18n="nav_dashboard">Kabinet</span>
            </a>
          </div>

          <button class="mobile-toggle" aria-label="Menu" type="button">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </nav>

    <div class="mobile-menu" id="mobileMenu">
      ${mobileLinksHtml}
    </div>
    `;

    // Insert at start of body
    const existing = document.getElementById('mainNavbar');
    if (existing) {
      // Replace old navbar + mobile menu if present
      const oldMobile = document.querySelector('.mobile-menu');
      existing.outerHTML = html;
      if (oldMobile && !document.getElementById('mobileMenu')) {
        // already included in html
      }
    } else {
      // Remove any old static navbar
      document.querySelectorAll('.navbar').forEach(n => n.remove());
      document.querySelectorAll('.mobile-menu').forEach(m => m.remove());
      document.body.insertAdjacentHTML('afterbegin', html);
    }

    // Re-bind events after inject
    this.bindEvents();
  },

  bindEvents() {
    // Theme
    if (typeof ThemeManager !== 'undefined') {
      ThemeManager.bindEvents();
      ThemeManager.updateIcon(document.documentElement.getAttribute('data-theme') || 'light');
    }

    // i18n
    if (typeof I18n !== 'undefined') {
      I18n.bindEvents();
      I18n.applyTranslations();
      I18n.updateLangSwitcher();
    }

    // Auth UI
    if (typeof App !== 'undefined') {
      App.checkAuthUI();
      App.initNavbar();
      App.initMobileMenu();
    } else {
      // Fallback mobile menu
      const toggle = document.querySelector('.mobile-toggle');
      const menu = document.querySelector('.mobile-menu');
      if (toggle && menu) {
        toggle.addEventListener('click', () => menu.classList.toggle('show'));
        menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('show')));
      }
    }
  }
};

// Run after all scripts loaded
function initNavbar() {
  Navbar.render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure theme.js / i18n.js / auth.js have executed
    setTimeout(initNavbar, 0);
  });
} else {
  setTimeout(initNavbar, 0);
}