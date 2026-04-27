/* ============================================
   FLORIR 🌸 — App Logic
   ============================================ */
// --- Page Titles ---
const pageTitles = {
  home: '🌸 Florir',
  formulario: '📋 Formulário',
  lafora: '🖼️ Lá Fora',
  sementes: '✨ Sementes de Coragem',
  respira: '🧘 Respira Comigo',
  espaco: '🕹️ Espaço Lúdico',
  palavras: '📖 Palavras que Inspiram',
  som: '🎵 Som de Acolhimento',
  musicas: '🎶 Músicas que Acalmam'
};
// --- YouTube Videos ---
const videos = {
  respira: [
    { id: 'CvcL_CQhsx4', title: 'Meditação Guiada para Acalmar' },
    { id: 'oeExtp56oBI', title: 'Respiração para Ansiedade' },
    { id: '-JcYy2wf6no', title: 'Meditação para Dormir' },
    { id: 'UxhDlsH0cGU', title: 'Relaxamento Profundo' },
    { id: 'qsol_hnTEq0', title: 'Meditação de Cura' }
  ],
  palavras: [
    { id: 'PwFvoy6gYRg', title: 'É por isso que a incerteza te deixa tão ansiosa' },
    { id: 'SD8-qGdI0RU', title: 'Palavras que Transformam' },
    { id: 'Ui2gNmhCvv8', title: 'Reflexão sobre a Vida' },
    { id: 'He6BRv2qp3Y', title: 'Força Interior' },
    { id: 'xjWVCJ64eb4', title: 'Coragem para Seguir' },
    { id: 'uqMzr9tr3UE', title: 'Mensagem de Esperança' },
    { id: 'OLQT35V10lQ', title: 'Acolhimento e Paz' }
  ],
  som: [
    { id: 'oCh7FbYHkL4', title: '5 Versículos para Vencer o Medo com Deus' },
    { id: 'pv-aymg97JM', title: 'Palavras que Acalmam o Coração' },
    { id: '2suLoeNcp_Q', title: 'Mensagem de Acolhimento' },
    { id: 'sKeLSrRkTCA', title: 'Som de Paz e Serenidade' }
  ]
};
// =============================================
// NAVIGATION
// =============================================
function navigateTo(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show target page
  const target = document.getElementById('page-' + pageId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }
  // Update nav
  document.getElementById('navTitle').textContent = pageTitles[pageId] || '🌸 Florir';
  const btnBack = document.getElementById('btnBack');
  if (pageId === 'home') {
    btnBack.classList.remove('visible');
  } else {
    btnBack.classList.add('visible');
  }
  // Update URL hash
  window.location.hash = pageId;
  
  // LOG DE MOVIMENTAÇÃO (TCC)
  logToGoogleSheets('navegacao', 'visitou_' + pageId);

  // Close any open games
  closeGame();
  // Load content on demand
  if (pageId === 'lafora') loadWeather();
  if (pageId === 'formulario') {
    loadTallyForm();
    completeMission('form');
  }
  if (pageId === 'jardim') {
    renderGarden();
    renderFrequencyMap();
  }
  if (pageId === 'sementes') {
    setTimeout(() => {
      if (window.location.hash === '#sementes') completeMission('sementes');
    }, 5000);
  }
}
// Handle browser back/forward
function handleRoute() {
  const page = window.location.hash.replace('#', '') || 'home';
  navigateTo(page);
}
window.addEventListener('hashchange', handleRoute);
// Initial load
window.addEventListener('DOMContentLoaded', () => {
  // Versão Oficial Florir - Reset Teste Final
  if (!localStorage.getItem('florir_vTeste_Final')) {
    localStorage.clear();
    localStorage.setItem('florir_vTeste_Final', 'true');
    location.reload(); 
    return;
  }

  handleRoute();
  renderVideos();
  updateSky();
  updateStreak();
  initMissions();
  initSementeDoDia();

  // Identificação da Usuária para a Pesquisa (TCC)
  if (!localStorage.getItem('florir_user_id')) {
    const userName = prompt("Bem-vinda! Para fins de pesquisa, por favor insira seu nome ou código de identificação:");
    if (userName) {
      localStorage.setItem('florir_user_id', userName);
    } else {
      localStorage.setItem('florir_user_id', 'Anônima');
    }
  }
});

// BANCO DE DEPOIMENTOS (Sementes)
const TESTIMONIALS = [
  { text: "O diagnóstico não é o fim, é o começo de uma nova forma de ver a vida. Cada dia é uma vitória.", author: "Maria Silva" },
  { text: "Encontrei forças que eu nem sabia que tinha. O apoio da família e a fé foram fundamentais.", author: "Ana Souza" },
  { text: "A careca é um acessório de guerra. Hoje me sinto mais linda e forte do que nunca.", author: "Julia Lima" },
  { text: "Cuidar da mente é tão importante quanto cuidar do corpo. Florescer exige tempo.", author: "Carla Oliveira" },
  { text: "A cada sessão de quimio, eu plantava uma intenção de vida. Hoje colho saúde.", author: "Beatriz Santos" }
];

function initSementeDoDia() {
  const container = document.getElementById('sementeDoDiaContainer');
  if (!container) return;
  
  // Escolhe 1 imagem de depoimento baseada no dia (1 a 6)
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const imageNum = (dayOfYear % 6) + 1;
  
  container.innerHTML = `
    <div class="semente-do-dia-wrapper">
      <img src="images/Depoimento${imageNum}.png" class="semente-img" alt="Depoimento do Dia" 
        onerror="this.parentElement.innerHTML='<div class=\'testimonial-card\'><p>Imagem images/Depoimento${imageNum}.png não encontrada.</p></div>'">
    </div>
  `;
}

// =============================================
// MISSÕES E HISTÓRICO
// =============================================
const MISSIONS = ['breathing', 'lafora', 'sementes', 'jogo', 'video', 'form'];
let missionsToday = {};

function initMissions() {
  const today = new Date().toLocaleDateString('pt-BR');
  const lastDate = localStorage.getItem('florir_missions_date');
  
  if (lastDate !== today) {
    // Escolhe 3 missões aleatórias por dia para variar
    const pool = ['breathing', 'lafora', 'sementes', 'jogo', 'video'];
    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3);
    
    missionsToday = {};
    selected.forEach(m => missionsToday[m] = false);
    
    // Missão especial de sexta-feira (Formulário)
    if (new Date().getDay() === 5) {
      missionsToday['form'] = false;
    }
    
    localStorage.setItem('florir_missions_date', today);
    saveMissions();
  } else {
    missionsToday = JSON.parse(localStorage.getItem('florir_missions_today') || '{}');
  }
  
  renderMissions();
  renderFrequencyMap();
}

function saveMissions() {
  localStorage.setItem('florir_missions_today', JSON.stringify(missionsToday));
  
  // Update History for Frequency Map
  const today = new Date().toLocaleDateString('pt-BR');
  const history = JSON.parse(localStorage.getItem('florir_history') || '{}');
  const completedCount = Object.values(missionsToday).filter(v => v === true).length;
  history[today] = completedCount;
  localStorage.setItem('florir_history', JSON.stringify(history));
  
  renderFrequencyMap();
}

function completeMission(id) {
  // Só completa se for uma das missões sorteadas para hoje E ainda não estiver concluída
  if (!(id in missionsToday) || missionsToday[id] === true) return;
  
  missionsToday[id] = true;
  saveMissions();
  renderMissions();
  
  // Enviar para Google Sheets (Tipo: Missão)
  logToGoogleSheets('missao', id, 'concluida');
}

// FUNÇÃO GENÉRICA PARA LOGS NO GOOGLE SHEETS (TCC)
async function logToGoogleSheets(tipo, acao, detalhes = '-') {
  // Versão Final: URL da planilha configurada!
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwwMMvLCEPZ6p7dsUWD56vkSU8bGWWFiWq-5gpQJjYAj4JCtrzaO_MxO4_GgQ1Llp8O9A/exec';

  try {
    const data = {
      usuaria: localStorage.getItem('florir_user_id') || 'Anônima',
      data: new Date().toLocaleDateString('pt-BR'),
      hora: new Date().toLocaleTimeString('pt-BR'),
      tipo: tipo,    // 'missao', 'navegacao', 'interacao'
      acao: acao,    // ID da missão, Nome da página, Nome do jogo
      detalhes: detalhes // Duração, status, etc
    };
    
    // Usando no-cors pois o Apps Script geralmente bloqueia CORS padrão
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      cache: 'no-cache',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  } catch (e) {
    console.log('Erro ao enviar para Sheets', e);
  }
}

function renderMissions() {
  // Esconde todas primeiro
  MISSIONS.forEach(id => {
    const el = document.getElementById('task-' + id);
    if (el) el.style.display = 'none';
  });

  // Mostra apenas as missões sorteadas para hoje
  Object.keys(missionsToday).forEach(id => {
    const el = document.getElementById('task-' + id);
    if (el) {
      el.style.display = 'flex';
      if (missionsToday[id]) {
        el.classList.add('completed');
      } else {
        el.classList.remove('completed');
      }
    }
  });
}

function renderFrequencyMap() {
  const container = document.getElementById('frequencyMap');
  if (!container) return;
  container.innerHTML = '';
  
  const history = JSON.parse(localStorage.getItem('florir_history') || '{}');
  
  const now = new Date();
  for (let i = 59; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateKey = d.toLocaleDateString('pt-BR');
    const count = history[dateKey] || 0;
    
    const dayEl = document.createElement('div');
    // Cores pedidas: 0=vermelho, 1=amarelo, 2=azul, 3+=verde
    let level = 0; // Vermelho por padrão se 0
    if (count === 1) level = 1; // Amarelo
    if (count === 2) level = 2; // Azul
    if (count >= 3) level = 3; // Verde
    
    dayEl.className = `map-day level-${level}`;
    dayEl.title = `${dateKey}: ${count} missões`;
    container.appendChild(dayEl);
  }
}

// =============================================
// STREAK & GARDENIMATION
// =============================================
function updateSky() {
  const sky = document.getElementById('skyAnimation');
  if (!sky) return;
  const hour = new Date().getHours();
  sky.className = 'sky-animation'; // reset
  if (hour >= 6 && hour < 17) {
    sky.classList.add('day');
  } else if (hour >= 17 && hour < 18) {
    sky.classList.add('afternoon');
  } else {
    sky.classList.add('night');
  }
}
// =============================================
// TALLY FORM
// =============================================
function loadTallyForm() {
  const iframe = document.querySelector('#page-formulario iframe[data-tally-src]');
  if (iframe && !iframe.src) {
    iframe.src = iframe.dataset.tallySrc;
  }
}
// =============================================
// WEATHER
// =============================================
async function loadWeather() {
  const widget = document.getElementById('weatherWidget');
  if (widget.dataset.loaded) return;
  try {
    const resp = await fetch('https://wttr.in/Barbacena?format=j1');
    const data = await resp.json();
    const current = data.current_condition[0];
    const temp = current.temp_C;
    const desc = current.lang_pt && current.lang_pt[0] ? current.lang_pt[0].value : current.weatherDesc[0].value;
    const icon = getWeatherIcon(current.weatherCode);
    widget.innerHTML = `
      <div class="weather-city">Barbacena</div>
      <div class="weather-icon">${icon}</div>
      <div class="weather-temp">${temp}°C</div>
      <div class="weather-desc">${desc}</div>
    `;
    widget.dataset.loaded = 'true';
    
    // Mission: "Lá Fora" (3 seconds)
    setTimeout(() => {
      if (window.location.hash === '#lafora') {
        completeMission('lafora');
      }
    }, 3000);
  } catch (e) {
    widget.innerHTML = `
      <div class="weather-city">Barbacena</div>
      <div class="weather-icon">🌤️</div>
      <div class="weather-desc">Clima indisponível no momento</div>
    `;
  }
}
function getWeatherIcon(code) {
  const c = parseInt(code);
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour >= 18;

  if (c === 113) return isNight ? '🌙' : '☀️';
  if (c === 116) return isNight ? '☁️🌙' : '⛅';
  if ([119, 122].includes(c)) return '☁️';
  if ([176, 263, 266, 293, 296, 299, 302, 305, 308, 311, 314, 353, 356, 359].includes(c)) return '🌧️';
  if ([200, 386, 389, 392, 395].includes(c)) return '⛈️';
  if ([227, 230, 323, 326, 329, 332, 335, 338, 350, 362, 365, 368, 371, 374, 377].includes(c)) return '❄️';
  if ([143, 248, 260].includes(c)) return '🌫️';
  return isNight ? '🌙' : '🌤️';
}
// =============================================
// VIDEOS RENDER
// =============================================
function renderVideos() {
  ['respira', 'palavras', 'som'].forEach(section => {
    const containerId = 'videos' + section.charAt(0).toUpperCase() + section.slice(1);
    const container = document.getElementById(containerId);
    if (!container || !videos[section]) return;
    container.innerHTML = videos[section].map(v => `
      <div class="video-card">
        <div class="video-placeholder" onclick="loadVideo(this, '${v.id}')">
          <img src="https://img.youtube.com/vi/${v.id}/hqdefault.jpg" alt="${v.title}" loading="lazy">
          <div class="play-btn"></div>
        </div>
      </div>
    `).join('');
  });
}
function loadVideo(el, videoId) {
  const wrapper = el.parentElement;
  wrapper.innerHTML = `
    <div class="video-wrapper">
      <iframe src="https://www.youtube.com/embed/${videoId}?autoplay=1" 
        title="Vídeo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
        allowfullscreen></iframe>
    </div>
  `;
  completeMission('video');
  logToGoogleSheets('interacao', 'assistiu_video', videoId);
}
// =============================================
// BREATHING TIMER
// =============================================
let breathingInterval = null;
let breathPhase = 'inhale'; // inhale, exhale
let breathTimeLeft = 5;
let sessionTimeElapsed = 0;

function updateBreathing() {
  if (breathTimeLeft <= 0) {
    if (breathPhase === 'inhale') {
      breathPhase = 'exhale';
      breathTimeLeft = 5;
      document.getElementById('breathingLabel').textContent = 'Expire';
      document.getElementById('breathingCircle').style.transform = 'scale(1)';
    } else {
      breathPhase = 'inhale';
      breathTimeLeft = 5;
      document.getElementById('breathingLabel').textContent = 'Inspire';
      document.getElementById('breathingCircle').style.transform = 'scale(1.2)';
    }
  }
  
  document.getElementById('breathingTimer').textContent = breathTimeLeft + 's';
  breathTimeLeft--;
  sessionTimeElapsed++;
  
  // Mission: 10 seconds breathing
  if (sessionTimeElapsed >= 10) {
    completeMission('breathing');
  }
}

function toggleBreathing() {
  const btn = document.getElementById('btnBreathing');
  if (breathingInterval) {
    clearInterval(breathingInterval);
    breathingInterval = null;
    logToGoogleSheets('interacao', 'parou_respiracao', sessionTimeElapsed + 's');
    sessionTimeElapsed = 0;
    btn.textContent = '▶ Começar Respiração';
    document.getElementById('breathingLabel').textContent = 'Iniciar';
    document.getElementById('breathingTimer').textContent = '';
    document.getElementById('breathingCircle').style.transform = 'scale(1)';
  } else {
    btn.textContent = '⏸ Pausar Respiração';
    logToGoogleSheets('interacao', 'iniciou_respiracao');
    breathPhase = 'inhale';
    breathTimeLeft = 5;
    sessionTimeElapsed = 0;
    document.getElementById('breathingLabel').textContent = 'Inspire';
    document.getElementById('breathingCircle').style.transform = 'scale(1.2)';
    updateBreathing();
    breathingInterval = setInterval(updateBreathing, 1000);
  }
}
// =============================================
// GAMES
// =============================================
let gameStartTime = null;
let currentGameId = null;

function openGame(gameId) {
  document.querySelector('#page-espaco .games-grid').style.display = 'none';
  const container = document.getElementById('game-' + gameId);
  if (container) {
    container.classList.add('active');
    gameStartTime = new Date();
    currentGameId = gameId;
    logToGoogleSheets('jogo', 'iniciou_' + gameId);
    
    if (gameId === 'campo') initMinesweeper();
    if (gameId === 'flappy') initFlappy();
    if (gameId === 'velha') initVelha();
    if (gameId === 'forca') initForca();
    if (gameId === 'tetris') initTetris();
    if (gameId === 'memoria') initMemoria();
  }
}

function closeGame(isManual = false) {
  // Missão: Só completa se havia um jogo ativo sendo jogado
  const activeGame = document.querySelector('.game-container.active');
  if (activeGame) {
    completeMission('jogo');
    
    // Log de duração (TCC)
    if (gameStartTime) {
      const duration = Math.floor((new Date() - gameStartTime) / 1000);
      logToGoogleSheets('jogo', 'encerrou_' + currentGameId, duration + 's');
      gameStartTime = null;
      currentGameId = null;
    }
  }
  
  document.querySelectorAll('.game-container').forEach(g => g.classList.remove('active'));
  const grid = document.querySelector('#page-espaco .games-grid');
  if (grid) grid.style.display = '';
  if (flappyRAF) cancelAnimationFrame(flappyRAF);
  if (tetrisRAF) cancelAnimationFrame(tetrisRAF);
  
  // Só volta para a página de espaço lúdico se o usuário clicou no botão "Voltar"
  if (isManual) {
    navigateTo('espaco');
  }
}
// --- MINESWEEPER ---
const MINE_SIZE = 8;
const MINE_COUNT = 10;
let mineBoard = [];
let mineRevealed = [];
let mineGameOver = false;
function initMinesweeper() {
  mineGameOver = false;
  mineBoard = Array(MINE_SIZE * MINE_SIZE).fill(0);
  mineRevealed = Array(MINE_SIZE * MINE_SIZE).fill(false);
  // Place mines
  let placed = 0;
  while (placed < MINE_COUNT) {
    const pos = Math.floor(Math.random() * MINE_SIZE * MINE_SIZE);
    if (mineBoard[pos] !== -1) {
      mineBoard[pos] = -1;
      placed++;
    }
  }
  // Count neighbors
  for (let i = 0; i < MINE_SIZE * MINE_SIZE; i++) {
    if (mineBoard[i] === -1) continue;
    let count = 0;
    getNeighbors(i).forEach(n => { if (mineBoard[n] === -1) count++; });
    mineBoard[i] = count;
  }
  renderMinesweeper();
  document.getElementById('mineStatus').textContent = '💣 ' + MINE_COUNT + ' minas escondidas';
}
function getNeighbors(idx) {
  const row = Math.floor(idx / MINE_SIZE);
  const col = idx % MINE_SIZE;
  const neighbors = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr, nc = col + dc;
      if (nr >= 0 && nr < MINE_SIZE && nc >= 0 && nc < MINE_SIZE) {
        neighbors.push(nr * MINE_SIZE + nc);
      }
    }
  }
  return neighbors;
}
function renderMinesweeper() {
  const board = document.getElementById('mineBoard');
  board.innerHTML = '';
  for (let i = 0; i < MINE_SIZE * MINE_SIZE; i++) {
    const cell = document.createElement('button');
    cell.className = 'mine-cell';
    if (mineRevealed[i]) {
      cell.classList.add('revealed');
      if (mineBoard[i] === -1) {
        cell.classList.add('mine');
        cell.textContent = '💣';
      } else if (mineBoard[i] > 0) {
        cell.textContent = mineBoard[i];
        const colors = ['', '#1976d2', '#388e3c', '#d32f2f', '#7b1fa2', '#ff8f00', '#0097a7', '#424242', '#9e9e9e'];
        cell.style.color = colors[mineBoard[i]];
      }
    }
    cell.addEventListener('click', () => revealCell(i));
    board.appendChild(cell);
  }
}
function revealCell(idx) {
  if (mineGameOver || mineRevealed[idx]) return;
  mineRevealed[idx] = true;
  if (mineBoard[idx] === -1) {
    mineGameOver = true;
    mineRevealed = mineRevealed.map(() => true);
    document.getElementById('mineStatus').textContent = '💥 Boom! Tente novamente!';
  } else if (mineBoard[idx] === 0) {
    // Flood fill
    const queue = [idx];
    while (queue.length) {
      const current = queue.shift();
      getNeighbors(current).forEach(n => {
        if (!mineRevealed[n]) {
          mineRevealed[n] = true;
          if (mineBoard[n] === 0) queue.push(n);
        }
      });
    }
  }
  // Check win
  const unrevealed = mineRevealed.filter((r, i) => !r && mineBoard[i] !== -1).length;
  if (unrevealed === 0 && !mineGameOver) {
    mineGameOver = true;
    document.getElementById('mineStatus').textContent = '🎉 Parabéns! Você venceu!';
  }
  renderMinesweeper();
}
// --- FLAPPY BIRD ---
let flappyRAF = null;
function initFlappy() {
  const canvas = document.getElementById('flappyCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let bird = { x: 80, y: 200, vy: 0, r: 14 };
  let pipes = [];
  let score = 0;
  let frame = 0;
  let gameOver = false;
  const gravity = 0.35;
  const jump = -6;
  const pipeGap = 130;
  const pipeWidth = 45;
  const pipeSpeed = 2;
  function spawnPipe() {
    const gapY = 80 + Math.random() * (canvas.height - 200);
    pipes.push({ x: canvas.width, gapY, passed: false });
  }
  function reset() {
    bird = { x: 80, y: 200, vy: 0, r: 14 };
    pipes = [];
    score = 0;
    frame = 0;
    gameOver = false;
    spawnPipe();
  }
  function flap() {
    if (gameOver) { reset(); return; }
    bird.vy = jump;
  }
  canvas.addEventListener('click', flap);
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); flap(); });
  document.addEventListener('keydown', (e) => { if (e.code === 'Space') flap(); });
  function update() {
    if (gameOver) return;
    bird.vy += gravity;
    bird.y += bird.vy;
    frame++;
    if (frame % 90 === 0) spawnPipe();
    pipes.forEach(p => {
      p.x -= pipeSpeed;
      // Collision
      if (bird.x + bird.r > p.x && bird.x - bird.r < p.x + pipeWidth) {
        if (bird.y - bird.r < p.gapY || bird.y + bird.r > p.gapY + pipeGap) {
          gameOver = true;
        }
      }
      if (!p.passed && p.x + pipeWidth < bird.x) {
        p.passed = true;
        score++;
      }
    });
    pipes = pipes.filter(p => p.x > -pipeWidth);
    if (bird.y > canvas.height || bird.y < 0) gameOver = true;
  }
  function draw() {
    // Sky
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Ground
    ctx.fillStyle = '#8BC34A';
    ctx.fillRect(0, canvas.height - 30, canvas.width, 30);
    // Pipes
    pipes.forEach(p => {
      ctx.fillStyle = '#f4a8ba';
      ctx.fillRect(p.x, 0, pipeWidth, p.gapY);
      ctx.fillRect(p.x, p.gapY + pipeGap, pipeWidth, canvas.height - p.gapY - pipeGap);
      ctx.fillStyle = '#ec7a97';
      ctx.fillRect(p.x - 3, p.gapY - 20, pipeWidth + 6, 20);
      ctx.fillRect(p.x - 3, p.gapY + pipeGap, pipeWidth + 6, 20);
    });
    // Bird
    ctx.fillStyle = '#FFD54F';
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF8F00';
    ctx.beginPath();
    ctx.moveTo(bird.x + bird.r, bird.y);
    ctx.lineTo(bird.x + bird.r + 8, bird.y - 3);
    ctx.lineTo(bird.x + bird.r + 8, bird.y + 3);
    ctx.fill();
    // Score
    ctx.fillStyle = 'white';
    ctx.font = 'bold 28px Nunito';
    ctx.textAlign = 'center';
    ctx.fillText(score, canvas.width / 2, 50);
    if (gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'white';
      ctx.font = 'bold 24px Nunito';
      ctx.fillText('Toque para recomeçar', canvas.width / 2, canvas.height / 2);
    }
  }
  function loop() {
    update();
    draw();
    flappyRAF = requestAnimationFrame(loop);
  }
  reset();
  loop();
}
// --- JOGO DA VELHA ---
let velhaBoard = Array(9).fill('');
let velhaTurn = 'X';
let velhaGameOver = false;
function initVelha() {
  velhaBoard = Array(9).fill('');
  velhaTurn = 'X';
  velhaGameOver = false;
  document.getElementById('velhaStatus').textContent = 'Sua vez (X)';
  renderVelha();
}
function renderVelha() {
  const board = document.getElementById('velhaBoard');
  board.innerHTML = '';
  velhaBoard.forEach((cell, i) => {
    const btn = document.createElement('div');
    btn.className = 'tic-cell';
    btn.textContent = cell;
    if (cell === 'X') btn.style.color = '#e04d74';
    if (cell === 'O') btn.style.color = '#b76e79';
    btn.onclick = () => playVelha(i);
    board.appendChild(btn);
  });
}
function playVelha(i) {
  if (velhaBoard[i] || velhaGameOver) return;
  velhaBoard[i] = velhaTurn;
  renderVelha();

  if (checkVelhaWin()) {
    document.getElementById('velhaStatus').textContent = `${velhaTurn} Venceu! 🎉`;
    velhaGameOver = true;
  } else if (!velhaBoard.includes('')) {
    document.getElementById('velhaStatus').textContent = 'Deu Velha! 🤝';
    velhaGameOver = true;
  } else {
    velhaTurn = velhaTurn === 'X' ? 'O' : 'X';
    document.getElementById('velhaStatus').textContent = `Sua vez (${velhaTurn})`;
  }
}
function checkVelhaWin() {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  return lines.some(l => velhaBoard[l[0]] && velhaBoard[l[0]] === velhaBoard[l[1]] && velhaBoard[l[1]] === velhaBoard[l[2]]);
}
// --- DESCUBRA A PALAVRA (FORCA) ---
let forcaWord = '';
let forcaGuesses = [];
let forcaErrors = 0;
const MAX_ERRORS = 6;
const WORDS = ['ESPERANCA', 'CORAGEM', 'RESILIENCIA', 'AMOR', 'FLORIR', 'PAZ', 'ACOLHIMENTO', 'VIDA', 'GENTILEZA', 'CUIDADO', 'LUZ', 'FORCA'];
function initForca() {
  forcaWord = WORDS[Math.floor(Math.random() * WORDS.length)];
  forcaGuesses = [];
  forcaErrors = 0;
  renderForca();
}
function renderForca() {
  const wordEl = document.getElementById('forcaWord');
  const keyboardEl = document.getElementById('forcaKeyboard');
  const statusEl = document.getElementById('forcaStatus');

  let displayWord = '';
  let won = true;
  for (let char of forcaWord) {
    if (forcaGuesses.includes(char)) {
      displayWord += char + ' ';
    } else {
      displayWord += '_ ';
      won = false;
    }
  }
  wordEl.textContent = displayWord.trim();

  if (won) {
    statusEl.textContent = '🎉 Você adivinhou!';
    keyboardEl.innerHTML = '';
    return;
  }

  if (forcaErrors >= MAX_ERRORS) {
    statusEl.textContent = `Poxa! A palavra era ${forcaWord}`;
    wordEl.textContent = forcaWord.split('').join(' ');
    keyboardEl.innerHTML = '';
    return;
  }

  statusEl.textContent = `Erros: ${forcaErrors} / ${MAX_ERRORS} 🌸`;

  keyboardEl.innerHTML = '';
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(letter => {
    const btn = document.createElement('button');
    btn.textContent = letter;
    btn.className = 'forca-key';
    btn.disabled = forcaGuesses.includes(letter);
    btn.onclick = () => {
      forcaGuesses.push(letter);
      if (!forcaWord.includes(letter)) forcaErrors++;
      renderForca();
    };
    keyboardEl.appendChild(btn);
  });
}

// --- TETRIS ---
const TETRIS_COLS = 10;
const TETRIS_ROWS = 20;
const BLOCK_SIZE = 20; // 200/10

let tetrisBoard = [];
let tetrisScore = 0;
let tetrisRAF = null;
let tetrisDropCounter = 0;
let tetrisDropInterval = 1000;
let tetrisLastTime = 0;

const TETRIS_COLORS = [
  null,
  '#FF0D72', // T
  '#0DC2FF', // I
  '#0DFF72', // S
  '#F538FF', // Z
  '#FF8E0D', // L
  '#FFE138', // J
  '#3877FF'  // O
];

const TETRIS_PIECES = [
  [],
  [[0,0,0],[1,1,1],[0,1,0]],
  [[0,2,0,0],[0,2,0,0],[0,2,0,0],[0,2,0,0]],
  [[0,3,3],[3,3,0],[0,0,0]],
  [[4,4,0],[0,4,4],[0,0,0]],
  [[0,5,0],[0,5,0],[0,5,5]],
  [[0,6,0],[0,6,0],[6,6,0]],
  [[7,7],[7,7]]
];

let player = {
  pos: {x: 0, y: 0},
  matrix: null,
};

function createMatrix(w, h) {
  const matrix = [];
  while (h--) matrix.push(new Array(w).fill(0));
  return matrix;
}

function drawTetrisMatrix(matrix, offset, ctx) {
  matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        ctx.fillStyle = TETRIS_COLORS[value];
        ctx.fillRect((x + offset.x) * BLOCK_SIZE, (y + offset.y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        ctx.strokeStyle = '#fff';
        ctx.strokeRect((x + offset.x) * BLOCK_SIZE, (y + offset.y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
      }
    });
  });
}

function tetrisMerge(board, player) {
  player.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        board[y + player.pos.y][x + player.pos.x] = value;
      }
    });
  });
}

function tetrisCollide(board, player) {
  const m = player.matrix;
  const o = player.pos;
  for (let y = 0; y < m.length; ++y) {
    for (let x = 0; x < m[y].length; ++x) {
      if (m[y][x] !== 0 && (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
        return true;
      }
    }
  }
  return false;
}

function tetrisSweep() {
  let rowCount = 1;
  outer: for (let y = tetrisBoard.length - 1; y >= 0; --y) {
    for (let x = 0; x < tetrisBoard[y].length; ++x) {
      if (tetrisBoard[y][x] === 0) continue outer;
    }
    const row = tetrisBoard.splice(y, 1)[0].fill(0);
    tetrisBoard.unshift(row);
    ++y;
    tetrisScore += rowCount * 10;
    rowCount *= 2;
  }
  document.getElementById('tetrisScore').textContent = 'Pontos: ' + tetrisScore;
}

function tetrisResetPlayer() {
  const pieces = '1234567';
  const type = pieces[pieces.length * Math.random() | 0];
  player.matrix = TETRIS_PIECES[type];
  player.pos.y = 0;
  player.pos.x = (tetrisBoard[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);
  
  if (tetrisCollide(tetrisBoard, player)) {
    tetrisBoard = createMatrix(TETRIS_COLS, TETRIS_ROWS);
    tetrisScore = 0;
    tetrisDropInterval = 1000;
    document.getElementById('tetrisScore').textContent = 'FIM DE JOGO! Pontos: 0';
  }
}

function tetrisUpdate(time = 0) {
  const dt = time - tetrisLastTime;
  tetrisLastTime = time;
  tetrisDropCounter += dt;
  if (tetrisDropCounter > tetrisDropInterval) {
    tetrisDrop();
  }
  tetrisDraw();
  tetrisRAF = requestAnimationFrame(tetrisUpdate);
}

function tetrisDraw() {
  const canvas = document.getElementById('tetrisCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawTetrisMatrix(tetrisBoard, {x: 0, y: 0}, ctx);
  drawTetrisMatrix(player.matrix, player.pos, ctx);
}

function tetrisDrop() {
  player.pos.y++;
  if (tetrisCollide(tetrisBoard, player)) {
    player.pos.y--;
    tetrisMerge(tetrisBoard, player);
    tetrisResetPlayer();
    tetrisSweep();
    tetrisDropInterval = Math.max(100, tetrisDropInterval - 5); // Speeds up
  }
  tetrisDropCounter = 0;
}

function tetrisMove(dir) {
  player.pos.x += dir;
  if (tetrisCollide(tetrisBoard, player)) {
    player.pos.x -= dir;
  }
}

function tetrisRotate() {
  const pos = player.pos.x;
  let offset = 1;
  const matrix = player.matrix;
  for (let y = 0; y < matrix.length; ++y) {
    for (let x = 0; x < y; ++x) {
      [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
    }
  }
  matrix.forEach(row => row.reverse());
  
  while (tetrisCollide(tetrisBoard, player)) {
    player.pos.x += offset;
    offset = -(offset + (offset > 0 ? 1 : -1));
    if (offset > matrix[0].length) {
      // rotate back
      matrix.forEach(row => row.reverse());
      for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
          [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
      }
      player.pos.x = pos;
      return;
    }
  }
}

function initTetris() {
  if (tetrisRAF) cancelAnimationFrame(tetrisRAF);
  tetrisBoard = createMatrix(TETRIS_COLS, TETRIS_ROWS);
  tetrisScore = 0;
  tetrisDropCounter = 0;
  tetrisDropInterval = 1000;
  document.getElementById('tetrisScore').textContent = 'Pontos: 0';
  tetrisResetPlayer();
  tetrisUpdate();
}

document.addEventListener('keydown', event => {
  const container = document.getElementById('game-tetris');
  if (container && container.classList.contains('active')) {
    if (event.keyCode === 37) tetrisMove(-1);
    if (event.keyCode === 39) tetrisMove(1);
    if (event.keyCode === 40) tetrisDrop();
    if (event.keyCode === 38) tetrisRotate();
  }
});

// --- JOGO DA MEMÓRIA ---
const MEMORIA_EMOJIS = ['🌸', '🌺', '🌻', '🌼', '🌹', '🌷', '🌿', '🍀'];
let memoriaFlipped = [];
let memoriaMatches = 0;
let memoriaLocked = false;

function initMemoria() {
  const board = document.getElementById('memoriaBoard');
  document.getElementById('memoriaStatus').textContent = 'Encontre os pares!';
  board.innerHTML = '';
  memoriaFlipped = [];
  memoriaMatches = 0;
  memoriaLocked = false;
  
  // Create 16 cards (8 pairs)
  const deck = [...MEMORIA_EMOJIS, ...MEMORIA_EMOJIS].sort(() => Math.random() - 0.5);
  
  deck.forEach((emoji, index) => {
    const card = document.createElement('div');
    card.className = 'memory-card';
    card.dataset.emoji = emoji;
    
    const inner = document.createElement('span');
    inner.className = 'memory-card-inner';
    inner.textContent = emoji;
    card.appendChild(inner);
    
    card.onclick = () => flipMemoriaCard(card);
    board.appendChild(card);
  });
}

function flipMemoriaCard(card) {
  if (memoriaLocked) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
  
  card.classList.add('flipped');
  memoriaFlipped.push(card);
  
  if (memoriaFlipped.length === 2) {
    memoriaLocked = true;
    const [c1, c2] = memoriaFlipped;
    if (c1.dataset.emoji === c2.dataset.emoji) {
      setTimeout(() => {
        c1.classList.replace('flipped', 'matched');
        c2.classList.replace('flipped', 'matched');
        memoriaFlipped = [];
        memoriaMatches++;
        if (memoriaMatches === MEMORIA_EMOJIS.length) {
          document.getElementById('memoriaStatus').textContent = 'Parabéns! Você venceu! 🎉';
        }
        memoriaLocked = false;
      }, 500);
    } else {
      setTimeout(() => {
        c1.classList.remove('flipped');
        c2.classList.remove('flipped');
        memoriaFlipped = [];
        memoriaLocked = false;
      }, 1000);
    }
  }
}

// --- STREAK & JARDIM ---
function updateStreak() {
  let streak = parseInt(localStorage.getItem('florir_streak')) || 0;
  let lastTime = parseInt(localStorage.getItem('florir_lastTime')) || 0;
  
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const ONE_DAY = 86400000;
  
  if (lastTime < todayMidnight) {
    if (lastTime >= todayMidnight - ONE_DAY) {
      streak++;
    } else {
      streak = 1;
    }
    localStorage.setItem('florir_streak', streak);
    localStorage.setItem('florir_lastTime', now.getTime());
  } else if (streak === 0) {
    streak = 1;
    localStorage.setItem('florir_streak', streak);
    localStorage.setItem('florir_lastTime', now.getTime());
  }
  
  updateStreakUI(streak);
}

function updateStreakUI(streak) {
  const els = document.querySelectorAll('.streak-count-display');
  els.forEach(el => {
    el.textContent = streak;
    // Pequeno efeito de brilho ao atualizar
    el.style.transition = 'transform 0.3s ease';
    el.style.transform = 'scale(1.2)';
    setTimeout(() => el.style.transform = 'scale(1)', 300);
  });
  renderGarden(streak);
}

function renderGarden(streak) {
  const container = document.getElementById('gardenContainer');
  if (!container) return;
  container.innerHTML = '';
  
  if (streak === 0) {
    container.innerHTML = '<p style="color:rgba(255,255,255,0.7); font-size:14px;">Inicie sua jornada para ver a vida brotar!</p>';
    return;
  }

  const fullFlowers = Math.floor((streak - 1) / 5);
  const currentStage = ((streak - 1) % 5) + 1;
  
  const FLOWERS = ['🌸', '🌺', '🌻', '🌼', '🌹', '🪷', '🌷', '💐'];
  
  // Renderiza as flores de ciclos anteriores (cada 5 dias)
  for (let i = 0; i < fullFlowers; i++) {
    const flower = FLOWERS[i % FLOWERS.length];
    const plantEl = createPlantElement(flower, true); // Flores completas sempre têm grama
    plantEl.classList.add('full-flower');
    container.appendChild(plantEl);
  }
  
  // Renderiza a planta atual em crescimento
  let growingEmoji = '🟤'; // Estágio 1: Semente
  let showGrass = false;
  
  if (currentStage >= 2) growingEmoji = '🌱'; // Estágio 2: Broto
  if (currentStage >= 3) showGrass = true;    // Estágio 3: Começa a graminha
  if (currentStage === 3) growingEmoji = '🌿'; // Estágio 3: Folhas
  if (currentStage === 4) growingEmoji = '🌷'; // Estágio 4: Botão
  if (currentStage === 5) growingEmoji = FLOWERS[fullFlowers % FLOWERS.length]; // Estágio 5: Flor completa
  
  const currentPlant = createPlantElement(growingEmoji, showGrass);
  container.appendChild(currentPlant);

  // Se completou todas as missões de hoje, mostra um bônus visual
  const missions = JSON.parse(localStorage.getItem('florir_missions_today') || '{}');
  const allDone = Object.values(missions).length > 0 && Object.values(missions).every(v => v === true);
  if (allDone) {
    const msg = document.createElement('div');
    msg.style = "position:absolute; top:-40px; left:0; width:100%; text-align:center; color:#fff; font-size:12px; background:rgba(76,175,80,0.8); padding:4px; border-radius:10px; animation: fadeInUp 0.5s;";
    msg.textContent = "✨ Todas as missões cumpridas hoje! Jardim hidratado.";
    container.appendChild(msg);
  }
}

function createPlantElement(emoji, hasGrass) {
  const wrapper = document.createElement('div');
  wrapper.className = 'garden-plant';
  
  const plant = document.createElement('div');
  plant.className = 'garden-emoji';
  plant.textContent = emoji;
  
  const soil = document.createElement('div');
  soil.className = 'garden-soil';
  
  // Adiciona graminhas verdes fofas se a planta estiver crescida
  if (hasGrass) {
    const grass = document.createElement('div');
    grass.className = 'garden-grass';
    grass.textContent = '🌱'; // Mini graminha
    wrapper.appendChild(grass);
    
    const grass2 = document.createElement('div');
    grass2.className = 'garden-grass2';
    grass2.textContent = '🍃';
    wrapper.appendChild(grass2);
  }
  
  wrapper.appendChild(plant);
  wrapper.appendChild(soil);
  return wrapper;
}

// --- FINAL VERSION CLEANUP ---
// Test functions removed.
