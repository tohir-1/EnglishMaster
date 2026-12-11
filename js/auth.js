/**
 * EnglishMaster — Authentication (LocalStorage + Firebase-ready)
 * For production: replace with Firebase Auth
 */

const Auth = {
  STORAGE_KEY: 'em_users',
  SESSION_KEY: 'em_session',
  PROGRESS_KEY: 'em_progress',

  // Get all registered users
  getUsers() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  },

  saveUsers(users) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
  },

  // Current session
  getCurrentUser() {
    try {
      const session = JSON.parse(localStorage.getItem(this.SESSION_KEY));
      if (!session) return null;
      // Re-validate against users
      const users = this.getUsers();
      const user = users.find(u => u.id === session.id);
      return user || null;
    } catch {
      return null;
    }
  },

  setSession(user) {
    const session = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      username: user.username,
      level: user.level || 'A1',
      xp: user.xp || 0,
      avatar: user.avatar || null,
      role: user.role || 'user'
    };
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
  },

  clearSession() {
    localStorage.removeItem(this.SESSION_KEY);
  },

  // Register
  register({ email, password, fullName, username }) {
    const users = this.getUsers();

    if (users.find(u => u.email === email.toLowerCase())) {
      return { success: false, error: 'Bu email allaqachon ro\'yxatdan o\'tgan' };
    }
    if (users.find(u => u.username === username.toLowerCase())) {
      return { success: false, error: 'Bu username band' };
    }
    if (password.length < 6) {
      return { success: false, error: 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak' };
    }

    const newUser = {
      id: 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      email: email.toLowerCase(),
      password: this.hash(password), // simple hash for demo
      displayName: fullName,
      username: username.toLowerCase(),
      avatar: null,
      level: 'A1',
      xp: 0,
      streak: 0,
      lastActive: new Date().toISOString(),
      role: 'user',
      createdAt: new Date().toISOString(),
      onboardingDone: false,
      goals: [],
      dailyGoalMinutes: 30
    };

    users.push(newUser);
    this.saveUsers(users);
    this.setSession(newUser);
    this.initProgress(newUser.id);

    return { success: true, user: newUser };
  },

  // Login
  login({ email, password }) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email.toLowerCase());

    if (!user) {
      return { success: false, error: 'Email yoki parol noto\'g\'ri' };
    }
    if (user.password !== this.hash(password)) {
      return { success: false, error: 'Email yoki parol noto\'g\'ri' };
    }

    user.lastActive = new Date().toISOString();
    this.saveUsers(users);
    this.setSession(user);

    return { success: true, user };
  },

  // Logout
  logout() {
    this.clearSession();
    window.location.href = 'index.html';
  },

  // Simple hash (demo only — use Firebase in production)
  hash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return 'h_' + Math.abs(hash).toString(36);
  },

  // Progress helpers
  initProgress(userId) {
    const all = this.getAllProgress();
    if (!all[userId]) {
      all[userId] = {
        completedLessons: [],
        vocabulary: { learned: [], favorites: [], unknown: [] },
        grammar: { completed: [] },
        listening: { completed: [] },
        speaking: { completed: [] },
        reading: { completed: [] },
        writing: { drafts: [] },
        quizzes: [],
        dailyChallenges: {},
        achievements: [],
        xpHistory: [],
        streak: 0,
        longestStreak: 0,
        lastStudyDate: null
      };
      localStorage.setItem(this.PROGRESS_KEY, JSON.stringify(all));
    }
  },

  getAllProgress() {
    try {
      return JSON.parse(localStorage.getItem(this.PROGRESS_KEY)) || {};
    } catch {
      return {};
    }
  },

  getProgress(userId) {
    const all = this.getAllProgress();
    return all[userId] || null;
  },

  saveProgress(userId, progress) {
    const all = this.getAllProgress();
    all[userId] = progress;
    localStorage.setItem(this.PROGRESS_KEY, JSON.stringify(all));
  },

  // Add XP
  addXP(amount, reason = '') {
    const user = this.getCurrentUser();
    if (!user) return;

    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx === -1) return;

    users[idx].xp = (users[idx].xp || 0) + amount;
    this.saveUsers(users);
    this.setSession(users[idx]);

    // Track history
    const progress = this.getProgress(user.id);
    if (progress) {
      progress.xpHistory = progress.xpHistory || [];
      progress.xpHistory.push({ amount, reason, date: new Date().toISOString() });
      this.saveProgress(user.id, progress);
    }

    return users[idx].xp;
  },

  // Update streak
  updateStreak() {
    const user = this.getCurrentUser();
    if (!user) return 0;

    const progress = this.getProgress(user.id);
    if (!progress) return 0;

    const today = new Date().toISOString().slice(0, 10);
    const last = progress.lastStudyDate;

    if (last === today) return progress.streak;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    if (last === yesterdayStr) {
      progress.streak = (progress.streak || 0) + 1;
    } else {
      progress.streak = 1;
    }

    if (progress.streak > (progress.longestStreak || 0)) {
      progress.longestStreak = progress.streak;
    }

    progress.lastStudyDate = today;
    this.saveProgress(user.id, progress);

    // Sync to user
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      users[idx].streak = progress.streak;
      this.saveUsers(users);
      this.setSession(users[idx]);
    }

    return progress.streak;
  },

  // Require auth for protected pages
  requireAuth(redirect = 'login.html') {
    if (!this.getCurrentUser()) {
      window.location.href = redirect;
      return false;
    }
    return true;
  },

  // Check admin
  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === 'admin';
  },

  // Create demo admin if not exists
  ensureDemoAdmin() {
    const users = this.getUsers();
    if (!users.find(u => u.email === 'admin@englishmaster.uz')) {
      users.push({
        id: 'admin_demo',
        email: 'admin@englishmaster.uz',
        password: this.hash('admin123'),
        displayName: 'Admin',
        username: 'admin',
        avatar: null,
        level: 'C2',
        xp: 9999,
        streak: 30,
        role: 'admin',
        createdAt: new Date().toISOString(),
        onboardingDone: true
      });
      this.saveUsers(users);
      this.initProgress('admin_demo');
    }
  }
};

// Ensure demo admin on load
document.addEventListener('DOMContentLoaded', () => {
  Auth.ensureDemoAdmin();
});