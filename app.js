const STORAGE_KEY = 'laundry_club_save_v7';

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 寄邮件英文资产路径（与你的 assets/ 文件夹完全一致）
const STAMP_CATALOG = [
  { id: 'mountain', name: '山峦邮票', short: '山峦', img: './assets/stamp01.png' },
  { id: 'coffee', name: '咖啡邮票', short: '咖啡', img: './assets/stamp02.png' },
  { id: 'flower', name: '小花邮票', short: '小花', img: './assets/stamp03.png' },
  { id: 'moon', name: '星月邮票', short: '星月', img: './assets/stamp04.png' }
];

const DISPENSE_AUTO_FRAMES = ['./assets/ticket_01.png', './assets/ticket_02.png', './assets/ticket_03.png', './assets/ticket_04.png'];
const TEAR_SCRUB_FRAMES = ['./assets/ticket_04.png', './assets/ticket_05.png', './assets/ticket_06.png', './assets/ticket_07.png'];
const SLIP_IN_FRAMES = ['./assets/bag_open.png', './assets/slip_in_01.png', './assets/slip_in_02.png', './assets/slip_in_03.png'];
const TAPE_FRAMES = ['./assets/tape01.png', './assets/tape02.png', './assets/tape03.png'];
const TYPEWRITER_TEAR_FRAMES = ['./assets/type2.png', './assets/type3.png', './assets/type5.png', './assets/type6.png', './assets/typemachine.png', './assets/type.png'];

// 情景卡片库（用于前台突发主动回忆对话，优先抽取 mastery 最低的未激活卡片）
const SCENARIO_CARDS = [
  {
    id: 'sc_1',
    customerEmoji: '🧑🏽‍🎨',
    customerName: '常客画家 Leo',
    promptEn: "Hey! Do you have a gentler cycle for wool sweaters?",
    promptZh: "嗨！你们这里有适合羊毛衫的轻柔洗涤模式吗？",
    correctReply: "Yes, machine 2 has a delicate cycle.",
    options: [
      "Yes, machine 2 has a delicate cycle.",
      "I will drink coffee tomorrow morning.",
      "The train station is on the left."
    ],
    mastery: 0,
    activated: false
  },
  {
    id: 'sc_2',
    customerEmoji: '👩🏻‍💼',
    customerName: '赶时间的林小姐',
    promptEn: "I spilled coffee on my shirt—can you treat the stain first?",
    promptZh: "我把咖啡洒在衬衫上了——能先帮忙去渍处理吗？",
    correctReply: "Sure, we'll pre-treat the stain right away.",
    options: [
      "Sure, we'll pre-treat the stain right away.",
      "My favorite color is forest green.",
      "Please close the window behind you."
    ],
    mastery: 0,
    activated: false
  },
  {
    id: 'sc_3',
    customerEmoji: '🧓🏼',
    customerName: '街角面包店爷爷',
    promptEn: "How long will the express wash take today?",
    promptZh: "今天的加急快洗大概需要多久？",
    correctReply: "It'll be ready in about twenty minutes.",
    options: [
      "It'll be ready in about twenty minutes.",
      "I bought three apples at the market.",
      "The cat is sleeping on the sofa."
    ],
    mastery: 0,
    activated: false
  }
];

// 打字机分类词汇库
const TYPING_CATEGORIES = [
  {
    id: 'all',
    label: '全部词句',
    icon: '✦',
    items: [
      { en: "The fabric comes first", zh: "面料是第一位的" },
      { en: "delicate cycle only", zh: "仅限轻柔洗涤" },
      { en: "pre-treat the stain", zh: "先做去渍预处理" },
      { en: "ready in twenty minutes", zh: "二十分钟后洗好" }
    ]
  },
  {
    id: 'laundry',
    label: '洗衣店日常',
    icon: '🧺',
    items: [
      { en: "delicate cycle only", zh: "仅限轻柔洗涤" },
      { en: "pre-treat the stain", zh: "先做去渍预处理" },
      { en: "air dry flat", zh: "平铺自然晾干" }
    ]
  },
  {
    id: 'design',
    label: '设计随记',
    icon: '✂️',
    items: [
      { en: "The fabric comes first", zh: "面料是第一位的" },
      { en: "keep the shadow crisp", zh: "让投影保持利落实心" }
    ]
  }
];

const state = {
  hasOnboarded: false,
  habitAnchor: '',
  targetLang: 'en',
  coins: 0,
  checkInDates: [],
  customManifesto: "说错不扣真钱，开口就是赚到。\n这只是微习惯，你只要开始，就算成功。",
  silentMetrics: {
    typingCpmHistory: [],
    chatReactionSecHistory: [],
    totalOrdersServed: 0
  },
  shiftActive: false,
  shiftRevenue: 100,
  shiftActivatedWords: 0,
  currentScenario: null,
  chatPromptShownAt: 0,
  peekUsedThisRound: false,
  garmentOrders: [],
  washers: [
    { status: 'idle', progress: 0, garmentId: null, timer: null, timeoutTimer: null },
    { status: 'idle', progress: 0, garmentId: null, timer: null, timeoutTimer: null }
  ],
  scenarios: SCENARIO_CARDS.map(s => ({ ...s })),
  officeZone: 1,
  typingCategoryIdx: 0,
  typingIdx: 0,
  typingStartedAt: 0,
  isTypewriterAnimating: false,
  mailStep: 'idle',
  mailIdx: 0,
  currentMailItem: null,
  requiredStamp: null,
  lastTearFrame: -1,
  lastSlipFrame: -1,
  lastTapeFrame: -1
};

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      hasOnboarded: state.hasOnboarded,
      habitAnchor: state.habitAnchor,
      targetLang: state.targetLang,
      coins: state.coins,
      checkInDates: state.checkInDates,
      customManifesto: state.customManifesto,
      silentMetrics: state.silentMetrics,
      scenarios: state.scenarios
    }));
  } catch (e) {}
}

function loadProgressAndBoot() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      state.hasOnboarded = !!saved.hasOnboarded;
      state.habitAnchor = saved.habitAnchor || '';
      state.targetLang = saved.targetLang || 'en';
      state.coins = Number(saved.coins || 0);
      state.checkInDates = Array.isArray(saved.checkInDates) ? saved.checkInDates : [];
      if (saved.customManifesto) state.customManifesto = saved.customManifesto;
      if (saved.silentMetrics) state.silentMetrics = { ...state.silentMetrics, ...saved.silentMetrics };
      if (Array.isArray(saved.scenarios) && saved.scenarios.length) state.scenarios = saved.scenarios;
    }
  } catch (e) {}

  updateCoinUI();
  const manifestoInput = document.getElementById('custom-manifesto-input');
  if (manifestoInput) manifestoInput.value = state.customManifesto;

  if (state.hasOnboarded) {
    goToScreen('screen-front-desk', '');
    evaluateAndShowSilentGrowth();
  } else {
    goToScreen('screen-story-intro', '');
  }
}

function evaluateAndShowSilentGrowth() {
  const cpms = state.silentMetrics.typingCpmHistory;
  const reacts = state.silentMetrics.chatReactionSecHistory;
  let improvementMsg = '';

  if (reacts.length >= 4) {
    const earlierAvg = (reacts[0] + reacts[1]) / 2;
    const recentAvg = (reacts[reacts.length - 1] + reacts[reacts.length - 2]) / 2;
    const diff = earlierAvg - recentAvg;
    if (diff >= 0.8) {
      improvementMsg = `对比前几天，你回应客人突发对话的反应快了 ${diff.toFixed(1)} 秒！`;
    }
  }

  if (!improvementMsg && cpms.length >= 4) {
    const earlierCpm = (cpms[0] + cpms[1]) / 2;
    const recentCpm = (cpms[cpms.length - 1] + cpms[cpms.length - 2]) / 2;
    const pct = Math.round(((recentCpm - earlierCpm) / Math.max(1, earlierCpm)) * 100);
    if (pct >= 8) {
      improvementMsg = `对比前几周，你在后台打字机的敲击流畅度提升了 ${pct}%！`;
    }
  }

  if (improvementMsg) {
    const banner = document.getElementById('growth-milestone-banner');
    const detail = document.getElementById('growth-detail-text');
    if (banner && detail) {
      detail.textContent = improvementMsg;
      setTimeout(() => banner.classList.add('show'), 700);
    }
  }
}

function dismissGrowthBanner() {
  document.getElementById('growth-milestone-banner').classList.remove('show');
}

function updateCoinUI() {
  const dCoin = document.getElementById('desk-coin-count');
  const mCoin = document.getElementById('mail-coin-count');
  if (dCoin) dCoin.textContent = state.coins;
  if (mCoin) mCoin.textContent = state.coins;
}

function getStageDelta(startClientX, startClientY, curClientX, curClientY) {
  const isPortraitRotated = window.innerHeight > window.innerWidth;
  if (isPortraitRotated) {
    return { dx: curClientY - startClientY, dy: -(curClientX - startClientX) };
  }
  return { dx: curClientX - startClientX, dy: curClientY - startClientY };
}

function goToScreen(id, animClass = 'anim-paper-unfold') {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active', 'anim-paper-unfold', 'anim-cafe-pan', 'anim-mat-open');
  });
  const target = document.getElementById(id);
  if (target) {
    target.classList.add('active');
    if (animClass) target.classList.add(animClass);
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.remove('show');
  void t.offsetWidth;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ==================== 故事序幕与入职 ====================
function chooseTargetLang(lang, el) {
  SoundFX.softGearTick();
  state.targetLang = lang;
  document.querySelectorAll('.lang-option-btn').forEach(b => {
    b.classList.remove('selected');
    b.querySelector('.check-mark').textContent = '';
  });
  el.classList.add('selected');
  el.querySelector('.check-mark').textContent = '✓';
}

function switchLangInSettings(lang) {
  SoundFX.softGearTick();
  state.targetLang = lang;
  ['en', 'ja', 'ko'].forEach(k => document.getElementById('set-lang-' + k).classList.toggle('active', k === lang));
  saveProgress();
  showToast('🌐 语言偏好已更新');
}

function completeStaffOnboarding() {
  SoundFX.brassWaxSeal();
  const anchor = document.getElementById('habit-anchor-input').value.trim();
  if (anchor) state.habitAnchor = anchor;
  state.hasOnboarded = true;
  saveProgress();
  goToScreen('screen-front-desk', 'anim-cafe-pan');
  showToast('🎉 欢迎入职！点击右上角「🛎️ 接待客户」开始第一轮营业');
}

// ==================== 前台营业台：动态顾客跑动 + 突发情景聊天 + 双洗衣机调度 ====================
function updateShiftRevenueUI() {
  state.shiftRevenue = Math.max(0, state.shiftRevenue);
  const el = document.getElementById('shift-revenue-num');
  if (el) el.textContent = `¥${state.shiftRevenue}`;
}

function startCustomerShift() {
  if (state.shiftActive) {
    showToast('当前客人还在店里哦，先处理完眼前的对话与衣物吧');
    return;
  }

  state.washers.forEach((w, i) => {
    clearInterval(w.timer);
    clearTimeout(w.timeoutTimer);
    w.status = 'idle';
    w.progress = 0;
    w.garmentId = null;
    renderWasherUI(i);
  });

  state.shiftActive = true;
  state.shiftRevenue = 100;
  state.shiftActivatedWords = 0;
  state.peekUsedThisRound = false;
  updateShiftRevenueUI();

  const sorted = [...state.scenarios].sort((a, b) => (a.activated === b.activated ? a.mastery - b.mastery : a.activated ? 1 : -1));
  const picked = sorted[0];
  state.currentScenario = picked;

  const actor = document.getElementById('walking-customer-sprite');
  actor.classList.remove('arrived');
  document.getElementById('customer-emoji').textContent = picked.customerEmoji;
  document.getElementById('customer-name-tag').textContent = `${picked.customerName} 走了过来…`;
  document.getElementById('sudden-chat-card').style.display = 'none';

  state.garmentOrders = [
    { id: 'g1', label: '去渍/标准', machineTarget: 0, wordEn: 'pre-treat the stain', status: 'pending' },
    { id: 'g2', label: '精洗/加急', machineTarget: 1, wordEn: 'delicate cycle', status: 'pending' }
  ];
  renderGarmentOrders();

  setTimeout(() => {
    SoundFX.pagerChirp();
    actor.classList.add('arrived');
    document.getElementById('customer-name-tag').textContent = `${picked.customerName} 正在和你搭话`;
    triggerSuddenCustomerChat(picked);
  }, 550);
}

function triggerSuddenCustomerChat(scenario) {
  const card = document.getElementById('sudden-chat-card');
  card.style.display = 'flex';
  state.chatPromptShownAt = Date.now();

  document.getElementById('customer-opening-line').textContent = scenario.promptEn;
  document.getElementById('customer-opening-zh').textContent = '（主动回忆回应，卡壳可偷看一次小纸条）';
  const peekBtn = document.getElementById('btn-peek-note');
  peekBtn.disabled = false;
  peekBtn.textContent = '👀 偷看小纸条(1次)';

  const shuffled = [...scenario.options].sort(() => Math.random() - 0.5);
  document.getElementById('chat-recall-choices').innerHTML = shuffled.map(opt => `
    <button class="recall-opt-btn" onclick="submitCustomerChatChoice('${opt.replace(/'/g, "\\'")}')">${opt}</button>
  `).join('');
}

function peekChatHintNote() {
  if (state.peekUsedThisRound || !state.currentScenario) return;
  SoundFX.parchmentRustle();
  state.peekUsedThisRound = true;
  document.getElementById('customer-opening-zh').textContent = `💡 提示：${state.currentScenario.promptZh}`;
  const peekBtn = document.getElementById('btn-peek-note');
  peekBtn.disabled = true;
  peekBtn.textContent = '已偷看提示';
}

function submitCustomerChatChoice(chosenText) {
  if (!state.currentScenario) return;
  const elapsedSec = Math.max(0.8, (Date.now() - state.chatPromptShownAt) / 1000);
  state.silentMetrics.chatReactionSecHistory.push(Number(elapsedSec.toFixed(2)));

  const targetObj = state.scenarios.find(s => s.id === state.currentScenario.id);
  const isCorrect = chosenText === state.currentScenario.correctReply;

  if (isCorrect) {
    SoundFX.brassCoinChime();
    state.shiftRevenue += 50;
    state.shiftActivatedWords += 1;
    if (targetObj) {
      targetObj.activated = true;
      targetObj.mastery += 1;
    }
    showToast('💬 回答自然流畅！本轮营业额 +¥50，情景卡已激活');
  } else {
    SoundFX.mechKeySwitch(false);
    state.shiftRevenue = Math.max(0, state.shiftRevenue - 20);
    showToast('😅 这句没接上，本轮营业额 -¥20（卡片保留下次再遇）');
  }

  updateShiftRevenueUI();
  saveProgress();
  document.getElementById('sudden-chat-card').style.display = 'none';
  document.getElementById('customer-name-tag').textContent = `${state.currentScenario.customerName} 正在等待衣物洗好`;
  checkShiftCompletion();
}

function renderGarmentOrders() {
  const row = document.getElementById('order-garments-row');
  const pendingList = state.garmentOrders.filter(g => g.status === 'pending');

  if (!state.shiftActive) {
    row.innerHTML = `<div class="empty-shift-tip">点击右上角「🛎️ 接待客户」开始本轮营业</div>`;
    return;
  }

  if (pendingList.length === 0) {
    row.innerHTML = `<div class="empty-shift-tip">衣物已全部放入洗衣机，留意绿灯及时取出！</div>`;
    return;
  }

  row.innerHTML = pendingList.map(g => `
    <div class="garment-tag-item" id="garment-${g.id}" data-gid="${g.id}">
      <span class="g-badge">${g.label}</span>
      <div class="g-word">${g.wordEn}</div>
    </div>
  `).join('');

  pendingList.forEach(g => bindGarmentDrag(g.id));
}

function bindGarmentDrag(gid) {
  const el = document.getElementById('garment-' + gid);
  if (!el) return;
  let startX = 0, startY = 0, dragging = false;

  function onStart(e) {
    dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
    el.style.zIndex = '60';
  }

  function onMove(e) {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const { dx, dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);
    el.style.transform = `translate(${dx}px, ${dy}px)`;

    [0, 1].forEach(mIdx => {
      const mEl = document.getElementById('washer-unit-' + mIdx);
      const r = mEl.getBoundingClientRect();
      const gR = el.getBoundingClientRect();
      const cx = gR.left + gR.width / 2;
      const cy = gR.top + gR.height / 2;
      mEl.classList.toggle('drag-over', cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom);
    });
  }

  function onEnd() {
    if (!dragging) return;
    dragging = false;
    el.style.zIndex = '';

    let droppedMachine = -1;
    [0, 1].forEach(mIdx => {
      const mEl = document.getElementById('washer-unit-' + mIdx);
      mEl.classList.remove('drag-over');
      const r = mEl.getBoundingClientRect();
      const gR = el.getBoundingClientRect();
      const cx = gR.left + gR.width / 2;
      const cy = gR.top + gR.height / 2;
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) droppedMachine = mIdx;
    });

    el.style.transform = 'translate(0px, 0px)';
    if (droppedMachine !== -1) {
      handleDropGarmentIntoWasher(gid, droppedMachine);
    }
  }

  el.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  el.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
}

function handleDropGarmentIntoWasher(gid, machineIdx) {
  const garment = state.garmentOrders.find(g => g.id === gid);
  const washer = state.washers[machineIdx];
  if (!garment || !washer) return;

  if (washer.status !== 'idle') {
    showToast(`${machineIdx + 1}号机正在运作中，请稍候或放另一台`);
    return;
  }

  if (garment.machineTarget !== machineIdx) {
    SoundFX.mechKeySwitch(false);
    state.shiftRevenue = Math.max(0, state.shiftRevenue - 10);
    updateShiftRevenueUI();
    showToast(`⚠️ 标签不匹配！放错洗衣机扣 ¥10（请看清标签需求）`);
    return;
  }

  SoundFX.thermalPrinterRoll();
  garment.status = 'washing';
  washer.status = 'running';
  washer.progress = 0;
  washer.garmentId = gid;
  renderGarmentOrders();
  renderWasherUI(machineIdx);

  washer.timer = setInterval(() => {
    washer.progress += 20;
    renderWasherUI(machineIdx);
    if (washer.progress >= 100) {
      clearInterval(washer.timer);
      washer.status = 'ready';
      renderWasherUI(machineIdx);
      SoundFX.porcelainClink();
      showToast(`🟢 ${machineIdx + 1}号机亮绿灯啦！快点击取出交还客人`);

      washer.timeoutTimer = setTimeout(() => {
        if (washer.status === 'ready') {
          state.shiftRevenue = Math.max(0, state.shiftRevenue - 10);
          updateShiftRevenueUI();
          showToast(`⏰ ${machineIdx + 1}号机取出超时，营业额 -¥10`);
        }
      }, 9000);
    }
  }, 650);
}

function handleWasherTap(machineIdx) {
  const washer = state.washers[machineIdx];
  if (washer.status !== 'ready') return;

  clearTimeout(washer.timeoutTimer);
  SoundFX.brassCoinChime();

  const garment = state.garmentOrders.find(g => g.id === washer.garmentId);
  if (garment) garment.status = 'done';

  washer.status = 'idle';
  washer.progress = 0;
  washer.garmentId = null;
  renderWasherUI(machineIdx);

  state.shiftRevenue += 30;
  state.shiftActivatedWords += 1;
  updateShiftRevenueUI();
  showToast('✨ 按时取出并交还客人！营业额 +¥30');
  checkShiftCompletion();
}

function renderWasherUI(idx) {
  const w = state.washers[idx];
  const card = document.getElementById('washer-unit-' + idx);
  const prog = document.getElementById('washer-prog-' + idx);
  const txt = document.getElementById('washer-status-' + idx);
  if (!card) return;

  card.classList.remove('idle', 'running', 'ready-green');
  if (w.status === 'idle') {
    card.classList.add('idle');
    prog.style.width = '0%';
    txt.textContent = '空闲 · 拖入衣物';
  } else if (w.status === 'running') {
    card.classList.add('running');
    prog.style.width = `${w.progress}%`;
    txt.textContent = `运作中 ${w.progress}%`;
  } else if (w.status === 'ready') {
    card.classList.add('ready-green');
    prog.style.width = '100%';
    txt.textContent = '🟢 绿灯！点击取出';
  }
}

function checkShiftCompletion() {
  const chatDone = document.getElementById('sudden-chat-card').style.display === 'none';
  const allClothesDone = state.garmentOrders.length > 0 && state.garmentOrders.every(g => g.status === 'done');

  if (state.shiftActive && chatDone && allClothesDone) {
    state.shiftActive = false;
    state.coins += state.shiftRevenue;
    state.silentMetrics.totalOrdersServed += 1;
    updateCoinUI();
    saveProgress();

    document.getElementById('walking-customer-sprite').classList.remove('arrived');
    document.getElementById('settle-net-revenue').textContent = `¥${state.shiftRevenue}`;
    document.getElementById('settle-activated-count').textContent = `${state.shiftActivatedWords} 条`;
    document.getElementById('settle-boss-note').textContent = state.shiftRevenue >= 180
      ? '“今天手脚真麻利，跟客人聊得也自然！回办公室把磁铁贴上日历吧。”'
      : '“慢慢来不着急，敢开口就已经赚到了！回后台歇会儿吧。”';

    setTimeout(() => {
      SoundFX.musicBoxChime();
      document.getElementById('shift-settlement-modal').classList.add('open');
    }, 450);
  }
}

function closeSettlementAndGoOffice() {
  document.getElementById('shift-settlement-modal').classList.remove('open');
  returnToBackOfficeFromFront();
}

function closeSettlementAndNextShift() {
  document.getElementById('shift-settlement-modal').classList.remove('open');
  startCustomerShift();
}

// ==================== 后台办公室：左右滑动漫游 + 老板动态内线电话 + 自定义宣言 ====================
function returnToBackOfficeFromFront() {
  enterBackOffice(1);
  const ringBubble = document.getElementById('boss-phone-ring-bubble');
  if (ringBubble) ringBubble.classList.add('ringing');
  showToast('☎️ 办公室角落的老板内线电话正在震动亮灯…');
}

function enterBackOffice(zoneIdx = 1) {
  goToScreen('screen-back-office', 'anim-paper-unfold');
  switchOfficeZone(zoneIdx);
}

function switchOfficeZone(zoneIdx) {
  const clamped = Math.max(0, Math.min(2, zoneIdx));
  state.officeZone = clamped;
  const track = document.getElementById('office-panoramic-track');
  if (track) track.style.transform = `translateX(${-clamped * 33.3333}%)`;
  [0, 1, 2].forEach(i => {
    const tab = document.getElementById('zone-tab-' + i);
    if (tab) tab.classList.toggle('active', i === clamped);
  });
}

(function bindBackOfficeHorizontalSwipe() {
  const viewport = document.getElementById('office-panoramic-viewport');
  const track = document.getElementById('office-panoramic-track');
  if (!viewport || !track) return;

  let startX = 0, startY = 0, curDx = 0, dragging = false;
  function onStart(e) {
    if (document.querySelector('.office-sub-overlay.open')) return;
    dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
    curDx = 0;
    track.style.transition = 'none';
  }
  function onMove(e) {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const { dx } = getStageDelta(startX, startY, pt.clientX, pt.clientY);
    curDx = dx;
    track.style.transform = `translateX(${-state.officeZone * 33.3333 + (dx / viewport.offsetWidth) * 33.3333}%)`;
  }
  function onEnd() {
    if (!dragging) return;
    dragging = false;
    track.style.transition = 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)';
    if (curDx < -55 && state.officeZone < 2) { SoundFX.folderTabSlide(); switchOfficeZone(state.officeZone + 1); }
    else if (curDx > 55 && state.officeZone > 0) { SoundFX.folderTabSlide(); switchOfficeZone(state.officeZone - 1); }
    else { switchOfficeZone(state.officeZone); }
  }

  viewport.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  viewport.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
})();

function buildBossHotlineMessage() {
  const streak = state.checkInDates.length;
  const todayStr = getTodayStr();
  const checkedToday = state.checkInDates.includes(todayStr);

  if (streak === 0) {
    return {
      tag: 'BOSS HOTLINE · 新人欢迎留言',
      quote: '“刚来店里别紧张！就算今天只练两句、少赚二十块也算我的，去看看墙上的本店宣言吧。”',
      sub: `当前宣言：${state.customManifesto.replace(/\n/g, ' ')}`
    };
  }
  if (!checkedToday && streak >= 1) {
    return {
      tag: 'BOSS HOTLINE · 暖心劝学来电',
      quote: '“前两天没见你来店里，我还以为你被吓跑了呢！语言就是这样，断了两天也没关系，今天打个卡就算重新接上啦。”',
      sub: `墙上宣言一直为你留着：${state.customManifesto.replace(/\n/g, ' ')}`
    };
  }
  return {
    tag: `BOSS HOTLINE · 累计营业 ${streak} 天`,
    quote: `“算上今天已经累计营业 ${streak} 天了！刚才在前台接单比前几天顺溜多了，少赚那二十块算我的，记得把磁扣吸上日历！”`,
    sub: `本店宣言：${state.customManifesto.replace(/\n/g, ' ')}`
  };
}

function openPhoneMessageSheet() {
  SoundFX.pagerChirp();
  const ringBubble = document.getElementById('boss-phone-ring-bubble');
  if (ringBubble) ringBubble.classList.remove('ringing');

  const msg = buildBossHotlineMessage();
  document.getElementById('boss-call-status-tag').textContent = msg.tag;
  document.getElementById('boss-dynamic-quote').textContent = msg.quote;
  document.getElementById('boss-motto-reminder').textContent = msg.sub;

  const overlay = document.getElementById('phone-msg-overlay');
  const drawer = document.getElementById('phone-msg-sheet');
  overlay.classList.add('open');
  drawer.classList.add('expanded');
}

function closePhoneMessageSheet() {
  SoundFX.softReturnWood();
  document.getElementById('phone-msg-overlay').classList.remove('open');
}

(function bindPhoneDrawerSwipe() {
  const drawer = document.getElementById('phone-msg-sheet');
  if (!drawer) return;
  let startX = 0, startY = 0, tracking = false;
  drawer.addEventListener('touchstart', (e) => { tracking = true; startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
  drawer.addEventListener('touchend', (e) => {
    if (!tracking) return;
    tracking = false;
    const { dy } = getStageDelta(startX, startY, e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    if (dy > 38) closePhoneMessageSheet();
    else if (dy < -25) drawer.classList.add('expanded');
  });
})();

function openManifestoBoard() {
  SoundFX.parchmentRustle();
  document.getElementById('custom-manifesto-input').value = state.customManifesto;
  document.getElementById('manifesto-board-overlay').classList.add('open');
}
function closeManifestoBoard() {
  document.getElementById('manifesto-board-overlay').classList.remove('open');
}
function saveCustomManifesto() {
  const val = document.getElementById('custom-manifesto-input').value.trim();
  if (val) state.customManifesto = val;
  saveProgress();
  closeManifestoBoard();
  showToast('📜 本店宣言已更新并挂上墙面');
}

// ==================== 左区：3D 立体圆圈磁扣日历打卡 ====================
function openMagnetCalendarStage() {
  SoundFX.folderTabSlide();
  document.getElementById('magnet-calendar-overlay').classList.add('open');
  renderMagnetCalendarGrid();
}
function closeMagnetCalendarStage() {
  SoundFX.softReturnWood();
  document.getElementById('magnet-calendar-overlay').classList.remove('open');
}

function quickSnapMagnetToday() {
  const todayStr = getTodayStr();
  if (state.checkInDates.includes(todayStr)) return;
  snapMagnetOntoToday();
}

function snapMagnetOntoToday() {
  const todayStr = getTodayStr();
  if (!state.checkInDates.includes(todayStr)) state.checkInDates.push(todayStr);
  state.coins += 10;
  updateCoinUI();
  saveProgress();
  renderMagnetCalendarGrid();
  triggerGrandCelebration(`咔哒！今日立体磁扣已吸附日历，累计营业 ${state.checkInDates.length} 天！金币 +10 🎉`);
}

function renderMagnetCalendarGrid() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();
  const todayStr = getTodayStr();

  document.getElementById('magnet-month-title').textContent = `${year} · ${month + 1}月`;
  document.getElementById('magnet-streak-num').textContent = state.checkInDates.length;

  const isTodayChecked = state.checkInDates.includes(todayStr);
  const dockMagnet = document.getElementById('crystal-magnet-piece');
  const notice = document.getElementById('magnet-status-toast');

  if (isTodayChecked) {
    dockMagnet.classList.add('used-hidden');
    notice.textContent = '✓ 今日圆圈磁扣已吸附就位（误操作可从日历格拖出）';
  } else {
    dockMagnet.classList.remove('used-hidden');
    dockMagnet.style.transform = 'translate(0px, 0px)';
    notice.textContent = '拖动或轻点右侧立体圆圈磁扣到今日日历格';
  }

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const grid = document.getElementById('magnet-cal-grid');
  let html = '';
  for (let i = 0; i < firstDay; i++) html += `<div class="m-cal-cell" style="opacity:0.3;"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const checked = state.checkInDates.includes(key);
    const isToday = d === todayDate;
    html += `
      <div class="m-cal-cell ${isToday ? 'today-slot' : ''}" id="${isToday ? 'magnet-today-cell' : ''}">
        <span>${d}</span>
        ${checked ? `<div class="snapped-mini-magnet" id="${isToday ? 'snapped-today-magnet' : ''}"></div>` : ''}
      </div>
    `;
  }
  grid.innerHTML = html;
  if (isTodayChecked) bindRemoveMagnetGesture();
}

(function bindCrystalMagnetDragToCalendar() {
  const magnet = document.getElementById('crystal-magnet-piece');
  if (!magnet) return;
  let startX = 0, startY = 0, dragging = false, moved = false;

  function onStart(e) {
    if (magnet.classList.contains('used-hidden')) return;
    dragging = true;
    moved = false;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
    magnet.style.animation = 'none';
  }
  function onMove(e) {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const { dx, dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);
    if (Math.hypot(dx, dy) > 8) moved = true;
    magnet.style.transform = `translate(${dx}px, ${dy}px) scale(0.75)`;
  }
  function onEnd() {
    if (!dragging) return;
    dragging = false;
    const boardCard = document.querySelector('.magnet-board-card');
    let isOver = false;
    if (boardCard && moved) {
      const mR = magnet.getBoundingClientRect();
      const bR = boardCard.getBoundingClientRect();
      const cx = mR.left + mR.width / 2;
      const cy = mR.top + mR.height / 2;
      isOver = cx >= bR.left && cx <= bR.right && cy >= bR.top && cy <= bR.bottom;
    }
    if (isOver) {
      snapMagnetOntoToday();
    } else {
      magnet.style.transform = 'translate(0px, 0px)';
      magnet.style.animation = '';
    }
  }

  magnet.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  magnet.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
})();

function bindRemoveMagnetGesture() {
  const mini = document.getElementById('snapped-today-magnet');
  if (!mini) return;
  let startX = 0, startY = 0, dragging = false;
  function onStart(e) { dragging = true; const pt = e.touches ? e.touches[0] : e; startX = pt.clientX; startY = pt.clientY; }
  function onMove(e) {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const { dx, dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);
    mini.style.transform = `translate(${dx}px, ${dy}px) scale(1.25)`;
  }
  function onEnd(e) {
    if (!dragging) return;
    dragging = false;
    const pt = e.changedTouches ? e.changedTouches[0] : e;
    const { dx, dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);
    if (Math.hypot(dx, dy) > 40) {
      SoundFX.softReturnWood();
      const todayStr = getTodayStr();
      state.checkInDates = state.checkInDates.filter(d => d !== todayStr);
      saveProgress();
      renderMagnetCalendarGrid();
      showToast('↩️ 刚刚已将圆圈磁扣从日历取下，取消了今日打卡');
    } else {
      mini.style.transform = 'translate(0px, 0px)';
    }
  }
  mini.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  mini.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
}

// ==================== 竖屏打字机（静默记录打字速度 + 撕纸序列 + 闪烁印刷条） ====================
function openVerticalTypewriter() {
  goToScreen('screen-typing', 'anim-paper-unfold');
  renderTypingCategoryWheel();
  const input = document.getElementById('hidden-typing-input');
  input.value = '';
  state.typingStartedAt = 0;
  renderTypewriterPaperText('');
  setTimeout(() => input.focus(), 220);
}

function renderTypingCategoryWheel() {
  const wheel = document.getElementById('vocab-category-wheel');
  if (!wheel) return;
  wheel.innerHTML = TYPING_CATEGORIES.map((cat, idx) => `
    <div class="wheel-cat-pill ${idx === state.typingCategoryIdx ? 'active' : ''}" onclick="selectTypingCategory(${idx})">
      <span>${cat.icon}</span><span>${cat.label}</span>
    </div>
  `).join('');
}

function selectTypingCategory(idx) {
  if (state.typingCategoryIdx === idx) return;
  SoundFX.softGearTick();
  state.typingCategoryIdx = idx;
  state.typingIdx = 0;
  renderTypingCategoryWheel();
  triggerTearPaperAnimation();
}

function getCurrentTypingItem() {
  const cat = TYPING_CATEGORIES[state.typingCategoryIdx] || TYPING_CATEGORIES[0];
  return cat.items[state.typingIdx % cat.items.length];
}

function triggerTearPaperAnimation() {
  if (state.isTypewriterAnimating) return;
  state.isTypewriterAnimating = true;
  SoundFX.crispPaperTear(1);
  const img = document.getElementById('typewriter-visual-img');
  const overlay = document.getElementById('typewriter-paper-overlay');
  overlay.style.opacity = '0';
  let step = 0;
  img.src = TYPEWRITER_TEAR_FRAMES[0];
  const timer = setInterval(() => {
    step++;
    if (step < TYPEWRITER_TEAR_FRAMES.length) {
      img.src = TYPEWRITER_TEAR_FRAMES[step];
    } else {
      clearInterval(timer);
      state.isTypewriterAnimating = false;
      state.typingIdx++;
      state.typingStartedAt = 0;
      const input = document.getElementById('hidden-typing-input');
      input.value = '';
      renderTypewriterPaperText('');
      overlay.style.opacity = '1';
      input.focus();
    }
  }, 110);
}

function focusTypingInput() { document.getElementById('hidden-typing-input').focus(); }
function blurTypingInput() { document.getElementById('hidden-typing-input').blur(); }

function renderTypewriterPaperText(typed) {
  const cat = TYPING_CATEGORIES[state.typingCategoryIdx] || TYPING_CATEGORIES[0];
  const item = getCurrentTypingItem();
  const target = item.en;
  document.getElementById('paper-cat-badge').textContent = `${cat.icon} ${cat.label}`;
  document.getElementById('typing-zh-hint').textContent = item.zh;

  const area = document.getElementById('lcd-render-area');
  let html = '';
  let allCorrect = typed.length === target.length;
  for (let i = 0; i < target.length; i++) {
    if (i < typed.length) {
      const ok = typed[i].toLowerCase() === target[i].toLowerCase();
      if (!ok) allCorrect = false;
      html += `<span class="${ok ? 'char-typed' : 'char-wrong'}">${target[i]}</span>`;
    } else {
      html += `<span class="char-pending">${target[i]}</span>`;
    }
  }
  area.innerHTML = html;
  document.getElementById('typing-progress-num').textContent = `${Math.min(typed.length, target.length)}/${target.length}`;
  return { allCorrect };
}

document.getElementById('hidden-typing-input').addEventListener('input', (e) => {
  const val = e.target.value;
  if (val.length === 1 && !state.typingStartedAt) {
    state.typingStartedAt = Date.now();
  }
  const item = getCurrentTypingItem();
  const target = item.en;
  if (val.length > 0) {
    const idx = val.length - 1;
    SoundFX.mechKeySwitch(idx < target.length && val[idx].toLowerCase() === target[idx].toLowerCase());
  }
  const { allCorrect } = renderTypewriterPaperText(val);
  if (val.length >= target.length && allCorrect) {
    if (state.typingStartedAt) {
      const mins = Math.max(0.03, (Date.now() - state.typingStartedAt) / 60000);
      const cpm = Math.round(target.length / mins);
      state.silentMetrics.typingCpmHistory.push(cpm);
    }
    state.coins += 5;
    updateCoinUI();
    saveProgress();
    showToast('⌨️ 打字热身完成！自动撕下换新纸（可继续多练）');
    setTimeout(() => triggerTearPaperAnimation(), 240);
  }
});

// ==================== 寄邮件工作台（词句包裹打包 · 英文素材路径已对齐） ====================
function toggleMailHelpGuide() {
  SoundFX.softGearTick();
  showToast('① 点出票机 → ② 下拉撕票 → ③ 看票 → ④ 开袋拖入 → ⑤ 贴邮票抹胶带');
}

function startMailGame() {
  goToScreen('screen-unbox', 'anim-mat-open');
  updateCoinUI();
  resetMailWorkbench();
}

function resetMailWorkbench() {
  state.mailStep = 'idle';
  state.lastTearFrame = -1;
  state.lastSlipFrame = -1;
  state.lastTapeFrame = -1;
  const pool = TYPING_CATEGORIES[0].items;
  state.currentMailItem = pool[state.mailIdx % pool.length];
  state.requiredStamp = STAMP_CATALOG[Math.floor(Math.random() * STAMP_CATALOG.length)];

  document.getElementById('mail-step-banner').textContent = '轻触出票机打印词句包裹单';
  document.getElementById('dispenser-anim-img').src = DISPENSE_AUTO_FRAMES[0];
  document.getElementById('tear-gesture-bar').style.display = 'none';
  document.getElementById('desk-folded-ticket').style.display = 'none';
  document.getElementById('ticket-inspect-modal').classList.remove('open');
  const parked = document.getElementById('parked-ticket-mini');
  parked.style.display = 'none';
  parked.style.transform = 'translate(0px, 0px)';
  document.getElementById('drag-to-bag-cue').style.display = 'none';
  document.getElementById('paper-bag-body').classList.remove('shipped-out');
  document.getElementById('paper-bag-img').src = './assets/bag_closed.png';
  document.getElementById('applied-stamp-on-bag').style.display = 'none';
  document.getElementById('bag-tape-overlay').style.display = 'none';
  document.getElementById('bag-gesture-guide').style.display = 'none';
  document.getElementById('stamps-grid').innerHTML = STAMP_CATALOG.map(s => `
    <div class="stamp-slot-btn" id="stamp-btn-${s.id}" onclick="handleSelectStamp('${s.id}')"><img src="${s.img}" alt="${s.name}" /></div>
  `).join('');
}

function handleDispenseTicket() {
  if (state.mailStep !== 'idle') return;
  SoundFX.thermalPrinterRoll();
  state.mailStep = 'dispensing';
  let idx = 0;
  const img = document.getElementById('dispenser-anim-img');
  const t = setInterval(() => {
    idx++;
    if (idx < DISPENSE_AUTO_FRAMES.length) img.src = DISPENSE_AUTO_FRAMES[idx];
    else {
      clearInterval(t);
      state.mailStep = 'ready_to_tear';
      state.lastTearFrame = 0;
      document.getElementById('tear-gesture-bar').style.display = 'flex';
      document.getElementById('mail-step-banner').textContent = '按住小票往下拉撕断';
    }
  }, 80);
}

(function bindTearTicketGesture() {
  const box = document.getElementById('dispenser-box');
  if (!box) return;
  let startX = 0, startY = 0, active = false;
  box.addEventListener('touchstart', (e) => { if (state.mailStep === 'ready_to_tear') { active = true; startX = e.touches[0].clientX; startY = e.touches[0].clientY; } }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!active || state.mailStep !== 'ready_to_tear') return;
    const { dy } = getStageDelta(startX, startY, e.touches[0].clientX, e.touches[0].clientY);
    const p = Math.max(0, Math.min(1, dy / 85));
    document.getElementById('tear-gesture-fill').style.width = (p * 100) + '%';
    const f = Math.min(TEAR_SCRUB_FRAMES.length - 1, Math.floor(p * TEAR_SCRUB_FRAMES.length));
    if (f !== state.lastTearFrame) { state.lastTearFrame = f; document.getElementById('dispenser-anim-img').src = TEAR_SCRUB_FRAMES[f]; SoundFX.crispPaperTear(f); }
    if (p >= 0.92) {
      active = false;
      SoundFX.brassWaxSeal();
      state.mailStep = 'torn_on_desk';
      document.getElementById('tear-gesture-bar').style.display = 'none';
      document.getElementById('dispenser-anim-img').src = DISPENSE_AUTO_FRAMES[0];
      document.getElementById('desk-folded-ticket').style.display = 'flex';
      document.getElementById('mail-step-banner').textContent = '点开小票查看打包词句与邮票';
    }
  }, { passive: true });
  window.addEventListener('touchend', () => { active = false; });
})();

function handleOpenTicketModal() {
  if (state.mailStep !== 'torn_on_desk') return;
  SoundFX.parchmentRustle();
  document.getElementById('inspect-word-en').textContent = state.currentMailItem.en;
  document.getElementById('inspect-word-zh').textContent = state.currentMailItem.zh;
  document.getElementById('inspect-req-stamp-img').src = state.requiredStamp.img;
  document.getElementById('inspect-req-stamp-name').textContent = state.requiredStamp.name;
  document.getElementById('ticket-inspect-modal').classList.add('open');
}
function closeTicketModal() { document.getElementById('ticket-inspect-modal').classList.remove('open'); }
function moveTicketToLeftTray() {
  if (state.mailStep !== 'torn_on_desk') return;
  SoundFX.cardFlipAir();
  state.mailStep = 'parked_left';
  closeTicketModal();
  document.getElementById('desk-folded-ticket').style.display = 'none';
  const parked = document.getElementById('parked-ticket-mini');
  parked.style.display = 'flex';
  document.getElementById('parked-req').textContent = state.requiredStamp.short;
  document.getElementById('mail-step-banner').textContent = '轻触中间纸袋打开袋口';
}
function handleLeftTrayTap() {}
function handleCenterBagClick() {
  const bagImg = document.getElementById('paper-bag-img');
  if (state.mailStep === 'parked_left') {
    SoundFX.envelopeCrease();
    state.mailStep = 'ready_drag_to_bag';
    bagImg.src = SLIP_IN_FRAMES[0];
    document.getElementById('drag-to-bag-cue').style.display = 'flex';
    document.getElementById('mail-step-banner').textContent = '按住左下词句小票拖进中间纸袋';
  } else if (state.mailStep === 'ticket_slipped_in') {
    SoundFX.envelopeCrease();
    state.mailStep = 'bag_closed_ready_stamp';
    bagImg.src = './assets/bag_closed.png';
    document.getElementById('mail-step-banner').textContent = `贴上「${state.requiredStamp.name}」`;
  }
}

(function bindDragTicketToBag() {
  const ticketEl = document.getElementById('parked-ticket-mini');
  const bagEl = document.getElementById('paper-bag-body');
  if (!ticketEl || !bagEl) return;
  let startX = 0, startY = 0, dragging = false;
  ticketEl.addEventListener('touchstart', (e) => { if (state.mailStep === 'ready_drag_to_bag') { dragging = true; startX = e.touches[0].clientX; startY = e.touches[0].clientY; document.getElementById('drag-to-bag-cue').style.display = 'none'; } }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const { dx, dy } = getStageDelta(startX, startY, e.touches[0].clientX, e.touches[0].clientY);
    ticketEl.style.transform = `translate(${dx}px, ${dy}px)`;
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    const tR = ticketEl.getBoundingClientRect();
    const bR = bagEl.getBoundingClientRect();
    const cx = tR.left + tR.width / 2;
    const cy = tR.top + tR.height / 2;
    if (cx >= bR.left && cx <= bR.right && cy >= bR.top && cy <= bR.bottom) {
      SoundFX.cardFlipAir();
      ticketEl.style.display = 'none';
      ticketEl.style.transform = 'translate(0px, 0px)';
      state.mailStep = 'bag_opened';
      state.lastSlipFrame = 1;
      document.getElementById('paper-bag-img').src = SLIP_IN_FRAMES[1];
      const g = document.getElementById('bag-gesture-guide');
      g.classList.remove('horizontal-mode');
      g.style.display = 'flex';
      document.getElementById('mail-step-banner').textContent = '按住纸袋往下推塞入袋底';
    } else {
      ticketEl.style.transform = 'translate(0px, 0px)';
    }
  });
})();

(function bindBagInteractiveGestures() {
  const rig = document.getElementById('paper-bag-body');
  if (!rig) return;
  let startX = 0, startY = 0, active = false;
  rig.addEventListener('touchstart', (e) => { if (state.mailStep === 'bag_opened' || state.mailStep === 'stamped_ready_tape') { active = true; startX = e.touches[0].clientX; startY = e.touches[0].clientY; } }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!active) return;
    const { dx, dy } = getStageDelta(startX, startY, e.touches[0].clientX, e.touches[0].clientY);
    if (state.mailStep === 'bag_opened') {
      const p = Math.max(0, Math.min(1, dy / 85));
      const f = Math.min(SLIP_IN_FRAMES.length - 1, 1 + Math.floor(p * (SLIP_IN_FRAMES.length - 1)));
      if (f !== state.lastSlipFrame) { state.lastSlipFrame = f; document.getElementById('paper-bag-img').src = SLIP_IN_FRAMES[f]; SoundFX.parchmentRustle(); }
      if (p >= 0.92) {
        active = false;
        state.mailStep = 'ticket_slipped_in';
        document.getElementById('bag-gesture-guide').style.display = 'none';
        document.getElementById('mail-step-banner').textContent = '轻触纸袋闭合袋口';
      }
    } else if (state.mailStep === 'stamped_ready_tape') {
      const p = Math.max(0, Math.min(1, Math.abs(dx) / 85));
      document.getElementById('bag-tape-overlay').style.display = 'block';
      const f = Math.min(TAPE_FRAMES.length - 1, Math.floor(p * TAPE_FRAMES.length));
      if (f !== state.lastTapeFrame) { state.lastTapeFrame = f; document.getElementById('bag-tape-img').src = TAPE_FRAMES[f]; SoundFX.tapeGlideTick(f); }
      if (p >= 0.92) {
        active = false;
        SoundFX.brassCoinChime();
        state.mailStep = 'shipping';
        document.getElementById('bag-gesture-guide').style.display = 'none';
        document.getElementById('paper-bag-body').classList.add('shipped-out');
        state.coins += 10;
        state.mailIdx++;
        updateCoinUI();
        saveProgress();
        setTimeout(() => { resetMailWorkbench(); triggerGrandCelebration('词句包裹封口寄出！金币 +10 🎉'); }, 550);
      }
    }
  }, { passive: true });
  window.addEventListener('touchend', () => { active = false; });
})();

function handleSelectStamp(stampId) {
  if (state.mailStep !== 'bag_closed_ready_stamp') return;
  if (stampId !== state.requiredStamp.id) { SoundFX.mechKeySwitch(false); showToast(`需贴「${state.requiredStamp.name}」`); return; }
  SoundFX.brassWaxSeal();
  state.mailStep = 'stamped_ready_tape';
  document.getElementById('stamp-btn-' + stampId).classList.add('used');
  document.getElementById('applied-stamp-img').src = state.requiredStamp.img;
  document.getElementById('applied-stamp-on-bag').style.display = 'block';
  const g = document.getElementById('bag-gesture-guide');
  g.classList.add('horizontal-mode');
  g.style.display = 'flex';
  document.getElementById('mail-step-banner').textContent = '横向滑动抹平胶带寄出';
}

// ==================== 撒花大庆祝弹窗 ====================
let typewriterTimer = null;
function triggerGrandCelebration(msgText) {
  SoundFX.musicBoxChime();
  document.getElementById('celebration-modal').classList.add('open');
  const layer = document.getElementById('confetti-layer');
  layer.innerHTML = '';
  const colors = ['#F7D3BA', '#C9DFF5', '#F8E59A', '#D4E4C8', '#E68A3E', '#F4A6C1'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDuration = (2.0 + Math.random() * 1.8) + 's';
    layer.appendChild(piece);
  }
  const textEl = document.getElementById('celebrate-typewriter');
  textEl.textContent = '';
  clearInterval(typewriterTimer);
  let idx = 0;
  typewriterTimer = setInterval(() => {
    idx++;
    textEl.textContent = msgText.slice(0, idx);
    if (idx >= msgText.length) clearInterval(typewriterTimer);
  }, 52);
}

loadProgressAndBoot();
