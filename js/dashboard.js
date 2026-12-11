/**
 * EnglishMaster — Dashboard Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireAuth()) return;

  const user = Auth.getCurrentUser();
  const progress = Auth.getProgress(user.id);

  // Update UI
  document.getElementById('userName').textContent = user.displayName || user.username;
  document.getElementById('userXP').textContent = `⭐ ${user.xp || 0} XP`;
  document.getElementById('userStreak').textContent = `🔥 ${user.streak || progress?.streak || 0}`;
  document.getElementById('statLevel').textContent = user.level || 'A1';
  document.getElementById('statLessons').textContent = progress?.completedLessons?.length || 0;
  document.getElementById('statWords').textContent = progress?.vocabulary?.learned?.length || 0;

  // Daily goal mock
  const goalPercent = Math.min(100, ((progress?.xpHistory?.filter(x => x.date?.startsWith(App.getTodayKey())).length || 0) * 20));
  document.getElementById('statGoal').textContent = goalPercent + '%';

  // Update streak on visit
  Auth.updateStreak();

  // Mobile sidebar
  const toggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');

  if (window.innerWidth <= 992) {
    toggle.style.display = 'inline-flex';
  }

  toggle?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
  });

  overlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  });

  // Load daily challenges state
  loadChallengeState();
});

function toggleChallenge(el) {
  const id = el.dataset.id;
  const key = 'em_challenge_' + App.getTodayKey();
  let state = JSON.parse(localStorage.getItem(key) || '{}');

  if (el.classList.contains('done')) {
    el.classList.remove('done');
    el.textContent = '';
    state[id] = false;
  } else {
    el.classList.add('done');
    el.textContent = '✓';
    state[id] = true;
    Auth.addXP(25, 'Daily challenge: ' + id);
    showToast('+25 XP — Challenge bajarildi!', 'success');
    // Refresh XP display
    const user = Auth.getCurrentUser();
    document.getElementById('userXP').textContent = `⭐ ${user.xp} XP`;
  }

  localStorage.setItem(key, JSON.stringify(state));
}

function loadChallengeState() {
  const key = 'em_challenge_' + App.getTodayKey();
  const state = JSON.parse(localStorage.getItem(key) || '{}');
  document.querySelectorAll('.challenge-check').forEach(el => {
    if (state[el.dataset.id]) {
      el.classList.add('done');
      el.textContent = '✓';
    }
  });
}

function playWordAudio() {
  const word = document.getElementById('wotdWord').textContent;
  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    speechSynthesis.speak(utter);
  } else {
    showToast('Brauzeringiz speech synthesis ni qo\'llab-quvvatlamaydi', 'warning');
  }
}