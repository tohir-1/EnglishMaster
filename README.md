# EnglishMaster — Professional English Learning Platform

**From 0% to C2** — Complete CEFR-based English learning platform.

## 🚀 Quick Start

1. Open `index.html` in a modern browser (Chrome, Firefox, Edge recommended).
2. Or use a local server:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```
3. Demo Admin login:
   - Email: `admin@englishmaster.uz`
   - Password: `admin123`

## ✅ Implemented Features (Frontend)

### Core
- [x] Modern SaaS design (glassmorphism, gradients, animations)
- [x] Dark / Light mode (LocalStorage)
- [x] Multi-language: Uzbek, Russian, English (i18n)
- [x] Responsive (mobile, tablet, desktop)
- [x] Toast notifications
- [x] Modal system

### Authentication
- [x] Register / Login / Logout
- [x] LocalStorage-based auth (Firebase-ready)
- [x] Demo admin account
- [x] Session management
- [x] Protected routes

### Dashboard
- [x] Welcome section, XP, Streak
- [x] Stats cards (level, lessons, words, daily goal)
- [x] Continue learning
- [x] Daily challenges (with XP)
- [x] Word of the day + Speech Synthesis
- [x] Achievements
- [x] Level progress

### Vocabulary
- [x] 20+ real words (expandable JSON)
- [x] Search, filter by level & category
- [x] Flashcards mode
- [x] Quiz mode with scoring
- [x] Audio pronunciation (Web Speech API)
- [x] Favorites (logged-in users)

### Grammar
- [x] 12 major topics
- [x] Formula, examples, positive/negative/question
- [x] Modal detail view
- [x] Practice quiz trigger + XP

### Courses (CEFR)
- [x] A1–C2 level cards
- [x] Progress indicators
- [x] Navigation to learning modules

### Leaderboard
- [x] All-time ranking by XP
- [x] Demo users + real users
- [x] Highlight current user

### Admin Panel
- [x] Protected admin dashboard
- [x] User statistics
- [x] Users table
- [x] Quick actions

## 📁 Structure

```
EnglishMaster/
├── index.html, login.html, register.html, dashboard.html
├── courses.html, vocabulary.html, grammar.html, leaderboard.html
├── admin/dashboard.html
├── css/ (style, responsive, dashboard, admin)
├── js/ (app, auth, theme, i18n, dashboard, vocabulary)
├── data/vocabulary.json
└── README.md
```

## 🔧 Next Steps (Firebase Integration)

1. Create Firebase project
2. Enable Authentication (Email + Google)
3. Create Firestore collections (see master prompt §22)
4. Replace LocalStorage auth with Firebase Auth
5. Write Security Rules
6. Deploy with Firebase Hosting

## 🎨 Design Tokens

- Primary: `#6366F1`
- Secondary: `#8B5CF6`
- Accent: `#06B6D4`
- Fonts: Inter + Plus Jakarta Sans

## 📝 Notes

- AI Speaking / Writing feedback requires a secure backend API (do not put keys in frontend).
- Audio files for Listening can be added to `assets/audio/`.
- Expand `data/vocabulary.json` and add more lesson JSON files gradually.
- All buttons and navigation work. No empty dead ends on core pages.

---
Built with vanilla HTML, CSS, JavaScript. No frameworks.
© 2026 EnglishMaster
```