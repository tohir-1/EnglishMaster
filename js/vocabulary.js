/**
 * EnglishMaster — Vocabulary Module
 */

let allWords = [];
let filteredWords = [];
let currentCardIndex = 0;
let quizIndex = 0;
let quizScore = 0;
let quizWords = [];

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('data/vocabulary.json');
    const data = await res.json();
    allWords = data.words;
    filteredWords = [...allWords];

    // Populate categories
    const catSelect = document.getElementById('categoryFilter');
    data.categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = cat.icon + ' ' + cat.uz;
      catSelect.appendChild(opt);
    });

    renderWords();
    bindFilters();
    bindModes();
  } catch (err) {
    console.error(err);
    document.getElementById('wordGrid').innerHTML = '<p style="text-align:center;color:var(--danger);">Ma\'lumot yuklanmadi</p>';
  }
});

function bindFilters() {
  document.getElementById('vocabSearch').addEventListener('input', applyFilters);
  document.getElementById('levelFilter').addEventListener('change', applyFilters);
  document.getElementById('categoryFilter').addEventListener('change', applyFilters);
}

function applyFilters() {
  const search = document.getElementById('vocabSearch').value.toLowerCase();
  const level = document.getElementById('levelFilter').value;
  const category = document.getElementById('categoryFilter').value;

  filteredWords = allWords.filter(w => {
    const matchSearch = !search || w.word.includes(search) || w.uz.includes(search) || w.ru.includes(search);
    const matchLevel = !level || w.level === level;
    const matchCat = !category || w.category === category;
    return matchSearch && matchLevel && matchCat;
  });

  renderWords();
}

function renderWords() {
  const grid = document.getElementById('wordGrid');
  const lang = I18n.currentLang;

  if (filteredWords.length === 0) {
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:2rem;">So\'z topilmadi</p>';
    document.getElementById('wordCount').textContent = '';
    return;
  }

  grid.innerHTML = filteredWords.map(w => `
    <div class="word-card" data-id="${w.id}">
      <div class="word-header">
        <div>
          <div class="word-text">${w.word}</div>
          <div class="phonetic">${w.phonetic}</div>
        </div>
        <span class="badge badge-primary">${w.level}</span>
      </div>
      <div class="translation">${lang === 'ru' ? w.ru : w.uz}</div>
      <div style="font-size:0.8rem;color:var(--text-muted);">${w.type} • ${w.category}</div>
      <div class="example">"${w.example}"</div>
      <div class="word-actions">
        <button class="btn btn-sm btn-secondary" onclick="event.stopPropagation();speakWord('${w.word}')">🔊</button>
        <button class="btn btn-sm btn-outline" onclick="event.stopPropagation();toggleFavorite(${w.id})">⭐</button>
      </div>
    </div>
  `).join('');

  document.getElementById('wordCount').textContent = `${filteredWords.length} ta so'z`;
}

function speakWord(word) {
  if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = 0.85;
    speechSynthesis.speak(u);
  } else {
    showToast('Speech API qo\'llab-quvvatlanmaydi', 'warning');
  }
}

function toggleFavorite(id) {
  const user = Auth.getCurrentUser();
  if (!user) {
    showToast('Sevimlilarga qo\'shish uchun tizimga kiring', 'info');
    return;
  }
  const progress = Auth.getProgress(user.id);
  if (!progress.vocabulary.favorites) progress.vocabulary.favorites = [];
  const idx = progress.vocabulary.favorites.indexOf(id);
  if (idx >= 0) {
    progress.vocabulary.favorites.splice(idx, 1);
    showToast('Sevimlilardan olib tashlandi', 'info');
  } else {
    progress.vocabulary.favorites.push(id);
    showToast('Sevimlilarga qo\'shildi', 'success');
  }
  Auth.saveProgress(user.id, progress);
}

function bindModes() {
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.dataset.mode;
      document.getElementById('listMode').classList.toggle('hidden', mode !== 'list');
      document.getElementById('flashcardMode').classList.toggle('hidden', mode !== 'flashcards');
      document.getElementById('quizMode').classList.toggle('hidden', mode !== 'quiz');

      if (mode === 'flashcards') {
        currentCardIndex = 0;
        showCard();
      }
      if (mode === 'quiz') {
        startQuiz();
      }
    });
  });
}

function showCard() {
  if (filteredWords.length === 0) return;
  const w = filteredWords[currentCardIndex];
  const lang = I18n.currentLang;
  document.getElementById('fcWord').textContent = w.word;
  document.getElementById('fcPhonetic').textContent = w.phonetic;
  document.getElementById('fcTranslation').textContent = lang === 'ru' ? w.ru : w.uz;
  document.getElementById('fcExample').textContent = w.example;
  document.getElementById('fcCounter').textContent = `${currentCardIndex + 1} / ${filteredWords.length}`;
  document.getElementById('flashcard').classList.remove('flipped');
}

function flipCard() {
  document.getElementById('flashcard').classList.toggle('flipped');
}

function nextCard() {
  currentCardIndex = (currentCardIndex + 1) % filteredWords.length;
  showCard();
}

function prevCard() {
  currentCardIndex = (currentCardIndex - 1 + filteredWords.length) % filteredWords.length;
  showCard();
}

function playCurrentWord() {
  if (filteredWords[currentCardIndex]) {
    speakWord(filteredWords[currentCardIndex].word);
  }
}

function startQuiz() {
  quizWords = [...filteredWords].sort(() => Math.random() - 0.5).slice(0, Math.min(10, filteredWords.length));
  quizIndex = 0;
  quizScore = 0;
  showQuizQuestion();
}

function showQuizQuestion() {
  if (quizIndex >= quizWords.length) {
    document.getElementById('quizQuestion').textContent = `Natija: ${quizScore} / ${quizWords.length}`;
    document.getElementById('quizOptions').innerHTML = '';
    document.getElementById('quizResult').innerHTML = quizScore >= quizWords.length * 0.7
      ? '<span style="color:var(--success);font-weight:700;">Ajoyib! 🎉</span>'
      : '<span style="color:var(--warning);">Yana bir bor urinib ko\'ring</span>';
    document.getElementById('nextQuizBtn').style.display = 'none';

    if (Auth.getCurrentUser()) {
      Auth.addXP(quizScore * 5, 'Vocabulary quiz');
    }
    return;
  }

  const correct = quizWords[quizIndex];
  const lang = I18n.currentLang;
  const question = correct.word;
  document.getElementById('quizQuestion').textContent = `"${question}" so'zining tarjimasi qaysi?`;

  // Options
  let options = [lang === 'ru' ? correct.ru : correct.uz];
  const others = allWords.filter(w => w.id !== correct.id).sort(() => Math.random() - 0.5).slice(0, 3);
  others.forEach(o => options.push(lang === 'ru' ? o.ru : o.uz));
  options = options.sort(() => Math.random() - 0.5);

  document.getElementById('quizOptions').innerHTML = options.map(opt =>
    `<button class="btn btn-secondary w-full" onclick="answerQuiz('${opt.replace(/'/g, "\\'")}', '${(lang === 'ru' ? correct.ru : correct.uz).replace(/'/g, "\\'")}')">${opt}</button>`
  ).join('');
  document.getElementById('quizResult').innerHTML = '';
  document.getElementById('nextQuizBtn').style.display = 'none';
}

function answerQuiz(selected, correct) {
  const result = document.getElementById('quizResult');
  if (selected === correct) {
    quizScore++;
    result.innerHTML = '<span style="color:var(--success);font-weight:700;">✓ To\'g\'ri!</span>';
  } else {
    result.innerHTML = `<span style="color:var(--danger);font-weight:700;">✕ Noto'g'ri. Javob: ${correct}</span>`;
  }
  document.querySelectorAll('#quizOptions button').forEach(b => b.disabled = true);
  document.getElementById('nextQuizBtn').style.display = 'inline-flex';
}

function nextQuizQuestion() {
  quizIndex++;
  showQuizQuestion();
}