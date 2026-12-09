const STORAGE_KEY = 'memory_desk_save_v6';

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 寄邮件中文资产路径（与本地文件夹完全一致）
const STAMP_CATALOG = [
  { id: 'mountain', name: '山峦邮票', short: '山峦', img: './assets/邮票1.png' },
  { id: 'coffee', name: '咖啡邮票', short: '咖啡', img: './assets/邮票2.png' },
  { id: 'flower', name: '小花邮票', short: '小花', img: './assets/邮票3.png' },
  { id: 'moon', name: '星月邮票', short: '星月', img: './assets/邮票4.png' }
];

const DISPENSE_AUTO_FRAMES = [
  './assets/出票 1.png',
  './assets/出票 2.png',
  './assets/出票 3.png',
  './assets/出票 4.png'
];

const TEAR_SCRUB_FRAMES = [
  './assets/出票 4.png',
  './assets/出票 5.png',
  './assets/出票 6.png',
  './assets/出票 7.png'
];

const SLIP_IN_FRAMES = [
  './assets/袋子开.png',
  './assets/放进袋子 1.png',
  './assets/放进袋子 2.png',
  './assets/放进袋子 3.png'
];

const TAPE_FRAMES = [
  './assets/胶带1.png',
  './assets/胶带2.png',
  './assets/胶带3.png'
];

// 打字机撕纸装纸动画序列（type2 -> type3 -> type5 -> type6 -> typemachine -> type.png）
const TYPEWRITER_TEAR_FRAMES = [
  './assets/type2.png',
  './assets/type3.png',
  './assets/type5.png',
  './assets/type6.png',
  './assets/typemachine.png',
  './assets/type.png'
];

// 分类词汇库（支持滚轮滑动选择）
const TYPING_CATEGORIES = [
  {
    id: 'all',
    label: '全部词句',
    icon: '✦',
    items: [
      { en: "The fabric comes first", zh: "面料是第一位的" },
      { en: "warm it up", zh: "稍微加热一下" },
      { en: "to go, please", zh: "打包带走，谢谢" },
      { en: "just browsing around", zh: "只是随便逛逛" }
    ]
  },
  {
    id: 'design',
    label: '设计日常',
    icon: '✂️',
    items: [
      { en: "The fabric comes first", zh: "面料是第一位的" },
      { en: "keep the shadow crisp", zh: "让投影保持利落实心" },
      { en: "clean visual hierarchy", zh: "清晰的视觉层级" }
    ]
  },
  {
    id: 'cafe',
    label: '咖啡店角',
    icon: '☕',
    items: [
      { en: "For here or to go?", zh: "在这里喝还是带走？" },
      { en: "Oat latte, less ice", zh: "燕麦拿铁，少冰" },
      { en: "Could you warm it up?", zh: "能帮我加热一下吗？" }
    ]
  },
  {
    id: 'daily',
    label: '微习惯随记',
    icon: '🌿',
    items: [
      { en: "One step is enough", zh: "迈出一步就足够了" },
      { en: "Mistakes don't count here", zh: "在这里犯错不算数" },
      { en: "Speak up at your own pace", zh: "按自己的节奏开口" }
    ]
  }
];

const langPresets = {
  en: {
    name: '英语',
    vocab: [
      { id: 1, en: "The fabric comes first", zh: "面料是第一位的" },
      { id: 2, en: "warm it up", zh: "稍微加热一下" },
      { id: 3, en: "to go", zh: "打包带走" },
      { id: 4, en: "browsing around", zh: "随便逛逛看看" }
    ],
    chats: [
      {
        partnerEn: "Would you like your coffee for here or to go?",
        partnerZh: "请问您的咖啡是在这里喝还是带走？",
        savedReply: "To go, please. Thanks!（解读：to go 表示打包带走）"
      },
      {
        partnerEn: "How has your week been going so far?",
        partnerZh: "你这周到目前为止过得怎么样？",
        savedReply: "Pretty chill, just taking things one day at a time."
      }
    ]
  },
  ja: {
    name: '日语',
    vocab: [
      { id: 11, en: "テイクアウトでお願いします", zh: "请帮我打包带走" },
      { id: 12, en: "温めてもらえますか", zh: "能帮我加热一下吗" },
      { id: 13, en: "自分のペースでいこう", zh: "按自己的节奏来吧" }
    ],
    chats: [
      {
        partnerEn: "店内でお召し上がりですか？",
        partnerZh: "请问是在店内用餐吗？",
        savedReply: "いいえ、テイクアウトでお願いします。"
      }
    ]
  },
  ko: {
    name: '韩语',
    vocab: [
      { id: 21, en: "포장해서 갈게요", zh: "我打包带走" },
      { id: 22, en: "천천히 해도 괜찮아요", zh: "慢慢来也没关系" }
    ],
    chats: [
      {
        partnerEn: "드시고 가세요, 아니면 포장해 드릴까요?",
        partnerZh: "请问在这里喝还是帮您打包？",
        savedReply: "포장해서 갈게요, 감사합니다!"
      }
    ]
  }
};

const state = {
  hasOnboarded: false,
  habitAnchor: '',
  targetLang: 'en',
  coins: 0,
  checkInDates: [],
  celebratedDate: '',
  onboardStep: 0,
  hasSigned: false,
  officeZone: 1, // 0: 左区日历, 1: 中区办公桌, 2: 右区电话墙
  typingCategoryIdx: 0,
  typingIdx: 0,
  isTypewriterAnimating: false,
  mailStep: 'idle',
  mailIdx: 0,
  currentMailItem: null,
  requiredStamp: null,
  lastTearFrame: -1,
  lastSlipFrame: -1,
  lastTapeFrame: -1,
  vocabItems: langPresets.en.vocab.map(i => ({ ...i })),
  chatScenarios: langPresets.en.chats.map(i => ({ ...i })),
  chatIdx: 0
};

function updateCoinUI() {
  const dCoin = document.getElementById('desk-coin-count');
  const mCoin = document.getElementById('mail-coin-count');
  if (dCoin) dCoin.textContent = state.coins;
  if (mCoin) mCoin.textContent = state.coins;
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      hasOnboarded: state.hasOnboarded,
      habitAnchor: state.habitAnchor,
      targetLang: state.targetLang,
      coins: state.coins,
      checkInDates: state.checkInDates,
      celebratedDate: state.celebratedDate,
      vocabItems: state.vocabItems,
      chatScenarios: state.chatScenarios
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
      state.celebratedDate = saved.celebratedDate || '';
      if (Array.isArray(saved.vocabItems) && saved.vocabItems.length) state.vocabItems = saved.vocabItems;
      if (Array.isArray(saved.chatScenarios) && saved.chatScenarios.length) state.chatScenarios = saved.chatScenarios;
    }
  } catch (e) {}

  updateCoinUI();
  const p = langPresets[state.targetLang] || langPresets.en;
  const badge = document.getElementById('desk-lang-badge');
  if (badge) badge.textContent = `${p.name} · 设置`;
  ['en', 'ja', 'ko'].forEach(k => {
    const btn = document.getElementById('set-lang-' + k);
    if (btn) btn.classList.toggle('active', k === state.targetLang);
  });

  renderChatScenario();

  if (state.hasOnboarded) {
    // 默认进入后台办公室中区，也可一键切回前台
    enterBackOffice(1);
  } else {
    goToScreen('screen-lang-init', '');
  }
}

// ==================== 全局坐标转换（竖屏手机旋转 90° 后自动修正触摸 X/Y 轴） ====================
function getStageDelta(startClientX, startClientY, curClientX, curClientY) {
  const isPortraitRotated = window.innerHeight > window.innerWidth;
  if (isPortraitRotated) {
    return {
      dx: curClientY - startClientY,
      dy: -(curClientX - startClientX)
    };
  }
  return {
    dx: curClientX - startClientX,
    dy: curClientY - startClientY
  };
}

function goToScreen(id, animClass = 'anim-paper-unfold') {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active', 'anim-paper-unfold', 'anim-envelope-drop', 'anim-cafe-pan', 'anim-mat-open');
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

// ==================== 后台办公室：左区(0) ↔ 中区(1) ↔ 右区(2) 无缝横向滑动 ====================
function enterBackOffice(zoneIdx = 1) {
  goToScreen('screen-back-office', 'anim-paper-unfold');
  switchOfficeZone(zoneIdx);
}

function switchOfficeZone(zoneIdx) {
  const clamped = Math.max(0, Math.min(2, zoneIdx));
  state.officeZone = clamped;
  const track = document.getElementById('office-panoramic-track');
  if (track) {
    track.style.transform = `translateX(${-clamped * 33.3333}%)`;
  }
  [0, 1, 2].forEach(i => {
    const tab = document.getElementById('zone-tab-' + i);
    if (tab) tab.classList.toggle('active', i === clamped);
  });
  const hint = document.getElementById('office-swipe-hint');
  if (hint) {
    const labels = ['👉 向左滑动回到中区', '👈 左右滑动切换区域 👉', '👈 向右滑动回到中区'];
    hint.textContent = labels[clamped];
  }
}

(function bindBackOfficeHorizontalSwipe() {
  const viewport = document.getElementById('office-panoramic-viewport');
  const track = document.getElementById('office-panoramic-track');
  if (!viewport || !track) return;

  let startX = 0, startY = 0, curDx = 0, dragging = false;

  function onStart(e) {
    // 若子特写浮层正打开，则不触发背景区切换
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
    const basePercent = -state.officeZone * 33.3333;
    const dragPercent = (dx / viewport.offsetWidth) * 33.3333;
    track.style.transform = `translateX(${basePercent + dragPercent}%)`;
  }

  function onEnd() {
    if (!dragging) return;
    dragging = false;
    track.style.transition = 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)';
    if (curDx < -55 && state.officeZone < 2) {
      SoundFX.folderTabSlide();
      switchOfficeZone(state.officeZone + 1);
    } else if (curDx > 55 && state.officeZone > 0) {
      SoundFX.folderTabSlide();
      switchOfficeZone(state.officeZone - 1);
    } else {
      switchOfficeZone(state.officeZone);
    }
  }

  viewport.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  viewport.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
})();

// ==================== 左区专属：3D 水晶磁铁拖拽到日历打卡 + 撒花庆祝 + 拖出取消提醒 ====================
function openMagnetCalendarStage() {
  SoundFX.folderTabSlide();
  document.getElementById('magnet-calendar-overlay').classList.add('open');
  renderMagnetCalendarGrid();
}

function closeMagnetCalendarStage() {
  SoundFX.softReturnWood();
  document.getElementById('magnet-calendar-overlay').classList.remove('open');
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
  const dockLabel = document.getElementById('magnet-dock-label');
  const notice = document.getElementById('magnet-status-toast');

  if (isTodayChecked) {
    dockMagnet.classList.add('used-hidden');
    dockLabel.innerHTML = '磁铁已吸附在今日<br><span>误操作可从日历格拖出</span>';
    notice.textContent = '✓ 今日水晶磁铁已就位（拖出可取消今日记录）';
  } else {
    dockMagnet.classList.remove('used-hidden');
    dockMagnet.style.transform = 'translate(0px, 0px)';
    dockLabel.innerHTML = '今日水晶磁铁<br><span>按住拖向左侧日历</span>';
    notice.textContent = '拖动右侧水晶磁铁到今日格子完成打卡';
  }

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const grid = document.getElementById('magnet-cal-grid');
  let html = '';

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="m-cal-cell" style="opacity:0.3;"></div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    const key = `${year}-${mStr}-${dStr}`;
    const checked = state.checkInDates.includes(key);
    const isToday = d === todayDate;

    html += `
      <div class="m-cal-cell ${isToday ? 'today-slot' : ''}" id="${isToday ? 'magnet-today-cell' : ''}" data-date="${key}">
        <span>${d}</span>
        ${checked ? `<div class="snapped-mini-magnet" id="${isToday ? 'snapped-today-magnet' : ''}" title="按住拖出取消打卡"></div>` : ''}
      </div>
    `;
  }
  grid.innerHTML = html;

  if (isTodayChecked) {
    bindRemoveMagnetGesture();
  }
}

(function bindCrystalMagnetDragToCalendar() {
  const magnet = document.getElementById('crystal-magnet-piece');
  if (!magnet) return;

  let startX = 0, startY = 0, dragging = false;

  function onStart(e) {
    if (magnet.classList.contains('used-hidden')) return;
    dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
    magnet.style.animation = 'none';
    magnet.style.transition = 'none';
  }

  function onMove(e) {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const { dx, dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);
    magnet.style.transform = `translate(${dx}px, ${dy}px) scale(0.75)`;

    const boardCard = document.querySelector('.magnet-board-card');
    const todayCell = document.getElementById('magnet-today-cell');
    if (boardCard && todayCell) {
      const mRect = magnet.getBoundingClientRect();
      const bRect = boardCard.getBoundingClientRect();
      const mCx = mRect.left + mRect.width / 2;
      const mCy = mRect.top + mRect.height / 2;
      const isOver = mCx >= bRect.left && mCx <= bRect.right && mCy >= bRect.top && mCy <= bRect.bottom;
      todayCell.classList.toggle('drop-highlight', isOver);
    }
  }

  function onEnd() {
    if (!dragging) return;
    dragging = false;
    const boardCard = document.querySelector('.magnet-board-card');
    const todayCell = document.getElementById('magnet-today-cell');
    if (todayCell) todayCell.classList.remove('drop-highlight');

    let isOver = false;
    if (boardCard) {
      const mRect = magnet.getBoundingClientRect();
      const bRect = boardCard.getBoundingClientRect();
      const mCx = mRect.left + mRect.width / 2;
      const mCy = mRect.top + mRect.height / 2;
      isOver = mCx >= bRect.left && mCx <= bRect.right && mCy >= bRect.top && mCy <= bRect.bottom;
    }

    if (isOver) {
      const todayStr = getTodayStr();
      if (!state.checkInDates.includes(todayStr)) {
        state.checkInDates.push(todayStr);
      }
      state.coins += 10;
      updateCoinUI();
      saveProgress();
      renderMagnetCalendarGrid();
      triggerGrandCelebration('你把水晶磁铁吸附到了今日日历，打卡成功！金币 +10 🎉');
    } else {
      magnet.style.transition = 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
      magnet.style.transform = 'translate(0px, 0px)';
      setTimeout(() => { magnet.style.animation = ''; }, 360);
    }
  }

  magnet.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  magnet.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
})();

// 误操作把磁铁从日历上拖下来取消打卡 + 小小文字提醒
function bindRemoveMagnetGesture() {
  const mini = document.getElementById('snapped-today-magnet');
  if (!mini) return;

  let startX = 0, startY = 0, dragging = false;

  function onStart(e) {
    dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
  }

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
    if (Math.hypot(dx, dy) > 42) {
      SoundFX.softReturnWood();
      const todayStr = getTodayStr();
      state.checkInDates = state.checkInDates.filter(d => d !== todayStr);
      saveProgress();
      renderMagnetCalendarGrid();
      const notice = document.getElementById('magnet-status-toast');
      if (notice) notice.textContent = '↩️ 刚刚已将水晶磁铁从日历上取下，取消了今日标记';
      showToast('↩️ 已把水晶磁铁拿下来，取消了今日标记');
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

// ==================== 右区专属：电话留言上滑浮现 & 下滑关闭 + 宣言板 ====================
function openPhoneMessageSheet() {
  SoundFX.pagerChirp();
  const overlay = document.getElementById('phone-msg-overlay');
  const drawer = document.getElementById('phone-msg-sheet');
  overlay.classList.add('open');
  drawer.classList.remove('expanded');
  document.getElementById('phone-drawer-hint').textContent = '↑ 向上滑动展开电话留言 · 向下滑动关闭 ↓';
}

function closePhoneMessageSheet() {
  SoundFX.softReturnWood();
  document.getElementById('phone-msg-overlay').classList.remove('open');
  document.getElementById('phone-msg-sheet').classList.remove('expanded');
}

(function bindPhoneDrawerSwipe() {
  const drawer = document.getElementById('phone-msg-sheet');
  if (!drawer) return;

  let startX = 0, startY = 0, tracking = false;

  function onStart(e) {
    tracking = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
  }

  function onEnd(e) {
    if (!tracking) return;
    tracking = false;
    const pt = e.changedTouches ? e.changedTouches[0] : e;
    const { dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);

    if (dy < -32) {
      // 向上滑：展开并让留言清晰浮现（Frame 55 -> Frame 56）
      SoundFX.parchmentRustle();
      drawer.classList.add('expanded');
      document.getElementById('phone-drawer-hint').textContent = '↓ 向下滑动收起留言面板';
    } else if (dy > 38) {
      // 向下滑：如果已展开先收起，若已收起则直接关闭返回右区
      if (drawer.classList.contains('expanded')) {
        drawer.classList.remove('expanded');
        document.getElementById('phone-drawer-hint').textContent = '↑ 向上滑动展开电话留言 · 向下滑动关闭 ↓';
      } else {
        closePhoneMessageSheet();
      }
    }
  }

  drawer.addEventListener('touchstart', onStart, { passive: true });
  drawer.addEventListener('touchend', onEnd);
  drawer.addEventListener('mousedown', onStart);
  drawer.addEventListener('mouseup', onEnd);
})();

function openManifestoBoard() {
  SoundFX.parchmentRustle();
  const anchorEl = document.getElementById('xuanyan-anchor-line');
  if (anchorEl) {
    anchorEl.textContent = state.habitAnchor ? `我的打卡锚点：${state.habitAnchor}` : '';
  }
  document.getElementById('manifesto-board-overlay').classList.add('open');
}

function closeManifestoBoard() {
  SoundFX.softReturnWood();
  document.getElementById('manifesto-board-overlay').classList.remove('open');
}

// ==================== 中区打字机专属竖屏体验（滑轮分类 + type2~6 撕纸序列 + 闪烁印刷条） ====================
function openVerticalTypewriter() {
  goToScreen('screen-typing', 'anim-paper-unfold');
  renderTypingCategoryWheel();
  const input = document.getElementById('hidden-typing-input');
  input.value = '';
  renderTypewriterPaperText('');
  setTimeout(() => input.focus(), 220);
}

function renderTypingCategoryWheel() {
  const wheel = document.getElementById('vocab-category-wheel');
  if (!wheel) return;
  wheel.innerHTML = TYPING_CATEGORIES.map((cat, idx) => `
    <div class="wheel-cat-pill ${idx === state.typingCategoryIdx ? 'active' : ''}" onclick="selectTypingCategory(${idx})">
      <span>${cat.icon}</span>
      <span>${cat.label}</span>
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

// 播放撕掉旧纸张、装入新纸张的序列帧动画（type2 -> type3 -> type5 -> type6 -> typemachine -> type.png）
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
      if (step === 2) SoundFX.crispPaperTear(2);
      if (step === 4) SoundFX.thermalPrinterRoll();
    } else {
      clearInterval(timer);
      state.isTypewriterAnimating = false;
      state.typingIdx++;
      const input = document.getElementById('hidden-typing-input');
      input.value = '';
      renderTypewriterPaperText('');
      overlay.style.opacity = '1';
      input.focus();
    }
  }, 115);
}

function focusTypingInput() {
  const input = document.getElementById('hidden-typing-input');
  if (input) input.focus();
}

function blurTypingInput() {
  const input = document.getElementById('hidden-typing-input');
  if (input) input.blur();
}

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
  const item = getCurrentTypingItem();
  const target = item.en;

  if (val.length > 0) {
    const idx = val.length - 1;
    const isOk = idx < target.length && val[idx].toLowerCase() === target[idx].toLowerCase();
    SoundFX.mechKeySwitch(isOk);
  }

  const { allCorrect } = renderTypewriterPaperText(val);

  if (val.length >= target.length) {
    if (allCorrect) {
      state.coins += 5;
      updateCoinUI();
      saveProgress();
      showToast('⌨️ 敲击完成！自动撕下换下一张纸');
      setTimeout(() => triggerTearPaperAnimation(), 260);
    } else {
      showToast('❌ 有字母拼错啦，退格修改即可');
    }
  }
});

// ==================== 新手契约引导逻辑 ====================
function chooseTargetLang(lang, el) {
  SoundFX.softGearTick();
  state.targetLang = lang;
  document.querySelectorAll('.lang-option-btn').forEach(b => {
    b.classList.remove('selected');
    b.querySelector('.check-mark').textContent = '';
  });
  el.classList.add('selected');
  el.querySelector('.check-mark').textContent = '✓';
  applyLanguageData(lang);
  saveProgress();
}

function switchLangInSettings(lang) {
  SoundFX.softGearTick();
  state.targetLang = lang;
  ['en', 'ja', 'ko'].forEach(k => {
    document.getElementById('set-lang-' + k).classList.toggle('active', k === lang);
  });
  applyLanguageData(lang);
  saveProgress();
  showToast(`🌐 已切换为${langPresets[lang].name}`);
}

function applyLanguageData(lang) {
  const p = langPresets[lang];
  state.vocabItems = p.vocab.map(item => ({ ...item }));
  state.chatScenarios = p.chats.map(item => ({ ...item }));
  state.chatIdx = 0;
  const badge = document.getElementById('desk-lang-badge');
  if (badge) badge.textContent = `${p.name} · 设置`;
  renderChatScenario();
}

function advanceOnboardingBubble() {
  SoundFX.parchmentRustle();
  const box = document.getElementById('onboard-bubble-box');
  if (state.onboardStep === 0) {
    box.innerHTML = `比如：我给我自己绑定的是<br>每天在<span class="wavy-underline">早上刷牙</span><span class="highlight-yellow">之后的时间</span>`;
    state.onboardStep = 1;
  } else {
    goToScreen('screen-onboard-2', 'anim-paper-unfold');
    initSignaturePad();
  }
}

function initSignaturePad() {
  const canvas = document.getElementById('sig-canvas');
  const ctx = canvas.getContext('2d');
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * 2;
  canvas.height = rect.height * 2;
  ctx.scale(2, 2);
  ctx.strokeStyle = '#5C5854';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';

  let drawing = false;
  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    const isPortrait = window.innerHeight > window.innerWidth;
    if (isPortrait) {
      return {
        x: (touch.clientY - r.top) * (rect.width / r.height),
        y: (r.right - touch.clientX) * (rect.height / r.width)
      };
    }
    return { x: touch.clientX - r.left, y: touch.clientY - r.top };
  }
  function startDraw(e) {
    drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    if (!state.hasSigned) {
      SoundFX.feltMarkerSweep();
      state.hasSigned = true;
      document.getElementById('sig-hint').style.display = 'none';
      document.getElementById('sign-confirm-bubble').style.display = 'block';
      const btn = document.getElementById('to-envelope-btn');
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      const anchor = document.getElementById('habit-anchor-input').value.trim();
      if (anchor) state.habitAnchor = anchor;
    }
  }
  function moveDraw(e) {
    if (!drawing) return;
    e.preventDefault();
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  function endDraw() { drawing = false; }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', moveDraw);
  window.addEventListener('mouseup', endDraw);
  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove', moveDraw, { passive: false });
  canvas.addEventListener('touchend', endDraw);
}

(function setupEnvelopePress() {
  const area = document.getElementById('envelope-touch-area');
  const img = document.getElementById('envelope-img');
  const fill = document.getElementById('press-fill');
  const stamp = document.getElementById('wax-stamp-img');
  const bubble = document.getElementById('sealed-bubble');
  const caption = document.getElementById('press-caption');

  let progress = 8, timer = null, sealed = false;

  function startPress(e) {
    if (sealed) return;
    e.preventDefault();
    SoundFX.envelopeCrease();
    img.src = './assets/捏扁信封.png';
    img.style.transform = 'scale(0.93) rotate(-2deg)';
    timer = setInterval(() => {
      progress += 4;
      fill.style.width = Math.min(progress, 100) + '%';
      if (progress >= 100) {
        clearInterval(timer);
        sealed = true;
        SoundFX.brassWaxSeal();
        img.src = './assets/信封.png';
        img.style.transform = 'scale(1)';
        stamp.classList.add('stamped');
        caption.textContent = '契约已封印 ✓';
        bubble.style.display = 'block';
        state.hasOnboarded = true;
        saveProgress();
        setTimeout(() => enterBackOffice(1), 1300);
      }
    }, 45);
  }

  function cancelPress() {
    if (sealed) return;
    clearInterval(timer);
    img.src = './assets/信封.png';
    img.style.transform = 'scale(1)';
  }

  area.addEventListener('mousedown', startPress);
  window.addEventListener('mouseup', cancelPress);
  area.addEventListener('touchstart', startPress, { passive: false });
  window.addEventListener('touchend', cancelPress);
})();

function replayOnboarding() {
  SoundFX.parchmentRustle();
  state.onboardStep = 0;
  document.getElementById('onboard-bubble-box').innerHTML = '写一下你打算在做什么的时候<br>去后台办公室打卡学习语言';
  goToScreen('screen-lang-init', 'anim-paper-unfold');
}

// ==================== 大型撒花庆祝弹窗 ====================
let typewriterTimer = null;

function triggerGrandCelebration(msgText) {
  SoundFX.musicBoxChime();
  const modal = document.getElementById('celebration-modal');
  modal.classList.add('open');

  const layer = document.getElementById('confetti-layer');
  layer.innerHTML = '';
  const colors = ['#F7D3BA', '#C9DFF5', '#F8E59A', '#D4E4C8', '#E68A3E', '#F4A6C1'];
  for (let i = 0; i < 56; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDuration = (2.0 + Math.random() * 1.8) + 's';
    piece.style.animationDelay = (Math.random() * 0.4) + 's';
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
  }, 55);
}

function handleCelebrateStay() {
  SoundFX.softGearTick();
  document.getElementById('celebration-modal').classList.remove('open');
}

function handleCelebrateReturn() {
  SoundFX.softReturnWood();
  document.getElementById('celebration-modal').classList.remove('open');
}

// ==================== 寄邮件手工桌面（完整交互 + 中文文件名） ====================
const MAIL_TUTORIAL_KEY = 'memory_desk_mail_seen_v2';
let mailTutorialMode = !localStorage.getItem(MAIL_TUTORIAL_KEY);
let mailForceHelp = false;

function setMailHint(shortText, tutorialText) {
  const banner = document.getElementById('mail-step-banner');
  if (!banner) return;
  banner.textContent = (mailTutorialMode || mailForceHelp) ? (tutorialText || shortText) : shortText;
}

function toggleMailHelpGuide() {
  SoundFX.softGearTick();
  mailForceHelp = !mailForceHelp;
  const btn = document.getElementById('mail-help-toggle');
  if (btn) btn.classList.toggle('active', mailForceHelp);
  setMailHint('轻触出票机', '① 轻触出票机 → ② 下拉撕票 → ③ 看票 → ④ 开袋拖入 → ⑤ 贴邮票抹胶带');
}

function playFrameSequence(imgEl, frames, intervalMs = 85, onComplete) {
  let idx = 0;
  imgEl.src = frames[0];
  const timer = setInterval(() => {
    idx++;
    if (idx < frames.length) {
      imgEl.src = frames[idx];
    } else {
      clearInterval(timer);
      if (onComplete) onComplete();
    }
  }, intervalMs);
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

  const pool = state.vocabItems.length ? state.vocabItems : langPresets.en.vocab;
  state.currentMailItem = pool[state.mailIdx % pool.length];
  state.requiredStamp = STAMP_CATALOG[Math.floor(Math.random() * STAMP_CATALOG.length)];

  setMailHint('轻触出票机', '① 轻触左侧黄色出票机出票');
  document.getElementById('dispenser-anim-img').src = DISPENSE_AUTO_FRAMES[0];
  document.getElementById('tear-gesture-bar').style.display = 'none';
  document.getElementById('tear-gesture-fill').style.width = '0%';
  document.getElementById('desk-folded-ticket').style.display = 'none';
  document.getElementById('ticket-inspect-modal').classList.remove('open');

  const parked = document.getElementById('parked-ticket-mini');
  parked.style.display = 'none';
  parked.style.transform = 'translate(0px, 0px)';
  document.getElementById('drag-to-bag-cue').style.display = 'none';

  const bagBody = document.getElementById('paper-bag-body');
  bagBody.classList.remove('shipped-out', 'drop-target-hover');
  document.getElementById('paper-bag-img').src = './assets/袋子关.png';

  document.getElementById('applied-stamp-on-bag').style.display = 'none';
  document.getElementById('bag-tape-overlay').style.display = 'none';
  const bagGuide = document.getElementById('bag-gesture-guide');
  bagGuide.style.display = 'none';
  bagGuide.classList.remove('horizontal-mode');

  document.getElementById('stamps-grid').innerHTML = STAMP_CATALOG.map(s => `
    <div class="stamp-slot-btn" id="stamp-btn-${s.id}" onclick="handleSelectStamp('${s.id}')" title="${s.name}">
      <img src="${s.img}" alt="${s.name}" />
    </div>
  `).join('');
}

function handleDispenseTicket() {
  if (state.mailStep !== 'idle') return;
  SoundFX.thermalPrinterRoll();
  state.mailStep = 'dispensing';
  playFrameSequence(document.getElementById('dispenser-anim-img'), DISPENSE_AUTO_FRAMES, 80, () => {
    state.mailStep = 'ready_to_tear';
    state.lastTearFrame = 0;
    document.getElementById('tear-gesture-bar').style.display = 'flex';
    setMailHint('下拉撕票', '② 按住小票跟着光点往下拉撕断');
  });
}

(function bindTearTicketGesture() {
  const box = document.getElementById('dispenser-box');
  if (!box) return;
  let startX = 0, startY = 0, active = false;

  function onStart(e) {
    if (state.mailStep !== 'ready_to_tear') return;
    active = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
  }

  function onMove(e) {
    if (!active || state.mailStep !== 'ready_to_tear') return;
    const pt = e.touches ? e.touches[0] : e;
    const { dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);
    const progress = Math.max(0, Math.min(1, dy / 85));
    document.getElementById('tear-gesture-fill').style.width = (progress * 100) + '%';

    const frameIdx = Math.min(TEAR_SCRUB_FRAMES.length - 1, Math.floor(progress * TEAR_SCRUB_FRAMES.length));
    if (frameIdx !== state.lastTearFrame) {
      state.lastTearFrame = frameIdx;
      document.getElementById('dispenser-anim-img').src = TEAR_SCRUB_FRAMES[frameIdx];
      SoundFX.crispPaperTear(frameIdx);
    }

    if (progress >= 0.92) {
      active = false;
      SoundFX.brassWaxSeal();
      state.mailStep = 'torn_on_desk';
      document.getElementById('tear-gesture-bar').style.display = 'none';
      document.getElementById('dispenser-anim-img').src = DISPENSE_AUTO_FRAMES[0];
      document.getElementById('desk-folded-ticket').style.display = 'flex';
      setMailHint('查看小票', '③ 点击左下角小票查看指定邮票');
    }
  }

  function onEnd() {
    if (!active) return;
    active = false;
    if (state.mailStep === 'ready_to_tear') {
      state.lastTearFrame = 0;
      document.getElementById('dispenser-anim-img').src = TEAR_SCRUB_FRAMES[0];
      document.getElementById('tear-gesture-fill').style.width = '0%';
    }
  }

  box.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  box.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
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

function closeTicketModal() {
  document.getElementById('ticket-inspect-modal').classList.remove('open');
}

function moveTicketToLeftTray() {
  if (state.mailStep !== 'torn_on_desk') return;
  SoundFX.cardFlipAir();
  state.mailStep = 'parked_left';
  closeTicketModal();
  document.getElementById('desk-folded-ticket').style.display = 'none';
  const parked = document.getElementById('parked-ticket-mini');
  parked.style.display = 'flex';
  document.getElementById('parked-req').textContent = state.requiredStamp.short;
  setMailHint('打开纸袋', '④ 轻触中间牛皮纸袋打开袋口');
}

function handleLeftTrayTap() {
  if (state.mailStep === 'parked_left') showToast('先轻触中间牛皮纸袋打开袋口');
}

function handleCenterBagClick() {
  const bagImg = document.getElementById('paper-bag-img');
  if (state.mailStep === 'parked_left') {
    SoundFX.envelopeCrease();
    state.mailStep = 'ready_drag_to_bag';
    bagImg.src = SLIP_IN_FRAMES[0];
    document.getElementById('drag-to-bag-cue').style.display = 'flex';
    setMailHint('拖入纸袋', '⑤ 按住左下小票，向右拖拽到中间纸袋上');
  } else if (state.mailStep === 'ticket_slipped_in') {
    SoundFX.envelopeCrease();
    state.mailStep = 'bag_closed_ready_stamp';
    bagImg.src = './assets/袋子关.png';
    setMailHint(`贴「${state.requiredStamp.short}」票`, `⑧ 在右侧绿色盒子选「${state.requiredStamp.name}」贴上`);
  }
}

(function bindDragTicketToBagGesture() {
  const ticketEl = document.getElementById('parked-ticket-mini');
  const bagEl = document.getElementById('paper-bag-body');
  if (!ticketEl || !bagEl) return;

  let startX = 0, startY = 0, dragging = false;

  function onStart(e) {
    if (state.mailStep !== 'ready_drag_to_bag') return;
    dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
    ticketEl.style.transition = 'none';
    document.getElementById('drag-to-bag-cue').style.display = 'none';
  }

  function onMove(e) {
    if (!dragging || state.mailStep !== 'ready_drag_to_bag') return;
    const pt = e.touches ? e.touches[0] : e;
    const { dx, dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);
    ticketEl.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;

    const tRect = ticketEl.getBoundingClientRect();
    const bRect = bagEl.getBoundingClientRect();
    const tCx = tRect.left + tRect.width / 2;
    const tCy = tRect.top + tRect.height / 2;
    const isOver = tCx >= bRect.left && tCx <= bRect.right && tCy >= bRect.top && tCy <= bRect.bottom;
    bagEl.classList.toggle('drop-target-hover', isOver);
  }

  function onEnd() {
    if (!dragging) return;
    dragging = false;
    bagEl.classList.remove('drop-target-hover');
    const tRect = ticketEl.getBoundingClientRect();
    const bRect = bagEl.getBoundingClientRect();
    const tCx = tRect.left + tRect.width / 2;
    const tCy = tRect.top + tRect.height / 2;
    const isOver = tCx >= bRect.left && tCx <= bRect.right && tCy >= bRect.top && tCy <= bRect.bottom;

    if (isOver) {
      SoundFX.cardFlipAir();
      ticketEl.style.display = 'none';
      ticketEl.style.transform = 'translate(0px, 0px)';
      state.mailStep = 'bag_opened';
      state.lastSlipFrame = 1;
      document.getElementById('paper-bag-img').src = SLIP_IN_FRAMES[1];
      const guide = document.getElementById('bag-gesture-guide');
      guide.classList.remove('horizontal-mode');
      guide.style.display = 'flex';
      setMailHint('推进袋底', '⑥ 按住纸袋跟着光点往下推，把小票塞进袋底');
    } else {
      ticketEl.style.transition = 'transform 0.3s ease';
      ticketEl.style.transform = 'translate(0px, 0px)';
      document.getElementById('drag-to-bag-cue').style.display = 'flex';
    }
  }

  ticketEl.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  ticketEl.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
})();

(function bindBagInteractiveGestures() {
  const rig = document.getElementById('paper-bag-body');
  if (!rig) return;
  let startX = 0, startY = 0, active = false;

  function onStart(e) {
    if (state.mailStep !== 'bag_opened' && state.mailStep !== 'stamped_ready_tape') return;
    active = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
  }

  function onMove(e) {
    if (!active) return;
    const pt = e.touches ? e.touches[0] : e;
    const { dx, dy } = getStageDelta(startX, startY, pt.clientX, pt.clientY);

    if (state.mailStep === 'bag_opened') {
      const progress = Math.max(0, Math.min(1, dy / 85));
      document.getElementById('bag-gesture-fill').style.width = (25 + progress * 75) + '%';
      const frameIdx = Math.min(SLIP_IN_FRAMES.length - 1, 1 + Math.floor(progress * (SLIP_IN_FRAMES.length - 1)));
      if (frameIdx !== state.lastSlipFrame) {
        state.lastSlipFrame = frameIdx;
        document.getElementById('paper-bag-img').src = SLIP_IN_FRAMES[frameIdx];
        SoundFX.parchmentRustle();
      }
      if (progress >= 0.92) {
        active = false;
        SoundFX.cardFlipAir();
        state.mailStep = 'ticket_slipped_in';
        document.getElementById('bag-gesture-guide').style.display = 'none';
        document.getElementById('paper-bag-img').src = SLIP_IN_FRAMES[SLIP_IN_FRAMES.length - 1];
        setMailHint('闭合纸袋', '⑦ 再轻触一次中间纸袋，闭合袋口');
      }
    } else if (state.mailStep === 'stamped_ready_tape') {
      const progress = Math.max(0, Math.min(1, Math.abs(dx) / 85));
      document.getElementById('bag-gesture-fill').style.width = (progress * 100) + '%';
      document.getElementById('bag-tape-overlay').style.display = 'block';
      const frameIdx = Math.min(TAPE_FRAMES.length - 1, Math.floor(progress * TAPE_FRAMES.length));
      if (frameIdx !== state.lastTapeFrame) {
        state.lastTapeFrame = frameIdx;
        document.getElementById('bag-tape-img').src = TAPE_FRAMES[frameIdx];
        SoundFX.tapeGlideTick(frameIdx);
      }
      if (progress >= 0.92) {
        active = false;
        SoundFX.brassCoinChime();
        state.mailStep = 'shipping';
        document.getElementById('bag-gesture-guide').style.display = 'none';
        document.getElementById('bag-tape-img').src = TAPE_FRAMES[TAPE_FRAMES.length - 1];
        localStorage.setItem(MAIL_TUTORIAL_KEY, '1');
        mailTutorialMode = false;
        document.getElementById('paper-bag-body').classList.add('shipped-out');
        state.coins += 10;
        state.mailIdx++;
        updateCoinUI();
        saveProgress();
        setTimeout(() => {
          resetMailWorkbench();
          triggerGrandCelebration('邮件封口寄出成功！金币 +10 🎉');
        }, 560);
      }
    }
  }

  function onEnd() { active = false; }

  rig.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onEnd);
  rig.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
})();

function handleSelectStamp(stampId) {
  if (state.mailStep !== 'bag_closed_ready_stamp') {
    showToast('先闭合纸袋再贴邮票');
    return;
  }
  if (stampId !== state.requiredStamp.id) {
    SoundFX.mechKeySwitch(false);
    showToast(`需贴「${state.requiredStamp.name}」`);
    return;
  }
  SoundFX.brassWaxSeal();
  state.mailStep = 'stamped_ready_tape';
  state.lastTapeFrame = -1;
  document.getElementById('stamp-btn-' + stampId).classList.add('used');
  const applied = document.getElementById('applied-stamp-on-bag');
  document.getElementById('applied-stamp-img').src = state.requiredStamp.img;
  applied.style.display = 'block';
  const guide = document.getElementById('bag-gesture-guide');
  guide.classList.add('horizontal-mode');
  guide.style.display = 'flex';
  setMailHint('抹平胶带', '⑨ 按住封口跟着光点横向滑动，抹平胶带寄出');
}

// ==================== 前台咖啡馆对话逻辑 ====================
function openChatCardsWall() {
  goToScreen('screen-chat-wall', 'anim-paper-unfold');
  const carousel = document.getElementById('chat-cards-carousel');
  carousel.innerHTML = state.chatScenarios.map((c, idx) => `
    <div class="wall-chat-card" onclick="state.chatIdx=${idx}; goToScreen('screen-front-desk', 'anim-cafe-pan'); renderChatScenario();">
      <div class="wall-pink-tag">${c.partnerEn}</div>
      <div style="font-size:11.5px; color:#8A8782; margin-bottom:6px;">${c.partnerZh}</div>
      <div class="wall-yellow-tag">${c.savedReply}</div>
    </div>
  `).join('');
}

function renderChatScenario() {
  const cur = state.chatScenarios[state.chatIdx];
  if (!cur) return;
  document.getElementById('pink-prompt-bubble').textContent = cur.partnerEn;
  document.getElementById('sheet-partner-en').textContent = cur.partnerEn;
  document.getElementById('sheet-partner-zh').textContent = cur.partnerZh;
  document.getElementById('spoiler-saved-reply').textContent = cur.savedReply;
  const dotsBar = document.getElementById('chat-dots-bar');
  if (dotsBar) {
    dotsBar.innerHTML = state.chatScenarios.map((_, i) => `<span class="c-dot ${i === state.chatIdx ? 'active' : ''}"></span>`).join('');
  }
}

function switchChatScenario(dir) {
  state.chatIdx = (state.chatIdx + dir + state.chatScenarios.length) % state.chatScenarios.length;
  renderChatScenario();
}

function openReplyDrawer() {
  renderChatScenario();
  document.getElementById('user-draft-input').value = '';
  document.getElementById('spoiler-box').classList.remove('revealed');
  document.getElementById('drawer-backdrop').classList.add('open');
  document.getElementById('reply-sheet').classList.add('open');
}

function closeReplyDrawer() {
  document.getElementById('drawer-backdrop').classList.remove('open');
  document.getElementById('reply-sheet').classList.remove('open');
}

function submitPracticeReply() {
  const reply = document.getElementById('user-draft-input').value.trim();
  if (!reply) { showToast('先写下你的回复哦'); return; }
  SoundFX.musicBoxChime();
  state.coins += 5;
  updateCoinUI();
  saveProgress();
  closeReplyDrawer();
  showToast('💬 前台回复完成！金币 +5');
}

function copyPromptForPhoneAI() {
  const cur = state.chatScenarios[state.chatIdx];
  const draft = document.getElementById('user-draft-input').value.trim() || '（还没想好）';
  const promptText = `对方说：“${cur.partnerEn}”\n我想回复：“${draft}”\n请帮我润色自然口语回复并附简短解读。`;
  if (navigator.clipboard) navigator.clipboard.writeText(promptText).catch(() => {});
  showToast('📋 已复制，可粘贴问手机 AI');
}

function saveUpdatedReply() {
  const val = document.getElementById('new-saved-input').value.trim();
  if (!val) return;
  SoundFX.parchmentRustle();
  state.chatScenarios[state.chatIdx].savedReply = val;
  document.getElementById('spoiler-saved-reply').textContent = val;
  saveProgress();
  closeReplyDrawer();
  showToast('✅ 已保存参考回复');
}

function openNewDialogueModal() { document.getElementById('add-chat-modal').classList.add('open'); }
function closeNewDialogueModal() { document.getElementById('add-chat-modal').classList.remove('open'); }
function confirmAddDialogue() {
  const en = document.getElementById('new-partner-en').value.trim();
  const zh = document.getElementById('new-partner-zh').value.trim() || '自定义情景对话';
  const rep = document.getElementById('new-saved-reply-init').value.trim() || 'Sounds great!';
  if (!en) { showToast('请先输入对方发问'); return; }
  state.chatScenarios.unshift({ partnerEn: en, partnerZh: zh, savedReply: rep });
  state.chatIdx = 0;
  saveProgress();
  closeNewDialogueModal();
  goToScreen('screen-front-desk', 'anim-cafe-pan');
  renderChatScenario();
}

loadProgressAndBoot();
