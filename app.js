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
  musicas: '🎶 Músicas que Acalmam',
  jardim: '🌱 Meu Jardim'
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
let currentPage = null;

function navigateTo(pageId) {
  if (!document.getElementById('page-' + pageId)) pageId = 'home';
  const alreadyHere = currentPage === pageId;
  currentPage = pageId;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + pageId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }
  document.getElementById('navTitle').textContent = pageTitles[pageId] || '🌸 Florir';
  const btnBack = document.getElementById('btnBack');
  if (pageId === 'home') {
    btnBack.classList.remove('visible');
  } else {
    btnBack.classList.add('visible');
  }
  if (window.location.hash !== '#' + pageId) {
    window.location.hash = pageId;
  }

  // Alterar o hash dispara "hashchange" e chama navigateTo de novo;
  // o guard abaixo evita telemetria e missões duplicadas.
  if (alreadyHere) return;

  logToGoogleSheets('navegacao', 'visitou_' + pageId);
  trackPageVisit(pageId);
  closeGame();
  if (pageId === 'lafora') {
    loadWeather();
    setTimeout(() => {
      if (currentPage === 'lafora') missionEvent('lafora_view');
    }, 5000);
  }
  if (pageId === 'formulario') {
    loadTallyForm();
    setTimeout(() => {
      if (currentPage === 'formulario') missionEvent('form_submit');
    }, 30000);
  }
  if (pageId === 'jardim') {
    renderGarden();
    renderFrequencyMap();
    renderShop();
    updateCoinsUI();
  }
  if (pageId === 'sementes') {
    setTimeout(() => {
      if (currentPage === 'sementes') missionEvent('sementes_view');
    }, 5000);
  }
  if (pageId === 'espaco') renderRecords();
}

// Missão "Exploradora": conta cantinhos diferentes visitados no dia
function trackPageVisit(pageId) {
  if (pageId === 'home') return;
  const today = new Date().toLocaleDateString('pt-BR');
  let visited = JSON.parse(localStorage.getItem('florir_pages_today') || '{}');
  if (visited.date !== today) visited = { date: today, pages: [] };
  if (!visited.pages.includes(pageId)) {
    visited.pages.push(pageId);
    localStorage.setItem('florir_pages_today', JSON.stringify(visited));
    missionEvent('pages_visited', visited.pages.length, 'max');
  }
}

function handleRoute() {
  const page = window.location.hash.replace('#', '') || 'home';
  navigateTo(page);
}
window.addEventListener('hashchange', handleRoute);

// Initial load
window.addEventListener('DOMContentLoaded', () => {
  // Os dados da participante NUNCA são apagados: a ofensiva, o nome e o
  // histórico ficam guardados no aparelho para sempre.
  localStorage.setItem('florir_vTeste_Final', 'true');

  handleRoute();
  renderVideos();
  updateSky();
  updateStreak();
  initMissions();
  initSementeDoDia();
  renderBreathTechniques();
  renderShop();
  renderDecorations();
  renderRecords();
  updateCoinsUI();
  startMidnightWatcher();
  startCornerNotifScheduler();
  initTallyListener();
  registerServiceWorker();

  if (!localStorage.getItem('florir_user_id')) {
    showOnboarding();
  } else {
    maybeShowDailyPopup();
    dailyGift();
  }
});

// =============================================
// ONBOARDING (cadastro único, sem re-login)
// =============================================
function showOnboarding() {
  window.scrollTo(0, 0);
  document.getElementById('onboardingOverlay').style.display = 'flex';
  const input = document.getElementById('onboardName');
  input.onkeydown = (e) => { if (e.key === 'Enter') onboardContinue(); };
  // preventScroll: focar o campo NÃO pode rolar a página (senão cai no meio)
  setTimeout(() => input.focus({ preventScroll: true }), 300);
}

function normalizeName(raw) {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .split(' ')
    .map(w => (w.length > 2 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
}

function onboardContinue() {
  const input = document.getElementById('onboardName');
  const errorEl = document.getElementById('onboardError');
  const name = normalizeName(input.value);
  const words = name.split(' ').filter(w => w.length >= 2);

  if (name.length < 5 || words.length < 2 || /[0-9]/.test(name)) {
    errorEl.textContent = 'Por favor, digite seu nome e sobrenome, sem números. 🌸';
    errorEl.style.display = 'block';
    input.focus();
    return;
  }
  errorEl.style.display = 'none';
  document.getElementById('onboardNamePreview').textContent = name;
  document.getElementById('onboardStep1').style.display = 'none';
  document.getElementById('onboardStep2').style.display = 'block';
  window.scrollTo(0, 0);
}

function onboardBack() {
  document.getElementById('onboardStep2').style.display = 'none';
  document.getElementById('onboardStep1').style.display = 'block';
  setTimeout(() => document.getElementById('onboardName').focus({ preventScroll: true }), 100);
}

function scrollTopInstant() {
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto'; // ignora o scroll suave do CSS
  window.scrollTo(0, 0);
  html.style.scrollBehavior = prev;
}

function onboardConfirm() {
  const name = document.getElementById('onboardNamePreview').textContent;
  localStorage.setItem('florir_user_id', name);
  document.getElementById('onboardingOverlay').style.display = 'none';
  // Após cadastrar, a pessoa cai no TOPO (banner Florir) para ler a introdução
  navigateTo('home');
  scrollTopInstant();
  logToGoogleSheets('interacao', 'cadastro_realizado', name);
  dailyGift();
  const firstName = name.split(' ')[0];
  showLovePopup(`Que alegria ter você aqui, ${firstName}! 🌷 Este é o seu cantinho de acolhimento. Respire fundo... e vamos florescer juntas. 💗`, '🌷');
}

// =============================================
// VIRADA DO DIA (00h) — missões, semente e jardim
// =============================================
let lastSeenDate = new Date().toLocaleDateString('pt-BR');

function startMidnightWatcher() {
  setInterval(() => {
    const today = new Date().toLocaleDateString('pt-BR');
    if (today !== lastSeenDate) {
      lastSeenDate = today;
      updateStreak();
      initMissions();
      initSementeDoDia();
      updateSky();
      maybeShowDailyPopup();
    }
  }, 60000);
}

// =============================================
// SERVICE WORKER (PWA instalável / offline)
// =============================================
function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').catch(() => { });
  }
}

// =============================================
// FORMULÁRIO — detecção de envio do Tally
// =============================================
function initTallyListener() {
  window.addEventListener('message', (e) => {
    if (typeof e.data !== 'string') return;
    try {
      const payload = JSON.parse(e.data);
      if (payload && payload.event === 'Tally.FormSubmitted') {
        missionEvent('form_submit');
        logToGoogleSheets('interacao', 'enviou_formulario');
        showLovePopup('Obrigada por compartilhar como você está se sentindo. Cada resposta sua é um ato de coragem e autocuidado. 💗', '📋');
      }
    } catch (err) { /* mensagem de outra origem, ignora */ }
  });
}

// =============================================
// BANCO DE DEPOIMENTOS (Sementes)
// =============================================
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
  // Apenas as imagens que existem na pasta (não há Depoimento5.png).
  // O índice muda à 00h de cada dia, ciclando os depoimentos.
  const AVAILABLE_IMAGES = [1, 2, 3, 4, 6];
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const imageNum = AVAILABLE_IMAGES[dayOfYear % AVAILABLE_IMAGES.length];
  const fallback = TESTIMONIALS[dayOfYear % TESTIMONIALS.length];
  container.innerHTML = `
    <div class="semente-do-dia-wrapper">
      <img src="images/Depoimento${imageNum}.png" class="semente-img" alt="Depoimento do Dia"
        onerror="this.parentElement.innerHTML='<div class=\\'testimonial-card\\'><p class=\\'quote-text\\'>&ldquo;${fallback.text}&rdquo;</p><p class=\\'text-center\\' style=\\'color:var(--rose-gold);font-weight:700;\\'>— ${fallback.author}</p></div>'">
    </div>
  `;
}

// =============================================
// PÉTALAS (moedas do aplicativo)
// =============================================
const MISSION_REWARD = 10;
const ALL_DONE_BONUS = 15;
const DAILY_GIFT = 5;

function getCoins() {
  return parseInt(localStorage.getItem('florir_coins')) || 0;
}

function addCoins(n) {
  localStorage.setItem('florir_coins', Math.max(0, getCoins() + n));
  updateCoinsUI();
}

function updateCoinsUI() {
  document.querySelectorAll('.coins-display').forEach(el => {
    el.textContent = getCoins();
  });
}

function dailyGift() {
  const today = new Date().toLocaleDateString('pt-BR');
  if (localStorage.getItem('florir_last_gift') === today) return;
  localStorage.setItem('florir_last_gift', today);
  addCoins(DAILY_GIFT);
  setTimeout(() => showToast(`🎁 Presente do dia: +${DAILY_GIFT} 🌸 pétalas!`), 2500);
}

// =============================================
// CATÁLOGO DE MISSÕES (repertório completo)
// =============================================
// Cada missão tem: evento que a completa, meta (goal) e página onde acontece.
// Todas as missões são leves e rápidas — dá para cumprir cada uma em menos de um minuto.
const MISSION_CATALOG = [
  // Respiração (curtinha)
  { id: 'breath20', page: 'respira', icon: '🧘', title: 'Pausa para Respirar', instruction: 'Toque aqui, aperte "▶ Começar" e respire por 20 segundos', event: 'breathing_seconds', goal: 20, unit: 's' },
  { id: 'breath478', page: 'respira', icon: '🪷', title: 'Respiração do Sono', instruction: 'Toque aqui, escolha a técnica 4-7-8 e respire por 20 segundos', event: 'breathing478_seconds', goal: 20, unit: 's' },
  // Sementes de Coragem
  { id: 'sementes1', page: 'sementes', icon: '🌱', title: 'Cultivar Coragem', instruction: 'Toque aqui e leia com calma o depoimento de hoje', event: 'sementes_view', goal: 1 },
  // Mensagem do dia
  { id: 'mensagem1', page: 'home', icon: '💌', title: 'Palavra de Coragem', instruction: 'Toque no botão "Mensagem do Dia" na tela inicial e leia com o coração', event: 'mensagem_view', goal: 1 },
  // Lá Fora
  { id: 'lafora1', page: 'lafora', icon: '🖼️', title: 'Observar o Mundo', instruction: 'Toque aqui e observe o céu e o clima por alguns segundos', event: 'lafora_view', goal: 1 },
  // Jardim
  { id: 'jardim1', page: 'jardim', icon: '💧', title: 'Regar o Jardim', instruction: 'Toque aqui e aperte o botão "💧 Regar meu jardim"', event: 'jardim_water', goal: 1 },
  // Vídeos, sons e músicas
  { id: 'video1', page: 'palavras', icon: '▶', title: 'Nutrir a Mente', instruction: 'Toque aqui e dê play em um vídeo inspirador', event: 'video_palavras', goal: 1 },
  { id: 'som1', page: 'som', icon: '🔊', title: 'Som de Acolhimento', instruction: 'Toque aqui e dê play em um áudio de acolhimento', event: 'video_som', goal: 1 },
  { id: 'musicas1', page: 'musicas', icon: '🎶', title: 'Músicas que Acalmam', instruction: 'Toque aqui e dê play na playlist de músicas', event: 'musicas_play', goal: 1 },
  // Jogos (metas leves e vencíveis)
  { id: 'jogo30', page: 'espaco', icon: '🕹️', title: 'Dose de Leveza', instruction: 'Toque aqui e jogue qualquer jogo por meio minutinho', event: 'game_seconds', goal: 30, unit: 's' },
  { id: 'memoria_win', page: 'espaco', icon: '🌸', title: 'Mestra da Memória', instruction: 'Toque aqui e complete o nível 1 do Jogo da Memória', event: 'memoria_win', goal: 1 },
  { id: 'forca_win', page: 'espaco', icon: '📝', title: 'Descobridora de Palavras', instruction: 'Toque aqui e descubra uma palavra no Jogo da Palavra', event: 'forca_win', goal: 1 },
  { id: 'pintar1', page: 'espaco', icon: '🎨', title: 'Momento de Arte', instruction: 'Toque aqui e pinte um desenho na Pintura Relaxante', event: 'pintar_done', goal: 1 },
  { id: 'velha_played', page: 'espaco', icon: '⭕', title: 'Três em Linha', instruction: 'Toque aqui e jogue uma partida do Jogo da Velha', event: 'velha_played', goal: 1 },
  { id: 'g2048_move', page: 'espaco', icon: '🔢', title: 'Juntando Flores', instruction: 'Toque aqui e junte duas peças iguais no 2048 Zen', event: 'g2048_merge', goal: 1 },
  { id: 'caca_found', page: 'espaco', icon: '🔤', title: 'Caçadora de Palavras', instruction: 'Toque aqui e encontre uma palavra no Caça-palavras', event: 'caca_found', goal: 1 },
  { id: 'puzzle_move', page: 'espaco', icon: '🧩', title: 'Montando com Calma', instruction: 'Toque aqui e mova algumas peças do Quebra-cabeça', event: 'puzzle_move', goal: 3, unit: 'peças' },
  // Exploração (bem fácil)
  { id: 'explorar3', page: 'home', icon: '🧭', title: 'Exploradora do Florir', instruction: 'Visite 3 cantinhos diferentes do aplicativo hoje', event: 'pages_visited', goal: 3, mode: 'max' }
];

// Missão especial de sexta-feira (formulário GAD-7 semanal)
const FORM_MISSION = { id: 'form', page: 'formulario', icon: '📅', title: 'Relato Semanal', instruction: 'Toque aqui e responda como você se sentiu esta semana', event: 'form_submit', goal: 1 };

function getMissionDef(id) {
  if (id === 'form') return FORM_MISSION;
  return MISSION_CATALOG.find(m => m.id === id);
}

// =============================================
// MISSÕES E HISTÓRICO
// =============================================
let missionsToday = {};

function initMissions(force) {
  const today = new Date().toLocaleDateString('pt-BR');
  const lastDate = localStorage.getItem('florir_missions_date');
  const stored = JSON.parse(localStorage.getItem('florir_missions_today') || '{}');
  const storedValid = Object.keys(stored).length > 0 && Object.keys(stored).every(id => getMissionDef(id));

  if (lastDate !== today || force || !storedValid) {
    // Fisher-Yates + no máximo 1 missão por página (variedade garantida)
    const pool = [...MISSION_CATALOG];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const selected = [];
    const usedPages = new Set();
    for (const m of pool) {
      if (selected.length >= 3) break;
      if (usedPages.has(m.page)) continue;
      usedPages.add(m.page);
      selected.push(m);
    }

    missionsToday = {};
    selected.forEach(m => { missionsToday[m.id] = false; });

    if (new Date().getDay() === 5) {
      missionsToday[FORM_MISSION.id] = false;
    }

    localStorage.setItem('florir_missions_date', today);
    saveMissions();
  } else {
    missionsToday = stored;
  }

  renderMissions();
  renderFrequencyMap();
}

function saveMissions() {
  localStorage.setItem('florir_missions_today', JSON.stringify(missionsToday));
  const today = new Date().toLocaleDateString('pt-BR');
  const history = JSON.parse(localStorage.getItem('florir_history') || '{}');
  const completedCount = Object.values(missionsToday).filter(v => v === true).length;
  history[today] = completedCount;
  localStorage.setItem('florir_history', JSON.stringify(history));
  renderFrequencyMap();
}

// --- Contadores diários de progresso (segundos de respiração, pontos etc.) ---
function getDailyCounters() {
  const today = new Date().toLocaleDateString('pt-BR');
  let c = JSON.parse(localStorage.getItem('florir_counters') || '{}');
  if (c.date !== today) c = { date: today, v: {} };
  return c;
}

function getCounterValue(event) {
  return getDailyCounters().v[event] || 0;
}

// Toda funcionalidade do app dispara eventos; as missões escutam e se completam sozinhas.
function missionEvent(event, value, mode) {
  if (value === undefined) value = 1;
  const c = getDailyCounters();
  if (mode === 'max') {
    c.v[event] = Math.max(c.v[event] || 0, value);
  } else {
    c.v[event] = (c.v[event] || 0) + value;
  }
  localStorage.setItem('florir_counters', JSON.stringify(c));

  let progressChanged = false;
  Object.keys(missionsToday).forEach(id => {
    if (missionsToday[id]) return;
    const def = getMissionDef(id);
    if (!def || def.event !== event) return;
    progressChanged = true;
    if (c.v[event] >= def.goal) completeMission(id);
  });
  if (progressChanged) renderMissions();
}

function completeMission(id) {
  if (!(id in missionsToday) || missionsToday[id] === true) return;
  missionsToday[id] = true;
  saveMissions();
  renderMissions();
  logToGoogleSheets('missao', id, 'concluida');
  addCoins(MISSION_REWARD);

  const allDone = Object.values(missionsToday).every(v => v === true);
  if (allDone) {
    addCoins(ALL_DONE_BONUS);
    showLovePopup(`Você completou todas as missões de hoje! 🌸 Ganhou +${MISSION_REWARD} pétalas pela missão e um bônus de +${ALL_DONE_BONUS} por completar tudo. Seu jardim está radiante, e você também! 💗`, '🏆');
  } else {
    showToast(`✅ Missão concluída! +${MISSION_REWARD} 🌸 ${randomFrom(TOAST_CHEERS)}`);
  }
}

const TOAST_CHEERS = [
  'Você está indo muito bem! 💗',
  'Um passinho de cada vez. 🌷',
  'Seu jardim agradece! 🌸',
  'Que orgulho de você! ✨',
  'Continue florescendo! 🌻'
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// =============================================
// GOOGLE SHEETS LOG
// =============================================
async function logToGoogleSheets(tipo, acao, detalhes) {
  if (detalhes === undefined) detalhes = '-';
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwwMMvLCEPZ6p7dsUWD56vkSU8bGWWFiWq-5gpQJjYAj4JCtrzaO_MxO4_GgQ1Llp8O9A/exec';
  try {
    const data = {
      usuaria: localStorage.getItem('florir_user_id') || 'Anônima',
      data: new Date().toLocaleDateString('pt-BR'),
      hora: new Date().toLocaleTimeString('pt-BR'),
      tipo: tipo,
      acao: acao,
      detalhes: detalhes
    };
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      cache: 'no-cache',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  } catch (error) {
    console.error('Erro ao logar no Google Sheets:', error);
  }
}

// =============================================
// POP-UPS DE FORÇA E CARINHO
// =============================================
const LOVE_MESSAGES = [
  'Você é mais forte do que imagina. Cada dia da sua jornada é uma vitória. 💗',
  'Respire fundo: você não está sozinha. Estamos aqui, florescendo com você. 🌷',
  'Mesmo nos dias difíceis, existe beleza em você. Ela não se perde, se transforma. 🌸',
  'Seja gentil com você hoje. Você está fazendo o seu melhor, e isso basta. ✨',
  'Um passo de cada vez, uma flor de cada vez. Seu jardim está crescendo. 🌻',
  'Você merece todo o cuidado e carinho do mundo. Comece dando um pouquinho a si mesma. 💐',
  'A coragem não é a ausência de medo, é florescer mesmo com ele. Você é coragem. 🦋',
  'Hoje é um novo dia, uma nova chance de se acolher. Que bom que você veio. ☀️',
  'Seu coração é um jardim: regue-o com pensamentos gentis. 🪷',
  'Cada momento de autocuidado é um ato de amor por você mesma. Continue. 💗'
];

function showLovePopup(message, emoji) {
  const popup = document.getElementById('lovePopup');
  if (!popup) return;
  document.getElementById('loveMessage').textContent = message;
  document.getElementById('loveEmoji').textContent = emoji || '🌸';
  popup.style.display = 'flex';
}

function closeLovePopup() {
  document.getElementById('lovePopup').style.display = 'none';
}

function maybeShowDailyPopup() {
  const today = new Date().toLocaleDateString('pt-BR');
  if (localStorage.getItem('florir_last_popup_date') === today) return;
  localStorage.setItem('florir_last_popup_date', today);
  const userName = (localStorage.getItem('florir_user_id') || '').split(' ')[0];
  const greeting = userName ? `${userName}, ` : '';
  const dayIndex = Math.floor(Date.now() / 86400000);
  const msg = LOVE_MESSAGES[dayIndex % LOVE_MESSAGES.length];
  setTimeout(() => showLovePopup(greeting + msg), 1200);
}

// =============================================
// MENSAGEM DO DIA (versículos + autores)
// =============================================
const DAILY_MESSAGES = [
  { icon: '🕊️', quote: 'Posso todas as coisas naquele que me fortalece.', source: 'Filipenses 4:13' },
  { icon: '💪', quote: 'Sê forte e corajoso; não temas, nem te espantes, porque o Senhor, teu Deus, é contigo por onde quer que andares.', source: 'Josué 1:9' },
  { icon: '🌅', quote: 'As misericórdias do Senhor se renovam a cada manhã; grande é a sua fidelidade.', source: 'Lamentações 3:22-23' },
  { icon: '🤲', quote: 'Lança o teu cuidado sobre o Senhor, e ele te susterá.', source: 'Salmos 55:22' },
  { icon: '❤️‍🩹', quote: 'Ele sara os quebrantados de coração e liga-lhes as feridas.', source: 'Salmos 147:3' },
  { icon: '🌿', quote: 'O Senhor é o meu pastor; nada me faltará. Ele me faz repousar em pastos verdejantes.', source: 'Salmos 23:1-2' },
  { icon: '✨', quote: 'Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus.', source: 'Isaías 41:10' },
  { icon: '🌈', quote: 'Aqueles que esperam no Senhor renovarão as suas forças; correrão e não se cansarão.', source: 'Isaías 40:31' },
  { icon: '🌸', quote: 'A esperança é a capacidade de ouvir a melodia do futuro; a fé é ter coragem de dançar essa música hoje.', source: 'Rubem Alves' },
  { icon: '🦋', quote: 'No meio do inverno, aprendi finalmente que havia em mim um verão invencível.', source: 'Albert Camus' },
  { icon: '💛', quote: 'Talvez não tenha conseguido fazer o melhor, mas lutei para que o melhor fosse feito.', source: 'Martin Luther King' },
  { icon: '🌻', quote: 'A persistência é o caminho do êxito.', source: 'Charles Chaplin' },
  { icon: '⭐', quote: 'Que os nossos esforços desafiem as impossibilidades. Lembrai-vos de que as grandes proezas da história foram conquistas daquilo que parecia impossível.', source: 'Charles Chaplin' },
  { icon: '🌷', quote: 'Só se pode alcançar um grande êxito quando nos mantemos fiéis a nós mesmos.', source: 'Friedrich Nietzsche' },
  { icon: '🌟', quote: 'A vida é como andar de bicicleta. Para manter o equilíbrio, é preciso continuar em movimento.', source: 'Albert Einstein' },
  { icon: '🙏', quote: 'Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.', source: 'Salmos 37:5' },
  { icon: '🌼', quote: 'Cada dia é uma nova oportunidade de recomeçar. Nunca é tarde para florescer.', source: 'Cora Coralina' },
  { icon: '💫', quote: 'Não são as circunstâncias que fazem o homem, mas o homem que faz as circunstâncias.', source: 'Cora Coralina' },
  { icon: '☀️', quote: 'A alegria do Senhor é a vossa força.', source: 'Neemias 8:10' },
  { icon: '🌺', quote: 'Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo.', source: 'Salmos 23:4' }
];

function dailyMessageOfToday() {
  const dayIndex = Math.floor(Date.now() / 86400000);
  return DAILY_MESSAGES[dayIndex % DAILY_MESSAGES.length];
}

function showDailyMessage() {
  const msg = dailyMessageOfToday();
  document.getElementById('dailyMsgCardIcon').textContent = msg.icon;
  document.getElementById('dailyMsgQuote').textContent = '“' + msg.quote + '”';
  document.getElementById('dailyMsgSource').textContent = '— ' + msg.source;
  document.getElementById('dailyMsgOverlay').style.display = 'flex';
  missionEvent('mensagem_view');
  logToGoogleSheets('interacao', 'leu_mensagem_dia', msg.source);
}

function closeDailyMessage() {
  document.getElementById('dailyMsgOverlay').style.display = 'none';
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
}

// =============================================
// RENDER MISSIONS
// =============================================
function renderMissions() {
  const container = document.getElementById('missionsList');
  if (!container) return;
  container.innerHTML = '';

  const keys = Object.keys(missionsToday);
  if (keys.length === 0) {
    container.innerHTML = '<p style="color:#aaa; font-size:14px; text-align:center;">Nenhuma missão hoje.</p>';
    return;
  }

  keys.forEach(id => {
    const def = getMissionDef(id);
    if (!def) return;
    const completed = missionsToday[id];

    const div = document.createElement('div');
    div.className = 'mission-item' + (completed ? ' completed' : '');
    div.id = 'task-' + id;
    div.style.display = 'flex';
    div.style.cursor = 'pointer';
    div.addEventListener('click', () => navigateTo(def.page));

    // Barra de progresso para missões com meta maior que 1
    let progressHTML = '';
    if (def.goal > 1 && !completed) {
      const val = Math.min(getCounterValue(def.event), def.goal);
      const pct = Math.round((val / def.goal) * 100);
      const unit = def.unit || '';
      progressHTML = `
        <div class="mission-progress">
          <div class="mission-progress-bar"><div class="mission-progress-fill" style="width:${pct}%"></div></div>
          <span class="mission-progress-text">${val}/${def.goal}${unit}</span>
        </div>`;
    }

    div.innerHTML = `
      <div class="mission-check"></div>
      <div class="mission-content">
        <strong>${def.title}</strong>
        <span class="mission-instruction">${def.instruction}</span>
        ${progressHTML}
      </div>
      <span class="mission-badge">${def.icon}</span>
    `;
    container.appendChild(div);
  });
}

// =============================================
// FREQUENCY MAP
// =============================================
// "Minha Jornada": números-resumo + gráfico de barras dos últimos 7 dias
function renderFrequencyMap() {
  renderProgressStats();
  renderWeekChart();
}

function renderProgressStats() {
  const el = document.getElementById('progressStats');
  if (!el) return;
  const history = JSON.parse(localStorage.getItem('florir_history') || '{}');
  const streak = parseInt(localStorage.getItem('florir_streak')) || 1;
  const activeDays = Object.values(history).filter(v => v > 0).length;
  const totalMissions = Object.values(history).reduce((a, b) => a + b, 0);
  el.innerHTML = `
    <div class="stat-tile">
      <div class="stat-num">${streak}</div>
      <div class="stat-label">🔥 Dias de<br>ofensiva</div>
    </div>
    <div class="stat-tile">
      <div class="stat-num">${activeDays}</div>
      <div class="stat-label">📅 Dias<br>ativos</div>
    </div>
    <div class="stat-tile">
      <div class="stat-num">${totalMissions}</div>
      <div class="stat-label">✅ Missões<br>concluídas</div>
    </div>
  `;
}

function renderWeekChart() {
  const el = document.getElementById('weekChart');
  if (!el) return;
  el.innerHTML = '';
  const history = JSON.parse(localStorage.getItem('florir_history') || '{}');
  const now = new Date();
  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const MAX = 3;

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString('pt-BR');
    const count = Math.min(history[key] || 0, MAX);
    const isToday = i === 0;
    const pct = Math.round((count / MAX) * 100);

    const col = document.createElement('div');
    col.className = 'week-col' + (isToday ? ' today' : '');
    col.title = `${key}: ${count} missão(ões)`;
    col.innerHTML = `
      <div class="week-count">${count > 0 ? count : ''}</div>
      <div class="week-bar-track">
        <div class="week-bar-fill lvl-${count}" style="height:${Math.max(pct, count > 0 ? 12 : 6)}%"></div>
      </div>
      <div class="week-day">${weekdays[d.getDay()]}</div>
    `;
    el.appendChild(col);
  }
}

// =============================================
// STREAK & JARDIM
// =============================================
function updateStreak() {
  const now = new Date();

  let startDate = parseInt(localStorage.getItem('florir_startDate'));
  if (!startDate) {
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    localStorage.setItem('florir_startDate', todayMidnight);
    startDate = todayMidnight;
  }

  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diffTime = todayMidnight - startDate;
  let streak = Math.floor(diffTime / 86400000) + 1;
  if (streak < 1) streak = 1;

  // A ofensiva NUNCA diminui: se o relógio do aparelho mudar, mantemos o maior valor já registrado.
  const previous = parseInt(localStorage.getItem('florir_streak')) || 1;
  if (streak < previous) streak = previous;

  localStorage.setItem('florir_streak', streak);
  updateStreakUI(streak);
}

function updateStreakUI(streak) {
  const els = document.querySelectorAll('.streak-count-display');
  els.forEach(el => {
    el.textContent = streak;
    el.style.transition = 'transform 0.3s ease';
    el.style.transform = 'scale(1.2)';
    setTimeout(() => { el.style.transform = 'scale(1)'; }, 300);
  });
  renderGarden(streak);
}

// Paletas de cores das flores (cada flor completa ganha uma cor diferente)
const FLOWER_PALETTES = [
  { petal: '#f48fb1', petalDark: '#ec6a9c', center: '#ffd54f' },
  { petal: '#ce93d8', petalDark: '#ab5fc0', center: '#fff176' },
  { petal: '#ffab91', petalDark: '#ff8a65', center: '#8d6e63' },
  { petal: '#90caf9', petalDark: '#5ba3e8', center: '#fff59d' },
  { petal: '#fff176', petalDark: '#ffd93b', center: '#ff8a65' },
  { petal: '#ef9a9a', petalDark: '#e57373', center: '#ffe082' },
  { petal: '#80cbc4', petalDark: '#4db6ac', center: '#ffcc80' },
  { petal: '#ffcc80', petalDark: '#ffb74d', center: '#a1887f' }
];

// Gera uma flor em SVG conforme a fase de crescimento (1 a 5)
function flowerSVG(stage, palette, uid) {
  const p = palette;
  const stemGrad = `stem${uid}`;
  let inner = '';

  // Solo / montinho de terra (todas as fases)
  inner += `<ellipse cx="40" cy="112" rx="24" ry="7" fill="#5d4037" opacity="0.85"/>`;

  if (stage === 1) {
    // Fase 1 — Semente
    inner += `<ellipse cx="40" cy="108" rx="7" ry="9" fill="#8d6e63" stroke="#6d4c41" stroke-width="1.5"/>
      <path d="M40 100 Q 42 104 40 108" stroke="#6d4c41" stroke-width="1" fill="none"/>
      <circle cx="34" cy="98" r="1.6" fill="#b3e5fc" class="fl-sparkle"/>
      <circle cx="47" cy="94" r="1.3" fill="#b3e5fc" class="fl-sparkle s2"/>`;
  } else {
    // Caule (cresce com a fase)
    const stemTop = stage === 2 ? 88 : stage === 3 ? 66 : stage === 4 ? 48 : 40;
    inner += `<defs><linearGradient id="${stemGrad}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#81c784"/><stop offset="1" stop-color="#388e3c"/>
      </linearGradient></defs>
      <path d="M40 110 C 41 ${stemTop + 20}, 39 ${stemTop + 10}, 40 ${stemTop}" stroke="url(#${stemGrad})" stroke-width="4" fill="none" stroke-linecap="round"/>`;

    if (stage === 2) {
      // Fase 2 — Broto
      inner += `<ellipse cx="34" cy="92" rx="7" ry="4" fill="#66bb6a" transform="rotate(-30 34 92)"/>
        <ellipse cx="46" cy="88" rx="7" ry="4" fill="#81c784" transform="rotate(28 46 88)"/>`;
    }
    if (stage >= 3) {
      // Folhas (fases 3+)
      inner += `<path d="M40 92 Q 24 86 20 74 Q 34 76 40 88 Z" fill="#66bb6a" class="fl-leaf"/>
        <path d="M40 84 Q 56 78 60 66 Q 46 68 40 80 Z" fill="#81c784" class="fl-leaf l2"/>`;
    }
    if (stage === 3) {
      // Fase 3 — Folhas e grama: pontinha verde no topo
      inner += `<ellipse cx="40" cy="63" rx="5" ry="7" fill="#4caf50"/>`;
    }
    if (stage === 4) {
      // Fase 4 — Botão de flor fechado
      inner += `<g class="fl-bud">
        <ellipse cx="40" cy="42" rx="9" ry="13" fill="${p.petal}"/>
        <path d="M33 46 Q 40 30 47 46 Q 40 40 33 46" fill="${p.petalDark}"/>
        <path d="M31 50 Q 40 44 49 50 Q 44 56 40 54 Q 36 56 31 50" fill="#4caf50"/>
      </g>`;
    }
    if (stage === 5) {
      // Fase 5 — Flor inteiramente desabrochada (8 pétalas)
      let petals = '';
      for (let a = 0; a < 360; a += 45) {
        petals += `<ellipse cx="40" cy="24" rx="7" ry="15" fill="${a % 90 === 0 ? p.petal : p.petalDark}"
          transform="rotate(${a} 40 38)" opacity="0.95"/>`;
      }
      inner += `<g class="fl-head">
        ${petals}
        <circle cx="40" cy="38" r="8.5" fill="${p.center}" stroke="#00000018" stroke-width="1"/>
        <circle cx="37" cy="36" r="1.5" fill="#ffffff88"/>
      </g>
      <circle cx="22" cy="30" r="1.8" fill="#fce4ec" class="fl-sparkle"/>
      <circle cx="58" cy="24" r="1.4" fill="#fff9c4" class="fl-sparkle s2"/>`;
    }
  }

  return `<svg viewBox="0 0 80 120" width="72" height="108" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

const STAGE_NAMES = ['', 'Semente', 'Broto', 'Folhas e Grama', 'Botão de Flor', 'Flor Desabrochada'];

// Frases de força que acompanham o progresso do jardim (trocam a cada dia)
const GARDEN_STRENGTH = [
  'Cada dia de cuidado é uma vitória — e você venceu hoje. 💗',
  'Você é mais forte do que qualquer tempestade. Continue firme. 🌈',
  'Assim como o seu jardim, você floresce no seu tempo. 🌷',
  'Um passinho de cada vez já é coragem. Que orgulho de você! ✨',
  'Sua constância é a prova do seu amor por você mesma. 💐',
  'Mesmo nos dias nublados, você continua crescendo. ☀️',
  'A beleza não se perde, ela se transforma — e em você isso é lindo. 🦋',
  'Você planta esperança todos os dias. Colha com carinho. 🌻',
  'Sua força inspira, mesmo quando você não percebe. 🌟',
  'Respire fundo: você está exatamente onde precisa estar. 🪷'
];

function renderGarden(streak) {
  if (streak === undefined) {
    streak = parseInt(localStorage.getItem('florir_streak')) || 1;
  }

  const container = document.getElementById('gardenContainer');
  if (!container) return;
  container.innerHTML = '';

  // Céu do jardim conforme o horário
  const sky = document.getElementById('gsSky');
  const scene = document.getElementById('gardenScene');
  if (sky && scene) {
    const hour = new Date().getHours();
    scene.classList.remove('gs-day', 'gs-sunset', 'gs-night');
    if (hour >= 6 && hour < 17) scene.classList.add('gs-day');
    else if (hour >= 17 && hour < 19) scene.classList.add('gs-sunset');
    else scene.classList.add('gs-night');
  }

  const fullFlowers = Math.floor((streak - 1) / 5);
  const currentStage = ((streak - 1) % 5) + 1;

  // Flores completas já conquistadas
  for (let i = 0; i < fullFlowers; i++) {
    const palette = FLOWER_PALETTES[i % FLOWER_PALETTES.length];
    const plant = document.createElement('div');
    plant.className = 'gs-plant gs-full';
    plant.style.animationDelay = (i * 0.12) + 's';
    plant.innerHTML = flowerSVG(5, palette, 'f' + i);
    container.appendChild(plant);
  }

  // Planta atual em crescimento
  const palette = FLOWER_PALETTES[fullFlowers % FLOWER_PALETTES.length];
  const growing = document.createElement('div');
  growing.className = 'gs-plant gs-growing';
  growing.innerHTML = flowerSVG(currentStage, palette, 'g') +
    `<div class="gs-stage-label">${STAGE_NAMES[currentStage]}</div>`;
  container.appendChild(growing);

  // Mensagem do jardim
  const msgEl = document.getElementById('gardenMsg');
  if (msgEl) {
    const daysLeft = 5 - currentStage;
    // Frase de força que muda a cada dia, junto do progresso
    const strength = GARDEN_STRENGTH[Math.floor(Date.now() / 86400000) % GARDEN_STRENGTH.length];
    let progress;
    if (daysLeft === 0) {
      progress = '🌸 Sua flor desabrochou! Olha só o que a sua constância criou.';
    } else if (daysLeft === 1) {
      progress = '🌷 Falta só 1 dia para sua flor desabrochar. Você está quase lá!';
    } else {
      progress = `🌱 Faltam ${daysLeft} dias para sua flor desabrochar.`;
    }
    msgEl.innerHTML = `<span class="gpm-progress">${progress}</span><span class="gpm-strength">${strength}</span>`;
  }
}

// Regar o jardim: animação de chuva + missão do jardim
let wateringNow = false;
function waterGarden() {
  if (wateringNow) return;
  wateringNow = true;
  const rain = document.getElementById('gsRain');
  if (rain) {
    rain.innerHTML = '';
    for (let i = 0; i < 18; i++) {
      const drop = document.createElement('span');
      drop.className = 'gs-drop';
      drop.textContent = '💧';
      drop.style.left = (5 + Math.random() * 90) + '%';
      drop.style.animationDelay = (Math.random() * 1.2) + 's';
      drop.style.fontSize = (10 + Math.random() * 8) + 'px';
      rain.appendChild(drop);
    }
    setTimeout(() => { rain.innerHTML = ''; wateringNow = false; }, 2600);
  } else {
    wateringNow = false;
  }

  // Balancinho de alegria na plantinha que está crescendo
  const growing = document.querySelector('#gardenContainer .gs-growing');
  if (growing) {
    growing.style.animation = 'none';
    void growing.offsetWidth; // reinicia a animação
    growing.style.animation = 'gsGrow 0.7s cubic-bezier(.34,1.56,.64,1)';
  }

  missionEvent('jardim_water');
  logToGoogleSheets('interacao', 'regou_jardim');

  // Recompensa: regar uma vez por dia rende pétalas (o botão sempre "faz algo")
  const today = new Date().toLocaleDateString('pt-BR');
  if (localStorage.getItem('florir_last_water') !== today) {
    localStorage.setItem('florir_last_water', today);
    addCoins(3);
    showLovePopup('Você regou seu jardim hoje! 💧🌸 Cada gota é um gesto de amor por você mesma. Ganhou +3 pétalas de carinho!', '💧');
  } else {
    showToast('💧 Seu jardim já está bem hidratado hoje. Que capricho!');
  }
}

// =============================================
// SKY ANIMATION
// =============================================
function updateSky() {
  const sky = document.getElementById('skyAnimation');
  if (!sky) return;
  const hour = new Date().getHours();
  sky.className = 'sky-animation';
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
    // Preenche o nome cadastrado no app dentro do formulário (evita digitação
    // diferente que quebraria a ligação entre a nota do GAD-7 e o uso no app).
    // Requer, no Tally, que a pergunta do nome tenha o parâmetro de URL "nome".
    let src = iframe.dataset.tallySrc;
    const nome = localStorage.getItem('florir_user_id');
    if (nome && nome !== 'Anônima') {
      src += (src.includes('?') ? '&' : '?') + 'nome=' + encodeURIComponent(nome);
    }
    iframe.src = src;
  }
}

// =============================================
// WEATHER
// =============================================
async function loadWeather() {
  const widget = document.getElementById('weatherWidget');
  if (!widget || widget.dataset.loaded) return;
  try {
    const resp = await fetch('https://wttr.in/Barbacena?format=j1');
    const data = await resp.json();
    const current = data.current_condition[0];
    const temp = current.temp_C;
    const desc = current.lang_pt && current.lang_pt[0] ? current.lang_pt[0].value : current.weatherDesc[0].value;
    const icon = getWeatherIcon(current.weatherCode);
    widget.innerHTML = `
      <div class="weather-card">
        <div class="weather-icon">${icon}</div>
        <div class="weather-info">
          <div class="weather-temp">${temp}°C</div>
          <div class="weather-desc">${desc}</div>
          <div class="weather-place">Barbacena, MG</div>
        </div>
      </div>
    `;
    widget.dataset.loaded = 'true';
    // A missão "Lá Fora" é completada pelo timer em navigateTo,
    // mesmo que o clima falhe ao carregar.
  } catch (e) {
    widget.innerHTML = '<div class="weather-card"><div class="weather-icon">🌤️</div><div class="weather-info"><div class="weather-desc">Não foi possível carregar o clima agora.</div></div></div>';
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
  if (currentPage === 'som') {
    missionEvent('video_som');
    logToGoogleSheets('interacao', 'assistiu_som', videoId);
  } else if (currentPage === 'musicas') {
    missionEvent('musicas_play');
    logToGoogleSheets('interacao', 'assistiu_musicas', videoId);
  } else {
    missionEvent('video_palavras');
    logToGoogleSheets('interacao', 'assistiu_video', videoId);
  }
}

// Playlist de "Músicas que Acalmam" — dar play completa a missão
function playPlaylist(card) {
  card.innerHTML = `<iframe width="100%" height="450"
    src="https://www.youtube.com/embed/videoseries?list=PLKhxfdRyXtTf2Zvk2TgE44IAyiqTugeyT&autoplay=1"
    title="Playlist Músicas de Esperança"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen style="border:none;"></iframe>`;
  missionEvent('musicas_play');
  logToGoogleSheets('interacao', 'assistiu_musicas', 'playlist');
}

// =============================================
// RESPIRAÇÃO GUIADA (3 técnicas)
// =============================================
const BREATH_TECHNIQUES = {
  suave: {
    name: '🌷 Suave',
    desc: 'Inspire 5s · Expire 5s — perfeita para começar',
    phases: [
      { label: 'Inspire', secs: 5, scale: 1.28 },
      { label: 'Expire', secs: 5, scale: 0.9 }
    ]
  },
  quadrada: {
    name: '🔲 Quadrada',
    desc: 'Inspire 4s · Segure 4s · Expire 4s · Segure 4s',
    phases: [
      { label: 'Inspire', secs: 4, scale: 1.28 },
      { label: 'Segure', secs: 4, scale: 1.28 },
      { label: 'Expire', secs: 4, scale: 0.9 },
      { label: 'Segure', secs: 4, scale: 0.9 }
    ]
  },
  t478: {
    name: '🌙 4-7-8',
    desc: 'Inspire 4s · Segure 7s · Expire 8s — ideal para dormir',
    phases: [
      { label: 'Inspire', secs: 4, scale: 1.28 },
      { label: 'Segure', secs: 7, scale: 1.28 },
      { label: 'Expire', secs: 8, scale: 0.9 }
    ]
  }
};

let breathTechnique = 'suave';
let breathingInterval = null;
let breathPhaseIndex = 0;
let breathTimeLeft = 0;
let sessionTimeElapsed = 0;
let breathCycles = 0;

function renderBreathTechniques() {
  const container = document.getElementById('breathTechniques');
  if (!container) return;
  container.innerHTML = '';
  Object.keys(BREATH_TECHNIQUES).forEach(key => {
    const t = BREATH_TECHNIQUES[key];
    const btn = document.createElement('button');
    btn.className = 'breath-chip' + (key === breathTechnique ? ' active' : '');
    btn.textContent = t.name;
    btn.onclick = () => {
      if (breathingInterval) toggleBreathing(); // pausa a sessão atual
      breathTechnique = key;
      renderBreathTechniques();
    };
    container.appendChild(btn);
  });
  const descEl = document.getElementById('breathTechniqueDesc');
  if (descEl) descEl.textContent = BREATH_TECHNIQUES[breathTechnique].desc;
}

function setBreathPhase(index) {
  const t = BREATH_TECHNIQUES[breathTechnique];
  const phase = t.phases[index];
  breathPhaseIndex = index;
  breathTimeLeft = phase.secs;
  const circle = document.getElementById('breathingCircle');
  document.getElementById('breathingLabel').textContent = phase.label;
  circle.style.transitionDuration = phase.secs + 's';
  circle.style.transform = `scale(${phase.scale})`;
  circle.classList.remove('phase-inspire', 'phase-segure', 'phase-expire');
  circle.classList.add('phase-' + phase.label.toLowerCase());
}

function updateBreathing() {
  const t = BREATH_TECHNIQUES[breathTechnique];
  if (breathTimeLeft <= 0) {
    const next = (breathPhaseIndex + 1) % t.phases.length;
    if (next === 0) {
      breathCycles++;
    }
    setBreathPhase(next);
  }
  document.getElementById('breathingTimer').textContent = breathTimeLeft + 's';
  const info = document.getElementById('breathInfo');
  if (info) {
    const min = Math.floor(sessionTimeElapsed / 60);
    const sec = sessionTimeElapsed % 60;
    info.textContent = `Ciclos completos: ${breathCycles} · Tempo: ${min}:${String(sec).padStart(2, '0')}`;
  }
  breathTimeLeft--;
  sessionTimeElapsed++;
  missionEvent('breathing_seconds', 1);
  if (breathTechnique === 't478') missionEvent('breathing478_seconds', 1);
}

function toggleBreathing() {
  const btn = document.getElementById('btnBreathing');
  const circle = document.getElementById('breathingCircle');
  const ripple = document.getElementById('breathingRipple');
  if (breathingInterval) {
    clearInterval(breathingInterval);
    breathingInterval = null;
    logToGoogleSheets('interacao', 'parou_respiracao', sessionTimeElapsed + 's (' + breathTechnique + ')');
    sessionTimeElapsed = 0;
    breathCycles = 0;
    btn.textContent = '▶ Começar Respiração';
    document.getElementById('breathingLabel').textContent = 'Iniciar';
    document.getElementById('breathingTimer').textContent = '';
    const info = document.getElementById('breathInfo');
    if (info) info.textContent = '';
    circle.style.transitionDuration = '1s';
    circle.style.transform = 'scale(1)';
    circle.classList.remove('phase-inspire', 'phase-segure', 'phase-expire');
    if (ripple) ripple.classList.remove('active');
  } else {
    btn.textContent = '⏸ Pausar Respiração';
    logToGoogleSheets('interacao', 'iniciou_respiracao', breathTechnique);
    sessionTimeElapsed = 0;
    breathCycles = 0;
    if (ripple) ripple.classList.add('active');
    setBreathPhase(0);
    updateBreathing();
    breathingInterval = setInterval(updateBreathing, 1000);
  }
}

// =============================================
// RECORDES E ESTATÍSTICAS DOS JOGOS
// =============================================
// Cada jogo: nome, emoji, unidade e se "maior é melhor" (score) ou "menor é melhor" (movimentos)
const GAME_META = {
  tetris: { nome: 'Tetris', emoji: '🧱', unidade: 'pts', maiorMelhor: true },
  g2048: { nome: '2048 Zen', emoji: '🔢', unidade: 'pts', maiorMelhor: true },
  flappy: { nome: 'Flappy Bird', emoji: '🐦', unidade: 'pts', maiorMelhor: true },
  memoria: { nome: 'Memória', emoji: '🌸', unidade: 'nível', maiorMelhor: true },
  puzzle: { nome: 'Quebra-cabeça', emoji: '🧩', unidade: 'mov.', maiorMelhor: false },
  caca: { nome: 'Caça-palavras', emoji: '🔤', unidade: 'palavras', maiorMelhor: true },
  campo: { nome: 'Campo Minado', emoji: '💣', unidade: 'vitórias', maiorMelhor: true },
  velha: { nome: 'Jogo da Velha', emoji: '⭕', unidade: 'vitórias', maiorMelhor: true },
  forca: { nome: 'Jogo da Palavra', emoji: '📝', unidade: 'vitórias', maiorMelhor: true },
  pintar: { nome: 'Pintura', emoji: '🎨', unidade: 'desenhos', maiorMelhor: true }
};

function getRecords() {
  return JSON.parse(localStorage.getItem('florir_records') || '{}');
}

// Registra um resultado. Para "vitórias/desenhos" (acumuláveis) passe acumula=true.
// Retorna { best, isNew }.
function recordGame(gameId, valor, acumula) {
  const recs = getRecords();
  const meta = GAME_META[gameId];
  let prev = recs[gameId];
  let novoBest;
  let isNew = false;
  if (acumula) {
    novoBest = (prev || 0) + valor;
    isNew = true; // sempre "melhora" um contador de vitórias
    if (prev === undefined) isNew = true;
  } else if (prev === undefined) {
    novoBest = valor; isNew = true;
  } else if (meta.maiorMelhor) {
    novoBest = Math.max(prev, valor); isNew = valor > prev;
  } else {
    novoBest = Math.min(prev, valor); isNew = valor < prev;
  }
  recs[gameId] = novoBest;
  localStorage.setItem('florir_records', JSON.stringify(recs));
  renderRecords();
  return { best: novoBest, isNew };
}

// Mostra o quadro de resultado com parabéns + estatísticas
function showGameResult(gameId, resultadoValor, opts) {
  opts = opts || {};
  const meta = GAME_META[gameId];
  const rec = recordGame(gameId, resultadoValor, opts.acumula);
  document.getElementById('gameResultIcon').textContent = meta.emoji;
  document.getElementById('gameResultTitle').textContent = opts.titulo || (opts.venceu ? 'Você venceu! 🎉' : 'Fim de jogo!');
  document.getElementById('gameResultMsg').textContent = opts.mensagem || randomFrom(GAME_RESULT_CHEERS);

  const badge = document.getElementById('gameResultBadge');
  badge.style.display = rec.isNew && !opts.acumula ? 'block' : 'none';

  const stats = document.getElementById('gameResultStats');
  const linhaResultado = opts.rotuloResultado || 'Seu resultado';
  let recordLabel = opts.acumula ? 'Total de ' + meta.unidade : 'Seu recorde';
  stats.innerHTML = `
    <div class="gr-stat"><span>${linhaResultado}</span><strong>${opts.textoResultado || (resultadoValor + ' ' + meta.unidade)}</strong></div>
    <div class="gr-stat"><span>${recordLabel}</span><strong>${rec.best} ${opts.acumula ? '' : meta.unidade}</strong></div>
  `;
  document.getElementById('gameResultOverlay').style.display = 'flex';
  logToGoogleSheets('jogo', 'resultado_' + gameId, String(resultadoValor));
}

function closeGameResult() {
  document.getElementById('gameResultOverlay').style.display = 'none';
}

const GAME_RESULT_CHEERS = [
  'Cada partida é um respiro no seu dia. Que bom que você brincou! 💗',
  'Distrair a mente também é autocuidado. Muito bem! 🌸',
  'Você merece esses momentos de leveza. 🌷',
  'Um joguinho, um sorriso, um respiro. Continue assim! ✨',
  'Que orgulho de você tirar esse tempo para si. 🌻'
];

function renderRecords() {
  const grid = document.getElementById('recordsGrid');
  if (!grid) return;
  const recs = getRecords();
  grid.innerHTML = '';
  Object.keys(GAME_META).forEach(id => {
    const meta = GAME_META[id];
    const val = recs[id];
    const card = document.createElement('div');
    card.className = 'record-item' + (val === undefined ? ' empty' : '');
    card.innerHTML = `
      <div class="record-emoji">${meta.emoji}</div>
      <div class="record-name">${meta.nome}</div>
      <div class="record-value">${val === undefined ? '—' : val + ' ' + meta.unidade}</div>
    `;
    grid.appendChild(card);
  });
}

// =============================================
// GAMES
// =============================================
let gameStartTime = null;
let currentGameId = null;
let gameTickInterval = null;

function openGame(gameId) {
  document.querySelector('#page-espaco .games-grid').style.display = 'none';
  const container = document.getElementById('game-' + gameId);
  if (container) {
    container.classList.add('active');
    gameStartTime = new Date();
    currentGameId = gameId;
    logToGoogleSheets('jogo', 'iniciou_' + gameId);
    // Cada segundo jogado conta para a missão "Dose de Leveza"
    clearInterval(gameTickInterval);
    gameTickInterval = setInterval(() => missionEvent('game_seconds', 1), 1000);
    if (gameId === 'campo') initMinesweeper();
    if (gameId === 'flappy') initFlappy();
    if (gameId === 'velha') initVelha();
    if (gameId === 'forca') initForca();
    if (gameId === 'tetris') initTetris();
    if (gameId === 'memoria') initMemoria();
    if (gameId === 'g2048') init2048();
    if (gameId === 'pintar') initPintar();
    if (gameId === 'caca') initCaca();
    if (gameId === 'puzzle') initPuzzle();
  }
}

function closeGame(isManual) {
  const activeGame = document.querySelector('.game-container.active');
  clearInterval(gameTickInterval);
  gameTickInterval = null;
  if (activeGame) {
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
  let placed = 0;
  while (placed < MINE_COUNT) {
    const pos = Math.floor(Math.random() * MINE_SIZE * MINE_SIZE);
    if (mineBoard[pos] !== -1) {
      mineBoard[pos] = -1;
      placed++;
    }
  }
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
  const unrevealed = mineRevealed.filter((r, i) => !r && mineBoard[i] !== -1).length;
  if (unrevealed === 0 && !mineGameOver) {
    mineGameOver = true;
    document.getElementById('mineStatus').textContent = '🎉 Parabéns! Você venceu!';
    missionEvent('campo_win');
    showGameResult('campo', 1, { acumula: true, venceu: true, titulo: 'Campo limpo! 💣',
      rotuloResultado: 'Nesta partida', textoResultado: 'Vitória! 🎉' });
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
  let resultShown = false;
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
    resultShown = false;
    spawnPipe();
  }
  function flap() {
    if (gameOver) { reset(); return; }
    bird.vy = jump;
  }
  // Atribuição direta (não addEventListener) para não acumular
  // listeners duplicados quando o jogo é reaberto.
  canvas.onclick = flap;
  canvas.ontouchstart = (e) => { e.preventDefault(); flap(); };
  window.__flappyFlap = flap;

  function update() {
    if (gameOver) return;
    bird.vy += gravity;
    bird.y += bird.vy;
    frame++;
    if (frame % 90 === 0) spawnPipe();
    pipes.forEach(p => {
      p.x -= pipeSpeed;
      if (bird.x + bird.r > p.x && bird.x - bird.r < p.x + pipeWidth) {
        if (bird.y - bird.r < p.gapY || bird.y + bird.r > p.gapY + pipeGap) {
          gameOver = true;
        }
      }
      if (!p.passed && p.x + pipeWidth < bird.x) {
        p.passed = true;
        score++;
        missionEvent('flappy_points', score, 'max');
      }
    });
    pipes = pipes.filter(p => p.x > -pipeWidth);
    if (bird.y > canvas.height || bird.y < 0) gameOver = true;
    if (gameOver && !resultShown) {
      resultShown = true;
      showGameResult('flappy', score, { rotuloResultado: 'Canos passados' });
    }
  }

  function draw() {
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#8BC34A';
    ctx.fillRect(0, canvas.height - 30, canvas.width, 30);
    pipes.forEach(p => {
      ctx.fillStyle = '#f4a8ba';
      ctx.fillRect(p.x, 0, pipeWidth, p.gapY);
      ctx.fillRect(p.x, p.gapY + pipeGap, pipeWidth, canvas.height - p.gapY - pipeGap);
      ctx.fillStyle = '#ec7a97';
      ctx.fillRect(p.x - 3, p.gapY - 20, pipeWidth + 6, 20);
      ctx.fillRect(p.x - 3, p.gapY + pipeGap, pipeWidth + 6, 20);
    });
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

// --- JOGO DA VELHA (contra a Florzinha 🌼) ---
let velhaBoard = Array(9).fill('');
let velhaTurn = 'X';
let velhaGameOver = false;

function initVelha() {
  velhaBoard = Array(9).fill('');
  velhaTurn = 'X';
  velhaGameOver = false;
  document.getElementById('velhaStatus').textContent = 'Sua vez! Você é a flor 🌸';
  renderVelha();
}

function renderVelha() {
  const board = document.getElementById('velhaBoard');
  board.innerHTML = '';
  velhaBoard.forEach((cell, i) => {
    const btn = document.createElement('div');
    btn.className = 'tic-cell';
    btn.textContent = cell === 'X' ? '🌸' : cell === 'O' ? '🌼' : '';
    btn.onclick = () => playVelha(i);
    board.appendChild(btn);
  });
}

function velhaWinner(board) {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  for (const l of lines) {
    if (board[l[0]] && board[l[0]] === board[l[1]] && board[l[1]] === board[l[2]]) return board[l[0]];
  }
  return null;
}

function playVelha(i) {
  if (velhaBoard[i] || velhaGameOver || velhaTurn !== 'X') return;
  velhaBoard[i] = 'X';
  missionEvent('velha_played');
  renderVelha();
  if (endVelhaIfOver()) return;
  velhaTurn = 'O';
  document.getElementById('velhaStatus').textContent = 'A Florzinha está pensando... 🌼';
  setTimeout(velhaAIMove, 650);
}

function velhaAIMove() {
  if (velhaGameOver) return;
  const empty = velhaBoard.map((c, i) => c === '' ? i : -1).filter(i => i >= 0);
  let move = -1;
  // 1. Vence se puder
  for (const i of empty) {
    const copy = [...velhaBoard]; copy[i] = 'O';
    if (velhaWinner(copy) === 'O') { move = i; break; }
  }
  // 2. Bloqueia a jogadora
  if (move < 0) {
    for (const i of empty) {
      const copy = [...velhaBoard]; copy[i] = 'X';
      if (velhaWinner(copy) === 'X') { move = i; break; }
    }
  }
  // 3. Centro, senão canto, senão qualquer (com um pouco de "distração" para ser vencível)
  if (move < 0 && velhaBoard[4] === '' && Math.random() < 0.8) move = 4;
  if (move < 0) {
    const corners = [0, 2, 6, 8].filter(i => velhaBoard[i] === '');
    if (corners.length && Math.random() < 0.7) move = corners[Math.floor(Math.random() * corners.length)];
  }
  if (move < 0) move = empty[Math.floor(Math.random() * empty.length)];

  velhaBoard[move] = 'O';
  renderVelha();
  if (endVelhaIfOver()) return;
  velhaTurn = 'X';
  document.getElementById('velhaStatus').textContent = 'Sua vez! Você é a flor 🌸';
}

function endVelhaIfOver() {
  const winner = velhaWinner(velhaBoard);
  if (winner === 'X') {
    document.getElementById('velhaStatus').textContent = 'Você venceu a Florzinha! 🎉🌸';
    velhaGameOver = true;
    missionEvent('velha_win');
    showGameResult('velha', 1, { acumula: true, venceu: true, titulo: 'Você venceu! ⭕',
      rotuloResultado: 'Nesta partida', textoResultado: 'Vitória! 🌸' });
    return true;
  }
  if (winner === 'O') {
    document.getElementById('velhaStatus').textContent = 'A Florzinha venceu! 🌼 Tente de novo!';
    velhaGameOver = true;
    return true;
  }
  if (!velhaBoard.includes('')) {
    document.getElementById('velhaStatus').textContent = 'Deu Velha! 🤝 Que jogo equilibrado!';
    velhaGameOver = true;
    return true;
  }
  return false;
}

// --- DESCUBRA A PALAVRA (FORCA) ---
let forcaWord = '';
let forcaGuesses = [];
let forcaErrors = 0;
let forcaWinReported = false;
const MAX_ERRORS = 6;
const WORDS = ['ESPERANCA', 'CORAGEM', 'RESILIENCIA', 'AMOR', 'FLORIR', 'PAZ', 'ACOLHIMENTO', 'VIDA', 'GENTILEZA', 'CUIDADO', 'LUZ', 'FORCA', 'CARINHO', 'SORRISO', 'JARDIM', 'PRIMAVERA', 'ABRACO', 'RENASCER', 'GRATIDAO', 'DOCURA'];

function initForca() {
  forcaWord = WORDS[Math.floor(Math.random() * WORDS.length)];
  forcaGuesses = [];
  forcaErrors = 0;
  forcaWinReported = false;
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
    if (!forcaWinReported) {
      forcaWinReported = true;
      missionEvent('forca_win');
      showGameResult('forca', 1, { acumula: true, venceu: true, titulo: 'Palavra descoberta! 📝',
        rotuloResultado: 'A palavra era', textoResultado: forcaWord });
    }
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
const BLOCK_SIZE = 20;

let tetrisBoard = [];
let tetrisScore = 0;
let tetrisRAF = null;
let tetrisDropCounter = 0;
let tetrisDropInterval = 1000;
let tetrisLastTime = 0;

const TETRIS_COLORS = [
  null,
  '#FF0D72',
  '#0DC2FF',
  '#0DFF72',
  '#F538FF',
  '#FF8E0D',
  '#FFE138',
  '#3877FF'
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

let player = { pos: {x: 0, y: 0}, matrix: null };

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
    missionEvent('tetris_points', rowCount * 10);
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
    const finalScore = tetrisScore;
    tetrisBoard = createMatrix(TETRIS_COLS, TETRIS_ROWS);
    tetrisScore = 0;
    tetrisDropInterval = 1000;
    document.getElementById('tetrisScore').textContent = 'FIM DE JOGO! Você fez ' + finalScore + ' pontos 🌸';
    if (tetrisRAF) { cancelAnimationFrame(tetrisRAF); tetrisRAF = null; }
    showGameResult('tetris', finalScore, { rotuloResultado: 'Pontos desta partida' });
  }
}

function tetrisUpdate(time) {
  if (time === undefined) time = 0;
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
  if (!canvas) return;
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
    tetrisSweep();
    tetrisResetPlayer();
    tetrisDropInterval = Math.max(100, tetrisDropInterval - 5);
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
  const tetrisContainer = document.getElementById('game-tetris');
  if (tetrisContainer && tetrisContainer.classList.contains('active')) {
    if ([37, 38, 39, 40].includes(event.keyCode)) event.preventDefault();
    if (event.keyCode === 37) tetrisMove(-1);
    if (event.keyCode === 39) tetrisMove(1);
    if (event.keyCode === 40) tetrisDrop();
    if (event.keyCode === 38) tetrisRotate();
  }
  const flappyContainer = document.getElementById('game-flappy');
  if (flappyContainer && flappyContainer.classList.contains('active') && event.code === 'Space') {
    event.preventDefault();
    if (window.__flappyFlap) window.__flappyFlap();
  }
  const g2048Container = document.getElementById('game-g2048');
  if (g2048Container && g2048Container.classList.contains('active')) {
    if ([37, 38, 39, 40].includes(event.keyCode)) event.preventDefault();
    if (event.keyCode === 37) move2048('left');
    if (event.keyCode === 39) move2048('right');
    if (event.keyCode === 38) move2048('up');
    if (event.keyCode === 40) move2048('down');
  }
});

// --- JOGO DA MEMÓRIA (6 níveis) ---
const MEMORIA_EMOJIS = ['🌸', '🌺', '🌻', '🌼', '🌹', '🌷', '🌿', '🍀', '🪻', '🌵', '🍃', '🌱', '🪷', '🏵️', '💐'];
// Pares por nível — sobe suavemente para não frustrar
const MEMORIA_LEVELS = { 1: { pairs: 4 }, 2: { pairs: 6 }, 3: { pairs: 8 }, 4: { pairs: 10 }, 5: { pairs: 12 }, 6: { pairs: 15 } };
const MEMORIA_MAX_LEVEL = 6;
let memoriaLevel = 1;
let memoriaFlipped = [];
let memoriaMatches = 0;
let memoriaMoves = 0;
let memoriaLocked = false;
let memoriaPairsTarget = 4;

function initMemoria() {
  const board = document.getElementById('memoriaBoard');
  const level = MEMORIA_LEVELS[memoriaLevel] || MEMORIA_LEVELS[1];
  memoriaPairsTarget = level.pairs;
  document.getElementById('memoriaLevelBadge').textContent = 'Nível ' + memoriaLevel + ' de ' + MEMORIA_MAX_LEVEL;
  document.getElementById('memoriaStatus').textContent = `Encontre os ${level.pairs} pares!`;
  // Tabuleiro mais compacto nos níveis grandes para caber na tela
  board.style.gridTemplateColumns = level.pairs >= 10 ? 'repeat(5, 1fr)' : 'repeat(4, 1fr)';
  board.classList.toggle('memory-compact', level.pairs >= 10);
  board.innerHTML = '';
  memoriaFlipped = [];
  memoriaMatches = 0;
  memoriaMoves = 0;
  memoriaLocked = false;

  const emojis = MEMORIA_EMOJIS.slice(0, level.pairs);
  const deck = [...emojis, ...emojis];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  deck.forEach((emoji) => {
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
    memoriaMoves++;
    const [c1, c2] = memoriaFlipped;
    if (c1.dataset.emoji === c2.dataset.emoji) {
      setTimeout(() => {
        c1.classList.replace('flipped', 'matched');
        c2.classList.replace('flipped', 'matched');
        memoriaFlipped = [];
        memoriaMatches++;
        memoriaLocked = false;
        if (memoriaMatches === memoriaPairsTarget) {
          missionEvent('memoria_win');
          if (memoriaLevel < MEMORIA_MAX_LEVEL) {
            document.getElementById('memoriaStatus').textContent = `🎉 Nível ${memoriaLevel} completo em ${memoriaMoves} jogadas! Subindo de nível...`;
            memoriaLevel++;
            setTimeout(initMemoria, 1800);
          } else {
            document.getElementById('memoriaStatus').textContent = `🏆 Você completou os ${MEMORIA_MAX_LEVEL} níveis! Que memória incrível!`;
            showGameResult('memoria', MEMORIA_MAX_LEVEL, {
              venceu: true, titulo: 'Você completou tudo! 🏆',
              rotuloResultado: 'Nível alcançado',
              textoResultado: 'Nível ' + MEMORIA_MAX_LEVEL + ' (máximo!)'
            });
          }
        }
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

// --- 2048 ZEN ---
let g2048Grid = [];
let g2048ScoreVal = 0;
let g2048TouchStart = null;

function init2048() {
  g2048Grid = Array(16).fill(0);
  g2048ScoreVal = 0;
  g2048AddTile();
  g2048AddTile();
  render2048();
  document.getElementById('g2048Status').textContent = 'Junte as peças iguais! Pontos: 0';

  const board = document.getElementById('g2048Board');
  board.ontouchstart = (e) => {
    g2048TouchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  board.ontouchend = (e) => {
    if (!g2048TouchStart) return;
    const dx = e.changedTouches[0].clientX - g2048TouchStart.x;
    const dy = e.changedTouches[0].clientY - g2048TouchStart.y;
    g2048TouchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;
    if (Math.abs(dx) > Math.abs(dy)) move2048(dx > 0 ? 'right' : 'left');
    else move2048(dy > 0 ? 'down' : 'up');
  };
}

function g2048AddTile() {
  const empty = g2048Grid.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
  if (!empty.length) return;
  g2048Grid[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
}

function render2048() {
  const board = document.getElementById('g2048Board');
  if (!board) return;
  board.innerHTML = '';
  g2048Grid.forEach(v => {
    const cell = document.createElement('div');
    cell.className = 'g2048-cell' + (v ? ' v' + v : '');
    cell.textContent = v || '';
    board.appendChild(cell);
  });
}

function move2048(dir) {
  const idx = (r, c) => r * 4 + c;
  let moved = false;
  for (let i = 0; i < 4; i++) {
    const line = [];
    for (let j = 0; j < 4; j++) {
      let r, c;
      if (dir === 'left') { r = i; c = j; }
      if (dir === 'right') { r = i; c = 3 - j; }
      if (dir === 'up') { r = j; c = i; }
      if (dir === 'down') { r = 3 - j; c = i; }
      line.push(idx(r, c));
    }
    const vals = line.map(p => g2048Grid[p]).filter(v => v);
    const merged = [];
    for (let k = 0; k < vals.length; k++) {
      if (vals[k] === vals[k + 1]) {
        const nv = vals[k] * 2;
        merged.push(nv);
        g2048ScoreVal += nv;
        missionEvent('g2048_tile', nv, 'max');
        missionEvent('g2048_merge');
        k++;
      } else {
        merged.push(vals[k]);
      }
    }
    while (merged.length < 4) merged.push(0);
    line.forEach((p, k) => {
      if (g2048Grid[p] !== merged[k]) { moved = true; g2048Grid[p] = merged[k]; }
    });
  }
  if (moved) {
    g2048AddTile();
    render2048();
    const over = !g2048Grid.includes(0) && !g2048HasMerge();
    document.getElementById('g2048Status').textContent = over
      ? `Fim de jogo! Você fez ${g2048ScoreVal} pontos 🌸`
      : `Junte as peças iguais! Pontos: ${g2048ScoreVal}`;
    if (over) {
      showGameResult('g2048', g2048ScoreVal, { rotuloResultado: 'Pontos desta partida' });
    }
  }
}

function g2048HasMerge() {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const v = g2048Grid[r * 4 + c];
      if (c < 3 && v === g2048Grid[r * 4 + c + 1]) return true;
      if (r < 3 && v === g2048Grid[(r + 1) * 4 + c]) return true;
    }
  }
  return false;
}

// --- PINTURA RELAXANTE (pinte pelos números) ---
const PAINT_TEMPLATES = [
  {
    name: 'Coração Arco-íris',
    palette: { 1: '#e53935', 2: '#fb8c00', 3: '#fdd835', 4: '#43a047', 5: '#1e88e5', 6: '#8e24aa' },
    grid: [
      '000000000000',
      '011110011110',
      '111111111111',
      '222222222222',
      '333333333333',
      '044444444440',
      '005555555500',
      '000666666000',
      '000066660000',
      '000006600000',
      '000000000000',
      '000000000000'
    ]
  },
  {
    name: 'Arco-íris',
    palette: { 1: '#e53935', 2: '#fb8c00', 3: '#fdd835', 4: '#43a047', 5: '#1e88e5', 6: '#8e24aa', 7: '#cfd8dc' },
    grid: [
      '000000000000',
      '011111111110',
      '022222222220',
      '033333333330',
      '044444444440',
      '055555555550',
      '066666666660',
      '000000000000',
      '077000000770',
      '777700007777',
      '077700007770',
      '000000000000'
    ]
  },
  {
    name: 'Flor Colorida',
    palette: { 1: '#ec407a', 2: '#ab47bc', 3: '#ffca28', 4: '#66bb6a' },
    grid: [
      '000011110000',
      '001122221100',
      '011122221110',
      '011133331110',
      '011133331110',
      '011122221110',
      '001122221100',
      '000004400000',
      '000044440000',
      '000444444000',
      '000004400000',
      '000000000000'
    ]
  },
  {
    name: 'Borboleta',
    palette: { 1: '#ec407a', 2: '#7e57c2', 3: '#ffca28', 4: '#8d6e63', 5: '#29b6f6' },
    grid: [
      '000044000000',
      '011044440110',
      '113144441311',
      '111144441111',
      '011144441110',
      '005544445500',
      '055552255550',
      '005555555500',
      '000554455000',
      '000044440000',
      '000004400000',
      '000000000000'
    ]
  },
  {
    name: 'Casinha Feliz',
    palette: { 1: '#ef5350', 2: '#ffca28', 3: '#8d6e63', 4: '#42a5f5', 5: '#66bb6a', 6: '#ffa726' },
    grid: [
      '000000006600',
      '000111100660',
      '001111110000',
      '011111111000',
      '022222222000',
      '022442232000',
      '022442232000',
      '022222232000',
      '022222232000',
      '055555555550',
      '055555555550',
      '000000000000'
    ]
  }
];

let paintTemplateIdx = 0;
let paintColor = 1;
let paintCells = [];

function initPintar() {
  const tpl = PAINT_TEMPLATES[paintTemplateIdx];
  const board = document.getElementById('paintBoard');
  const paletteEl = document.getElementById('paintPalette');
  document.getElementById('pintarStatus').textContent = `${tpl.name} — escolha a cor e pinte os números!`;
  paintColor = 1;
  paintCells = [];
  board.innerHTML = '';
  paletteEl.innerHTML = '';
  board.style.gridTemplateColumns = `repeat(${tpl.grid[0].length}, 1fr)`;

  Object.keys(tpl.palette).forEach(num => {
    const chip = document.createElement('button');
    chip.className = 'paint-chip' + (parseInt(num) === paintColor ? ' active' : '');
    chip.style.background = tpl.palette[num];
    chip.textContent = num;
    chip.onclick = () => {
      paintColor = parseInt(num);
      paletteEl.querySelectorAll('.paint-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    };
    paletteEl.appendChild(chip);
  });

  tpl.grid.forEach((row) => {
    row.split('').forEach((ch) => {
      const target = parseInt(ch);
      const cell = document.createElement('button');
      cell.className = 'paint-cell' + (target === 0 ? ' empty' : '');
      cell.dataset.target = target;
      if (target > 0) {
        cell.textContent = target;
      } else {
        cell.disabled = true;
      }
      paintCells.push({ el: cell, target, painted: target === 0 });
      board.appendChild(cell);
    });
  });

  // Pintar arrastando o dedo/mouse: um único gesto pinta vários quadradinhos
  board.onpointerdown = (e) => {
    paintDragging = true;
    if (e.target.setPointerCapture) { try { e.target.setPointerCapture(e.pointerId); } catch (_) { } }
    paintAtPoint(e.clientX, e.clientY);
  };
  board.onpointermove = (e) => {
    if (paintDragging) paintAtPoint(e.clientX, e.clientY);
  };
}

let paintDragging = false;
document.addEventListener('pointerup', () => { paintDragging = false; });
document.addEventListener('pointercancel', () => { paintDragging = false; });

// Pinta a célula que está embaixo do dedo/cursor (permite arrastar por vários iguais)
function paintAtPoint(x, y) {
  const el = document.elementFromPoint(x, y);
  if (el && el.classList.contains('paint-cell') && !el.disabled) {
    paintCellClick(el, parseInt(el.dataset.target));
  }
}

function paintCellClick(cell, target) {
  const tpl = PAINT_TEMPLATES[paintTemplateIdx];
  const record = paintCells.find(p => p.el === cell);
  if (!record || record.painted) return;
  if (paintColor === target) {
    record.painted = true;
    cell.style.background = tpl.palette[target];
    cell.textContent = '';
    cell.classList.add('painted');
    if (paintCells.every(p => p.painted)) {
      document.getElementById('pintarStatus').textContent = `🎉 ${tpl.name} completo! Uma verdadeira obra de arte!`;
      missionEvent('pintar_done');
      showGameResult('pintar', 1, { acumula: true, venceu: true, titulo: 'Obra de arte pronta! 🎨',
        rotuloResultado: 'Você pintou', textoResultado: tpl.name });
    }
  } else if (!cell.classList.contains('painted')) {
    cell.classList.add('wrong');
    setTimeout(() => cell.classList.remove('wrong'), 400);
  }
}

function nextPaintTemplate() {
  paintTemplateIdx = (paintTemplateIdx + 1) % PAINT_TEMPLATES.length;
  initPintar();
}

// --- CAÇA-PALAVRAS ---
const CACA_POOL = ['AMOR', 'PAZ', 'FE', 'LUZ', 'VIDA', 'FORCA', 'FLOR', 'SONHO', 'CALMA', 'FELIZ', 'CORAGEM', 'ESPERANCA', 'GRATIDAO', 'SORRISO', 'CUIDADO', 'CARINHO', 'ABRACO', 'JARDIM', 'BRILHO', 'DOCURA'];
const CACA_SIZE = 10;
const CACA_DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1]]; // →  ↓  ↘  ↗
let cacaGrid = [];
let cacaWords = [];
let cacaFoundWords = [];
let cacaFoundCells = {}; // "r,c" -> true
let cacaStart = null;

function initCaca() {
  // Sorteia até 6 palavras que cabem na grade
  const pool = CACA_POOL.filter(w => w.length <= CACA_SIZE);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  cacaGrid = Array.from({ length: CACA_SIZE }, () => Array(CACA_SIZE).fill(''));
  cacaWords = [];
  cacaFoundWords = [];
  cacaFoundCells = {};
  cacaStart = null;

  for (const word of pool) {
    if (cacaWords.length >= 6) break;
    if (placeCacaWord(word)) cacaWords.push(word);
  }

  // Preenche vazios com letras aleatórias
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < CACA_SIZE; r++) {
    for (let c = 0; c < CACA_SIZE; c++) {
      if (!cacaGrid[r][c]) cacaGrid[r][c] = alphabet[Math.floor(Math.random() * 26)];
    }
  }
  document.getElementById('cacaStatus').textContent = `Encontre as ${cacaWords.length} palavras escondidas!`;
  renderCaca();
}

function placeCacaWord(word) {
  for (let tries = 0; tries < 120; tries++) {
    const dir = CACA_DIRS[Math.floor(Math.random() * CACA_DIRS.length)];
    const [dr, dc] = dir;
    const r0 = Math.floor(Math.random() * CACA_SIZE);
    const c0 = Math.floor(Math.random() * CACA_SIZE);
    const rEnd = r0 + dr * (word.length - 1);
    const cEnd = c0 + dc * (word.length - 1);
    if (rEnd < 0 || rEnd >= CACA_SIZE || cEnd < 0 || cEnd >= CACA_SIZE) continue;
    let fits = true;
    for (let i = 0; i < word.length; i++) {
      const ch = cacaGrid[r0 + dr * i][c0 + dc * i];
      if (ch && ch !== word[i]) { fits = false; break; }
    }
    if (!fits) continue;
    for (let i = 0; i < word.length; i++) {
      cacaGrid[r0 + dr * i][c0 + dc * i] = word[i];
    }
    return true;
  }
  return false;
}

function renderCaca() {
  const gridEl = document.getElementById('cacaGrid');
  gridEl.style.gridTemplateColumns = `repeat(${CACA_SIZE}, 1fr)`;
  gridEl.innerHTML = '';
  for (let r = 0; r < CACA_SIZE; r++) {
    for (let c = 0; c < CACA_SIZE; c++) {
      const cell = document.createElement('button');
      cell.className = 'caca-cell';
      if (cacaFoundCells[r + ',' + c]) cell.classList.add('found');
      if (cacaStart && cacaStart.r === r && cacaStart.c === c) cell.classList.add('selecting');
      cell.textContent = cacaGrid[r][c];
      cell.onclick = () => cacaClick(r, c);
      gridEl.appendChild(cell);
    }
  }
  const wordsEl = document.getElementById('cacaWords');
  wordsEl.innerHTML = cacaWords.map(w =>
    `<span class="caca-word${cacaFoundWords.includes(w) ? ' found' : ''}">${w}</span>`
  ).join('');
}

function cacaClick(r, c) {
  if (!cacaStart) {
    cacaStart = { r, c };
    renderCaca();
    return;
  }
  const start = cacaStart;
  cacaStart = null;
  const cells = cacaLineCells(start.r, start.c, r, c);
  if (!cells) { renderCaca(); return; }
  const str = cells.map(([rr, cc]) => cacaGrid[rr][cc]).join('');
  const rev = str.split('').reverse().join('');
  const match = cacaWords.find(w => (w === str || w === rev) && !cacaFoundWords.includes(w));
  if (match) {
    cacaFoundWords.push(match);
    cells.forEach(([rr, cc]) => { cacaFoundCells[rr + ',' + cc] = true; });
    missionEvent('caca_found');
    if (cacaFoundWords.length === cacaWords.length) {
      document.getElementById('cacaStatus').textContent = '🏆 Você encontrou todas! Que caçadora incrível!';
      showGameResult('caca', cacaWords.length, {
        venceu: true, titulo: 'Todas encontradas! 🔤',
        rotuloResultado: 'Palavras achadas', textoResultado: cacaWords.length + ' palavras'
      });
    } else {
      document.getElementById('cacaStatus').textContent = `Muito bem! Faltam ${cacaWords.length - cacaFoundWords.length} palavra(s). 🌸`;
    }
  }
  renderCaca();
}

// Retorna as células em linha reta (horizontal, vertical ou diagonal) entre dois pontos
function cacaLineCells(r1, c1, r2, c2) {
  const dr = r2 - r1, dc = c2 - c1;
  const straight = (r1 === r2) || (c1 === c2) || (Math.abs(dr) === Math.abs(dc));
  if (!straight || (dr === 0 && dc === 0)) return null;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const sr = Math.sign(dr), sc = Math.sign(dc);
  const cells = [];
  for (let i = 0; i <= steps; i++) cells.push([r1 + sr * i, c1 + sc * i]);
  return cells;
}

// --- QUEBRA-CABEÇA DESLIZANTE (3x3) ---
const PUZZLE_N = 3;
const PUZZLE_IMG = 'images/nature_sunrise.png';
let puzzleTiles = [];   // posição no tabuleiro -> id da peça (8 = vazio)
let puzzleMoves = 0;

function initPuzzle() {
  puzzleTiles = [];
  for (let i = 0; i < PUZZLE_N * PUZZLE_N; i++) puzzleTiles.push(i);
  puzzleMoves = 0;
  // Embaralha com movimentos válidos (garante que tem solução)
  let blank = PUZZLE_N * PUZZLE_N - 1;
  for (let k = 0; k < 200; k++) {
    const neighbors = puzzleNeighbors(blank);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [puzzleTiles[blank], puzzleTiles[pick]] = [puzzleTiles[pick], puzzleTiles[blank]];
    blank = pick;
  }
  document.getElementById('puzzleStatus').textContent = 'Deslize as peças para montar a imagem!';
  renderPuzzle();
}

function puzzleNeighbors(pos) {
  const r = Math.floor(pos / PUZZLE_N), c = pos % PUZZLE_N;
  const out = [];
  if (r > 0) out.push(pos - PUZZLE_N);
  if (r < PUZZLE_N - 1) out.push(pos + PUZZLE_N);
  if (c > 0) out.push(pos - 1);
  if (c < PUZZLE_N - 1) out.push(pos + 1);
  return out;
}

function renderPuzzle() {
  const board = document.getElementById('puzzleBoard');
  board.style.gridTemplateColumns = `repeat(${PUZZLE_N}, 1fr)`;
  board.innerHTML = '';
  const blankId = PUZZLE_N * PUZZLE_N - 1;
  puzzleTiles.forEach((tileId, pos) => {
    const tile = document.createElement('div');
    if (tileId === blankId) {
      tile.className = 'puzzle-tile empty';
    } else {
      tile.className = 'puzzle-tile';
      const hr = Math.floor(tileId / PUZZLE_N), hc = tileId % PUZZLE_N;
      tile.style.backgroundImage = `url('${PUZZLE_IMG}')`;
      tile.style.backgroundSize = `${PUZZLE_N * 100}% ${PUZZLE_N * 100}%`;
      tile.style.backgroundPosition = `${hc * (100 / (PUZZLE_N - 1))}% ${hr * (100 / (PUZZLE_N - 1))}%`;
      const num = document.createElement('span');
      num.className = 'puzzle-num';
      num.textContent = tileId + 1;
      tile.appendChild(num);
      tile.onclick = () => movePuzzle(pos);
    }
    board.appendChild(tile);
  });
}

function movePuzzle(pos) {
  const blankId = PUZZLE_N * PUZZLE_N - 1;
  const blankPos = puzzleTiles.indexOf(blankId);
  if (!puzzleNeighbors(pos).includes(blankPos)) return;
  [puzzleTiles[pos], puzzleTiles[blankPos]] = [puzzleTiles[blankPos], puzzleTiles[pos]];
  puzzleMoves++;
  missionEvent('puzzle_move');
  renderPuzzle();
  if (puzzleTiles.every((id, i) => id === i)) {
    document.getElementById('puzzleStatus').textContent = `🎉 Você montou em ${puzzleMoves} movimentos! Que capricho!`;
    missionEvent('puzzle_solved');
    showGameResult('puzzle', puzzleMoves, {
      venceu: true, titulo: 'Imagem completa! 🧩',
      rotuloResultado: 'Movimentos', textoResultado: puzzleMoves + ' movimentos'
    });
  }
}

// =============================================
// LOJINHA DO JARDIM
// =============================================
// Cada item guarda a própria posição (style) e a animação (anim) — assim a loja
// cresce sem precisar mexer no CSS. size é o tamanho do emoji no jardim.
const SHOP_ITEMS = [
  // --- Amiguinhos do chão (baratos) ---
  { id: 'joaninha', emoji: '🐞', name: 'Joaninha da Sorte', price: 15, style: 'bottom:20px; left:10%;', anim: 'crawl', size: 28 },
  { id: 'cogumelo', emoji: '🍄', name: 'Cogumelo Encantado', price: 15, style: 'bottom:22px; left:2%;', anim: 'static', size: 38 },
  { id: 'trevo', emoji: '🍀', name: 'Trevo de 4 Folhas', price: 18, style: 'bottom:20px; left:24%;', anim: 'sway', size: 30 },
  { id: 'caracol', emoji: '🐌', name: 'Caracol Tranquilo', price: 20, style: 'bottom:20px; right:6%;', anim: 'crawl-slow', size: 30 },
  { id: 'sapo', emoji: '🐸', name: 'Sapinho Saltitante', price: 25, style: 'bottom:22px; left:36%;', anim: 'hop', size: 34 },
  { id: 'tartaruga', emoji: '🐢', name: 'Tartaruga Serena', price: 28, style: 'bottom:20px; left:52%;', anim: 'crawl-slow', size: 34 },
  // --- Amiguinhos maiores ---
  { id: 'coelho', emoji: '🐰', name: 'Coelhinho Fofo', price: 35, style: 'bottom:22px; right:16%;', anim: 'hop', size: 44 },
  { id: 'ourico', emoji: '🦔', name: 'Ouriço Amigo', price: 38, style: 'bottom:21px; left:18%;', anim: 'idle', size: 38 },
  { id: 'esquilo', emoji: '🐿️', name: 'Esquilo Curioso', price: 42, style: 'bottom:24px; right:30%;', anim: 'bob', size: 38 },
  { id: 'patinho', emoji: '🦆', name: 'Patinho no Jardim', price: 45, style: 'bottom:22px; left:64%;', anim: 'crawl', size: 40 },
  { id: 'gatinho', emoji: '🐈', name: 'Gatinho Aconchego', price: 55, style: 'bottom:22px; left:6%;', anim: 'idle', size: 48 },
  { id: 'cervo', emoji: '🦌', name: 'Cervo Gentil', price: 70, style: 'bottom:24px; right:4%;', anim: 'idle', size: 56 },
  // --- Voadores (céu) ---
  { id: 'abelha', emoji: '🐝', name: 'Abelhinha Amiga', price: 30, style: 'top:40%; left:24%;', anim: 'fly', size: 30 },
  { id: 'passarinho', emoji: '🐦', name: 'Passarinho Cantor', price: 40, style: 'top:24%; left:14%;', anim: 'bob', size: 34 },
  { id: 'passaros', emoji: '🕊️', name: 'Pombinha da Paz', price: 60, style: 'top:20%; right:20%;', anim: 'float', size: 36 },
  { id: 'fadinha', emoji: '🧚', name: 'Fadinha do Jardim', price: 90, style: 'top:42%; right:16%;', anim: 'float-glow', size: 42 },
  // --- Plantas e enfeites ---
  { id: 'girassol', emoji: '🌻', name: 'Girassol Gigante', price: 50, style: 'bottom:22px; right:24%;', anim: 'sway', size: 50 },
  { id: 'bonsai', emoji: '🪴', name: 'Vasinho Bonsai', price: 65, style: 'bottom:22px; left:76%;', anim: 'static', size: 44 },
  { id: 'lampiao', emoji: '🏮', name: 'Lampião Aconchegante', price: 75, style: 'top:52%; left:6%;', anim: 'float', size: 38 },
  { id: 'banquinho', emoji: '🪑', name: 'Banquinho de Descanso', price: 85, style: 'bottom:22px; left:44%;', anim: 'static', size: 46 },
  { id: 'guardasol', emoji: '⛱️', name: 'Guarda-sol Colorido', price: 110, style: 'bottom:24px; right:38%;', anim: 'static', size: 56 },
  { id: 'fonte', emoji: '⛲', name: 'Fonte dos Desejos', price: 150, style: 'bottom:22px; left:38%;', anim: 'static', size: 58 },
  // --- Mágicos e sonhadores (caros) ---
  { id: 'arcoiris', emoji: '🌈', name: 'Arco-íris Radiante', price: 200, style: 'top:6%; left:8%;', anim: 'glow', size: 70 },
  { id: 'estrela', emoji: '🌠', name: 'Estrela dos Sonhos', price: 250, style: 'top:16%; right:10%;', anim: 'float-glow', size: 46 },
  { id: 'lua', emoji: '🌙', name: 'Luar Encantado', price: 300, style: 'top:10%; right:32%;', anim: 'float', size: 52 },
  { id: 'cristal', emoji: '🔮', name: 'Cristal da Esperança', price: 350, style: 'bottom:26px; left:60%;', anim: 'float-glow', size: 46 },
  { id: 'unicornio', emoji: '🦄', name: 'Unicórnio Mágico', price: 450, style: 'bottom:22px; left:28%;', anim: 'bob', size: 56 },
  { id: 'castelo', emoji: '🏰', name: 'Castelo Encantado', price: 600, style: 'bottom:22px; right:2%;', anim: 'static', size: 68 }
];

function getOwnedItems() {
  return JSON.parse(localStorage.getItem('florir_shop_owned') || '[]');
}

function buyItem(id) {
  const item = SHOP_ITEMS.find(s => s.id === id);
  const owned = getOwnedItems();
  if (!item || owned.includes(id)) return;
  const coins = getCoins();
  if (coins < item.price) {
    showToast(`Faltam ${item.price - coins} 🌸 para a ${item.name}. Continue nas missões!`);
    return;
  }
  addCoins(-item.price);
  owned.push(id);
  localStorage.setItem('florir_shop_owned', JSON.stringify(owned));
  renderShop();
  renderDecorations();
  logToGoogleSheets('interacao', 'comprou_item', id);
  showLovePopup(`${item.emoji} A ${item.name} chegou ao seu jardim! Cada enfeite conta a história do seu cuidado com você mesma. 💗`, item.emoji);
}

function renderShop() {
  const grid = document.getElementById('shopGrid');
  if (!grid) return;
  const owned = getOwnedItems();
  const coins = getCoins();
  grid.innerHTML = '';
  SHOP_ITEMS.forEach(item => {
    const has = owned.includes(item.id);
    const canBuy = coins >= item.price;
    const card = document.createElement('div');
    card.className = 'shop-item' + (has ? ' owned' : '');
    card.innerHTML = `
      <div class="shop-item-emoji">${item.emoji}</div>
      <div class="shop-item-name">${item.name}</div>
      ${has
        ? '<div class="shop-item-owned">No jardim ✓</div>'
        : `<button class="shop-item-buy${canBuy ? '' : ' disabled'}">${item.price} 🌸</button>`}
    `;
    if (!has) {
      card.querySelector('.shop-item-buy').onclick = () => buyItem(item.id);
    }
    grid.appendChild(card);
  });
  renderDecorations();
}

// Cada decoração tem DOIS movimentos que se combinam:
//  - outer (deslocamento pelo jardim: anda de um lado para o outro, voa, ou fica parado)
//  - inner (vida própria no lugar: balança, pula, respira, bate asas)
// Isso faz o bichinho parecer vivo, e não um emoji parado.
const DECOR_ANIM = {
  crawl: { outer: 'move-patrol', inner: 'life-bob' },
  'crawl-slow': { outer: 'move-patrol-slow', inner: 'life-bob' },
  hop: { outer: 'move-patrol', inner: 'life-hop' },
  fly: { outer: 'move-roam', inner: 'life-flap' },
  bob: { outer: 'move-still', inner: 'life-bob' },
  sway: { outer: 'move-still', inner: 'life-sway' },
  float: { outer: 'move-still', inner: 'life-float' },
  'float-glow': { outer: 'move-still deco-glow', inner: 'life-float' },
  glow: { outer: 'move-still deco-glow-strong', inner: 'life-breathe' },
  idle: { outer: 'move-still', inner: 'life-breathe' },
  static: { outer: 'move-still', inner: '' }
};

function renderDecorations() {
  const layer = document.getElementById('gsDecor');
  if (!layer) return;
  layer.innerHTML = '';
  getOwnedItems().forEach(id => {
    const item = SHOP_ITEMS.find(s => s.id === id);
    if (!item) return;
    const map = DECOR_ANIM[item.anim] || DECOR_ANIM.static;
    const onGround = (item.style || '').includes('bottom');

    const outer = document.createElement('span');
    outer.className = 'gs-decor-item ' + map.outer + (onGround ? ' on-ground' : ' in-sky');
    outer.style.cssText = (item.style || '') + `font-size:${item.size || 30}px;`;
    // pequena defasagem para os bichinhos não se moverem todos juntos
    outer.style.animationDelay = (-Math.random() * 8).toFixed(1) + 's';

    const inner = document.createElement('span');
    inner.className = 'gs-decor-emoji ' + map.inner;
    inner.textContent = item.emoji;
    inner.style.animationDelay = (-Math.random() * 3).toFixed(1) + 's';

    outer.appendChild(inner);
    layer.appendChild(outer);
  });
}

// =============================================
// NOTIFICAÇÕES DE CARINHO (cantinho da tela)
// =============================================
const CORNER_MESSAGES = [
  { icon: '🌷', text: 'Lembre-se: você está fazendo o seu melhor, e isso é suficiente.' },
  { icon: '💗', text: 'Alguém muito especial está usando este app agora: você.' },
  { icon: '🌸', text: 'Respire fundo. Este momento é seu.' },
  { icon: '✨', text: 'Sua força inspira mais gente do que você imagina.' },
  { icon: '🦋', text: 'Dias difíceis também passam. Você já provou isso muitas vezes.' },
  { icon: '🌻', text: 'Que tal um golinho de água e um alongamento? Seu corpo agradece.' },
  { icon: '🪷', text: 'Você não precisa dar conta de tudo hoje. Um passinho já basta.' },
  { icon: '🌈', text: 'Depois da chuva, sempre vem o arco-íris. Aguente firme.' },
  { icon: '🌺', text: 'Seu sorriso é a flor mais bonita deste jardim.' },
  { icon: '🍀', text: 'Hoje é um bom dia para ser gentil com você mesma.' },
  { icon: '🌙', text: 'Descansar também é um ato de coragem e cuidado.' },
  { icon: '☀️', text: 'Você ilumina os lugares por onde passa, sabia?' }
];

let cornerNotifTimer = null;
let lastCornerIdx = -1;

function showCornerNotif() {
  // Não interrompe se um pop-up estiver aberto
  const popup = document.getElementById('lovePopup');
  const onboarding = document.getElementById('onboardingOverlay');
  if ((popup && popup.style.display === 'flex') || (onboarding && onboarding.style.display === 'flex')) return;

  let idx;
  do { idx = Math.floor(Math.random() * CORNER_MESSAGES.length); } while (idx === lastCornerIdx);
  lastCornerIdx = idx;

  const notif = document.getElementById('cornerNotif');
  document.getElementById('cornerNotifIcon').textContent = CORNER_MESSAGES[idx].icon;
  document.getElementById('cornerNotifText').textContent = CORNER_MESSAGES[idx].text;
  notif.classList.add('show');
  clearTimeout(cornerNotifTimer);
  cornerNotifTimer = setTimeout(hideCornerNotif, 9000);
}

function hideCornerNotif() {
  document.getElementById('cornerNotif').classList.remove('show');
}

function startCornerNotifScheduler() {
  // Primeira mensagem após 45s de uso, depois a cada 4 minutos
  setTimeout(showCornerNotif, 45000);
  setInterval(showCornerNotif, 240000);
}

// =============================================
// SIMULAÇÃO DE DIA (TCC)
// =============================================
function simulateNextDay() {
  let startDate = parseInt(localStorage.getItem('florir_startDate'));
  if (!startDate) {
    const now = new Date();
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }
  startDate -= 86400000;
  localStorage.setItem('florir_startDate', startDate);
  updateStreak();
  initMissions(true);
  logToGoogleSheets('interacao', 'simulou_dia_teste', 'Nova Ofensiva: ' + localStorage.getItem('florir_streak'));
}
