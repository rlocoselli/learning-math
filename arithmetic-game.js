// A self-contained, ten-question arithmetic challenge.
(() => {
  const copy = {
    en: { eyebrow: 'QUICK CHALLENGE', title: 'Arithmetic sprint', description: 'Solve 10 calculations. Accuracy and speed both count!', rules: '+100 per correct answer · −20 per error · speed bonus based on correct answers', difficulty: 'Choose a level', easy: 'Easy · add and subtract', medium: 'Medium · all operations', hard: 'Hard · bigger numbers', start: 'Start challenge', question: 'Question {n}/10', time: 'Time {s}s', correct: '✓ {n} correct', wrong: '✗ {n} wrong', answer: 'Your answer', submit: 'Check answer', yes: 'Great job! +100 points', no: 'The answer was {n}. Keep going!', result: 'Challenge complete!', summary: '{correct} correct · {wrong} wrong · {time}s', score: '{n} points', again: 'Play again', records: 'Your records', played: '{n} games played', playedOne: '1 game played', noRecord: 'No record yet', recordDetail: '{correct}/10 correct · {time}s', newRecord: 'New record!', latest: 'Last: {score} points', levelGames: '{n} games', levelGameOne: '1 game' },
    pt: { eyebrow: 'DESAFIO RÁPIDO', title: 'Corrida de aritmética', description: 'Resolva 10 contas. Acertos e tempo contam para a pontuação!', rules: '+100 por acerto · −20 por erro · bônus de tempo proporcional aos acertos', difficulty: 'Escolha o nível', easy: 'Fácil · soma e subtração', medium: 'Médio · todas as operações', hard: 'Difícil · números maiores', start: 'Começar desafio', question: 'Questão {n}/10', time: 'Tempo {s}s', correct: '✓ {n} acertos', wrong: '✗ {n} erros', answer: 'Sua resposta', submit: 'Conferir resposta', yes: 'Muito bem! +100 pontos', no: 'A resposta era {n}. Continue!', result: 'Desafio concluído!', summary: 'Acertos: {correct} · Erros: {wrong} · Tempo: {time}s', score: '{n} pontos', again: 'Jogar novamente', records: 'Seus recordes', played: '{n} partidas', playedOne: '1 partida', noRecord: 'Ainda sem recorde', recordDetail: '{correct}/10 acertos · {time}s', newRecord: 'Novo recorde!', latest: 'Última: {score} pontos', levelGames: '{n} partidas', levelGameOne: '1 partida' },
    fr: { eyebrow: 'DÉFI RAPIDE', title: 'Sprint arithmétique', description: 'Résolvez 10 calculs. La précision et le temps comptent !', rules: '+100 par réussite · −20 par erreur · bonus de temps selon les réussites', difficulty: 'Choisissez un niveau', easy: 'Facile · addition et soustraction', medium: 'Moyen · toutes les opérations', hard: 'Difficile · grands nombres', start: 'Commencer le défi', question: 'Question {n}/10', time: 'Temps {s}s', correct: '✓ {n} bonnes réponses', wrong: '✗ {n} erreurs', answer: 'Votre réponse', submit: 'Vérifier', yes: 'Bravo ! +100 points', no: 'La réponse était {n}. Continuez !', result: 'Défi terminé !', summary: 'Réussites : {correct} · Erreurs : {wrong} · Temps : {time}s', score: '{n} points', again: 'Rejouer', records: 'Vos records', played: '{n} parties', playedOne: '1 partie', noRecord: 'Pas encore de record', recordDetail: '{correct}/10 réussites · {time}s', newRecord: 'Nouveau record !', latest: 'Dernière : {score} points', levelGames: '{n} parties', levelGameOne: '1 partie' }
  };
  const $ = (id) => document.getElementById(id);
  const lang = () => copy[document.documentElement.lang] || copy.en;
  const fmt = (key, values = {}) => (lang()[key] || '').replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const state = { questions: [], index: 0, correct: 0, wrong: 0, started: 0, elapsed: 0, score: 0, level: 'easy', timer: null, next: null, active: false };

  const storageKey = 'arithmeticRecordsV1';
  let remoteRecords = null;
  function readRecords() {
    if (remoteRecords) return remoteRecords;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
    } catch (_) { /* Continue with a fresh record board. */ }
    return {};
  }

  function renderRecords() {
    const records = readRecords();
    const grid = $('arithmeticRecordGrid');
    grid.replaceChildren();
    const games = ['easy', 'medium', 'hard'].reduce((sum, level) => sum + (Number(records[level]?.games) || 0), 0);
    $('arithmeticRecordsTitle').textContent = fmt('records');
    $('arithmeticGamesPlayed').textContent = games === 1 ? fmt('playedOne') : fmt('played', { n: games });
    ['easy', 'medium', 'hard'].forEach((level) => {
      const card = document.createElement('div');
      card.className = `arithmetic-record-card ${level}`;
      const title = document.createElement('strong');
      title.textContent = fmt(level).split(' · ')[0];
      const best = records[level]?.best;
      const score = document.createElement('span');
      score.className = 'arithmetic-record-score';
      score.textContent = best ? fmt('score', { n: best.score }) : fmt('noRecord');
      const detail = document.createElement('small');
      detail.textContent = best ? fmt('recordDetail', { correct: best.correct, time: best.time }) : '';
      const footer = document.createElement('small');
      const latest = records[level]?.recent?.[0];
      footer.textContent = latest ? `${fmt('latest', { score: latest.score })} · ${records[level].games === 1 ? fmt('levelGameOne') : fmt('levelGames', { n: records[level].games })}` : '';
      card.append(title, score, detail, footer);
      grid.append(card);
    });
  }

  function saveRecord(score) {
    const records = readRecords();
    const entry = { score, correct: state.correct, wrong: state.wrong, time: state.elapsed, date: new Date().toISOString() };
    const current = records[state.level] || { games: 0, best: null, recent: [] };
    const best = current.best;
    const newBest = !best || score > best.score || (score === best.score && state.elapsed < best.time);
    current.games = (Number(current.games) || 0) + 1;
    current.best = newBest ? entry : best;
    current.recent = [entry, ...(Array.isArray(current.recent) ? current.recent : [])].slice(0, 5);
    records[state.level] = current;
    if (remoteRecords) remoteRecords = records;
    window.dispatchEvent(new CustomEvent('arithmetic-finished', { detail: { level: state.level, score, correct: state.correct, time: state.elapsed } }));
    try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch (_) { /* Results still appear for this round. */ }
    renderRecords();
    return newBest;
  }

  function makeQuestion(level) {
    const max = level === 'hard' ? 99 : level === 'medium' ? 30 : 20;
    const operations = level === 'easy' ? ['+', '−'] : ['+', '−', '×', '÷'];
    const op = operations[random(0, operations.length - 1)];
    let a = random(1, max), b = random(1, max), answer;
    if (op === '+') answer = a + b;
    if (op === '−') { if (a < b) [a, b] = [b, a]; answer = a - b; }
    if (op === '×') { a = random(2, level === 'hard' ? 15 : 10); b = random(2, level === 'hard' ? 15 : 10); answer = a * b; }
    if (op === '÷') { b = random(2, level === 'hard' ? 15 : 10); answer = random(2, level === 'hard' ? 15 : 10); a = b * answer; }
    return { text: `${a} ${op} ${b} = ?`, answer };
  }

  function updateStats() {
    $('arithmeticStep').textContent = fmt('question', { n: Math.min(state.index + 1, 10) });
    $('arithmeticTime').textContent = fmt('time', { s: state.elapsed });
    $('arithmeticCorrect').textContent = fmt('correct', { n: state.correct });
    $('arithmeticWrong').textContent = fmt('wrong', { n: state.wrong });
    $('arithmeticProgressFill').style.width = `${state.index * 10}%`;
  }

  function showQuestion() {
    updateStats();
    $('arithmeticEquation').textContent = state.questions[state.index].text;
    $('arithmeticFeedback').textContent = '';
    $('arithmeticFeedback').className = 'arithmetic-feedback';
    $('arithmeticAnswer').value = '';
    $('arithmeticAnswer').disabled = false;
    $('arithmeticSubmit').disabled = false;
    $('arithmeticAnswer').focus({ preventScroll: true });
  }

  function finish() {
    state.active = false;
    clearInterval(state.timer);
    clearTimeout(state.next);
    state.elapsed = Math.floor((performance.now() - state.started) / 1000);
    const score = Math.max(0, state.correct * 100 - state.wrong * 20 + Math.floor(Math.max(0, 120 - state.elapsed) * state.correct / 5));
    state.score = score;
    $('arithmeticRound').classList.add('hidden');
    $('arithmeticResults').classList.remove('hidden');
    $('arithmeticResultTitle').textContent = fmt('result');
    $('arithmeticResultSummary').textContent = fmt('summary', { correct: state.correct, wrong: state.wrong, time: state.elapsed });
    $('arithmeticFinalScore').textContent = fmt('score', { n: score });
    const newBest = saveRecord(score);
    state.isNewRecord = newBest;
    $('arithmeticResultTitle').textContent = newBest ? fmt('newRecord') : fmt('result');
    $('arithmeticRestart').focus({ preventScroll: true });
  }

  function start() {
    clearInterval(state.timer);
    clearTimeout(state.next);
    const level = $('arithmeticDifficulty').value;
    state.level = level;
    state.questions = Array.from({ length: 10 }, () => makeQuestion(level));
    state.index = 0; state.correct = 0; state.wrong = 0; state.elapsed = 0;
    state.started = performance.now(); state.active = true;
    $('arithmeticSetup').classList.add('hidden');
    $('arithmeticResults').classList.add('hidden');
    $('arithmeticRound').classList.remove('hidden');
    showQuestion();
    state.timer = setInterval(() => {
      state.elapsed = Math.floor((performance.now() - state.started) / 1000);
      $('arithmeticTime').textContent = fmt('time', { s: state.elapsed });
    }, 250);
  }

  function answer(event) {
    event.preventDefault();
    if (!state.active || $('arithmeticAnswer').disabled) return;
    const raw = $('arithmeticAnswer').value.trim();
    if (raw === '') return;
    const expected = state.questions[state.index].answer;
    const good = Number(raw) === expected;
    if (good) state.correct += 1; else state.wrong += 1;
    $('arithmeticFeedback').textContent = good ? fmt('yes') : fmt('no', { n: expected });
    $('arithmeticFeedback').className = `arithmetic-feedback ${good ? 'is-correct' : 'is-wrong'}`;
    $('arithmeticAnswer').disabled = true;
    $('arithmeticSubmit').disabled = true;
    updateStats();
    state.next = setTimeout(() => { state.index += 1; if (state.index === 10) finish(); else showQuestion(); }, 900);
  }

  function translate() {
    $('arithmeticEyebrow').textContent = fmt('eyebrow');
    $('arithmeticTitle').textContent = fmt('title');
    $('arithmeticDescription').textContent = fmt('description');
    $('arithmeticRules').textContent = fmt('rules');
    $('arithmeticDifficultyLabel').textContent = fmt('difficulty');
    ['easy', 'medium', 'hard'].forEach((level) => { $('arithmeticDifficulty').querySelector(`[value="${level}"]`).textContent = fmt(level); });
    $('arithmeticStart').textContent = fmt('start');
    $('arithmeticAnswerLabel').textContent = fmt('answer');
    $('arithmeticSubmit').textContent = fmt('submit');
    $('arithmeticRestart').textContent = fmt('again');
    renderRecords();
    if (state.active) updateStats();
    if (!$('arithmeticResults').classList.contains('hidden')) {
      $('arithmeticResultTitle').textContent = state.isNewRecord ? fmt('newRecord') : fmt('result');
      $('arithmeticResultSummary').textContent = fmt('summary', { correct: state.correct, wrong: state.wrong, time: state.elapsed });
      $('arithmeticFinalScore').textContent = fmt('score', { n: state.score });
    }
  }

  window.ArithmeticGameRecords = { setRemote(records) { remoteRecords = records; renderRecords(); }, clearRemote() { remoteRecords = null; renderRecords(); } };

  document.addEventListener('DOMContentLoaded', () => {
    translate();
    $('arithmeticStart').addEventListener('click', start);
    $('arithmeticRestart').addEventListener('click', start);
    $('arithmeticForm').addEventListener('submit', answer);
    document.querySelectorAll('.lang-btn').forEach((button) => button.addEventListener('click', translate));
  });
})();
