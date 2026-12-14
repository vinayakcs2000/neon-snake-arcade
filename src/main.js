import './styles/main.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/responsive.css';

import { getData, saveData } from './utils/storage.js';
import { AudioManager } from './utils/audio.js';
import { SKINS, LEVELS } from './config/app.config.js';

const app = document.querySelector('#app');
const audio = new AudioManager();
const GRID = 24;
const SIZE = 576;
const CELL = SIZE / GRID;
const DEFAULT_SETTINGS = { sound: true, playerName: 'PLAYER 1', skin: 'matrix' };

let settings = { ...DEFAULT_SETTINGS, ...getData('settings', {}) };
audio.enabled = settings.sound;

let mode = 'single';
let game = null;
let loopId = null;
let lastStep = 0;
let touchStart = null;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function leaderboard() {
  return getData('leaderboard', []);
}

function bestScore() {
  return Math.max(0, ...leaderboard().map(entry => Number(entry.score) || 0));
}

function renderHome() {
  stopLoop();
  app.innerHTML = `
    <main class="app-shell">
      <div class="wrap">
        <header class="topbar">
          <div class="brand"><div class="brand-mark">🐍</div><span>NEON ARCADE</span></div>
          <div class="top-actions">
            <button class="btn btn-small" id="sound-toggle" aria-label="Toggle sound">${settings.sound ? '♫ SOUND ON' : '♫ SOUND OFF'}</button>
          </div>
        </header>

        <section class="hero">
          <div class="eyebrow">THE CLASSIC REIMAGINED</div>
          <h1>NEON <span>SNAKE</span></h1>
          <p>Enter the arena. Collect energy. Outlast the grid.<br>One more bite can change everything.</p>
          <div class="hero-actions">
            <button class="btn btn-primary" id="solo-btn">▶ PLAY SOLO</button>
            <button class="btn btn-cyan" id="duo-btn">⚡ LOCAL DUEL</button>
            <button class="btn" id="leaderboard-btn">♛ LEADERBOARD</button>
            <button class="btn" id="settings-btn">⚙ SETTINGS</button>
          </div>
        </section>

        <section class="dashboard">
          <div class="panel panel-pad">
            <h2 class="section-title">ARCADE RECORDS</h2>
            <div class="stat-grid">
              <div class="stat"><strong>${bestScore()}</strong><span>Best score</span></div>
              <div class="stat"><strong>${leaderboard().length}</strong><span>Runs saved</span></div>
              <div class="stat"><strong>2</strong><span>Local players</span></div>
            </div>
            <div style="height:22px"></div>
            <h2 class="section-title">CHOOSE YOUR SNAKE</h2>
            <div class="skin-row">
              ${SKINS.map(skin => `<button class="skin ${settings.skin === skin.id ? 'active' : ''}" data-skin="${skin.id}"><span class="skin-dot" style="color:${skin.color};background:${skin.color}"></span>${skin.name}</button>`).join('')}
            </div>
          </div>
          <div class="panel panel-pad">
            <h2 class="section-title">TOP RUNS · THIS DEVICE</h2>
            ${renderLeaderboardRows(leaderboard().slice(0, 5))}
            <p class="notice" style="margin-top:14px">Scores are saved in this browser. They are not shared online.</p>
          </div>
        </section>
        <footer class="footer">NEON SNAKE ARCADE · v1.0 · BUILT FOR THE GRID</footer>
      </div>
    </main>`;

  document.querySelector('#solo-btn').addEventListener('click', () => startGame('single'));
  document.querySelector('#duo-btn').addEventListener('click', () => startGame('duo'));
  document.querySelector('#leaderboard-btn').addEventListener('click', renderLeaderboard);
  document.querySelector('#settings-btn').addEventListener('click', renderSettings);
  document.querySelector('#sound-toggle').addEventListener('click', toggleSound);
  document.querySelectorAll('[data-skin]').forEach(button => button.addEventListener('click', () => {
    settings.skin = button.dataset.skin;
    saveSettings();
    renderHome();
  }));
}

function renderLeaderboardRows(entries) {
  if (!entries.length) return '<p class="notice">No runs yet. Your first high score is waiting.</p>';
  return `<ol class="leader-list">${entries.map((entry, index) => `<li><span><b>#${index + 1} ${escapeHtml(entry.name)}</b></span><strong>${entry.score}</strong></li>`).join('')}</ol>`;
}

function renderLeaderboard() {
  stopLoop();
  app.innerHTML = `
    <main class="app-shell"><div class="wrap">
      <header class="topbar"><div class="brand"><div class="brand-mark">♛</div><span>HIGH SCORES</span></div><button class="btn" id="back">← BACK</button></header>
      <section class="panel panel-pad">
        <h2 class="section-title">LOCAL LEADERBOARD</h2>
        ${renderLeaderboardRows(leaderboard())}
        <p class="notice" style="margin-top:18px">These results are stored locally in this browser only.</p>
        <button class="btn" id="clear-scores" style="margin-top:18px">CLEAR SCORES</button>
      </section>
    </div></main>`;
  document.querySelector('#back').addEventListener('click', renderHome);
  document.querySelector('#clear-scores').addEventListener('click', () => {
    if (confirm('Delete all leaderboard scores saved in this browser?')) {
      saveData('leaderboard', []);
      renderLeaderboard();
    }
  });
}

function renderSettings() {
  stopLoop();
  app.innerHTML = `
    <main class="app-shell"><div class="wrap">
      <header class="topbar"><div class="brand"><div class="brand-mark">⚙</div><span>SETTINGS</span></div><button class="btn" id="back">← BACK</button></header>
      <section class="panel panel-pad">
        <h2 class="section-title">GAME PREFERENCES</h2>
        <label class="setting-row"><span>Sound effects</span><input type="checkbox" id="sound-setting" ${settings.sound ? 'checked' : ''}></label>
        <label class="setting-row"><span>Player 1 name</span><input type="text" id="player-name" maxlength="14" value="${escapeHtml(settings.playerName)}" style="max-width:190px"></label>
        <p class="notice">Sound is generated by your browser. Your preferences are saved on this device.</p>
        <button class="btn btn-primary" id="save-settings" style="margin-top:18px">SAVE SETTINGS</button>
      </section>
    </div></main>`;
  document.querySelector('#back').addEventListener('click', renderHome);
  document.querySelector('#save-settings').addEventListener('click', () => {
    settings.sound = document.querySelector('#sound-setting').checked;
    settings.playerName = document.querySelector('#player-name').value.trim() || 'PLAYER 1';
    audio.enabled = settings.sound;
    saveSettings();
    renderHome();
  });
}

function saveSettings() {
  saveData('settings', settings);
  audio.enabled = settings.sound;
}

function toggleSound() {
  settings.sound = !settings.sound;
  saveSettings();
  renderHome();
}

function createSnake(x, y, direction, color, controls) {
  return {
    body: [{ x, y }, { x: x - direction.x, y: y - direction.y }, { x: x - direction.x * 2, y: y - direction.y * 2 }],
    direction: { ...direction },
    nextDirection: { ...direction },
    color,
    controls,
    alive: true,
    score: 0
  };
}

function randomCell(occupied = []) {
  let cell;
  let attempts = 0;
  do {
    cell = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    attempts++;
  } while (attempts < 500 && occupied.some(part => part.x === cell.x && part.y === cell.y));
  return cell;
}

function startGame(selectedMode) {
  mode = selectedMode;
  const skin = SKINS.find(item => item.id === settings.skin) || SKINS[0];
  game = {
    running: false,
    over: false,
    paused: false,
    ticks: 0,
    level: 1,
    foodEaten: 0,
    special: null,
    specialTicks: 0,
    boostTicks: 0,
    slowTicks: 0,
    snakes: [
      createSnake(7, 12, { x: 1, y: 0 }, skin.color, 'p1'),
      ...(mode === 'duo' ? [createSnake(16, 12, { x: -1, y: 0 }, '#00e5ff', 'p2')] : [])
    ],
    food: randomCell([{ x: 7, y: 12 }, { x: 16, y: 12 }])
  };
  renderGame();
  draw();
}

function renderGame() {
  app.innerHTML = `
    <main class="app-shell"><div class="wrap">
      <header class="topbar">
        <div class="brand"><div class="brand-mark">🐍</div><span>${mode === 'duo' ? 'LOCAL DUEL' : 'SOLO RUN'}</span></div>
        <button class="btn" id="exit-btn">✕ EXIT</button>
      </header>
      <div class="game-layout">
        <section class="panel game-panel">
          <div class="game-head"><h2>NEON ARENA</h2><span class="eyebrow" id="level-label">LEVEL 01</span></div>
          <div class="canvas-wrap">
            <canvas id="game-canvas" width="${SIZE}" height="${SIZE}" aria-label="Snake game arena"></canvas>
            <div class="overlay" id="game-overlay">
              <h3 id="overlay-title">${mode === 'duo' ? 'READY, PLAYERS?' : 'READY TO RUN?'}</h3>
              <p id="overlay-copy">${mode === 'duo' ? 'PLAYER 1: WASD / ARROWS · PLAYER 2: I J K L' : 'USE ARROW KEYS OR WASD TO MOVE'}</p>
              <button class="btn btn-primary" id="start-btn">START GAME</button>
            </div>
          </div>
          <div class="dpad" aria-label="Touch controls">
            <button data-dir="up" aria-label="Up">▲</button>
            <button data-dir="left" aria-label="Left">◀</button>
            <button data-dir="down" aria-label="Down">▼</button>
            <button data-dir="right" aria-label="Right">▶</button>
          </div>
        </section>
        <aside class="game-side">
          <section class="panel panel-pad">
            <h2 class="section-title">LIVE STATS</h2>
            <div class="game-stat"><span>PLAYER 1</span><b id="score-p1">0</b></div>
            ${mode === 'duo' ? '<div class="game-stat"><span>PLAYER 2</span><b id="score-p2">0</b></div>' : ''}
            <div class="game-stat"><span>LEVEL</span><b id="level-value">1</b></div>
            <div class="game-stat"><span>BEST</span><b id="best-value">${bestScore()}</b></div>
          </section>
          <section class="panel panel-pad">
            <h2 class="section-title">HOW TO PLAY</h2>
            <p class="notice">${mode === 'duo' ? 'P1: WASD or arrows<br>P2: I / J / K / L' : 'Move with arrow keys or WASD.'}<br><br>Eat green food to score. Gold food gives bonus points. Avoid walls and snake bodies.</p>
            <button class="btn" id="pause-btn" style="width:100%;margin-top:14px">Ⅱ PAUSE</button>
            <button class="btn" id="restart-btn" style="width:100%;margin-top:8px">↻ RESTART</button>
          </section>
        </aside>
      </div>
    </div></main>`;

  document.querySelector('#exit-btn').addEventListener('click', () => { stopLoop(); renderHome(); });
  document.querySelector('#start-btn').addEventListener('click', beginGame);
  document.querySelector('#pause-btn').addEventListener('click', togglePause);
  document.querySelector('#restart-btn').addEventListener('click', () => startGame(mode));
  document.querySelectorAll('[data-dir]').forEach(button => button.addEventListener('click', () => setDirection('p1', button.dataset.dir)));
  const canvas = document.querySelector('#game-canvas');
  canvas.addEventListener('touchstart', event => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  canvas.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) {
      setDirection('p1', Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    }
    touchStart = null;
  }, { passive: true });
}

function beginGame() {
  if (!game || game.over) return;
  game.running = true;
  game.paused = false;
  document.querySelector('#game-overlay').classList.add('hidden');
  lastStep = 0;
  stopLoop();
  loopId = requestAnimationFrame(frame);
}

function stopLoop() {
  if (loopId) cancelAnimationFrame(loopId);
  loopId = null;
}

function frame(timestamp) {
  if (!game || !game.running || game.paused || game.over) return;
  if (!lastStep) lastStep = timestamp;
  const speed = currentSpeed();
  if (timestamp - lastStep >= speed) {
    stepGame();
    lastStep = timestamp;
  }
  draw();
  updateStats();
  if (game.running && !game.paused && !game.over) loopId = requestAnimationFrame(frame);
}

function currentSpeed() {
  const base = LEVELS[Math.min(game.level - 1, LEVELS.length - 1)].speed;
  return Math.max(55, base - (game.boostTicks > 0 ? 30 : 0) + (game.slowTicks > 0 ? 35 : 0));
}

function setDirection(player, direction) {
  if (!game || game.over) return;
  const snake = game.snakes.find(item => item.controls === player);
  if (!snake || !snake.alive) return;
  const map = {
    up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
    left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
  };
  const next = map[direction];
  if (!next) return;
  if (next.x === -snake.direction.x && next.y === -snake.direction.y) return;
  snake.nextDirection = next;
}

function stepGame() {
  game.ticks++;
  if (game.boostTicks > 0) game.boostTicks--;
  if (game.slowTicks > 0) game.slowTicks--;
  if (game.specialTicks > 0 && --game.specialTicks === 0) game.special = null;

  for (const snake of game.snakes) {
    if (!snake.alive) continue;
    snake.direction = { ...snake.nextDirection };
    const head = { x: snake.body[0].x + snake.direction.x, y: snake.body[0].y + snake.direction.y };
    const wallHit = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
    const selfHit = snake.body.slice(0, -1).some(part => part.x === head.x && part.y === head.y);
    const otherHit = game.snakes.some(other => other !== snake && other.body.some(part => part.x === head.x && part.y === head.y));
    if (wallHit || selfHit || otherHit) {
      snake.alive = false;
      continue;
    }

    snake.body.unshift(head);
    const eating = head.x === game.food.x && head.y === game.food.y;
    const specialEating = game.special && head.x === game.special.x && head.y === game.special.y;
    if (eating) {
      snake.score += 10;
      game.foodEaten++;
      game.food = randomCell(game.snakes.flatMap(item => item.body));
      audio.play('eat');
      updateLevel();
      if (Math.random() < 0.22 && !game.special) {
        game.special = { ...randomCell(game.snakes.flatMap(item => item.body).concat([game.food])), type: Math.random() < 0.5 ? 'boost' : 'bonus' };
        game.specialTicks = 65;
      }
    } else if (specialEating) {
      if (game.special.type === 'boost') game.boostTicks = 45;
      snake.score += 30;
      game.special = null;
      game.specialTicks = 0;
      audio.play('power');
    } else {
      snake.body.pop();
    }
  }

  if (game.snakes.every(snake => !snake.alive)) endGame();
  if (mode === 'duo' && game.snakes.filter(snake => snake.alive).length === 1) endGame();
}

function updateLevel() {
  const nextLevel = Math.min(5, 1 + Math.floor(game.foodEaten / 5));
  if (nextLevel > game.level) {
    game.level = nextLevel;
    audio.play('level');
  }
}

function endGame() {
  game.over = true;
  game.running = false;
  stopLoop();
  audio.play('over');
  const winner = mode === 'duo'
    ? game.snakes.slice().sort((a, b) => b.score - a.score)[0]
    : game.snakes[0];
  const score = winner.score;
  const name = mode === 'duo' ? (winner.controls === 'p1' ? settings.playerName : 'PLAYER 2') : settings.playerName;
  const entries = leaderboard();
  entries.push({ name, score, date: new Date().toISOString() });
  entries.sort((a, b) => b.score - a.score);
  saveData('leaderboard', entries.slice(0, 10));
  const overlay = document.querySelector('#game-overlay');
  overlay.classList.remove('hidden');
  document.querySelector('#overlay-title').textContent = mode === 'duo' ? `${name} WINS!` : 'GAME OVER';
  document.querySelector('#overlay-copy').textContent = `FINAL SCORE: ${score} · LEVEL ${game.level}`;
  document.querySelector('#start-btn').textContent = 'PLAY AGAIN';
  document.querySelector('#start-btn').onclick = () => startGame(mode);
  updateStats();
}

function togglePause() {
  if (!game || game.over) return;
  game.paused = !game.paused;
  if (game.paused) {
    stopLoop();
    const overlay = document.querySelector('#game-overlay');
    overlay.classList.remove('hidden');
    document.querySelector('#overlay-title').textContent = 'PAUSED';
    document.querySelector('#overlay-copy').textContent = 'Take a breath. The arena is waiting.';
    document.querySelector('#start-btn').textContent = 'RESUME';
    document.querySelector('#start-btn').onclick = () => {
      game.paused = false;
      document.querySelector('#game-overlay').classList.add('hidden');
      lastStep = 0;
      loopId = requestAnimationFrame(frame);
    };
    document.querySelector('#pause-btn').textContent = '▶ RESUME';
  } else {
    beginGame();
  }
}

function updateStats() {
  if (!game) return;
  const p1 = game.snakes.find(s => s.controls === 'p1');
  const p2 = game.snakes.find(s => s.controls === 'p2');
  const p1El = document.querySelector('#score-p1');
  if (p1El) p1El.textContent = p1?.score ?? 0;
  const p2El = document.querySelector('#score-p2');
  if (p2El) p2El.textContent = p2?.score ?? 0;
  const levelEl = document.querySelector('#level-value');
  if (levelEl) levelEl.textContent = game.level;
  const bestEl = document.querySelector('#best-value');
  if (bestEl) bestEl.textContent = bestScore();
  const label = document.querySelector('#level-label');
  if (label) label.textContent = `LEVEL ${String(game.level).padStart(2, '0')}`;
}

function draw() {
  const canvas = document.querySelector('#game-canvas');
  if (!canvas || !game) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = '#050b12';
  ctx.fillRect(0, 0, SIZE, SIZE);

  ctx.strokeStyle = 'rgba(0,229,255,.055)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, SIZE); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(SIZE, i * CELL); ctx.stroke();
  }

  drawFood(ctx, game.food, '#39ff78', '●');
  if (game.special) drawFood(ctx, game.special, '#ffd166', '✦');

  game.snakes.forEach((snake, index) => {
    snake.body.forEach((part, i) => {
      const inset = i === 0 ? 2 : 3;
      ctx.save();
      ctx.shadowColor = snake.color;
      ctx.shadowBlur = i === 0 ? 20 : 10;
      ctx.fillStyle = i === 0 ? '#eafff0' : snake.color;
      roundedRect(ctx, part.x * CELL + inset, part.y * CELL + inset, CELL - inset * 2, CELL - inset * 2, 5);
      ctx.fill();
      if (i === 0) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#061018';
        const eyeX = part.x * CELL + (snake.direction.x === -1 ? 7 : snake.direction.x === 1 ? 15 : 10);
        const eyeY = part.y * CELL + (snake.direction.y === -1 ? 7 : snake.direction.y === 1 ? 15 : 10);
        ctx.beginPath(); ctx.arc(eyeX, eyeY, 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
    if (mode === 'duo') {
      ctx.fillStyle = snake.color;
      ctx.font = '10px Inter';
      ctx.fillText(index === 0 ? 'P1' : 'P2', snake.body[0].x * CELL + 3, snake.body[0].y * CELL - 4);
    }
  });
}

function drawFood(ctx, food, color, symbol) {
  const x = food.x * CELL + CELL / 2;
  const y = food.y * CELL + CELL / 2;
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, CELL * 0.29, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#061018';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, x, y);
  ctx.restore();
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

const keyDirections = {
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right'
};

const p2Directions = { i: 'up', I: 'up', k: 'down', K: 'down', j: 'left', J: 'left', l: 'right', L: 'right' };

window.addEventListener('keydown', event => {
  if (keyDirections[event.key] || p2Directions[event.key] || event.code === 'Space') event.preventDefault();
  if (event.code === 'Space') { togglePause(); return; }
  if (keyDirections[event.key]) setDirection('p1', keyDirections[event.key]);
  if (p2Directions[event.key]) setDirection('p2', p2Directions[event.key]);
  if (event.key === 'Enter' && game && !game.running && !game.over) beginGame();
});

renderHome();
