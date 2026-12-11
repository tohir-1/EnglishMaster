/**
 * EnglishMaster — Main Application
 */

const App = {
  init() {
    this.initNavbar();
    this.initMobileMenu();
    this.initToasts();
    this.checkAuthUI();
    this.initScrollEffects();
  },

  initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
  },

  initMobileMenu() {
    const toggle = document.querySelector('.mobile-toggle');
    const menu = document.querySelector('.mobile-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      menu.classList.toggle('show');
      toggle.classList.toggle('active');
    });

    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => menu.classList.remove('show'));
    });
  },

  initToasts() {
    if (!document.querySelector('.toast-container')) {
      const container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
  },

  showToast(message, type = 'info', duration = 3500) {
    const container = document.querySelector('.toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    toast.innerHTML = `<span style="font-size:1.2rem">${icons[type] || 'ℹ'}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  checkAuthUI() {
    const user = Auth.getCurrentUser();
    const authBtns = document.querySelectorAll('.auth-guest');
    const userBtns = document.querySelectorAll('.auth-user');
    const userNameEls = document.querySelectorAll('.user-display-name');

    if (user) {
      authBtns.forEach(el => el.classList.add('hidden'));
      userBtns.forEach(el => el.classList.remove('hidden'));
      userNameEls.forEach(el => el.textContent = user.displayName || user.username || 'User');
    } else {
      authBtns.forEach(el => el.classList.remove('hidden'));
      userBtns.forEach(el => el.classList.add('hidden'));
    }
  },

  initScrollEffects() {
    // Smooth reveal on scroll (simple)
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.feature-card, .level-card, .card').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      observer.observe(el);
    });
  },

  // Utility: format number
  formatNumber(n) {
    return new Intl.NumberFormat().format(n);
  },

  // Utility: get today's date key
  getTodayKey() {
    return new Date().toISOString().slice(0, 10);
  }
};

// Global toast helper
function showToast(msg, type) {
  App.showToast(msg, type);
}

document.addEventListener('DOMContentLoaded', () => App.init());