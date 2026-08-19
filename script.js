'use strict';

/* ---------- Estado global de la app ---------- */
const state = {
  questions: [],
  currentIndex: 0,
  score: 0,
  answered: false,
};

const HIGH_SCORE_KEY = 'trivia_high_score';

/* ---------- Referencias a elementos del DOM ---------- */
const screens = {
  config: document.getElementById('screen-config'),
  loading: document.getElementById('screen-loading'),
  error: document.getElementById('screen-error'),
  quiz: document.getElementById('screen-quiz'),
  results: document.getElementById('screen-results'),
};

const el = {
  amount: document.getElementById('amount'),
  difficulty: document.getElementById('difficulty'),
  category: document.getElementById('category'),
  highScoreValue: document.getElementById('high-score-value'),
  btnStart: document.getElementById('btn-start'),
  btnRetry: document.getElementById('btn-retry'),
  btnBackConfig: document.getElementById('btn-back-config'),
  errorMessage: document.getElementById('error-message'),
  progressText: document.getElementById('progress-text'),
  scoreText: document.getElementById('score-text'),
  progressBarFill: document.getElementById('progress-bar-fill'),
  questionCategory: document.getElementById('question-category'),
  questionDifficulty: document.getElementById('question-difficulty'),
  questionText: document.getElementById('question-text'),
  optionsList: document.getElementById('options-list'),
  btnNext: document.getElementById('btn-next'),
  resultScore: document.getElementById('result-score'),
  resultPercent: document.getElementById('result-percent'),
  resultHighscore: document.getElementById('result-highscore'),
  btnPlayAgain: document.getElementById('btn-play-again'),
};

/* ---------- Utilidades ---------- */

// Decodifica entidades HTML (ej "&quot;", "&#039;") de forma segura.
// Se parsea en un documento aislado (DOMParser) y solo se extrae el texto
// plano resultante; nunca se inserta el string crudo con innerHTML en el DOM real.
function decodeHTML(rawString) {
  const doc = new DOMParser().parseFromString(rawString, 'text/html');
  return doc.documentElement.textContent;
}

// Mezcla un array in-place (Fisher-Yates)
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.add('hidden'));
  screens[name].classList.remove('hidden');
}

function getHighScore() {
  const raw = localStorage.getItem(HIGH_SCORE_KEY);
  const value = raw ? parseInt(raw, 10) : 0;
  return Number.isNaN(value) ? 0 : value;
}

function setHighScoreIfBeaten(score) {
  const current = getHighScore();
  if (score > current) {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
    return score;
  }
  return current;
}

function renderHighScore() {
  el.highScoreValue.textContent = String(getHighScore());
}

/* ---------- Construcción de la URL de la API y fetch ---------- */

function buildApiUrl() {
  const amount = el.amount.value;
  const difficulty = el.difficulty.value;
  const category = el.category.value;

  const params = new URLSearchParams();
  params.set('amount', amount);
  params.set('type', 'multiple');

  if (difficulty !== 'any') {
    params.set('difficulty', difficulty);
  }
  if (category !== '0') {
    params.set('category', category);
  }

  return `https://opentdb.com/api.php?${params.toString()}`;
}

async function fetchQuestions() {
  const url = buildApiUrl();
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error de red (HTTP ${response.status})`);
  }

  const data = await response.json();

  // response_code: 0 = OK, 1 = sin resultados, 2 = parámetro inválido, etc.
  if (data.response_code !== 0 || !Array.isArray(data.results) || data.results.length === 0) {
    throw new Error('No se encontraron preguntas para esta configuración. Prueba con otros filtros.');
  }

  return data.results.map((item) => {
    const incorrect = item.incorrect_answers.map(decodeHTML);
    const correct = decodeHTML(item.correct_answer);
    const options = shuffleArray([...incorrect, correct]);

    return {
      question: decodeHTML(item.question),
      category: decodeHTML(item.category),
      difficulty: item.difficulty,
      correctAnswer: correct,
      options,
    };
  });
}

/* ---------- Flujo principal ---------- */

async function startQuiz() {
  showScreen('loading');

  try {
    const questions = await fetchQuestions();
    state.questions = questions;
    state.currentIndex = 0;
    state.score = 0;
    showScreen('quiz');
    renderQuestion();
  } catch (err) {
    const message = err instanceof TypeError
      ? 'No se pudo conectar con el servidor. Revisa tu conexión a internet.'
      : err.message || 'Ocurrió un error inesperado al cargar las preguntas.';
    el.errorMessage.textContent = message;
    showScreen('error');
  }
}

function renderQuestion() {
  const total = state.questions.length;
  const q = state.questions[state.currentIndex];
  state.answered = false;

  el.progressText.textContent = `Pregunta ${state.currentIndex + 1} de ${total}`;
  el.scoreText.textContent = `Puntaje: ${state.score}`;
  el.progressBarFill.style.width = `${(state.currentIndex / total) * 100}%`;

  el.questionCategory.textContent = q.category;
  el.questionDifficulty.textContent = q.difficulty;
  el.questionText.textContent = q.question;

  el.optionsList.innerHTML = '';
  q.options.forEach((optionText) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    btn.textContent = optionText; // texto plano, sin innerHTML crudo
    btn.addEventListener('click', () => selectAnswer(btn, optionText));
    el.optionsList.appendChild(btn);
  });

  el.btnNext.classList.add('hidden');
}

function selectAnswer(selectedBtn, selectedText) {
  if (state.answered) return;
  state.answered = true;

  const q = state.questions[state.currentIndex];
  const isCorrect = selectedText === q.correctAnswer;

  if (isCorrect) {
    state.score += 1;
  }

  // Feedback visual: deshabilitar todas y resaltar correcta/incorrecta
  Array.from(el.optionsList.children).forEach((btn) => {
    btn.disabled = true;
    if (btn.textContent === q.correctAnswer) {
      btn.classList.add('correct');
    } else if (btn === selectedBtn && !isCorrect) {
      btn.classList.add('incorrect');
    }
  });

  el.scoreText.textContent = `Puntaje: ${state.score}`;
  el.btnNext.classList.remove('hidden');
}

function nextQuestion() {
  const total = state.questions.length;

  if (state.currentIndex < total - 1) {
    state.currentIndex += 1;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  const total = state.questions.length;
  const percent = total > 0 ? Math.round((state.score / total) * 100) : 0;
  const bestScore = setHighScoreIfBeaten(state.score);
  const isNewRecord = state.score === bestScore && state.score > 0;

  el.progressBarFill.style.width = '100%';
  el.resultScore.textContent = `${state.score} / ${total}`;
  el.resultPercent.textContent = `${percent}% de aciertos`;
  el.resultHighscore.textContent = isNewRecord
    ? `¡Nuevo récord! 🏆 ${bestScore}`
    : `Mejor puntaje: ${bestScore}`;

  showScreen('results');
}

function resetToConfig() {
  renderHighScore();
  showScreen('config');
}

/* ---------- Listeners ---------- */
el.btnStart.addEventListener('click', startQuiz);
el.btnRetry.addEventListener('click', startQuiz);
el.btnBackConfig.addEventListener('click', resetToConfig);
el.btnNext.addEventListener('click', nextQuestion);
el.btnPlayAgain.addEventListener('click', resetToConfig);

/* ---------- Inicio ---------- */
renderHighScore();
showScreen('config');
