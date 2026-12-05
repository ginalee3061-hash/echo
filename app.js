const STORAGE_KEY = 'memory_desk_save_v1';

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const langPresets = {
  en: {
    name: '英语',
    vocab: [
      { id: 1, type: '短句', en: "The fabric comes first", zh: "面料是第一位的", tag: "# 设计日常", status: "dormant" },
      { id: 2, type: '短句', en: "warm it up", zh: "稍微加热一下", tag: "# 便利店", status: "dormant" },
      { id: 3, type: '单词', en: "to go", zh: "打包带走", tag: "# 咖啡店", status: "dormant" },
      { id: 4, type: '长句', en: "browsing around", zh: "随便逛逛看看", tag: "# 逛街", status: "dormant" }
    ],
    chats: [
      {
        partnerEn: "Would you like your coffee for here or to go?",
        partnerZh: "请问您的咖啡是在这里喝还是带走？",
        savedReply: "To go, please. Thanks!（解读：to go 表示打包带走，礼貌加 please）"
      },
      {
        partnerEn: "How has your week been going so far?",
        partnerZh: "你这周到目前为止过得怎么样？",
        savedReply: "Pretty chill, just taking things one day at a time."
      },
      {
        partnerEn: "Can I help you find anything today?",
        partnerZh: "今天需要我帮您找点什么吗？",
        savedReply: "No thanks, I'm just browsing around for now."
      }
    ]
  },
  ja: {
    name: '日语',
    vocab: [
      { id: 11, type: '短句', en: "テイクアウトでお願いします", zh: "请帮我打包带走", tag: "# 咖啡店", status: "dormant" },
      { id: 12, type: '短句', en: "温めてもらえますか", zh: "能帮我加热一下吗", tag: "# 便利店", status: "dormant" },
      { id: 13, type: '长句', en: "自分のペースでいこう", zh: "按自己的节奏来吧", tag: "# 日常", status: "dormant" }
    ],
    chats: [
      {
        partnerEn: "店内でお召し上がりですか？",
        partnerZh: "请问是在店内用餐吗？",
        savedReply: "いいえ、テイクアウトでお願いします。（解读：テイクアウト＝外带）"
      },
      {
        partnerEn: "お弁当は温めますか？",
        partnerZh: "便当需要加热吗？",
        savedReply: "はい、温めてもらえますか？"
      }
    ]
  },
  ko: {
    name: '韩语',
    vocab: [
      { id: 21, type: '短句', en: "포장해서 갈게요", zh: "我打包带走", tag: "# 咖啡店", status: "dormant" },
      { id: 22, type: '短句', en: "천천히 해도 괜찮아요", zh: "慢慢来也没关系", tag: "# 鼓励短句", status: "dormant" },
      { id: 23, type: '单词', en: "따뜻하게", zh: "热一点地", tag: "# 点单", status: "dormant" }
    ],
    chats: [
      {
        partnerEn: "드시고 가세요, 아니면 포장해 드릴까요?",
        partnerZh: "请问在这里喝还是帮您打包？",
        savedReply: "포장해서 갈게요, 감사합니다!（解读：포장하다 意为打包）"
      }
    ]
  }
};

const state = {
  hasOnboarded: false,
  habitAnchor: '',
  targetLang: 'en',
  checkInDates: [],
  celebratedDate: '',
  tasksDoneToday: { typing: false, unbox: false, swipe: false },
  onboardStep: 0,
  hasSigned: false,
  currentCelebrateTask: null,
  typingSource: 'vocab',
  typingIdx: 0,
  boxIdx: 0,
  sealTapCount: 0,
  portraitReadMode: false,
  swipeIdx: 0,
  archiveTab: null,
  archiveFilter: 'all',
  vocabItems: langPresets.en.vocab.map(i => ({ ...i })),
  dramaItems: [
    { id: 101, scene: "在街角咖啡店点单", partner: "For here or to go?", mine: "To go, please.", status: "dormant" },
    { id: 102, scene: "逛店时婉拒店员推销", partner: "Looking for anything special?", mine: "I'm just browsing around.", status: "dormant" }
  ],
  chatScenarios: langPresets.en.chats.map(i => ({ ...i })),
  chatIdx: 0
};

function saveProgress() {
  try {
    const payload = {
      hasOnboarded: state.hasOnboarded,
      habitAnchor: state.habitAnchor,
      targetLang: state.targetLang,
      checkInDates: state.checkInDates,
      celebratedDate: state.celebratedDate,
      tasksDoneDate: getTodayStr(),
      tasksDoneToday: state.tasksDoneToday,
      vocabItems: state.vocabItems,
      dramaItems: state.dramaItems,
      chatScenarios: state.chatScenarios
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}
}

function loadProgressAndBoot() {
  const today = getTodayStr();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      state.hasOnboarded = !!saved.hasOnboarded;
      state.habitAnchor = saved.habitAnchor || '';
      state.targetLang = saved.targetLang || 'en';
      state.checkInDates = Array.isArray(saved.checkInDates) ? saved.checkInDates : [];
      state.celebratedDate = saved.celebratedDate || '';
      if (saved.tasksDoneDate === today && saved.tasksDoneToday) {
        state.tasksDoneToday = saved.tasksDoneToday;
      }
      if (Array.isArray(saved.vocabItems) && saved.vocabItems.length) {
        state.vocabItems = saved.vocabItems;
      }
      if (Array.isArray(saved.dramaItems) && saved.dramaItems.length) {
        state.dramaItems = saved.dramaItems;
      }
      if (Array.isArray(saved.chatScenarios) && saved.chatScenarios.length) {
        state.chatScenarios = saved.chatScenarios;
      }
    }
  } catch (e) {}

  const p = langPresets[state.targetLang] || langPresets.en;
  document.getElementById('desk-lang-badge').textContent = `${p.name} · 规则与设置`;
  ['en', 'ja', 'ko'].forEach(k => {
    const btn = document.getElementById('set-lang-' + k);
    if (btn) btn.classList.toggle('active', k === state.targetLang);
  });
  if (state.habitAnchor) {
    document.getElementById('desk-habit-pill').textContent = state.habitAnchor + ' · 契约';
  }

  const anyDoneToday = state.checkInDates.includes(today) ||
    state.tasksDoneToday.typing || state.tasksDoneToday.unbox || state.tasksDoneToday.swipe;
  if (anyDoneToday) {
    lightUpOrangeSwitchUI();
    ['typing', 'unbox', 'swipe'].forEach(k => {
      if (state.tasksDoneToday[k]) {
        const b = document.getElementById('badge-' + k);
        if (b) b.style.display = 'inline-block';
      }
    });
  }

  renderChatScenario();

  if (state.hasOnboarded) {
    goToScreen('screen-desk', '');
  } else {
    goToScreen('screen-lang-init', '');
  }
}

function lightUpOrangeSwitchUI() {
  const toggleImg = document.getElementById('task-toggle-img');
  const label = document.getElementById('task-status-label');
  if (toggleImg) toggleImg.src = './assets/橘色按钮.png';
  if (label) {
    label.textContent = '牛逼';
    label.classList.add('completed');
  }
}

function chooseTargetLang(lang, el) {
  SoundFX.gearClick();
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
  SoundFX.gearClick();
  state.targetLang = lang;
  ['en', 'ja', 'ko'].forEach(k => {
    document.getElementById('set-lang-' + k).classList.toggle('active', k === lang);
  });
  applyLanguageData(lang);
  saveProgress();
  showToast(`🌐 已切换为${langPresets[lang].name}学习库`);
}

function applyLanguageData(lang) {
  const p = langPresets[lang];
  state.vocabItems = p.vocab.map(item => ({ ...item }));
  state.chatScenarios = p.chats.map(item => ({ ...item }));
  state.typingIdx = 0;
  state.boxIdx = 0;
  state.chatIdx = 0;
  document.getElementById('desk-lang-badge').textContent = `${p.name} · 规则与设置`;
  renderChatScenario();
}

function goToScreen(id, animClass = 'anim-flip') {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active', 'anim-flip', 'anim-slide');
  });
  const target = document.getElementById(id);
  if (target) {
    target.classList.add('active');
    if (animClass) target.classList.add(animClass);
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('show');
  void t.offsetWidth;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

function advanceOnboardingBubble() {
  SoundFX.paperSlide();
  const box = document.getElementById('onboard-bubble-box');
  if (state.onboardStep === 0) {
    box.innerHTML = `比如：我给我自己绑定的是<br>每天在<span class="wavy-underline">早上刷牙</span><span class="highlight-yellow">之后的时间</span>`;
    box.style.animation = 'none';
    void box.offsetWidth;
    box.style.animation = 'bubblePopSpring 0.42s cubic-bezier(0.34, 1.56, 0.64, 1)';
    state.onboardStep = 1;
  } else {
    goToScreen('screen-onboard-2', 'anim-flip');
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
    return { x: touch.clientX - r.left, y: touch.clientY - r.top };
  }
  function startDraw(e) {
    drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    if (!state.hasSigned) {
      SoundFX.highlighterSweep();
      state.hasSigned = true;
      document.getElementById('sig-hint').style.display = 'none';
      document.getElementById('sign-confirm-bubble').style.display = 'block';
      const btn = document.getElementById('to-envelope-btn');
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      const anchor = document.getElementById('habit-anchor-input').value.trim();
      if (anchor) {
        state.habitAnchor = anchor;
        document.getElementById('desk-habit-pill').textContent = anchor + ' · 契约';
      }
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

  let progress = 8;
  let timer = null;
  let sealed = false;

  function startPress(e) {
    if (sealed) return;
    e.preventDefault();
    SoundFX.envelopeFold();
    img.src = './assets/捏扁信封.png';
    img.style.transform = 'scale(0.93) rotate(-2deg)';
    timer = setInterval(() => {
      progress += 4;
      fill.style.width = Math.min(progress, 100) + '%';
      if (progress >= 100) {
        clearInterval(timer);
        sealed = true;
        SoundFX.waxStamp();
        img.src = './assets/信封.png';
        img.style.transform = 'scale(1) rotate(0deg)';
        stamp.classList.add('stamped');
        caption.textContent = '契约已封印 ✓';
        bubble.style.display = 'block';
        setTimeout(() => goToScreen('screen-manifesto', 'anim-flip'), 1550);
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

function triggerManifestoHighlights() {
  SoundFX.highlighterSweep();
  const strokes = document.querySelectorAll('#screen-manifesto .hl-stroke');
  strokes.forEach(el => {
    const delay = parseInt(el.dataset.delay || '0', 10);
    el.classList.remove('active');
    setTimeout(() => el.classList.add('active'), delay);
  });
  const tip = document.getElementById('manifesto-tip');
  if (tip) tip.textContent = '✨ 重点宣言已高光标记';
}

function completeOnboardingAndGoDesk() {
  SoundFX.deskWoodKnock();
  const anchorInput = document.getElementById('habit-anchor-input');
  if (anchorInput && anchorInput.value.trim()) {
    state.habitAnchor = anchorInput.value.trim();
    document.getElementById('desk-habit-pill').textContent = state.habitAnchor + ' · 契约';
  }
  state.hasOnboarded = true;
  saveProgress();
  goToScreen('screen-desk', 'anim-flip');
}

function replayOnboarding() {
  SoundFX.paperSlide();
  state.onboardStep = 0;
  document.getElementById('onboard-bubble-box').innerHTML = '写一下你打算在做什么的时候<br>去打卡学习语言';
  goToScreen('screen-lang-init', 'anim-flip');
}

let typewriterTimer = null;

function handleTaskCompleted(taskKey) {
  const today = getTodayStr();
  state.tasksDoneToday[taskKey] = true;
  const badge = document.getElementById('badge-' + taskKey);
  if (badge) badge.style.display = 'inline-block';

  if (!state.checkInDates.includes(today)) {
    state.checkInDates.push(today);
  }
  lightUpOrangeSwitchUI();

  if (state.celebratedDate === today) {
    saveProgress();
    SoundFX.keyClick(true);
    if (taskKey === 'typing') {
      const input = document.getElementById('hidden-typing-input');
      input.value = '';
      renderLcdText('');
      input.focus();
      showToast('✓ 已完成，自动切换下一句');
    } else if (taskKey === 'unbox') {
      stayForMoreBoxes();
      showToast('✓ 已收好，下一箱已就位');
    } else if (taskKey === 'swipe') {
      showToast('✓ 已记录，继续滑动下一张');
    }
    return;
  }

  state.celebratedDate = today;
  state.currentCelebrateTask = taskKey;
  saveProgress();

  blurTypingInput();
  SoundFX.taskCelebration();
  const modal = document.getElementById('celebration-modal');
  modal.classList.add('open');

  const vid = document.getElementById('cat-celebrate-video');
  if (vid) {
    vid.currentTime = 0;
    vid.play().catch(() => {});
  }

  spawnConfettiBurst();

  const textEl = document.getElementById('celebrate-typewriter');
  const fullText = '已经完成任务啦，可以休息了！';
  textEl.textContent = '';
  clearInterval(typewriterTimer);
  let idx = 0;
  typewriterTimer = setInterval(() => {
    idx++;
    textEl.textContent = fullText.slice(0, idx);
    if (idx >= fullText.length) clearInterval(typewriterTimer);
  }, 75);
}

function spawnConfettiBurst() {
  const layer = document.getElementById('confetti-layer');
  layer.innerHTML = '';
  const colors = ['#F7D3BA', '#C9DFF5', '#F8E59A', '#D4E4C8', '#E68A3E', '#DFD1D0'];
  for (let i = 0; i < 42; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDuration = (2.2 + Math.random() * 1.8) + 's';
    piece.style.animationDelay = (Math.random() * 0.45) + 's';
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    layer.appendChild(piece);
  }
}

function handleCelebrateStay() {
  SoundFX.gearClick();
  document.getElementById('celebration-modal').classList.remove('open');
  if (state.currentCelebrateTask === 'typing') {
    const input = document.getElementById('hidden-typing-input');
    input.value = '';
    renderLcdText('');
    input.focus();
  } else if (state.currentCelebrateTask === 'unbox') {
    stayForMoreBoxes();
  }
}

function handleCelebrateReturn() {
  SoundFX.backPop();
  document.getElementById('celebration-modal').classList.remove('open');
  goToScreen('screen-tasks', 'anim-slide');
  setTimeout(() => {
    const toggleImg = document.getElementById('task-toggle-img');
    if (toggleImg) {
      toggleImg.classList.remove('switch-pop');
      void toggleImg.offsetWidth;
      toggleImg.classList.add('switch-pop');
    }
  }, 150);
}

function openCalendarReceipt() {
  SoundFX.printerBuzz();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayStr = getTodayStr();

  document.getElementById('receipt-month-label').textContent = `${year}年 ${month + 1}月`;
  document.getElementById('receipt-total-days').textContent = state.checkInDates.length;
  document.getElementById('receipt-today-status').textContent = state.checkInDates.includes(todayStr) ? '已打卡 ✓' : '待打卡';
  document.getElementById('receipt-habit-note').textContent = state.habitAnchor
    ? `契约锚点：${state.habitAnchor}`
    : '契约：哪怕憋出三个词也算成功';

  let streak = 0;
  const cursor = new Date(year, month, now.getDate());
  while (true) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    if (state.checkInDates.includes(`${y}-${m}-${d}`)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  document.getElementById('receipt-streak-days').textContent = streak;

  const firstDayWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const grid = document.getElementById('receipt-calendar-grid');
  let html = '';
  for (let i = 0; i < firstDayWeek; i++) {
    html += `<div></div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    const dateKey = `${year}-${mStr}-${dStr}`;
    const isChecked = state.checkInDates.includes(dateKey);
    const isToday = dateKey === todayStr;
    html += `<div class="cal-day-cell ${isChecked ? 'checked' : ''} ${isToday ? 'today' : ''}">${d}</div>`;
  }
  grid.innerHTML = html;

  document.getElementById('calendar-receipt-modal').classList.add('open');
}

function closeCalendarReceipt() {
  SoundFX.paperSlide();
  document.getElementById('calendar-receipt-modal').classList.remove('open');
}

function getActiveTypingPool() {
  if (state.typingSource === 'drama') {
    const list = state.dramaItems.map(d => d.mine).filter(Boolean);
    return list.length ? list : ["To go, please."];
  }
  const list = state.vocabItems.map(v => v.en).filter(Boolean);
  return list.length ? list : ["The fabric comes first."];
}

function toggleTypingSource() {
  state.typingSource = state.typingSource === 'vocab' ? 'drama' : 'vocab';
  state.typingIdx = 0;
  document.getElementById('typing-source-label').textContent =
    state.typingSource === 'vocab' ? '词库：短语单词' : '词库：情景对话';
  const input = document.getElementById('hidden-typing-input');
  input.value = '';
  renderLcdText('');
  input.focus();
  showToast(state.typingSource === 'vocab' ? '📚 已切换为练习「短语单词库」' : '🎭 已切换为练习「情景对话库」');
}

function startTypingGame() {
  goToScreen('screen-typing', 'anim-slide');
  const input = document.getElementById('hidden-typing-input');
  input.value = '';
  renderLcdText('');
  setTimeout(() => input.focus(), 200);
}

function focusTypingInput() {
  const input = document.getElementById('hidden-typing-input');
  input.focus();
  document.getElementById('screen-typing').classList.add('keyboard-open');
}

function blurTypingInput() {
  document.getElementById('hidden-typing-input').blur();
  const typingScreen = document.getElementById('screen-typing');
  if (typingScreen) typingScreen.classList.remove('keyboard-open');
}

if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', () => {
    const typingScreen = document.getElementById('screen-typing');
    if (!typingScreen || !typingScreen.classList.contains('active')) return;
    const fullH = window.innerHeight;
    const visH = window.visualViewport.height;
    if (visH < fullH * 0.78) {
      typingScreen.classList.add('keyboard-open');
    } else {
      typingScreen.classList.remove('keyboard-open');
    }
  });
}

function renderLcdText(typed) {
  const pool = getActiveTypingPool();
  const target = pool[state.typingIdx % pool.length];
  document.getElementById('typing-target-ref').textContent = target;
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
  return { target, allCorrect };
}

document.getElementById('hidden-typing-input').addEventListener('input', (e) => {
  const val = e.target.value;
  const pool = getActiveTypingPool();
  const target = pool[state.typingIdx % pool.length];
  document.getElementById('screen-typing').classList.add('keyboard-open');

  if (val.length > 0) {
    const idx = val.length - 1;
    const isOk = idx < target.length && val[idx].toLowerCase() === target[idx].toLowerCase();
    SoundFX.keyClick(isOk);
  }

  const { allCorrect } = renderLcdText(val);

  if (val.length >= target.length) {
    if (allCorrect) {
      state.typingIdx = (state.typingIdx + 1) % pool.length;
      setTimeout(() => handleTaskCompleted('typing'), 260);
    } else {
      showToast('❌ 有字母打错啦，按退格键修改正确才算通过哦');
    }
  }
});

function startUnboxGame() {
  goToScreen('screen-unbox', 'anim-flip');
  const intro = document.getElementById('unbox-intro');
  const mat = document.getElementById('cutting-mat-stage');
  intro.classList.remove('hidden');
  mat.classList.remove('active');
  resetCurrentBox();
}

function enterConveyorLine() {
  SoundFX.cardboardThud();
  document.getElementById('unbox-intro').classList.add('hidden');
  document.getElementById('cutting-mat-stage').classList.add('active');
}

function resetCurrentBox() {
  const pool = state.vocabItems.length ? state.vocabItems : langPresets.en.vocab;
  const item = pool[state.boxIdx % pool.length];
  document.getElementById('box-card-no').textContent = `BOX #0${(state.boxIdx % pool.length) + 1}`;
  document.getElementById('box-card-en').textContent = item.en;
  document.getElementById('box-card-zh').textContent = item.zh;
  document.getElementById('box-card-tag').textContent = item.tag;

  state.sealTapCount = 0;
  document.getElementById('seal-tap-zone').style.display = 'flex';
  document.getElementById('seal-tap-count').textContent = '封';
  document.getElementById('seal-tap-sub').textContent = '连点 3 下拆封';
  [1, 2, 3].forEach(n => document.getElementById('seal-dot-' + n).classList.remove('lit'));

  document.getElementById('box-top-img').style.transform = 'scale(1)';
  document.getElementById('unboxed-card-sheet').classList.remove('revealed');
}

function tapToUnsealBox() {
  state.sealTapCount++;
  SoundFX.sealSnap(state.sealTapCount);
  if (state.sealTapCount <= 3) {
    document.getElementById('seal-dot-' + state.sealTapCount).classList.add('lit');
    document.getElementById('seal-tap-count').textContent = `${state.sealTapCount}/3`;
  }
  if (state.sealTapCount >= 3) {
    SoundFX.paperSlide();
    setTimeout(() => {
      document.getElementById('seal-tap-zone').style.display = 'none';
      document.getElementById('box-top-img').style.transform = 'scale(1.07)';
      const card = document.getElementById('unboxed-card-sheet');
      card.classList.add('revealed');
      if (state.portraitReadMode) card.classList.add('portrait-read');
    }, 180);
  }
}

function toggleUnboxOrientation() {
  state.portraitReadMode = !state.portraitReadMode;
  const card = document.getElementById('unboxed-card-sheet');
  card.classList.toggle('portrait-read', state.portraitReadMode);
  document.getElementById('orient-hint-text').textContent = state.portraitReadMode
    ? '已切换为竖屏直读 · 点击恢复横屏'
    : '建议横持手机 · 点击切换阅读视角';
}

function onBoxReviewed() {
  handleTaskCompleted('unbox');
}

function stayForMoreBoxes() {
  const box = document.getElementById('conveyor-box');
  box.classList.add('slide-out');
  setTimeout(() => {
    state.boxIdx++;
    resetCurrentBox();
    box.classList.remove('slide-out');
  }, 420);
}

function startSwipeCards() {
  goToScreen('screen-swipe', 'anim-flip');
  renderSwipeCard();
}

function renderSwipeCard() {
  if (state.vocabItems.length === 0) return;
  const item = state.vocabItems[state.swipeIdx % state.vocabItems.length];
  document.getElementById('swipe-index').textContent = `0${(state.swipeIdx % state.vocabItems.length) + 1} / 0${state.vocabItems.length}`;
  document.getElementById('swipe-en').textContent = item.en;
  document.getElementById('swipe-zh').textContent = item.zh;
  document.getElementById('swipe-tag').textContent = item.tag;
  document.getElementById('swipe-stars').textContent = item.status === 'mastered' ? '★★★' : '★☆☆';
}

function handleSwipeChoice() {
  SoundFX.cardDeal();
  state.swipeIdx++;
  renderSwipeCard();
  handleTaskCompleted('swipe');
}

function openArchiveHub() {
  goToScreen('screen-archive', 'anim-flip');
  state.archiveTab = null;
  document.getElementById('tab-vocab').className = 'archive-tab-btn';
  document.getElementById('tab-drama').className = 'archive-tab-btn';
  document.getElementById('pencil-divider').classList.remove('visible');
  document.getElementById('archive-body').classList.remove('visible');
}

function selectArchiveTab(tab) {
  state.archiveTab = tab;
  const tVocab = document.getElementById('tab-vocab');
  const tDrama = document.getElementById('tab-drama');
  if (tab === 'vocab') {
    tVocab.className = 'archive-tab-btn enlarged';
    tDrama.className = 'archive-tab-btn shrunk';
  } else {
    tDrama.className = 'archive-tab-btn enlarged';
    tVocab.className = 'archive-tab-btn shrunk';
  }
  document.getElementById('pencil-divider').classList.add('visible');
  document.getElementById('archive-body').classList.add('visible');
  renderArchiveList();
}

function setArchiveFilter(filter, el) {
  SoundFX.gearClick();
  state.archiveFilter = filter;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderArchiveList();
}

function renderArchiveList() {
  const container = document.getElementById('archive-list-container');
  if (state.archiveTab === 'vocab') {
    const list = state.vocabItems.filter(i => state.archiveFilter === 'all' || i.status === state.archiveFilter);
    const masteredCnt = state.vocabItems.filter(i => i.status === 'mastered').length;
    const dormantCnt = state.vocabItems.filter(i => i.status === 'dormant').length;
    document.getElementById('archive-summary-line').textContent =
      `共 ${state.vocabItems.length} 条 · 能说 ${masteredCnt} · 待实战 ${dormantCnt}`;

    container.innerHTML = list.map((item, idx) => `
      <div class="index-card-item ${item.status === 'dormant' ? 'dormant' : ''}">
        <div class="card-top-row">
          <span>0${idx + 1}. ${item.type}</span>
          <button class="delete-card-btn" onclick="deleteArchiveItem('vocab', ${item.id})">删除 ×</button>
        </div>
        <div class="card-en">${item.en}</div>
        <div class="card-zh">${item.zh}</div>
        <div class="hang-tag-row">
          <span class="hang-tag">${item.tag}</span>
          <span class="status-seal ${item.status === 'mastered' ? 'seal-mastered' : 'seal-dormant'}">
            ${item.status === 'mastered' ? '● 随口能说' : 'Zz 待对话实战'}
          </span>
        </div>
      </div>
    `).join('');
  } else {
    const list = state.dramaItems.filter(i => state.archiveFilter === 'all' || i.status === state.archiveFilter);
    document.getElementById('archive-summary-line').textContent =
      `共 ${state.dramaItems.length} 段情景对话 · 黄色为你的专属台词`;

    container.innerHTML = list.map((item, idx) => `
      <div class="index-card-item ${item.status === 'dormant' ? 'dormant' : ''}">
        <div class="card-top-row">
          <span>SCENE 0${idx + 1} · ${item.scene}</span>
          <button class="delete-card-btn" onclick="deleteArchiveItem('drama', ${item.id})">删除 ×</button>
        </div>
        <div style="font-size:12.5px; color:#77746F; margin-bottom:6px;">对方：${item.partner}</div>
        <div class="card-en" style="font-size:13px;">
          我：<span class="highlight-yellow">${item.mine}</span>
        </div>
        <div class="hang-tag-row">
          <span class="hang-tag" style="background:#EAE8C9; color:#696A49;"># 情景剧本</span>
          <span class="status-seal ${item.status === 'mastered' ? 'seal-mastered' : 'seal-dormant'}">
            ${item.status === 'mastered' ? '● 实战已用过' : 'Zz 待对话实战'}
          </span>
        </div>
      </div>
    `).join('');
  }
}

function deleteArchiveItem(type, id) {
  SoundFX.backPop();
  if (type === 'vocab') {
    state.vocabItems = state.vocabItems.filter(i => i.id !== id);
  } else {
    state.dramaItems = state.dramaItems.filter(i => i.id !== id);
  }
  saveProgress();
  showToast('🗑️ 已从档案库移除');
  renderArchiveList();
}

function openAddArchiveModal() {
  const isVocab = state.archiveTab === 'vocab';
  document.getElementById('add-archive-title').textContent = isVocab ? '添加短句 / 长句 / 单词' : '添加情景对话剧本';
  document.getElementById('arc-input-1').placeholder = isVocab ? '输入要收藏的外文短句或长句...' : '输入场景标题（如：在药店买药）';
  document.getElementById('arc-input-2').placeholder = isVocab ? '输入中文意思...' : '输入对方发问（外文）';
  document.getElementById('arc-input-3').placeholder = isVocab ? '标签（如：# 常用短句）' : '输入你自己写下的回复句子';
  document.getElementById('arc-input-1').value = '';
  document.getElementById('arc-input-2').value = '';
  document.getElementById('arc-input-3').value = '';
  document.getElementById('add-archive-modal').classList.add('open');
}

function closeAddArchiveModal() {
  document.getElementById('add-archive-modal').classList.remove('open');
}

function confirmAddArchiveItem() {
  const v1 = document.getElementById('arc-input-1').value.trim();
  const v2 = document.getElementById('arc-input-2').value.trim();
  const v3 = document.getElementById('arc-input-3').value.trim();
  if (!v1) {
    showToast('请先填写内容哦');
    return;
  }
  SoundFX.paperSlide();
  if (state.archiveTab === 'vocab') {
    state.vocabItems.unshift({
      id: Date.now(),
      type: v1.length > 26 ? '长句' : '短句',
      en: v1,
      zh: v2 || '自定义收藏词句',
      tag: v3 || '# 自建收藏',
      status: 'dormant'
    });
  } else {
    state.dramaItems.unshift({
      id: Date.now(),
      scene: v1,
      partner: v2 || 'Partner prompt',
      mine: v3 || 'My custom response',
      status: 'dormant'
    });
  }
  saveProgress();
  closeAddArchiveModal();
  renderArchiveList();
  showToast('✅ 已添加并存档！去「聊看看」里用出来即可点亮熟练度');
}

function openChatCardsWall() {
  goToScreen('screen-chat-wall', 'anim-flip');
  const carousel = document.getElementById('chat-cards-carousel');
  const stack = document.getElementById('chat-cards-stack');
  document.getElementById('chat-wall-count').textContent = `${state.chatScenarios.length} 组对话`;

  carousel.innerHTML = state.chatScenarios.map((c, idx) => `
    <div class="wall-chat-card" onclick="jumpToChatScenario(${idx})">
      <div style="font-family:'Courier Prime',monospace; font-size:11px; color:var(--accent-blue); margin-bottom:10px;">
        CHAT #0${idx + 1} · 点击进入红椅子演练
      </div>
      <div class="wall-pink-tag">${c.partnerEn}</div>
      <div style="font-size:12px; color:#8A8782; margin-top:6px;">${c.partnerZh}</div>
      <div class="wall-yellow-tag">${c.savedReply}</div>
    </div>
  `).join('');

  stack.innerHTML = state.chatScenarios.map((c, idx) => `
    <div class="index-card-item" onclick="jumpToChatScenario(${idx})">
      <div class="card-top-row">
        <span>0${idx + 1}. 情景记录</span>
        <span>点击演练 →</span>
      </div>
      <div style="font-size:13px; color:#5A4B4B; font-weight:600;">问：${c.partnerEn}</div>
      <div style="font-size:12.5px; color:#6E5D38; margin-top:6px;">答：${c.savedReply}</div>
    </div>
  `).join('');
}

function jumpToChatScenario(idx) {
  SoundFX.chairCreak();
  state.chatIdx = idx;
  openChatPractice();
}

function openChatPractice() {
  goToScreen('screen-chat-practice', 'anim-flip');
  renderChatScenario();
}

function renderChatScenario() {
  const cur = state.chatScenarios[state.chatIdx];
  const pinkBubble = document.getElementById('pink-prompt-bubble');
  pinkBubble.textContent = cur.partnerEn;
  pinkBubble.classList.remove('pop-swap');
  void pinkBubble.offsetWidth;
  pinkBubble.classList.add('pop-swap');

  document.getElementById('sheet-partner-en').textContent = cur.partnerEn;
  document.getElementById('sheet-partner-zh').textContent = cur.partnerZh;
  document.getElementById('spoiler-saved-reply').textContent = cur.savedReply;

  const dotsBar = document.getElementById('chat-dots-bar');
  if (dotsBar) {
    dotsBar.innerHTML = state.chatScenarios.map((_, i) =>
      `<span class="c-dot ${i === state.chatIdx ? 'active' : ''}"></span>`
    ).join('');
  }
}

function switchChatScenario(dir) {
  state.chatIdx = (state.chatIdx + dir + state.chatScenarios.length) % state.chatScenarios.length;
  renderChatScenario();
}

(function setupChatStageSwipe() {
  const stage = document.getElementById('chat-swipe-stage');
  if (!stage) return;
  let startX = null;

  stage.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  stage.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const diff = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(diff) > 42) {
      SoundFX.cardDeal();
      switchChatScenario(diff < 0 ? 1 : -1);
    }
  });
})();

function openReplyDrawer() {
  renderChatScenario();
  document.getElementById('user-draft-input').value = '';
  document.getElementById('new-saved-input').value = '';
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
  if (!reply) {
    showToast('先写下你的回复再检测哦');
    return;
  }

  const lowerReply = reply.toLowerCase();
  const matchedWords = [];

  state.vocabItems.forEach(item => {
    const targetPhrase = item.en.toLowerCase().replace(/[.,!?。！？]/g, '').trim();
    if (targetPhrase && lowerReply.includes(targetPhrase)) {
      item.status = 'mastered';
      matchedWords.push(item.en);
    }
  });

  state.dramaItems.forEach(item => {
    const targetLine = item.mine.toLowerCase().replace(/[.,!?。！？]/g, '').trim();
    if (targetLine && lowerReply.includes(targetLine)) {
      item.status = 'mastered';
      matchedWords.push(item.mine);
    }
  });

  saveProgress();

  if (matchedWords.length > 0) {
    SoundFX.taskCelebration();
    showToast(`🌟 实战命中收藏词句「${matchedWords[0]}」！熟练度已点亮`);
  } else {
    SoundFX.gearClick();
    showToast('💬 已记录本次回复（试着用上收藏库里的词句即可增加熟练度）');
  }
}

function copyPromptForPhoneAI() {
  const cur = state.chatScenarios[state.chatIdx];
  const draft = document.getElementById('user-draft-input').value.trim() || '（还没想好怎么表达）';
  const promptText = `对方说：“${cur.partnerEn}”\n我想回复：“${draft}”\n请帮我润色 1~2 句最自然地道、符合口语习惯的回复，并附带简短中文解读。`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(promptText).catch(() => {});
  }
  showToast('📋 已复制对话上下文，可直接粘贴给手机 AI');
}

function saveUpdatedReply() {
  const val = document.getElementById('new-saved-input').value.trim();
  if (!val) {
    showToast('请在下方框里输入润色后的标准回复与解读再保存');
    return;
  }
  SoundFX.paperSlide();
  state.chatScenarios[state.chatIdx].savedReply = val;
  document.getElementById('spoiler-saved-reply').textContent = val;
  saveProgress();
  closeReplyDrawer();
  showToast('✅ 标准回复与解读已存入折叠参考卡并存档');
}

function openNewDialogueModal() {
  document.getElementById('add-chat-modal').classList.add('open');
}
function closeNewDialogueModal() {
  document.getElementById('add-chat-modal').classList.remove('open');
}
function confirmAddDialogue() {
  const en = document.getElementById('new-partner-en').value.trim();
  const zh = document.getElementById('new-partner-zh').value.trim() || '自定义情景对话';
  const rep = document.getElementById('new-saved-reply-init').value.trim() || 'Sounds great!';
  if (!en) {
    showToast('请先输入对方的发问哦');
    return;
  }
  SoundFX.paperSlide();
  state.chatScenarios.unshift({ partnerEn: en, partnerZh: zh, savedReply: rep });
  state.chatIdx = 0;
  document.getElementById('new-partner-en').value = '';
  document.getElementById('new-partner-zh').value = '';
  document.getElementById('new-saved-reply-init').value = '';
  saveProgress();
  closeNewDialogueModal();
  openChatPractice();
  showToast('✅ 已添加到情景对聊椅并存档');
}

loadProgressAndBoot();
