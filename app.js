const STORAGE_KEY = 'laundry_club_save_v9';

function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// 寄邮件资产路径（与 assets/ 文件夹一致）
const STAMP_CATALOG = [
  { id: 'mountain', name: '山峦邮票', short: '山', img: './assets/stamp01.png' },
  { id: 'coffee', name: '咖啡邮票', short: '咖啡', img: './assets/stamp02.png' },
  { id: 'flower', name: '小花邮票', short: '花', img: './assets/stamp03.png' },
  { id: 'moon', name: '星月邮票', short: '月', img: './assets/stamp04.png' }
];

const DISPENSE_AUTO_FRAMES = ['./assets/ticket_01.png', './assets/ticket_02.png', './assets/ticket_03.png', './assets/ticket_04.png'];
const TEAR_SCRUB_FRAMES = ['./assets/ticket_04.png', './assets/ticket_05.png', './assets/ticket_06.png', './assets/ticket_07.png'];
const SLIP_IN_FRAMES = ['./assets/bag_open.png', './assets/slip_in_01.png', './assets/slip_in_02.png', './assets/slip_in_03.png'];
const TAPE_FRAMES = ['./assets/tape01.png', './assets/tape02.png', './assets/tape03.png'];
const TYPEWRITER_TEAR_FRAMES = ['./assets/type2.png', './assets/type3.png', './assets/type5.png', './assets/type6.png', './assets/typemachine.png', './assets/type.png'];

// 默认示例词库（首次入职前提供示例，用户可在词库板随时自由增删改）
const DEFAULT_USER_DECK = [
  {
    id: 'deck_1',
    sentence: 'The fabric comes first, so take your time.',
    context: '情景：处理娇贵面料时的叮嘱',
    words: ['fabric (面料)', 'take your time (慢慢来)']
  },
  {
    id: 'deck_2',
    sentence: '막상 시작하려고 하면 자꾸 미루게 되죠, 저도 그래요.',
    context: '情景：聊起计划好的事总是拖延到最后',
    words: ['미루다 (推迟)', '막상 (真到那时)']
  },
  {
    id: 'deck_3',
    sentence: '갑자기 소나기가 와서 놀랐겠어요, 그래도 다행이에요.',
    context: '情景：雨天躲进店里时的寒暄接话',
    words: ['소나기 (阵雨)', '다행이다 (幸好)']
  }
];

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

// 近景空间站位坐标（百分比）
const ROOM_POSITIONS = {
  basket: { left: 22, top: 72 },
  counter: { left: 49, top: 64 },
  washer0: { left: 32, top: 56 },
  washer1: { left: 66, top: 56 }
};

const MAX_NIGHT_BASKETS = 3;

const state = {
  hasOnboarded: false,
  habitAnchor: '',
  targetLang: 'en',
  coins: 0,
  checkInDates: [],
  customManifesto: "说错不扣真钱，开口就是赚到。\n这只是微习惯，你只要开始，就算成功。",
  silentMetrics: {
    typingCpmHistory: [],
    totalOrdersServed: 0
  },
  // 自由词库 & 前后台共享的【捡到皱纸条】与【值班日记】
  userDeck: DEFAULT_USER_DECK.map(d => ({ ...d })),
  collectedScraps: [],
  diaryEntries: [],
  // 前台近景角色移动与双机自由洗状态
  playerPos: { left: 49, top: 64 },
  holdingState: 'none', // 'none' | 'dirty' | 'clean' | 'folded'
  tableState: 'none',   // 'none' | 'dirty' | 'clean' | 'folded'
  foldStep: 0,
  hasBasketAtDoor: false,
  spawnedBasketsTonight: 0,
  completedBasketsTonight: 0,
  activeScrapCard: null,
  activeScrapOrigin: '',
  washers: [
    { status: 'idle', progress: 0, timer: null },
    { status: 'idle', progress: 0, timer: null }
  ],
  // 后台与打字机状态
  officeZone: 1,
  typewriterMode: 'diary', // 'diary' | 'drill'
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
      userDeck: state.userDeck,
      collectedScraps: state.collectedScraps,
      diaryEntries: state.diaryEntries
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
      if (Array.isArray(saved.userDeck)) state.userDeck = saved.userDeck;
      if (Array.isArray(saved.collectedScraps)) state.collectedScraps = saved.collectedScraps;
      if (Array.isArray(saved.diaryEntries)) state.diaryEntries = saved.diaryEntries;
    }
  } catch (e) {}

  updateCoinUI();
  updateShiftProgressHUD();
  const manifestoInput = document.getElementById('custom-manifesto-input');
  if (manifestoInput) manifestoInput.value = state.customManifesto;

  if (state.hasOnboarded) {
    goToScreen('screen-front-desk', '');
    evaluateAndShowSilentGrowth();
    setTimeout(scheduleNightBasketDrop, 700);
  } else {
    goToScreen('screen-lang-init', '');
  }
}

function evaluateAndShowSilentGrowth() {
  const cpms = state.silentMetrics.typingCpmHistory;
  if (cpms.length >= 4) {
    const earlier = (cpms[0] + cpms[1]) / 2;
    const recent = (cpms[cpms.length - 1] + cpms[cpms.length - 2]) / 2;
    const pct = Math.round(((recent - earlier) / Math.max(1, earlier)) * 100);
    if (pct >= 8) {
      document.getElementById('growth-detail-text').textContent = `对比前几周，你在后台打字机的记录流畅度提升了 ${pct}%！`;
      setTimeout(() => document.getElementById('growth-milestone-banner').classList.add('show'), 700);
    }
  }
}

function dismissGrowthBanner() { document.getElementById('growth-milestone-banner').classList.remove('show'); }

function updateCoinUI() {
  const dCoin = document.getElementById('desk-coin-count');
  const mCoin = document.getElementById('mail-coin-count');
  if (dCoin) dCoin.textContent = state.coins;
  if (mCoin) mCoin.textContent = state.coins;
  const scrapBadge = document.getElementById('office-scrap-badge');
  if (scrapBadge) scrapBadge.textContent = state.collectedScraps.length;
}

function getStageDelta(startClientX, startClientY, curClientX, curClientY) {
  const isPortraitRotated = window.innerHeight > window.innerWidth;
  if (isPortraitRotated) {
    return { dx: curClientY - startClientY, dy: -(curClientX - startClientX) };
  }
  return { dx: curClientX - startClientX, dy: curClientY - startClientY };
}

function goToScreen(id, animClass = 'anim-paper-unfold') {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active', 'anim-paper-unfold', 'anim-cafe-pan', 'anim-mat-open'));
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
  t._timer = setTimeout(() => t.classList.remove('show'), 2400);
}

// ==================== 入职设置 ====================
function chooseTargetLang(lang, el) {
  SoundFX.softGearTick();
  state.targetLang = lang;
  document.querySelectorAll('.lang-option-btn').forEach(b => { b.classList.remove('selected'); b.querySelector('.check-mark').textContent = ''; });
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
  setTimeout(scheduleNightBasketDrop, 600);
}

// ==================== 前台深夜营业厅（近景跟随镜头 + 双机自由洗 + 掉落皱纸） ====================
function setFrontGuideText(txt) {
  const el = document.getElementById('front-action-guide');
  if (el) el.textContent = txt;
}

function updateShiftProgressHUD() {
  const times = ['01:30', '02:00', '02:30', '03:00'];
  const pill = document.getElementById('shift-progress-pill');
  if (pill) pill.textContent = `🌙 ${times[state.completedBasketsTonight]} · 今晚 ${state.completedBasketsTonight}/${MAX_NIGHT_BASKETS} 篮`;
}

function updateCameraFollowStage(targetLeftPct, targetTopPct) {
  const stage = document.getElementById('camera-follow-stage');
  if (!stage) return;
  const offsetX = (50 - targetLeftPct) * 0.16;
  const offsetY = (64 - targetTopPct) * 0.12;
  const zoom = targetTopPct < 60 ? 1.05 : 1.0;
  stage.style.transform = `translate(${offsetX}%, ${offsetY}%) scale(${zoom})`;
}

function renderFrontDeskVisuals(isWalking = false) {
  // 1. 店员贴图状态与手持徽章
  const sprite = document.getElementById('player-staff-sprite');
  const badge = document.getElementById('player-holding-badge');
  const thumb = document.getElementById('holding-cloth-thumb');
  const holdTxt = document.getElementById('holding-cloth-text');
  const dropBtn = document.getElementById('btn-put-down-cloth');

  if (dropBtn) {
    dropBtn.style.display = (state.holdingState !== 'none' && state.tableState === 'none') ? 'inline-flex' : 'none';
  }

  if (sprite) {
    if (state.holdingState === 'dirty') {
      sprite.src = './assets/staff_hold.png';
    } else {
      sprite.src = isWalking ? './assets/staff_run.png' : './assets/staff_idle.png';
    }
  }

  if (badge) {
    if (state.holdingState === 'dirty') {
      badge.style.display = 'flex';
      if (thumb) thumb.src = './assets/cloth_dirty_01.png';
      if (holdTxt) holdTxt.textContent = '脏卫衣';
    } else if (state.holdingState === 'clean') {
      badge.style.display = 'flex';
      if (thumb) thumb.src = './assets/cloth_clean_01.png';
      if (holdTxt) holdTxt.textContent = '净卫衣';
    } else if (state.holdingState === 'folded') {
      badge.style.display = 'flex';
      if (thumb) thumb.src = './assets/cloth_folded_01.png';
      if (holdTxt) holdTxt.textContent = '叠好卫衣';
    } else {
      badge.style.display = 'none';
    }
  }

  // 2. 整理台状态
  const tableArt = document.getElementById('table-cloth-art');
  const tableLabel = document.getElementById('counter-status-label');
  if (tableArt && tableLabel) {
    if (state.tableState === 'none') {
      tableArt.style.display = 'none';
      tableLabel.textContent = '整理台（空）';
    } else {
      tableArt.style.display = 'block';
      if (state.tableState === 'dirty') {
        tableArt.src = './assets/cloth_dirty_01.png';
        tableLabel.textContent = '待洗暂存 · 点此抱起';
      } else if (state.tableState === 'clean') {
        tableArt.src = './assets/cloth_clean_01.png';
        tableLabel.textContent = `点按叠衣 (${state.foldStep}/2)`;
      } else {
        tableArt.src = './assets/cloth_folded_01.png';
        tableLabel.textContent = '已叠好 · 点此入架结单';
      }
    }
  }
}

function movePlayerActorTo(leftPct, topPct, onArrived) {
  const actor = document.getElementById('player-staff-actor');
  const sprite = document.getElementById('player-staff-sprite');
  if (!actor) return;

  const dx = leftPct - state.playerPos.left;
  if (sprite && Math.abs(dx) > 0.5) {
    sprite.style.transform = dx > 0 ? 'scaleX(1)' : 'scaleX(-1)';
  }

  actor.classList.add('walking');
  actor.style.left = `${leftPct}%`;
  actor.style.top = `${topPct}%`;
  state.playerPos = { left: leftPct, top: topPct };
  renderFrontDeskVisuals(true);
  updateCameraFollowStage(leftPct, topPct);

  clearTimeout(actor._walkTimer);
  actor._walkTimer = setTimeout(() => {
    actor.classList.remove('walking');
    renderFrontDeskVisuals(false);
    if (onArrived) onArrived();
  }, 540);
}

function handleRoomFloorClick(e) {
  const map = document.getElementById('laundry-room-map');
  if (!map) return;
  const r = map.getBoundingClientRect();
  const isPortrait = window.innerHeight > window.innerWidth;
  let relX, relY;
  if (isPortrait) {
    relX = ((e.clientY - r.top) / r.height) * 100;
    relY = ((r.right - e.clientX) / r.width) * 100;
  } else {
    relX = ((e.clientX - r.left) / r.width) * 100;
    relY = ((e.clientY - r.top) / r.height) * 100;
  }
  const clampedX = Math.max(15, Math.min(85, relX));
  const clampedY = Math.max(54, Math.min(82, relY));
  movePlayerActorTo(clampedX, clampedY);
}

function commandPlayerMoveTo(stationKey) {
  const pos = ROOM_POSITIONS[stationKey];
  if (!pos) return;
  SoundFX.softGearTick();
  movePlayerActorTo(pos.left, pos.top, () => {
    if (stationKey === 'basket') handleArrivedAtBasket();
    else if (stationKey === 'counter') handleArrivedAtCounter();
    else if (stationKey === 'washer0') handleArrivedAtWasher(0);
    else if (stationKey === 'washer1') handleArrivedAtWasher(1);
  });
}

function scheduleNightBasketDrop() {
  if (state.spawnedBasketsTonight >= MAX_NIGHT_BASKETS) return;
  if (!state.hasBasketAtDoor) {
    state.spawnedBasketsTonight++;
    state.hasBasketAtDoor = true;
    const basketEl = document.getElementById('door-basket-node');
    const tagEl = document.getElementById('basket-num-tag');
    if (tagEl) tagEl.textContent = `🧺 ${state.spawnedBasketsTonight}/${MAX_NIGHT_BASKETS}`;
    if (basketEl) basketEl.style.display = 'flex';
    SoundFX.pagerChirp();
    setFrontGuideText(`门口送来了第 ${state.spawnedBasketsTonight} 篮待洗衣物`);
  }
  if (state.spawnedBasketsTonight < MAX_NIGHT_BASKETS) {
    setTimeout(scheduleNightBasketDrop, 6500);
  }
}

function handleArrivedAtBasket() {
  if (!state.hasBasketAtDoor) return;
  if (state.holdingState !== 'none') {
    showToast('手里正拿着衣物，先放入洗衣机或暂放整理台吧');
    return;
  }
  SoundFX.parchmentRustle();
  state.hasBasketAtDoor = false;
  document.getElementById('door-basket-node').style.display = 'none';
  state.holdingState = 'dirty';
  renderFrontDeskVisuals(false);
  setFrontGuideText('抱起脏卫衣了，放进任意一台空闲洗衣机吧');
}

function putHoldingClothOnTable() {
  if (state.holdingState === 'none' || state.tableState !== 'none') return;
  movePlayerActorTo(ROOM_POSITIONS.counter.left, ROOM_POSITIONS.counter.top, () => {
    state.tableState = state.holdingState;
    state.holdingState = 'none';
    state.foldStep = 0;
    renderFrontDeskVisuals(false);
    setFrontGuideText('已暂放在整理台上');
  });
}

// 双洗衣机完全自由通用（无分类惩罚）
function handleArrivedAtWasher(idx) {
  const w = state.washers[idx];

  // 1. 抱脏衣投入空闲机器
  if (state.holdingState === 'dirty') {
    if (w.status !== 'idle') {
      showToast('这台洗衣机正在运转，放进旁边空着的机器吧');
      return;
    }
    SoundFX.thermalPrinterRoll();
    state.holdingState = 'none';
    w.status = 'running';
    w.progress = 0;
    renderFrontDeskVisuals(false);
    renderWasherUI(idx);

    // 塞进洗衣机时概率掉落皱纸团
    tryDropCrumpledScrap('塞进洗衣机', idx === 0 ? 34 : 62, 62);
    setFrontGuideText('洗衣机运转中，洗好后空手点机门取出');

    w.timer = setInterval(() => {
      w.progress += 25;
      renderWasherUI(idx);
      if (w.progress >= 100) {
        clearInterval(w.timer);
        w.status = 'ready';
        renderWasherUI(idx);
        SoundFX.porcelainClink();
        setFrontGuideText('✨ 洗衣机洗好了！点机门取出衣物');
      }
    }, 650);
    return;
  }

  // 2. 空手取出洗净衣物
  if (state.holdingState === 'none' && w.status === 'ready') {
    SoundFX.porcelainClink();
    w.status = 'idle';
    w.progress = 0;
    state.holdingState = 'clean';
    renderWasherUI(idx);
    renderFrontDeskVisuals(false);
    setFrontGuideText('取出洗净卫衣，拿到中央整理台抖开叠好');
  }
}

function renderWasherUI(idx) {
  const w = state.washers[idx];
  const card = document.getElementById('washer-node-' + idx);
  const img = document.getElementById('w-img-' + idx);
  const prog = document.getElementById('w-prog-' + idx);
  const txt = document.getElementById('w-txt-' + idx);
  if (!card) return;

  card.classList.remove('idle', 'running', 'ready-green');
  if (w.status === 'idle') {
    card.classList.add('idle');
    if (img) img.src = './assets/washer_idle.jpg';
    prog.style.width = '0%';
    txt.textContent = '空闲';
  } else if (w.status === 'running') {
    card.classList.add('running');
    if (img) img.src = './assets/washer_run.jpg';
    prog.style.width = `${w.progress}%`;
    txt.textContent = `清洗中 ${w.progress}%`;
  } else if (w.status === 'ready') {
    card.classList.add('ready-green');
    if (img) img.src = './assets/washer_done.jpg';
    prog.style.width = '100%';
    txt.textContent = '✨ 洗好 · 点我取出';
  }
}

function handleArrivedAtCounter() {
  // 1. 手里有衣物且台面为空 -> 放下
  if (state.holdingState !== 'none' && state.tableState === 'none') {
    SoundFX.matDropThud();
    state.tableState = state.holdingState;
    state.holdingState = 'none';
    state.foldStep = 0;
    renderFrontDeskVisuals(false);
    setFrontGuideText(state.tableState === 'clean' ? '轻点整理台两下，把卫衣抖开叠整齐' : '已暂放在整理台上');
    return;
  }

  // 2. 空手拿回暂存脏衣
  if (state.holdingState === 'none' && state.tableState === 'dirty') {
    SoundFX.parchmentRustle();
    state.holdingState = 'dirty';
    state.tableState = 'none';
    renderFrontDeskVisuals(false);
    setFrontGuideText('重新抱起待洗卫衣');
    return;
  }

  // 3. 净卫衣点击两下折叠（第 1 下概率掉出皱纸条）
  if (state.tableState === 'clean') {
    SoundFX.envelopeCrease();
    state.foldStep++;
    if (state.foldStep === 1) {
      tryDropCrumpledScrap('抖开叠衣服', 58, 72);
    }
    if (state.foldStep >= 2) {
      state.tableState = 'folded';
      setFrontGuideText('卫衣叠整齐了！再点一下入架完成本篮');
    }
    renderFrontDeskVisuals(false);
    return;
  }

  // 4. 叠好卫衣入架结单
  if (state.tableState === 'folded') {
    SoundFX.brassCoinChime();
    state.tableState = 'none';
    state.completedBasketsTonight++;
    state.coins += 20;
    state.silentMetrics.totalOrdersServed += 1;
    updateCoinUI();
    updateShiftProgressHUD();
    renderFrontDeskVisuals(false);
    saveProgress();

    if (state.completedBasketsTonight >= MAX_NIGHT_BASKETS) {
      openNightSettlementModal();
    } else {
      setFrontGuideText(`完成第 ${state.completedBasketsTonight} 篮，还剩 ${MAX_NIGHT_BASKETS - state.completedBasketsTonight} 篮打烊`);
    }
  }
}

function openNightSettlementModal() {
  const wordsWrap = document.getElementById('settle-collected-words');
  const recentScraps = state.collectedScraps.slice(0, 4);
  document.getElementById('settle-activated-count').textContent = `${recentScraps.length} 张`;
  if (wordsWrap) {
    wordsWrap.innerHTML = recentScraps.length > 0
      ? recentScraps.flatMap(s => s.words).map(w => `<span class="ink-word-chip">${w}</span>`).join('')
      : `<span style="font-size:11.5px; color:#7D756A;">今晚安静地完成了三篮衣物护理</span>`;
  }
  document.getElementById('settle-boss-note').textContent = '“今晚捡到的纸条已经放去后台办公桌了，去打字机上记几笔所见所闻吧。”';

  const modal = document.getElementById('shift-settlement-modal');
  const card = document.getElementById('receipt-settlement-card');
  card.classList.add('folded-paper-state');
  modal.classList.add('open');
  requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('folded-paper-state')));
}

function closeSettlementAndGoTypewriter() {
  const modal = document.getElementById('shift-settlement-modal');
  const card = document.getElementById('receipt-settlement-card');
  card.classList.add('folded-paper-state');
  setTimeout(() => {
    modal.classList.remove('open');
    enterBackOffice(1);
    openVerticalTypewriter();
  }, 420);
}

function closeSettlementAndNextShift() {
  const modal = document.getElementById('shift-settlement-modal');
  const card = document.getElementById('receipt-settlement-card');
  card.classList.add('folded-paper-state');
  setTimeout(() => {
    modal.classList.remove('open');
    state.completedBasketsTonight = 0;
    state.spawnedBasketsTonight = 0;
    updateShiftProgressHUD();
    setFrontGuideText('新的一晚值班开始，等待门铃响起...');
    setTimeout(scheduleNightBasketDrop, 800);
  }, 420);
}

// ==================== 掉落皱纸条 3D 慢慢展开 & 折回 + 修复 TTS 朗读与麦克风跟读录音 ====================
let ttsResetTimeout = null;
let shadowMediaRecorder = null;
let shadowChunks = [];
let shadowAudioUrl = null;
let isShadowRecording = false;

if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

function detectSentenceLang(text) {
  if (/[\uac00-\ud7af]/.test(text)) return 'ko-KR';
  if (/[\u3040-\u30ff]/.test(text)) return 'ja-JP';
  if (/[\u4e00-\u9fa5]/.test(text)) return 'zh-CN';
  return 'en-US';
}

function tryDropCrumpledScrap(originLabel, leftPct, topPct) {
  if (state.activeScrapCard || state.userDeck.length === 0) return;
  if (Math.random() > 0.78) return;

  const picked = state.userDeck[Math.floor(Math.random() * state.userDeck.length)];
  state.activeScrapCard = picked;
  state.activeScrapOrigin = originLabel;

  const scrapEl = document.getElementById('dropped-scrap-node');
  if (scrapEl) {
    scrapEl.style.left = `${leftPct}%`;
    scrapEl.style.top = `${topPct}%`;
    scrapEl.style.display = 'block';
  }
  SoundFX.parchmentRustle();
  showToast(`📄 ${originLabel}时，衣兜里掉出了一团皱纸条！`);
}

function openCrumpledScrapModal() {
  if (!state.activeScrapCard) return;
  SoundFX.parchmentRustle();

  document.getElementById('scrap-origin-label').textContent = `📄 ${state.activeScrapOrigin}掉出的皱纸条`;
  document.getElementById('scrap-main-sentence').textContent = state.activeScrapCard.sentence;
  document.getElementById('scrap-sub-context').textContent = state.activeScrapCard.context || '';
  document.getElementById('scrap-words-row').innerHTML = (state.activeScrapCard.words || [])
    .map(w => `<span class="ink-word-chip">${w}</span>`).join('');

  shadowAudioUrl = null;
  document.getElementById('btn-play-user-rec').style.display = 'none';
  document.getElementById('btn-rec-shadow').textContent = '🎙️ 跟读录音';
  resetScrapTtsButton();

  const modal = document.getElementById('crumpled-paper-modal');
  const sheet = document.getElementById('crumpled-sheet-card');
  sheet.classList.add('folded-paper-state');
  modal.classList.add('open');
  requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.remove('folded-paper-state')));
}

function foldAndKeepScrapPaper() {
  if (isShadowRecording && shadowMediaRecorder) {
    shadowMediaRecorder.stop();
    isShadowRecording = false;
  }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  resetScrapTtsButton();
  SoundFX.envelopeCrease();

  const modal = document.getElementById('crumpled-paper-modal');
  const sheet = document.getElementById('crumpled-sheet-card');
  sheet.classList.add('folded-paper-state');

  setTimeout(() => {
    modal.classList.remove('open');
    if (state.activeScrapCard) {
      state.collectedScraps.unshift({ ...state.activeScrapCard, collectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
      if (state.collectedScraps.length > 20) state.collectedScraps.pop();
      updateCoinUI();
      saveProgress();
    }
    state.activeScrapCard = null;
    document.getElementById('dropped-scrap-node').style.display = 'none';
    showToast('✓ 已折好收进口袋（可在后台打字机查看）');
  }, 460);
}

function resetScrapTtsButton() {
  clearTimeout(ttsResetTimeout);
  const btn = document.getElementById('btn-play-tts');
  if (btn) btn.textContent = '🔊 听句子发音';
}

function speakScrapSentence() {
  if (!state.activeScrapCard) return;
  const text = state.activeScrapCard.sentence;
  const btn = document.getElementById('btn-play-tts');

  if (!('speechSynthesis' in window)) {
    showToast('当前浏览器不支持原生语音合成');
    return;
  }

  window.speechSynthesis.cancel();
  clearTimeout(ttsResetTimeout);

  const utter = new SpeechSynthesisUtterance(text);
  const lang = detectSentenceLang(text);
  utter.lang = lang;
  utter.rate = 0.92;

  const voices = window.speechSynthesis.getVoices();
  const matched = voices.find(v => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  if (matched) utter.voice = matched;

  btn.textContent = '🔈 朗读中';
  utter.onend = () => resetScrapTtsButton();
  utter.onerror = () => resetScrapTtsButton();

  // 强制超时复位保护，绝不再卡在 dot dot dot
  const safeMs = Math.max(2200, text.length * 260 + 1500);
  ttsResetTimeout = setTimeout(() => {
    window.speechSynthesis.cancel();
    resetScrapTtsButton();
  }, safeMs);

  window.speechSynthesis.speak(utter);
}

async function toggleScrapShadowRecord() {
  const btnRec = document.getElementById('btn-rec-shadow');
  const btnPlay = document.getElementById('btn-play-user-rec');

  if (!isShadowRecording) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      shadowChunks = [];
      shadowMediaRecorder = new MediaRecorder(stream);
      shadowMediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) shadowChunks.push(e.data); };
      shadowMediaRecorder.onstop = () => {
        const blob = new Blob(shadowChunks, { type: 'audio/webm' });
        if (shadowAudioUrl) URL.revokeObjectURL(shadowAudioUrl);
        shadowAudioUrl = URL.createObjectURL(blob);
        btnPlay.style.display = 'inline-flex';
        stream.getTracks().forEach(t => t.stop());
      };
      shadowMediaRecorder.start();
      isShadowRecording = true;
      btnRec.classList.add('recording-pulse');
      btnRec.textContent = '⏹️ 停止录音';
    } catch (err) {
      showToast('无法访问麦克风，请允许浏览器录音权限');
    }
  } else {
    shadowMediaRecorder.stop();
    isShadowRecording = false;
    btnRec.classList.remove('recording-pulse');
    btnRec.textContent = '🎙️ 重新跟读';
  }
}

function playUserShadowRecording() {
  if (!shadowAudioUrl) return;
  const audio = new Audio(shadowAudioUrl);
  const btnPlay = document.getElementById('btn-play-user-rec');
  btnPlay.textContent = '🔊 播放跟读中';
  audio.onended = () => { btnPlay.textContent = '▶️ 播放我的跟读录音'; };
  audio.play();
}

// ==================== 自由词库写字板 CRUD ====================
function openVocabBoardModal() {
  SoundFX.folderTabSlide();
  renderVocabBoardList();
  document.getElementById('vocab-board-modal').classList.add('open');
}
function closeVocabBoardModal() { document.getElementById('vocab-board-modal').classList.remove('open'); }
function renderVocabBoardList() {
  const list = document.getElementById('vocab-board-list');
  if (!list) return;
  list.innerHTML = state.userDeck.length === 0
    ? '<div style="text-align:center;color:#7D756A;padding:16px;font-size:12px;">写字板为空，在下方添加你自己的句子与词汇</div>'
    : state.userDeck.map((item, idx) => `
      <div class="vocab-board-item">
        <div>
          <div style="font-weight:700;color:#2C241D;">${item.sentence}</div>
          <div style="font-size:11px;color:#6B5C4C;">${item.context || ''}</div>
          <div style="font-size:11px;color:#365C43;font-weight:700;">词汇：${(item.words || []).join(' / ')}</div>
        </div>
        <button class="vocab-del-btn" onclick="deleteCustomVocabItem(${idx})">删</button>
      </div>
    `).join('');
}
function addCustomVocabItem() {
  const s = document.getElementById('vb-input-sentence').value.trim();
  const c = document.getElementById('vb-input-context').value.trim();
  const w = document.getElementById('vb-input-words').value.trim();
  if (!s) return;
  SoundFX.parchmentRustle();
  state.userDeck.unshift({
    id: 'deck_' + Date.now(),
    sentence: s,
    context: c,
    words: w ? w.split(/[,，]/).map(x => x.trim()).filter(Boolean) : ['日常收藏']
  });
  saveProgress();
  document.getElementById('vb-input-sentence').value = '';
  document.getElementById('vb-input-context').value = '';
  document.getElementById('vb-input-words').value = '';
  renderVocabBoardList();
  showToast('✓ 已添加至口袋词库');
}
function deleteCustomVocabItem(idx) {
  SoundFX.softReturnWood();
  state.userDeck.splice(idx, 1);
  saveProgress();
  renderVocabBoardList();
}

// ==================== 后台办公室（左右漫游 + 独立热区） ====================
function returnToBackOfficeFromFront() {
  enterBackOffice(1);
  const ringBubble = document.getElementById('boss-phone-ring-bubble');
  if (ringBubble) ringBubble.classList.add('ringing');
}

function enterBackOffice(zoneIdx = 1) {
  goToScreen('screen-back-office', 'anim-paper-unfold');
  switchOfficeZone(zoneIdx);
  updateCoinUI();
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
  viewport.addEventListener('touchstart', (e) => { if (!document.querySelector('.office-sub-overlay.open')) { dragging = true; startX = e.touches[0].clientX; startY = e.touches[0].clientY; curDx = 0; track.style.transition = 'none'; } }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const { dx } = getStageDelta(startX, startY, e.touches[0].clientX, e.touches[0].clientY);
    curDx = dx;
    track.style.transform = `translateX(${-state.officeZone * 33.3333 + (dx / viewport.offsetWidth) * 33.3333}%)`;
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    track.style.transition = 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)';
    if (curDx < -55 && state.officeZone < 2) { SoundFX.folderTabSlide(); switchOfficeZone(state.officeZone + 1); }
    else if (curDx > 55 && state.officeZone > 0) { SoundFX.folderTabSlide(); switchOfficeZone(state.officeZone - 1); }
    else { switchOfficeZone(state.officeZone); }
  });
})();

function buildBossHotlineMessage() {
  const streak = state.checkInDates.length;
  return {
    tag: streak === 0 ? 'BOSS HOTLINE · 店主留言' : `BOSS HOTLINE · 累计营业 ${streak} 天`,
    quote: '“不用赶时间，捡到的纸条顺手记在打字机上，写完封袋寄出就好。”',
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
  document.getElementById('phone-msg-overlay').classList.add('open');
}
function closePhoneMessageSheet() { SoundFX.softReturnWood(); document.getElementById('phone-msg-overlay').classList.remove('open'); }
function openManifestoBoard() { SoundFX.parchmentRustle(); document.getElementById('custom-manifesto-input').value = state.customManifesto; document.getElementById('manifesto-board-overlay').classList.add('open'); }
function closeManifestoBoard() { document.getElementById('manifesto-board-overlay').classList.remove('open'); }
function saveCustomManifesto() {
  const val = document.getElementById('custom-manifesto-input').value.trim();
  if (val) state.customManifesto = val;
  saveProgress();
  closeManifestoBoard();
  showToast('📜 本店宣言已更新');
}

// ==================== 左区磁扣日历 ====================
function openMagnetCalendarStage() { SoundFX.folderTabSlide(); document.getElementById('magnet-calendar-overlay').classList.add('open'); renderMagnetCalendarGrid(); }
function closeMagnetCalendarStage() { SoundFX.softReturnWood(); document.getElementById('magnet-calendar-overlay').classList.remove('open'); }
function quickSnapMagnetToday() { if (!state.checkInDates.includes(getTodayStr())) snapMagnetOntoToday(); }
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
  let html = '';
  for (let i = 0; i < firstDay; i++) html += `<div class="m-cal-cell" style="opacity:0.3;"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const checked = state.checkInDates.includes(key);
    const isToday = d === todayDate;
    html += `<div class="m-cal-cell ${isToday ? 'today-slot' : ''}"><span>${d}</span>${checked ? `<div class="snapped-mini-magnet" id="${isToday ? 'snapped-today-magnet' : ''}"></div>` : ''}</div>`;
  }
  document.getElementById('magnet-cal-grid').innerHTML = html;
  if (isTodayChecked) bindRemoveMagnetGesture();
}

(function bindCrystalMagnetDrag() {
  const magnet = document.getElementById('crystal-magnet-piece');
  if (!magnet) return;
  let startX = 0, startY = 0, dragging = false, moved = false;
  magnet.addEventListener('touchstart', (e) => { if (!magnet.classList.contains('used-hidden')) { dragging = true; moved = false; startX = e.touches[0].clientX; startY = e.touches[0].clientY; magnet.style.animation = 'none'; } }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const { dx, dy } = getStageDelta(startX, startY, e.touches[0].clientX, e.touches[0].clientY);
    if (Math.hypot(dx, dy) > 8) moved = true;
    magnet.style.transform = `translate(${dx}px, ${dy}px) scale(0.75)`;
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    const board = document.querySelector('.magnet-board-card');
    let isOver = false;
    if (board && moved) {
      const mR = magnet.getBoundingClientRect();
      const bR = board.getBoundingClientRect();
      const cx = mR.left + mR.width / 2;
      const cy = mR.top + mR.height / 2;
      isOver = cx >= bR.left && cx <= bR.right && cy >= bR.top && cy <= bR.bottom;
    }
    if (isOver) snapMagnetOntoToday();
    else { magnet.style.transform = 'translate(0px, 0px)'; magnet.style.animation = ''; }
  });
})();

function bindRemoveMagnetGesture() {
  const mini = document.getElementById('snapped-today-magnet');
  if (!mini) return;
  let startX = 0, startY = 0, dragging = false;
  mini.addEventListener('touchstart', (e) => { dragging = true; startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const { dx, dy } = getStageDelta(startX, startY, e.touches[0].clientX, e.touches[0].clientY);
    mini.style.transform = `translate(${dx}px, ${dy}px) scale(1.25)`;
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (!dragging) return;
    dragging = false;
    const { dx, dy } = getStageDelta(startX, startY, e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    if (Math.hypot(dx, dy) > 36) {
      SoundFX.softReturnWood();
      state.checkInDates = state.checkInDates.filter(d => d !== getTodayStr());
      saveProgress();
      renderMagnetCalendarGrid();
      showToast('↩️ 已取下今日磁扣');
    } else mini.style.transform = 'translate(0px, 0px)';
  });
}

// ==================== 竖屏打字机（延续前台捡回的废纸 + 写值班所见日记） ====================
function openVerticalTypewriter() {
  goToScreen('screen-typing', 'anim-paper-unfold');
  renderCollectedScrapsInOffice();
  switchTypewriterMode('diary');
}

function renderCollectedScrapsInOffice() {
  const listEl = document.getElementById('office-scraps-list');
  if (!listEl) return;
  if (state.collectedScraps.length === 0) {
    listEl.innerHTML = `<div style="font-size:11px; color:#8A8175; padding:4px;">暂未从前台衣服里捡到纸条，也可直接写下今日店里见闻</div>`;
    return;
  }
  listEl.innerHTML = state.collectedScraps.map((s, idx) => `
    <div class="scrap-ref-pill" onclick="insertScrapIntoDiary(${idx})" title="${s.sentence}">
      📄 ${s.sentence}
    </div>
  `).join('');
}

function insertScrapIntoDiary(idx) {
  const s = state.collectedScraps[idx];
  if (!s) return;
  SoundFX.parchmentRustle();
  switchTypewriterMode('diary');
  const ta = document.getElementById('work-diary-textarea');
  ta.value += (ta.value ? '\n' : '') + `[纸条] ${s.sentence}\n`;
  ta.focus();
}

function switchTypewriterMode(mode) {
  state.typewriterMode = mode;
  document.getElementById('tab-mode-diary').classList.toggle('active', mode === 'diary');
  document.getElementById('tab-mode-drill').classList.toggle('active', mode === 'drill');

  const diaryOverlay = document.getElementById('typewriter-diary-overlay');
  const drillOverlay = document.getElementById('typewriter-paper-overlay');
  const scrapsStrip = document.getElementById('office-scraps-strip');
  const drillCat = document.getElementById('drill-cat-section');
  const saveBtn = document.getElementById('btn-save-diary');
  const progNum = document.getElementById('typing-progress-num');

  if (mode === 'diary') {
    diaryOverlay.style.display = 'flex';
    drillOverlay.style.display = 'none';
    scrapsStrip.style.display = 'block';
    drillCat.style.display = 'none';
    saveBtn.style.display = 'inline-flex';
    progNum.textContent = `已存 ${state.diaryEntries.length} 篇`;
    setTimeout(() => document.getElementById('work-diary-textarea').focus(), 150);
  } else {
    diaryOverlay.style.display = 'none';
    drillOverlay.style.display = 'flex';
    scrapsStrip.style.display = 'none';
    drillCat.style.display = 'block';
    saveBtn.style.display = 'none';
    renderTypingCategoryWheel();
    const input = document.getElementById('hidden-typing-input');
    input.value = '';
    state.typingStartedAt = 0;
    renderTypewriterPaperText('');
    setTimeout(() => input.focus(), 150);
  }
}

function focusCurrentTypeInput() {
  if (state.typewriterMode === 'diary') {
    document.getElementById('work-diary-textarea').focus();
  } else {
    document.getElementById('hidden-typing-input').focus();
  }
}

function saveWorkDiaryEntry() {
  const ta = document.getElementById('work-diary-textarea');
  const content = ta.value.trim();
  if (!content) {
    showToast('先写下几句今天在店里看到的事或造个句子吧');
    return;
  }
  SoundFX.thermalPrinterRoll();
  state.diaryEntries.unshift({
    date: getTodayStr(),
    text: content
  });
  state.coins += 10;
  updateCoinUI();
  saveProgress();
  ta.value = '';
  document.getElementById('typing-progress-num').textContent = `已存 ${state.diaryEntries.length} 篇`;
  showToast('🖨️ 值班日记已保存并生成包裹单！金币 +10');
  triggerTearPaperAnimation();
}

function renderTypingCategoryWheel() {
  const wheel = document.getElementById('vocab-category-wheel');
  if (!wheel) return;
  wheel.innerHTML = TYPING_CATEGORIES.map((cat, idx) => `<div class="wheel-cat-pill ${idx === state.typingCategoryIdx ? 'active' : ''}" onclick="selectTypingCategory(${idx})"><span>${cat.icon}</span><span>${cat.label}</span></div>`).join('');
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
  const activeOverlay = state.typewriterMode === 'diary'
    ? document.getElementById('typewriter-diary-overlay')
    : document.getElementById('typewriter-paper-overlay');
  activeOverlay.style.opacity = '0';
  let step = 0;
  img.src = TYPEWRITER_TEAR_FRAMES[0];
  const timer = setInterval(() => {
    step++;
    if (step < TYPEWRITER_TEAR_FRAMES.length) img.src = TYPEWRITER_TEAR_FRAMES[step];
    else {
      clearInterval(timer);
      state.isTypewriterAnimating = false;
      if (state.typewriterMode === 'drill') {
        state.typingIdx++;
        state.typingStartedAt = 0;
        const input = document.getElementById('hidden-typing-input');
        input.value = '';
        renderTypewriterPaperText('');
      }
      activeOverlay.style.opacity = '1';
      focusCurrentTypeInput();
    }
  }, 110);
}
function focusTypingInput() { focusCurrentTypeInput(); }
function blurTypingInput() {
  document.getElementById('hidden-typing-input').blur();
  document.getElementById('work-diary-textarea').blur();
}
function renderTypewriterPaperText(typed) {
  const cat = TYPING_CATEGORIES[state.typingCategoryIdx] || TYPING_CATEGORIES[0];
  const item = getCurrentTypingItem();
  const target = item.en;
  document.getElementById('paper-cat-badge').textContent = `${cat.icon} ${cat.label}`;
  document.getElementById('typing-zh-hint').textContent = item.zh;
  let html = '';
  let allCorrect = typed.length === target.length;
  for (let i = 0; i < target.length; i++) {
    if (i < typed.length) {
      const ok = typed[i].toLowerCase() === target[i].toLowerCase();
      if (!ok) allCorrect = false;
      html += `<span class="${ok ? 'char-typed' : 'char-wrong'}">${target[i]}</span>`;
    } else html += `<span class="char-pending">${target[i]}</span>`;
  }
  document.getElementById('lcd-render-area').innerHTML = html;
  document.getElementById('typing-progress-num').textContent = `${Math.min(typed.length, target.length)}/${target.length}`;
  return { allCorrect };
}
document.getElementById('hidden-typing-input').addEventListener('input', (e) => {
  const val = e.target.value;
  if (val.length === 1 && !state.typingStartedAt) state.typingStartedAt = Date.now();
  const target = getCurrentTypingItem().en;
  if (val.length > 0) {
    const idx = val.length - 1;
    SoundFX.mechKeySwitch(idx < target.length && val[idx].toLowerCase() === target[idx].toLowerCase());
  }
  const { allCorrect } = renderTypewriterPaperText(val);
  if (val.length >= target.length && allCorrect) {
    if (state.typingStartedAt) {
      const mins = Math.max(0.03, (Date.now() - state.typingStartedAt) / 60000);
      state.silentMetrics.typingCpmHistory.push(Math.round(target.length / mins));
    }
    state.coins += 5;
    updateCoinUI();
    saveProgress();
    showToast('⌨️ 完成！自动换纸');
    setTimeout(() => triggerTearPaperAnimation(), 240);
  }
});

// ==================== 寄邮件工作台（优先出票用户刚写的值班日记或收藏词句） ====================
function toggleMailHelpGuide() { SoundFX.softGearTick(); showToast('① 点出票机 → ② 下拉撕票 → ③ 看票 → ④ 开袋拖入 → ⑤ 贴邮票抹胶带'); }
function startMailGame() { goToScreen('screen-unbox', 'anim-mat-open'); updateCoinUI(); resetMailWorkbench(); }
function resetMailWorkbench() {
  state.mailStep = 'idle';
  state.lastTearFrame = -1;
  state.lastSlipFrame = -1;
  state.lastTapeFrame = -1;

  // 若后台打字机刚存了值班日记，优先作为小票内容封袋寄出
  if (state.diaryEntries.length > 0 && state.mailIdx % 2 === 0) {
    const latestDiary = state.diaryEntries[0];
    state.currentMailItem = {
      en: latestDiary.text.slice(0, 48),
      zh: `值班观察日记 · ${latestDiary.date}`
    };
  } else {
    const pool = TYPING_CATEGORIES[0].items;
    state.currentMailItem = pool[state.mailIdx % pool.length];
  }

  state.requiredStamp = STAMP_CATALOG[Math.floor(Math.random() * STAMP_CATALOG.length)];
  document.getElementById('mail-step-banner').textContent = '轻触出票机打印包裹单';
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
  document.getElementById('stamps-grid').innerHTML = STAMP_CATALOG.map(s => `<div class="stamp-slot-btn" id="stamp-btn-${s.id}" onclick="handleSelectStamp('${s.id}')"><img src="${s.img}" alt="${s.name}" /></div>`).join('');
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
      document.getElementById('mail-step-banner').textContent = '点开小票查看包裹单与邮票';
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
    document.getElementById('mail-step-banner').textContent = '按住左下小票拖进中间纸袋';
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
    } else ticketEl.style.transform = 'translate(0px, 0px)';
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
        setTimeout(() => { resetMailWorkbench(); triggerGrandCelebration('包裹封口寄出！金币 +10 🎉'); }, 550);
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
