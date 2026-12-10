const STORAGE_KEY = 'laundry_club_save_v10';

function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getCurrentClockStr() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

// 寄邮件资产路径（与 assets/ 文件夹完全一致）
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

// 科学间隔复习情景电话卡片（三位不同头像首字母与文案的客人）
const PHONE_REVIEW_CARDS = [
  {
    id: 'rev_annie',
    avatarChar: 'A',
    customerName: 'Annie',
    customerLine: '안녕하세요! 이 코트 오늘 저녁까지 포장해 주실 수 있나요?',
    savedReply: '포장해서 갈게요, 감사합니다!',
    altReplies: [
      '포장해서 갈게요, 감사합니다!',
      '네, 저녁 7시까지 깔끔하게 포장해 둘게요.'
    ],
    awakenedCount: 0,
    nextReviewAt: 0 // 0 表示尚未唤醒，最高优先级
  },
  {
    id: 'rev_leo',
    avatarChar: 'L',
    customerName: 'Leo',
    customerLine: '저기요, 커피 얼룩이 묻었는데 먼저 지울 수 있을까요?',
    savedReply: '얼룩부터 먼저 처리해 드릴게요!',
    altReplies: [
      '얼룩부터 먼저 처리해 드릴게요!',
      '걱정 마세요, 전용 세제로 먼저 빼 드릴게요.'
    ],
    awakenedCount: 0,
    nextReviewAt: 0
  },
  {
    id: 'rev_mina',
    avatarChar: 'M',
    customerName: 'Mina',
    customerLine: '비가 갑자기 많이 와서 옷이 눅눅한데 뽀송하게 말려주세요.',
    savedReply: '뽀송뽀송하게 건조해서 챙겨 드릴게요!',
    altReplies: [
      '뽀송뽀송하게 건조해서 챙겨 드릴게요!',
      '네, 건조기로 따뜻하고 뽀송하게 말려 둘게요.'
    ],
    awakenedCount: 0,
    nextReviewAt: 0
  }
];

// 艾宾浩斯科学复习间隔（毫秒：1分钟 -> 10分钟 -> 1小时 -> 1天）
const SPACED_INTERVALS_MS = [60 * 1000, 10 * 60 * 1000, 60 * 60 * 1000, 24 * 60 * 60 * 1000];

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
  targetLang: 'ko',
  coins: 0,
  checkInDates: [],
  customManifesto: "说错不扣真钱，开口就是赚到。\n这只是微习惯，你只要开始，就算成功。",
  silentMetrics: {
    typingCpmHistory: [],
    chatReactionSecHistory: [],
    totalOrdersServed: 0
  },
  // 前台电话营业与科学复习状态
  isBusinessOpen: false,
  isCallRinging: false,
  isCallConnected: false,
  frontPageStaySec: 0,
  nextCallDelaySec: 3, // 开启营业后首次来电短延迟，之后根据停留时间与复习间隔调度
  reviewCards: PHONE_REVIEW_CARDS.map(c => ({ ...c })),
  activeReviewCard: null,
  savedReplyHistoryIdx: 0,
  currentUserReplyDraft: '',
  activeDrawerTool: 'none', // 'none' | 'pencil' | 'enter'
  callOpenedAt: 0,
  // 后台状态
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
      reviewCards: state.reviewCards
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
      state.targetLang = saved.targetLang || 'ko';
      state.coins = Number(saved.coins || 0);
      state.checkInDates = Array.isArray(saved.checkInDates) ? saved.checkInDates : [];
      if (saved.customManifesto) state.customManifesto = saved.customManifesto;
      if (saved.silentMetrics) state.silentMetrics = { ...state.silentMetrics, ...saved.silentMetrics };
      if (Array.isArray(saved.reviewCards) && saved.reviewCards.length) state.reviewCards = saved.reviewCards;
    }
  } catch (e) {}

  updateCoinUI();
  updateDueReviewBadge();
  const manifestoInput = document.getElementById('custom-manifesto-input');
  if (manifestoInput) manifestoInput.value = state.customManifesto;

  if (state.hasOnboarded) {
    goToScreen('screen-front-desk', '');
    evaluateAndShowSilentGrowth();
  } else {
    goToScreen('screen-lang-init', '');
  }
}

function evaluateAndShowSilentGrowth() {
  const cpms = state.silentMetrics.typingCpmHistory;
  const reacts = state.silentMetrics.chatReactionSecHistory;
  let msg = '';
  if (reacts.length >= 4) {
    const diff = ((reacts[0] + reacts[1]) / 2) - ((reacts[reacts.length - 1] + reacts[reacts.length - 2]) / 2);
    if (diff >= 0.8) msg = `对比前几天，你电话情景回复的反应快了 ${diff.toFixed(1)} 秒！`;
  }
  if (!msg && cpms.length >= 4) {
    const earlier = (cpms[0] + cpms[1]) / 2;
    const recent = (cpms[cpms.length - 1] + cpms[cpms.length - 2]) / 2;
    const pct = Math.round(((recent - earlier) / Math.max(1, earlier)) * 100);
    if (pct >= 8) msg = `对比前几周，你在后台打字机的敲击流畅度提升了 ${pct}%！`;
  }
  if (msg) {
    document.getElementById('growth-detail-text').textContent = msg;
    setTimeout(() => document.getElementById('growth-milestone-banner').classList.add('show'), 700);
  }
}

function dismissGrowthBanner() { document.getElementById('growth-milestone-banner').classList.remove('show'); }

function updateCoinUI() {
  const mCoin = document.getElementById('mail-coin-count');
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
  updateDueReviewBadge();
}

// =========================================================
// 前台 1~7 步：营业开关 + 科学复习来电调度 + 气泡/铅笔/Enter全动画
// =========================================================

// 筛选当前科学复习队列（未唤醒卡片优先，其次到期复习卡片）
function getDueReviewCards() {
  const now = Date.now();
  const unawakened = state.reviewCards.filter(c => c.awakenedCount === 0);
  const due = state.reviewCards.filter(c => c.awakenedCount > 0 && c.nextReviewAt <= now);
  return [...unawakened, ...due];
}

function updateDueReviewBadge() {
  const dueList = getDueReviewCards();
  const countEl = document.getElementById('due-review-count');
  const bubbleNum = document.getElementById('phone-bubble-num');
  if (countEl) countEl.textContent = dueList.length;
  if (bubbleNum) bubbleNum.textContent = Math.max(1, dueList.length);
}

// 1｜右上角 开始营业 (开始按钮.png) / 暂停 (暂停按钮.png)
function toggleBusinessState() {
  SoundFX.softGearTick();
  state.isBusinessOpen = !state.isBusinessOpen;

  const img = document.getElementById('img-business-toggle');
  const fallback = img ? img.nextElementSibling : null;

  if (state.isBusinessOpen) {
    if (img) img.src = './assets/暂停按钮.png';
    if (fallback) fallback.textContent = '⏸';
    state.frontPageStaySec = 0;
    state.nextCallDelaySec = 2; // 刚点开始营业时 2 秒内迎来首通电话，之后拉长随机间隔
    showToast('▶ 开始营业，留意柜台电话来电');
  } else {
    if (img) img.src = './assets/开始按钮.png';
    if (fallback) fallback.textContent = '▶';
    stopPhoneRinging();
    showToast('⏸ 已暂停营业');
  }
}

// 前台停留时间监测器：仅在营业中、停留在前台页、且未在通话时累计，按科学间隔触发来电
setInterval(() => {
  const frontScreen = document.getElementById('screen-front-desk');
  const isOnFront = frontScreen && frontScreen.classList.contains('active');
  if (!state.isBusinessOpen || !isOnFront || state.isCallRinging || state.isCallConnected) return;

  const dueList = getDueReviewCards();
  if (dueList.length === 0) return; // 所有待复习卡片均已唤醒且未到下次遗忘临界点，安静不打扰

  state.frontPageStaySec += 1;
  if (state.frontPageStaySec >= state.nextCallDelaySec) {
    triggerIncomingReviewCall(dueList);
  }
}, 1000);

let ringSoundLoopTimer = null;

// 2 & 3｜触发随机来客电话：优先抽取未唤醒卡片，展示数字泡泡，按“晃一下—停一下—晃一下”抖动
function triggerIncomingReviewCall(dueList) {
  if (state.isCallRinging || state.isCallConnected) return;

  // 优先从最需要唤醒的卡片中抽取
  const topCandidates = dueList.slice(0, Math.min(2, dueList.length));
  const picked = topCandidates[Math.floor(Math.random() * topCandidates.length)];
  state.activeReviewCard = picked;
  state.isCallRinging = true;

  const rig = document.getElementById('front-phone-rig');
  const bubble = document.getElementById('phone-red-bubble');
  const numSpan = document.getElementById('phone-bubble-num');

  if (numSpan) numSpan.textContent = dueList.length;
  if (bubble) {
    bubble.classList.remove('pop-vanish');
    bubble.style.display = 'flex';
  }
  if (rig) rig.classList.add('ringing');

  // 配合抖动节奏播放提示铃声
  SoundFX.pagerChirp();
  clearInterval(ringSoundLoopTimer);
  ringSoundLoopTimer = setInterval(() => {
    if (state.isCallRinging) SoundFX.pagerChirp();
  }, 2200);
}

function stopPhoneRinging() {
  state.isCallRinging = false;
  clearInterval(ringSoundLoopTimer);
  const rig = document.getElementById('front-phone-rig');
  if (rig) rig.classList.remove('ringing');
}

// 4｜点电话或点泡泡 → 泡泡先放大回弹再缩没；电话停止抖动铃声停；画面虚化 + 点点(screen)；客户气泡模糊弹出打字展开
let customerTypeTimer = null;

function answerIncomingCall() {
  if (!state.isCallRinging || !state.activeReviewCard) {
    if (!state.isBusinessOpen) showToast('先点击右上角「▶」开始营业');
    else showToast('当前没有来电，稍等片刻或前往后台整理');
    return;
  }

  SoundFX.porcelainClink();
  stopPhoneRinging();
  state.isCallConnected = true;
  state.callOpenedAt = Date.now();
  state.activeDrawerTool = 'none';
  state.savedReplyHistoryIdx = 0;
  state.currentUserReplyDraft = '';

  // 1) 红色泡泡先放大回弹，再缩没
  const bubble = document.getElementById('phone-red-bubble');
  if (bubble) {
    bubble.classList.add('pop-vanish');
    setTimeout(() => { bubble.style.display = 'none'; }, 420);
  }

  // 2) 准备客户信息与气泡初始状态
  const card = state.activeReviewCard;
  document.getElementById('cust-avatar-circle').textContent = card.avatarChar;
  document.getElementById('cust-avatar-name').textContent = card.customerName;

  const custRow = document.getElementById('customer-bubble-row');
  const custDots = document.getElementById('cust-typing-dots');
  const custText = document.getElementById('cust-typed-text');
  const custTime = document.getElementById('cust-msg-time');

  custRow.classList.remove('emerged');
  custDots.style.display = 'flex';
  custText.style.display = 'none';
  custText.textContent = '';
  custTime.style.display = 'none';

  // 重置我方气泡与底部工具栏
  const myRow = document.getElementById('my-reply-bubble-row');
  const myBubble = document.getElementById('my-reply-bubble');
  myRow.style.display = 'none';
  myRow.classList.remove('shifted-up');
  myBubble.className = 'my-reply-bubble state-dots';
  document.getElementById('img-my-bubble-bg').src = './assets/我的泡泡.png';
  document.getElementById('my-bubble-dots').style.display = 'flex';
  document.getElementById('my-bubble-expanded').style.display = 'none';
  document.getElementById('my-reply-preview-text').textContent = '';

  const dock = document.getElementById('tool-switcher-dock');
  dock.style.display = 'none';
  dock.classList.remove('dock-raised');
  document.getElementById('tool-active-slider').className = 'tool-active-slider';
  document.getElementById('bottom-hand-drawer').classList.remove('open');

  // 3) 画面慢慢虚化，客户头像与气泡模糊虚化弹出往上变清晰
  const overlay = document.getElementById('call-dialogue-overlay');
  overlay.classList.add('open');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.classList.add('visible');
      custRow.classList.add('emerged');
    });
  });

  // 4) 先跳动三个点 950ms，随后点消失、文字像打字一样逐字出现并展开泡泡，右下角显示时间
  clearInterval(customerTypeTimer);
  setTimeout(() => {
    if (!state.isCallConnected) return;
    custDots.style.display = 'none';
    custText.style.display = 'block';

    const fullLine = card.customerLine;
    let charIdx = 0;
    customerTypeTimer = setInterval(() => {
      charIdx++;
      custText.textContent = fullLine.slice(0, charIdx);
      if (charIdx >= fullLine.length) {
        clearInterval(customerTypeTimer);
        custTime.textContent = getCurrentClockStr();
        custTime.style.display = 'block';

        // 5) 我方红色气泡 (我的泡泡.png) 带 “・・・” 弹入
        setTimeout(() => {
          if (!state.isCallConnected) return;
          SoundFX.softGearTick();
          myRow.style.display = 'block';
        }, 320);
      }
    }, 45);
  }, 950);
}

// 6｜点 ・・・ 代表回复：气泡轻压回弹 -> 三个点收起，变成麦克风+时间，气泡变宽(我的气泡.png) -> 右下角出现白色框框(铅笔+enter)
function handleMyBubbleClick() {
  const myBubble = document.getElementById('my-reply-bubble');
  if (!myBubble.classList.contains('state-dots')) return;

  SoundFX.softGearTick();
  myBubble.classList.add('press-bounce');

  setTimeout(() => {
    myBubble.classList.remove('press-bounce', 'state-dots');
    myBubble.classList.add('state-wide');
    document.getElementById('img-my-bubble-bg').src = './assets/我的气泡.png';
    document.getElementById('my-bubble-dots').style.display = 'none';
    document.getElementById('my-msg-time').textContent = getCurrentClockStr();
    document.getElementById('my-bubble-expanded').style.display = 'flex';

    // 右下角出现白色框框 + 铅笔 + enter
    const dock = document.getElementById('tool-switcher-dock');
    dock.style.display = 'flex';
  }, 240);
}

// 点击铅笔.png：白色框框上移 + 选铅笔.png从右往左滑入 + 铅笔窗口往上浮现内容
function openPencilDrawer() {
  if (!state.activeReviewCard) return;
  SoundFX.parchmentRustle();

  const drawer = document.getElementById('bottom-hand-drawer');
  const dock = document.getElementById('tool-switcher-dock');
  const slider = document.getElementById('tool-active-slider');
  const myRow = document.getElementById('my-reply-bubble-row');
  const pencilView = document.getElementById('drawer-view-pencil');
  const enterView = document.getElementById('drawer-view-enter');

  // 填充当前卡片保存的回复
  const card = state.activeReviewCard;
  document.getElementById('pencil-saved-reply-text').textContent = card.savedReply;
  document.getElementById('pencil-new-reply-input').value = state.currentUserReplyDraft || '';

  // 整体上移 + 滑块从右往左移动到铅笔位置
  dock.classList.add('dock-raised');
  myRow.classList.add('shifted-up');
  slider.classList.remove('active-enter');
  slider.classList.add('active-pencil');

  enterView.style.display = 'none';
  pencilView.style.display = 'flex';
  drawer.classList.add('open');
  state.activeDrawerTool = 'pencil';
}

// 点击 enter.png：若已打开铅笔窗口则窗口保持位置，仅滑块移到右侧且 Enter 内容逐渐弹出往上；自动高亮对照词/字 (#D7E3C2 底 + #289658 字)
function openEnterCompareDrawer() {
  if (!state.activeReviewCard) return;
  SoundFX.mechKeySwitch(true);

  const drawer = document.getElementById('bottom-hand-drawer');
  const dock = document.getElementById('tool-switcher-dock');
  const slider = document.getElementById('tool-active-slider');
  const myRow = document.getElementById('my-reply-bubble-row');
  const pencilView = document.getElementById('drawer-view-pencil');
  const enterView = document.getElementById('drawer-view-enter');

  const card = state.activeReviewCard;
  const prevText = card.savedReply;
  // 若用户未手动输入新文本，则以备用变体或当前草稿演示对照效果
  const currText = state.currentUserReplyDraft.trim() || (card.altReplies && card.altReplies[1]) || prevText;
  state.currentUserReplyDraft = currText;
  document.getElementById('my-reply-preview-text').textContent = currText;

  // 生成对照高亮 HTML（命中相同词语或连续字块：底部 #D7E3C2，文字 #289658）
  const { prevHtml, currHtml, matchRatio } = buildWordMatchDiffHtml(prevText, currText);
  document.getElementById('compare-prev-highlighted').innerHTML = prevHtml;
  document.getElementById('compare-curr-highlighted').innerHTML = currHtml;
  document.getElementById('enter-feedback-hint').textContent = matchRatio >= 0.4
    ? '核心表达命中！语气自然可以直接回复'
    : '已标出相同词块，可继续微调或直接保存';

  dock.classList.add('dock-raised');
  myRow.classList.add('shifted-up');
  slider.classList.remove('active-pencil');
  slider.classList.add('active-enter');

  pencilView.style.display = 'none';
  enterView.style.display = 'flex';
  enterView.classList.remove('content-float-up');
  void enterView.offsetWidth;
  enterView.classList.add('content-float-up');

  if (!drawer.classList.contains('open')) {
    drawer.classList.add('open');
  }
  state.activeDrawerTool = 'enter';
}

// 词块与连续字符命中高亮算法（相同词语/字底部 #D7E3C2，文字 #289658）
function buildWordMatchDiffHtml(prevStr, currStr) {
  const cleanPrevWords = prevStr.split(/\s+/).filter(Boolean);
  const cleanCurrWords = currStr.split(/\s+/).filter(Boolean);

  // 提取公共词根/连续2字以上子串
  const commonSubstrings = new Set();
  for (let i = 0; i < prevStr.length; i++) {
    for (let len = 2; len <= Math.min(8, prevStr.length - i); len++) {
      const sub = prevStr.slice(i, i + len);
      if (!/^[\s,.!?~]+$/.test(sub) && currStr.includes(sub)) {
        commonSubstrings.add(sub);
      }
    }
  }

  // 优先按最长公共片段包裹高亮标签
  const sortedSubs = [...commonSubstrings].sort((a, b) => b.length - a.length);
  function highlightByLongestSub(text) {
    if (sortedSubs.length === 0) return text;
    // 找到最长的公共核心词进行标记
    const bestSub = sortedSubs[0].trim();
    if (!bestSub) return text;
    const escaped = bestSub.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(escaped, 'g'), `<span class="word-match-highlight">${bestSub}</span>`);
  }

  const prevHtml = highlightByLongestSub(prevStr);
  const currHtml = highlightByLongestSub(currStr);
  const ratio = sortedSubs.length > 0 ? Math.min(1, sortedSubs[0].length / Math.max(1, prevStr.length)) : 0;
  return { prevHtml, currHtml, matchRatio: ratio };
}

function closeBottomDrawer() {
  SoundFX.softReturnWood();
  document.getElementById('bottom-hand-drawer').classList.remove('open');
  document.getElementById('tool-switcher-dock').classList.remove('dock-raised');
  document.getElementById('my-reply-bubble-row').classList.remove('shifted-up');
  document.getElementById('tool-active-slider').className = 'tool-active-slider';
  state.activeDrawerTool = 'none';
}

function showPreviousSavedReply() {
  if (!state.activeReviewCard) return;
  SoundFX.softGearTick();
  const list = state.activeReviewCard.altReplies || [state.activeReviewCard.savedReply];
  state.savedReplyHistoryIdx = (state.savedReplyHistoryIdx + 1) % list.length;
  document.getElementById('pencil-saved-reply-text').textContent = list[state.savedReplyHistoryIdx];
}

function syncUserReplyText(val) {
  state.currentUserReplyDraft = val;
  document.getElementById('my-reply-preview-text').textContent = val;
}

function saveNewReplyFromPencil() {
  if (!state.activeReviewCard) return;
  const val = document.getElementById('pencil-new-reply-input').value.trim();
  if (val) {
    state.currentUserReplyDraft = val;
    document.getElementById('my-reply-preview-text').textContent = val;
    if (!state.activeReviewCard.altReplies.includes(val)) {
      state.activeReviewCard.altReplies.unshift(val);
    }
    state.activeReviewCard.savedReply = val;
    saveProgress();
    showToast('✓ 新回复已保存');
  }
  closeBottomDrawer();
}

function copyTextToClipboard(elId, isInput = false) {
  const el = document.getElementById(elId);
  if (!el) return;
  const txt = isInput ? el.value : el.textContent;
  if (navigator.clipboard && txt) navigator.clipboard.writeText(txt).catch(() => {});
  showToast('📋 已复制文本');
}

function copyPromptCommand() {
  const cmd = `请帮我为这句话提供2个更地道的日常回复：${state.activeReviewCard ? state.activeReviewCard.customerLine : ''}`;
  if (navigator.clipboard) navigator.clipboard.writeText(cmd).catch(() => {});
  showToast('📋 已复制替换句式指令');
}

function copyCheckCommand() {
  const cmd = `原句：${state.activeReviewCard?.savedReply || ''} / 我的回复：${state.currentUserReplyDraft || ''}，这样说自然吗？`;
  if (navigator.clipboard) navigator.clipboard.writeText(cmd).catch(() => {});
  showToast('📋 已复制核对指令');
}

// 语音输入与麦克风录音切换
let voiceRecActive = false;
let voiceRecorder = null;
function toggleVoiceReplyInput() {
  const btn = document.getElementById('btn-mic-input');
  if (!voiceRecActive) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('当前环境不支持麦克风录音');
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      voiceRecorder = new MediaRecorder(stream);
      voiceRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        showToast('🎙️ 语音跟读已录制');
      };
      voiceRecorder.start();
      voiceRecActive = true;
      btn.classList.add('recording');
      showToast('🎙️ 正在聆听你的回复...');
    }).catch(() => showToast('请允许浏览器访问麦克风'));
  } else {
    if (voiceRecorder) voiceRecorder.stop();
    voiceRecActive = false;
    btn.classList.remove('recording');
  }
}

// 在 Enter 界面点「保存」：完成本条卡片唤醒，推进艾宾浩斯下次复习时间
function confirmAndCompleteReview() {
  if (state.activeReviewCard) {
    const elapsedSec = Math.max(1, (Date.now() - state.callOpenedAt) / 1000);
    state.silentMetrics.chatReactionSecHistory.push(Number(elapsedSec.toFixed(2)));

    const targetCard = state.reviewCards.find(c => c.id === state.activeReviewCard.id);
    if (targetCard) {
      const stageIdx = Math.min(SPACED_INTERVALS_MS.length - 1, targetCard.awakenedCount);
      targetCard.awakenedCount += 1;
      targetCard.nextReviewAt = Date.now() + SPACED_INTERVALS_MS[stageIdx];
    }
    state.coins += 15;
    updateCoinUI();
    updateDueReviewBadge();
    saveProgress();
  }
  SoundFX.brassCoinChime();
  showToast('✨ 本条情景已唤醒！金币 +15');
  hangUpAndReturnToScene();
}

// 7｜点空白处挂断，画面拉回实景，回到第 2 步等待下一次科学间隔来电
function handleCallOverlayBlankClick(e) {
  if (e.target.id === 'call-dialogue-overlay' || e.target.id === 'call-chat-canvas') {
    hangUpAndReturnToScene();
  }
}

function hangUpAndReturnToScene() {
  clearInterval(customerTypeTimer);
  if (voiceRecActive && voiceRecorder) {
    voiceRecorder.stop();
    voiceRecActive = false;
  }
  SoundFX.softReturnWood();

  const overlay = document.getElementById('call-dialogue-overlay');
  overlay.classList.remove('visible');
  setTimeout(() => {
    overlay.classList.remove('open');
    state.isCallConnected = false;
    state.activeReviewCard = null;
    state.frontPageStaySec = 0;
    // 设置下一次随机间隔（8~16秒），避免连续轰炸来电
    state.nextCallDelaySec = 8 + Math.floor(Math.random() * 9);
    updateDueReviewBadge();
  }, 380);
}

// ==================== 后台办公室（保留原样） ====================
function returnToBackOfficeFromFront() {
  enterBackOffice(1);
  const ringBubble = document.getElementById('boss-phone-ring-bubble');
  if (ringBubble) ringBubble.classList.add('ringing');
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
  const dueCount = getDueReviewCards().length;
  return {
    tag: streak === 0 ? 'BOSS HOTLINE · 新人欢迎留言' : `BOSS HOTLINE · 累计营业 ${streak} 天`,
    quote: dueCount > 0
      ? `“前台还有 ${dueCount} 通客人来电卡片没唤醒，有空按右上角开始营业接个电话吧。”`
      : '“今天前台的来电卡片都复习得差不多了，去打字机上记几笔随想吧。”',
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
  showToast('📜 本店宣言已更新并挂上墙面');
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

// ==================== 竖屏打字机 ====================
function openVerticalTypewriter() {
  goToScreen('screen-typing', 'anim-paper-unfold');
  renderTypingCategoryWheel();
  const input = document.getElementById('hidden-typing-input');
  input.value = '';
  state.typingStartedAt = 0;
  renderTypewriterPaperText('');
  setTimeout(() => input.focus(), 200);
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
  const overlay = document.getElementById('typewriter-paper-overlay');
  overlay.style.opacity = '0';
  let step = 0;
  img.src = TYPEWRITER_TEAR_FRAMES[0];
  const timer = setInterval(() => {
    step++;
    if (step < TYPEWRITER_TEAR_FRAMES.length) img.src = TYPEWRITER_TEAR_FRAMES[step];
    else {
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
    showToast('⌨️ 打字热身完成！自动换纸');
    setTimeout(() => triggerTearPaperAnimation(), 240);
  }
});

// ==================== 寄邮件工作台 ====================
function toggleMailHelpGuide() { SoundFX.softGearTick(); showToast('① 点出票机 → ② 下拉撕票 → ③ 看票 → ④ 开袋拖入 → ⑤ 贴邮票抹胶带'); }
function startMailGame() { goToScreen('screen-unbox', 'anim-mat-open'); updateCoinUI(); resetMailWorkbench(); }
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
