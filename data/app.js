document.addEventListener('DOMContentLoaded', () => {
  const screens = {
    home: document.getElementById('home-screen'),
    config: document.getElementById('config-screen'),
    quiz: document.getElementById('quiz-screen'),
    results: document.getElementById('results-screen')
  };
  const buttons = {
    startConfig: document.getElementById('start-config-btn'),
    backHome: document.getElementById('back-home-btn'),
    startQuiz: document.getElementById('start-quiz-btn'),
    prev: document.getElementById('prev-btn'),
    next: document.getElementById('next-btn'),
    replay: document.getElementById('replay-btn'),
    quit: document.getElementById('quit-btn'),
    skip: document.getElementById('skip-btn')
  };
  const containers = {
    themes: document.getElementById('themes-container'),
    levels: document.getElementById('level-container'),
    length: document.getElementById('length-container'),
    questionText: document.getElementById('question-text'),
    options: document.getElementById('options-container'),
    wrongAnswers: document.getElementById('wrong-answers-container'),
    themeScores: document.getElementById('theme-scores-container')
  };
  const indicators = {
    loading: document.getElementById('loading-status'),
    configStatus: document.getElementById('config-status'),
    progress: document.getElementById('progress-indicator'),
    progressBar: document.getElementById('progress-bar'),
    questionNumber: document.getElementById('question-number'),
    questionHeading: document.getElementById('question-heading'),
    answerHelp: document.getElementById('answer-help'),
    timer: document.getElementById('timer'),
    finalScore: document.getElementById('final-score'),
    totalTime: document.getElementById('total-time'),
    theme: document.getElementById('question-theme'),
    level: document.getElementById('question-level')
  };

  let allQuestions = [];
  let currentQuizQuestions = [];
  let currentQuestionIndex = 0;
  let userAnswers = {};
  let timerInterval;
  let secondsElapsed = 0;
  let skippedCount = 0;

  const THEMES = ['Bases de données', 'HTML', 'CSS', 'JavaScript', 'PHP'];
  const LEVELS = ['mixte', 'debutant', 'intermediaire', 'avance'];
  const LEVEL_LABELS = {
    mixte: 'Mixte',
    debutant: 'Débutant',
    intermediaire: 'Intermédiaire',
    avance: 'Avancé'
  };
  const QUIZ_LENGTHS = { courte: 20, moyenne: 40, longue: 60 };
  const LENGTH_LABELS = {
    courte: 'Courte',
    moyenne: 'Moyenne',
    longue: 'Longue'
  };
  const THEME_FILES = {
    'Bases de données': 'bases_de_donnees.json',
    HTML: 'html.json',
    CSS: 'css.json',
    JavaScript: 'javascript.json',
    PHP: 'php.json'
  };

  const escapeHTML = (value) => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

  const escapeAttribute = (value) => escapeHTML(value)
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const formatInlineCode = (text) => escapeHTML(text)
    .replace(/`([^`]+?)`/g, '<code>$1</code>');

  const themeToPrismLanguage = (theme) => ({
    HTML: 'markup',
    CSS: 'css',
    JavaScript: 'javascript',
    PHP: 'php',
    'Bases de données': 'sql'
  })[theme] || 'markup';

  const formatTextForDisplay = (text, theme) => {
    if (!text) return '';

    return String(text).split('```').map((part, index) => {
      if (index % 2 === 1) {
        const languageMatch = part.match(/^([a-zA-Z]+)\n/);
        const declaredLanguage = languageMatch ? languageMatch[1].toLowerCase() : '';
        const languageAliases = { html: 'markup', js: 'javascript' };
        const language = languageAliases[declaredLanguage] || declaredLanguage || themeToPrismLanguage(theme);
        const code = part.replace(/^[a-zA-Z]+\n/, '').trim();
        return `<pre class="language-${language}"><code class="language-${language}">${escapeHTML(code)}</code></pre>`;
      }

      return part
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph) => `<p>${formatInlineCode(paragraph).replaceAll('\n', '<br>')}</p>`)
        .join('');
    }).join('');
  };

  const formatInlineForDisplay = (text) => formatInlineCode(String(text || ''));

  const highlightCode = () => {
    if (window.Prism) window.Prism.highlightAllUnder(document);
  };

  const showScreen = (screenName, moveFocus = true) => {
    Object.entries(screens).forEach(([name, screen]) => {
      screen.hidden = name !== screenName;
    });
    document.body.classList.toggle('quiz-active', screenName === 'quiz');

    if (moveFocus) {
      const heading = screens[screenName].querySelector('h1, h2');
      if (heading) heading.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const loadAllQuestions = async () => {
    buttons.startConfig.disabled = true;

    try {
      const responses = await Promise.all(
        Object.values(THEME_FILES).map((file) => fetch(`./data/${file}`))
      );

      for (const response of responses) {
        if (!response.ok) throw new Error(`HTTP ${response.status} pour ${response.url}`);
      }

      const dataArrays = await Promise.all(responses.map((response) => response.json()));
      const loadedQuestions = dataArrays.flat();

      const seenIds = new Set();
      allQuestions = loadedQuestions.filter((question) => {
        if (seenIds.has(question.id)) return false;
        seenIds.add(question.id);
        return true;
      });

      if (allQuestions.length === 0) throw new Error('Banque de questions vide');

      populateConfigScreen();
      indicators.loading.textContent = 'Le quiz est prêt.';
      indicators.loading.classList.remove('is-error');
      buttons.startConfig.disabled = false;
    } catch (error) {
      console.error('Erreur de chargement des questions :', error);
      indicators.loading.textContent = 'Impossible de charger les questions. Vérifiez que la page est ouverte depuis votre serveur local, puis rechargez-la.';
      indicators.loading.classList.add('is-error');
      containers.themes.innerHTML = '<p class="status-text is-error">Les questions n’ont pas pu être chargées.</p>';
    }
  };

  const populateConfigScreen = () => {
    containers.themes.innerHTML = THEMES.map((theme) => {
      const count = allQuestions.filter((question) => question.theme === theme).length;
      return `
        <label class="choice-card">
          <input type="checkbox" name="theme" value="${escapeAttribute(theme)}">
          <span>${escapeHTML(theme)}<small>${count} questions</small></span>
        </label>`;
    }).join('');

    containers.levels.innerHTML = LEVELS.map((level, index) => `
      <label class="choice-card">
        <input type="radio" name="level" value="${level}" required ${index === 0 ? 'checked' : ''}>
        <span>${LEVEL_LABELS[level]}</span>
      </label>`).join('');

    containers.length.innerHTML = Object.keys(QUIZ_LENGTHS).map((key, index) => `
      <label class="choice-card">
        <input type="radio" name="length" value="${key}" required ${index === 0 ? 'checked' : ''}>
        <span>${LENGTH_LABELS[key]}<small>${QUIZ_LENGTHS[key]} questions</small></span>
      </label>`).join('');

    validateConfig();
  };

  const validateConfig = () => {
    const selectedCount = document.querySelectorAll('input[name="theme"]:checked').length;
    buttons.startQuiz.disabled = selectedCount === 0;
    indicators.configStatus.textContent = selectedCount === 0
      ? 'Choisissez au moins un thème pour démarrer.'
      : `${selectedCount} thème${selectedCount > 1 ? 's' : ''} sélectionné${selectedCount > 1 ? 's' : ''}.`;
    indicators.configStatus.classList.remove('is-error');
  };

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const startQuiz = () => {
    const selectedThemes = Array.from(document.querySelectorAll('input[name="theme"]:checked'))
      .map((checkbox) => checkbox.value);
    const selectedLevel = document.querySelector('input[name="level"]:checked').value;
    const desiredLength = QUIZ_LENGTHS[document.querySelector('input[name="length"]:checked').value];
    let finalQuestions = [];

    if (selectedLevel === 'mixte') {
      const proportions = { debutant: 0.5, intermediaire: 0.3, avance: 0.2 };
      const byLevel = {
        debutant: shuffleArray(allQuestions.filter((q) => q.niveau === 'debutant' && selectedThemes.includes(q.theme))),
        intermediaire: shuffleArray(allQuestions.filter((q) => q.niveau === 'intermediaire' && selectedThemes.includes(q.theme))),
        avance: shuffleArray(allQuestions.filter((q) => q.niveau === 'avance' && selectedThemes.includes(q.theme)))
      };
      const beginnerCount = Math.round(desiredLength * proportions.debutant);
      const intermediateCount = Math.round(desiredLength * proportions.intermediaire);
      finalQuestions.push(
        ...byLevel.debutant.slice(0, beginnerCount),
        ...byLevel.intermediaire.slice(0, intermediateCount),
        ...byLevel.avance.slice(0, desiredLength - beginnerCount - intermediateCount)
      );
    } else {
      const pool = allQuestions.filter((q) => q.niveau === selectedLevel && selectedThemes.includes(q.theme));
      const byTheme = {};
      selectedThemes.forEach((theme) => {
        byTheme[theme] = shuffleArray(pool.filter((q) => q.theme === theme));
      });

      for (let i = 0; finalQuestions.length < desiredLength; i += 1) {
        let added = false;
        selectedThemes.forEach((theme) => {
          if (byTheme[theme][i] && finalQuestions.length < desiredLength) {
            finalQuestions.push(byTheme[theme][i]);
            added = true;
          }
        });
        if (!added) break;
      }
    }

    if (finalQuestions.length === 0) {
      indicators.configStatus.textContent = 'Aucune question ne correspond à cette configuration.';
      indicators.configStatus.classList.add('is-error');
      return;
    }

    currentQuizQuestions = shuffleArray(finalQuestions);
    currentQuestionIndex = 0;
    userAnswers = {};
    secondsElapsed = 0;
    skippedCount = 0;
    indicators.timer.textContent = '00:00';
    showScreen('quiz', false);
    displayQuestion();
    startTimer();
  };

  const displayQuestion = () => {
    const question = currentQuizQuestions[currentQuestionIndex];
    const savedAnswer = userAnswers[question.id];

    indicators.theme.textContent = question.theme;
    indicators.level.textContent = LEVEL_LABELS[question.niveau] || question.niveau;
    indicators.questionHeading.textContent = `Question ${currentQuestionIndex + 1} sur ${currentQuizQuestions.length}`;
    containers.questionText.innerHTML = formatTextForDisplay(question.question, question.theme);

    if (question.type === 'choix_simple') {
      indicators.answerHelp.textContent = 'Choisissez une réponse.';
    } else if (question.type === 'choix_multiple') {
      indicators.answerHelp.textContent = 'Choisissez toutes les réponses correctes.';
    } else {
      indicators.answerHelp.textContent = 'Écrivez votre réponse dans le champ ci-dessous.';
    }

    if (question.type === 'choix_simple' || question.type === 'choix_multiple') {
      containers.options.innerHTML = question.options.map((option) => {
        const isChecked = savedAnswer && savedAnswer.includes(option);
        const inputType = question.type === 'choix_simple' ? 'radio' : 'checkbox';
        return `
          <label class="option-card">
            <input type="${inputType}" name="option" value="${escapeAttribute(option)}" ${isChecked ? 'checked' : ''}>
            <span>${formatInlineForDisplay(option)}</span>
          </label>`;
      }).join('');
    } else {
      containers.options.innerHTML = `
        <label class="visually-hidden" for="free-answer">Votre réponse</label>
        <input id="free-answer" class="answer-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Votre réponse" value="${savedAnswer ? escapeAttribute(savedAnswer[0]) : ''}">`;
    }

    updateNavigation();
    highlightCode();
    indicators.questionHeading.focus({ preventScroll: true });
  };

  const updateNavigation = () => {
    const total = currentQuizQuestions.length;
    const current = currentQuestionIndex + 1;

    buttons.prev.disabled = currentQuestionIndex === 0;
    buttons.skip.hidden = total - currentQuestionIndex <= skippedCount + 1;
    buttons.next.textContent = currentQuestionIndex === total - 1 ? 'Terminer' : 'Suivant';
    indicators.progress.textContent = `Question ${current} / ${total}`;
    indicators.questionNumber.textContent = String(current).padStart(2, '0');
    indicators.progressBar.style.width = `${(current / total) * 100}%`;
  };

  const saveAnswer = () => {
    const question = currentQuizQuestions[currentQuestionIndex];
    let answer = [];

    if (question.type === 'choix_simple') {
      const selected = document.querySelector('input[name="option"]:checked');
      answer = selected ? [selected.value] : [];
    } else if (question.type === 'choix_multiple') {
      answer = Array.from(document.querySelectorAll('input[name="option"]:checked'))
        .map((checkbox) => checkbox.value);
    } else {
      const input = document.getElementById('free-answer');
      answer = input && input.value.trim() !== '' ? [input.value.trim()] : [];
    }

    if (answer.length > 0) userAnswers[question.id] = answer;
    else delete userAnswers[question.id];
  };

  const nextQuestion = () => {
    saveAnswer();
    if (currentQuestionIndex < currentQuizQuestions.length - 1) {
      currentQuestionIndex += 1;
      displayQuestion();
    } else {
      showResults();
    }
  };

  const prevQuestion = () => {
    saveAnswer();
    if (currentQuestionIndex > 0) {
      currentQuestionIndex -= 1;
      displayQuestion();
    }
  };

  const skipQuestion = () => {
    saveAnswer();
    currentQuizQuestions.push(currentQuizQuestions.splice(currentQuestionIndex, 1)[0]);
    skippedCount += 1;
    displayQuestion();
  };

  const formatDuration = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const startTimer = () => {
    stopTimer();
    timerInterval = setInterval(() => {
      secondsElapsed += 1;
      indicators.timer.textContent = formatDuration(secondsElapsed);
    }, 1000);
  };

  const stopTimer = () => clearInterval(timerInterval);

  const questionIsCorrect = (question, userAnswer) => {
    const correctAnswer = question.reponse;

    if (question.type === 'zone_saisie' || question.type === 'saisie_libre') {
      if (userAnswer.length === 0) return false;
      const normalize = (value) => value
        .replace(/^`|`$/g, '')
        .replace(/\s/g, '')
        .replace(/;$/, '')
        .toLowerCase();
      const userClean = normalize(userAnswer[0]);
      return correctAnswer.some((correct) => normalize(correct) === userClean);
    }

    if (userAnswer.length !== correctAnswer.length) return false;
    return [...userAnswer].sort().join(',') === [...correctAnswer].sort().join(',');
  };

  const showResults = () => {
    stopTimer();
    let score = 0;
    const themeScores = {};
    const wrongAnswers = [];

    currentQuizQuestions.forEach((question) => {
      if (!themeScores[question.theme]) {
        themeScores[question.theme] = { correct: 0, total: 0 };
      }

      const userAnswer = userAnswers[question.id] || [];
      const isCorrect = questionIsCorrect(question, userAnswer);
      themeScores[question.theme].total += 1;

      if (isCorrect) {
        score += 1;
        themeScores[question.theme].correct += 1;
      } else {
        wrongAnswers.push({ question, userAnswer });
      }
    });

    indicators.finalScore.textContent = `${score} / ${currentQuizQuestions.length}`;
    indicators.totalTime.textContent = `Quiz terminé en ${formatDuration(secondsElapsed)}.`;

    containers.themeScores.innerHTML = '<h3>Score par thème</h3>' + Object.entries(themeScores)
      .filter(([, scores]) => scores.total > 0)
      .map(([theme, scores]) => `
        <div class="theme-score-row">
          <span>${escapeHTML(theme)}</span>
          <strong>${scores.correct} / ${scores.total}</strong>
        </div>`)
      .join('');

    containers.wrongAnswers.innerHTML = '<h3>Erreurs à revoir</h3>' + (wrongAnswers.length === 0
      ? '<p class="no-errors">Aucune erreur. Toutes les réponses sont correctes.</p>'
      : wrongAnswers.map(({ question, userAnswer }) => `
          <article class="wrong-answer">
            <div class="wrong-question">${formatTextForDisplay(question.question, question.theme)}</div>
            <p><span class="answer-label">Votre réponse :</span> ${formatInlineForDisplay(userAnswer.join(', ') || 'Aucune réponse')}</p>
            <p class="correct-answer"><span class="answer-label">Bonne réponse :</span> ${formatInlineForDisplay(question.reponse.join(', '))}</p>
            <p class="explanation">${formatInlineForDisplay(question.explication)}</p>
          </article>`).join(''));

    showScreen('results');
    highlightCode();
  };

  const resetAndShowConfig = () => {
    populateConfigScreen();
    showScreen('config');
  };

  buttons.startConfig.addEventListener('click', () => showScreen('config'));
  buttons.backHome.addEventListener('click', () => showScreen('home'));
  document.getElementById('config-form').addEventListener('submit', (event) => {
    event.preventDefault();
    startQuiz();
  });
  document.getElementById('config-screen').addEventListener('change', validateConfig);
  buttons.next.addEventListener('click', nextQuestion);
  buttons.prev.addEventListener('click', prevQuestion);
  buttons.skip.addEventListener('click', skipQuestion);
  buttons.replay.addEventListener('click', resetAndShowConfig);
  buttons.quit.addEventListener('click', () => {
    populateConfigScreen();
    showScreen('home');
  });

  showScreen('home', false);
  loadAllQuestions();
});
