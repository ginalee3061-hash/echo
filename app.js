const langPresets = {
  en: {
    name: '英语',
    typing: ["The fabric comes first.", "Let's go somewhere.", "Small steps still count."],
    boxes: [
      { no: "BOX #01", en: "The fabric comes first. It decides the shape.", zh: "面料是第一位的，它决定了形状。", tag: "# 常用短句" },
      { no: "BOX #02", en: "I'd like an iced oat latte, less ice please.", zh: "我想要一杯冰燕麦拿铁，少冰谢谢。", tag: "# 咖啡店" }
    ],
    vocab: [
      { id: 1, type: '短句', en: "The fabric comes first. It decides the shape.", zh: "面料是第一位的，它决定了形状。", tag: "# 设计日常", status: "mastered" },
      { id: 2, type: '短句', en: "Could you warm it up for me?", zh: "能帮我稍微加热一下吗？", tag: "# 便利店", status: "mastered" },
      { id: 3, type: '单词', en: "serendipity", zh: "不期而遇的美好巧合", tag: "# 词汇本", status: "dormant" },
      { id: 4, type: '长句', en: "I'm just browsing around for now, thank you.", zh: "我先随便逛逛看看，谢谢你。", tag: "# 逛街", status: "dormant" }
    ],
    chats: [
      { partnerEn: "Would you like your coffee for here or to go?", partnerZh: "请问您的咖啡是在这里喝还是带走？", savedReply: "To go, please. Thanks!" },
      { partnerEn: "How has your week been going so far?", partnerZh: "你这周到目前为止过得怎么样？", savedReply: "Pretty chill, just taking things one day at a time." }
    ]
  },
  ja: {
    name: '日语',
    typing: ["ここで食べていきます。", "また今度ゆっくり話そう。", "少しだけで大丈夫です。"],
    boxes: [
      { no: "BOX #01", en: "テイクアウトでお願いします。", zh: "请帮我打包带走。", tag: "# 咖啡店" },
      { no: "BOX #02", en: "無理しないで、自分のペースでいこう。", zh: "别太勉强，按自己的节奏来吧。", tag: "# 鼓励短句" }
    ],
    vocab: [
      { id: 11, type: '短句', en: "テイクアウトでお願いします。", zh: "请帮我打包带走。", tag: "# 咖啡店", status: "mastered" },
      { id: 12, type: '长句', en: "今日はちょっと疲れたので、早めに帰ります。", zh: "今天有点累了，所以早点回去。", tag: "# 日常", status: "dormant" }
    ],
    chats: [
      { partnerEn: "店内でお召し上がりですか？", partnerZh: "请问是在店内用餐吗？", savedReply: "いいえ、持ち帰りでお願いします。" }
    ]
  },
  ko: {
    name: '韩语',
    typing: ["아이스 아메리카노 한 잔 주세요.", "천천히 해도 괜찮아요.", "오늘 날씨 진짜 좋다."],
    boxes: [
      { no: "BOX #01", en: "포장해서 갈게요, 감사합니다.", zh: "我打包带走，谢谢。", tag: "# 咖啡店" },
      { no: "BOX #02", en: "작은 시작이라도 꾸준히 하는 게 중요해.", zh: "哪怕是很小的开始，坚持下去也很重要。", tag: "# 打卡长句" }
    ],
    vocab: [
      { id: 21, type: '短句', en: "포장해서 갈게요.", zh: "我打包带走。", tag: "# 咖啡店", status: "mastered" },
      { id: 22, type: '长句', en: "생각보다 훨씬 재미있어서 시간 가는 줄 몰랐어요.", zh: "比想象中有趣得多，都不知道时间过去了。", tag: "# 聊天长句", status: "dormant" }
    ],
    chats: [
      { partnerEn: "드시고 가세요, 아니면 포장해 드릴까요?", partnerZh: "请问在这里喝还是帮您打包？", savedReply: "포장해 주세요!" }
    ]
  }
};

const state = {
  targetLang: 'en',
  onboardStep: 0,
  hasSigned: false,
  tasksDone: { typing: false, unbox: false, swipe: false },
  typingSentences: [...langPresets.en.typing],
  typingIdx: 0,
  unboxBoxes: [...langPresets.en.boxes],
  boxIdx: 0,
  portraitReadMode: false,
  swipeIdx: 0,
  archiveTab: null,
  archiveFilter: 'all',
  vocabItems: [...langPresets.en.vocab],
  dramaItems: [
    { id: 101, scene: "在街角咖啡店点单", partner: "For here or to go?", mine: "To go, please. And could I get a sleeve?", status: "mastered" },
    { id: 102, scene: "和朋友约周末见面时间", partner: "Does Saturday afternoon work for you?", mine: "Saturday works great! Let's meet around 3.", status: "dormant" }
  ],
  chatScenarios: [...langPresets.en.chats],
  chatIdx: 0
};

function chooseTargetLang(lang, el) {
  SoundFX.softTap();
  state.targetLang = lang;
  document.querySelectorAll('.lang-option-btn').forEach(b => {
    b.classList.remove('selected');
    b.querySelector('.check-mark').textContent = '';
  });
  el.classList.add('selected');
  el.querySelector('.check-mark').textContent = '✓';
  applyLanguageData(lang);
}

function switchLangInSettings(lang) {
  SoundFX.softTap();
  state.targetLang = lang;
  ['en', 'ja', 'ko'].forEach(k => {
    document.getElementById('set-lang-' + k).classList.toggle('active', k === lang);
  });
  applyLanguageData(lang);
  showToast(`🌐 已切换为${langPresets[lang].name}学习库`);
}

function applyLanguageData(lang) {
  const p = langPresets[lang];
  state.typingSentences = [...p.typing];
  state.typingIdx = 0;
  state.unboxBoxes = [...p.boxes];
  state.boxIdx = 0;
  state.vocabItems = [...p.vocab];
  state.chatScenarios = [...p.chats];
  state.chatIdx = 0;
  document.getElementById('desk-lang-badge').textContent = `${p.name} · Active Recall 规则`;
  renderChatScenario();
}

function goToScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

// 1. 引导气泡（缓慢溶解）
function advanceOnboardingBubble() {
  SoundFX.paperFlip();
  const box = document.getElementById('onboard-bubble-box');
  if (state.onboardStep === 0) {
    box.style.opacity = '0';
    setTimeout(() => {
      box.innerHTML = `比如：我给我自己绑定的是<br>每天在<span class="wavy-underline">早上刷牙</span><span class="highlight-yellow">之后的时间</span>`;
      box.style.opacity = '1';
      state.onboardStep = 1;
    }, 420);
  } else {
    goToScreen('screen-onboard-2');
    initSignaturePad();
  }
}

// 2. 手写签名板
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
      SoundFX.paperFlip();
      state.hasSigned = true;
      document.getElementById('sig-hint').style.opacity = '0';
      document.getElementById('sign-confirm-bubble').style.opacity = '1';
      const btn = document.getElementById('to-envelope-btn');
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      const anchor = document.getElementById('habit-anchor-input').value.trim();
      if (anchor) document.getElementById('desk-habit-pill').textContent = anchor + ' · 契约';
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

// 3. 长按封印信封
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
    SoundFX.softTap();
    img.src = './assets/捏扁信封.png';
    img.style.transform = 'scale(0.95)';
    timer = setInterval(() => {
      progress += 4;
      fill.style.width = Math.min(progress, 100) + '%';
      if (progress % 16 === 0) SoundFX.tapeTearStep();
      if (progress >= 100) {
        clearInterval(timer);
        sealed = true;
        SoundFX.waxStamp();
        img.src = './assets/信封.png';
        img.style.transform = 'scale(1)';
        stamp.classList.add('stamped');
        caption.textContent = '契约已封印 ✓';
        bubble.style.opacity = '1';
        setTimeout(() => goToScreen('screen-manifesto'), 1550);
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

// 4. 点亮橘色开关返回
function finishAndReturn(taskKey) {
  document.getElementById('typing-done-overlay').classList.remove('open');
  document.getElementById('unbox-done-overlay').classList.remove('open');
  state.tasksDone[taskKey] = true;
  document.getElementById('badge-' + taskKey).style.display = 'inline-block';
  goToScreen('screen-tasks');

  setTimeout(() => {
    SoundFX.taskSuccess();
    const toggleImg = document.getElementById('task-toggle-img');
    const label = document.getElementById('task-status-label');
    toggleImg.src = './assets/橘色按钮.png';
    label.textContent = '牛逼';
    label.classList.add('completed');
  }, 350);
}

// 5. 绿屏掌机打字
function startTypingGame() {
  goToScreen('screen-typing');
  const rig = document.getElementById('pager-camera-rig');
  const slip = document.getElementById('typing-tag-slip');
  const input = document.getElementById('hidden-typing-input');

  document.getElementById('typing-done-overlay').classList.remove('open');
  rig.classList.remove('zoomed');
  slip.classList.remove('slid-in');
  input.value = '';
  renderLcdText('');

  setTimeout(() => {
    SoundFX.paperFlip();
    rig.classList.add('zoomed');
    slip.classList.add('slid-in');
    input.focus();
  }, 260);
}

function stayForMoreTyping() {
  document.getElementById('typing-done-overlay').classList.remove('open');
  const input = document.getElementById('hidden-typing-input');
  input.value = '';
  renderLcdText('');
  input.focus();
}

function focusTypingInput() {
  document.getElementById('hidden-typing-input').focus();
}

function renderLcdText(typed) {
  const target = state.typingSentences[state.typingIdx];
  document.getElementById('typing-target-ref').textContent = target;
  const area = document.getElementById('lcd-render-area');
  let html = '';
  for (let i = 0; i < target.length; i++) {
    if (i < typed.length) {
      const ok = typed[i].toLowerCase() === target[i].toLowerCase();
      html += `<span class="${ok ? 'char-typed' : 'char-wrong'}">${target[i]}</span>`;
    } else {
      html += `<span class="char-pending">${target[i]}</span>`;
    }
  }
  area.innerHTML = html;
  document.getElementById('typing-progress-num').textContent = `${Math.min(typed.length, target.length)}/${target.length}`;
}

document.getElementById('hidden-typing-input').addEventListener('input', (e) => {
  const val = e.target.value;
  const target = state.typingSentences[state.typingIdx];
  if (val.length > 0) {
    const idx = val.length - 1;
    const isOk = idx < target.length && val[idx].toLowerCase() === target[idx].toLowerCase();
    SoundFX.keyClick(isOk);
  }
  renderLcdText(val);
  if (val.length >= target.length) {
    state.typingIdx = (state.typingIdx + 1) % state.typingSentences.length;
    setTimeout(() => {
      SoundFX.taskSuccess();
      document.getElementById('typing-done-overlay').classList.add('open');
    }, 450);
  }
});

// 6. 横屏流水线拆箱
function startUnboxGame() {
  goToScreen('screen-unbox');
  const intro = document.getElementById('unbox-intro');
  const mat = document.getElementById('cutting-mat-stage');
  document.getElementById('unbox-done-overlay').classList.remove('open');
  intro.classList.remove('transitioning');
  mat.classList.remove('active');
  resetCurrentBox();

  setTimeout(() => {
    SoundFX.paperFlip();
    intro.classList.add('transitioning');
    mat.classList.add('active');
  }, 650);
}

function resetCurrentBox() {
  const item = state.unboxBoxes[state.boxIdx];
  document.getElementById('box-card-no').textContent = item.no;
  document.getElementById('box-card-en').textContent = item.en;
  document.getElementById('box-card-zh').textContent = item.zh;
  document.getElementById('box-card-tag').textContent = item.tag;

  document.getElementById('tape-peeled-progress').style.height = '0%';
  document.getElementById('tape-strip-zone').style.display = 'flex';
  document.getElementById('box-top-img').style.opacity = '1';
  document.getElementById('box-top-img').style.transform = 'scale(1)';
  document.getElementById('unboxed-card-sheet').classList.remove('revealed');
}

(function setupTapePeel() {
  const zone = document.getElementById('tape-strip-zone');
  const fill = document.getElementById('tape-peeled-progress');
  let startY = null;
  let lastTick = 0;

  function onStart(e) {
    const t = e.touches ? e.touches[0] : e;
    startY = t.clientY;
  }
  function onMove(e) {
    if (startY === null) return;
    const t = e.touches ? e.touches[0] : e;
    const delta = Math.max(0, t.clientY - startY);
    const pct = Math.min(100, (delta / 210) * 100);
    fill.style.height = pct + '%';

    if (pct - lastTick >= 12) {
      lastTick = pct;
      SoundFX.tapeTearStep();
    }

    if (pct >= 88) {
      startY = null;
      lastTick = 0;
      SoundFX.paperFlip();
      zone.style.display = 'none';
      document.getElementById('box-top-img').style.opacity = '0.28';
      document.getElementById('box-top-img').style.transform = 'scale(1.06)';
      const card = document.getElementById('unboxed-card-sheet');
      card.classList.add('revealed');
      if (state.portraitReadMode) card.classList.add('portrait-read');
    }
  }
  function onEnd() { startY = null; lastTick = 0; }

  zone.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
  zone.addEventListener('touchstart', onStart, { passive: true });
  zone.addEventListener('touchmove', onMove, { passive: true });
  zone.addEventListener('touchend', onEnd);
})();

function toggleUnboxOrientation() {
  state.portraitReadMode = !state.portraitReadMode;
  const card = document.getElementById('unboxed-card-sheet');
  card.classList.toggle('portrait-read', state.portraitReadMode);
  document.getElementById('orient-hint-text').textContent = state.portraitReadMode
    ? '已切换为竖屏直读 · 点击恢复横屏'
    : '建议横持手机 · 点击切换阅读视角';
}

function onBoxReviewed() {
  SoundFX.taskSuccess();
  document.getElementById('unbox-done-overlay').classList.add('open');
}

function stayForMoreBoxes() {
  document.getElementById('unbox-done-overlay').classList.remove('open');
  const box = document.getElementById('conveyor-box');
  box.classList.add('slide-out');
  setTimeout(() => {
    state.boxIdx = (state.boxIdx + 1) % state.unboxBoxes.length;
    resetCurrentBox();
    box.classList.remove('slide-out');
  }, 520);
}

// 7. 随便滑卡片复习
function startSwipeCards() {
  goToScreen('screen-swipe');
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

function handleSwipeChoice(remembered) {
  SoundFX.paperFlip();
  state.swipeIdx++;
  renderSwipeCard();
  finishAndReturn('swipe');
}

// 8. 双档案库
function openArchiveHub() {
  goToScreen('screen-archive');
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
  SoundFX.softTap();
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
      `共 ${state.vocabItems.length} 条 · 能说 ${masteredCnt} · 沉睡 ${dormantCnt}`;

    container.innerHTML = list.map((item, idx) => `
      <div class="index-card-item ${item.status === 'dormant' ? 'dormant' : ''}" onclick="wakeUpCard(${item.id})">
        <div class="card-top-row">
          <span>0${idx + 1}. ${item.type}</span>
          <button class="delete-card-btn" onclick="event.stopPropagation(); deleteArchiveItem('vocab', ${item.id})">删除 ×</button>
        </div>
        <div class="card-en">${item.en}</div>
        <div class="card-zh">${item.zh}</div>
        <div class="hang-tag-row">
          <span class="hang-tag">${item.tag}</span>
          <span class="status-seal ${item.status === 'mastered' ? 'seal-mastered' : 'seal-dormant'}">
            ${item.status === 'mastered' ? '● 随口能说' : 'Zz 几乎没唤醒'}
          </span>
        </div>
      </div>
    `).join('');
  } else {
    const list = state.dramaItems.filter(i => state.archiveFilter === 'all' || i.status === state.archiveFilter);
    document.getElementById('archive-summary-line').textContent =
      `共 ${state.dramaItems.length} 段情景对话 · 黄色为你的专属台词`;

    container.innerHTML = list.map((item, idx) => `
      <div class="index-card-item ${item.status === 'dormant' ? 'dormant' : ''}" onclick="wakeUpDrama(${item.id})">
        <div class="card-top-row">
          <span>SCENE 0${idx + 1} · ${item.scene}</span>
          <button class="delete-card-btn" onclick="event.stopPropagation(); deleteArchiveItem('drama', ${item.id})">删除 ×</button>
        </div>
        <div style="font-size:12.5px; color:#77746F; margin-bottom:6px;">对方：${item.partner}</div>
        <div class="card-en" style="font-size:13px;">
          我：<span class="highlight-yellow">${item.mine}</span>
        </div>
        <div class="hang-tag-row">
          <span class="hang-tag" style="background:#EAE8C9; color:#696A49;"># 情景剧本</span>
          <span class="status-seal ${item.status === 'mastered' ? 'seal-mastered' : 'seal-dormant'}">
            ${item.status === 'mastered' ? '● 演练熟练' : 'Zz 待唤醒演练'}
          </span>
        </div>
      </div>
    `).join('');
  }
}

function deleteArchiveItem(type, id) {
  SoundFX.softTap();
  if (type === 'vocab') {
    state.vocabItems = state.vocabItems.filter(i => i.id !== id);
  } else {
    state.dramaItems = state.dramaItems.filter(i => i.id !== id);
  }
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
  SoundFX.paperFlip();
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
  closeAddArchiveModal();
  renderArchiveList();
  showToast('✅ 已加入档案库（初始为待唤醒状态）');
}

function wakeUpCard(id) {
  const target = state.vocabItems.find(i => i.id === id);
  if (target && target.status === 'dormant') {
    SoundFX.taskSuccess();
    target.status = 'mastered';
    showToast('🖋️ Active Recall 唤醒成功！墨迹已加深');
    renderArchiveList();
  }
}

function wakeUpDrama(id) {
  const target = state.dramaItems.find(i => i.id === id);
  if (target && target.status === 'dormant') {
    SoundFX.taskSuccess();
    target.status = 'mastered';
    showToast('🖋️ 情景剧本已唤醒！');
    renderArchiveList();
  }
}

// 9. 咖啡角与情景对聊
function renderChatScenario() {
  const cur = state.chatScenarios[state.chatIdx];
  document.getElementById('pink-prompt-bubble').textContent = cur.partnerEn;
  document.getElementById('sheet-partner-en').textContent = cur.partnerEn;
  document.getElementById('sheet-partner-zh').textContent = cur.partnerZh;
  document.getElementById('spoiler-saved-reply').textContent = cur.savedReply;
  document.getElementById('yellow-btn-preview').textContent = '点击组织你的回复…';
}

function switchChatScenario(dir) {
  state.chatIdx = (state.chatIdx + dir + state.chatScenarios.length) % state.chatScenarios.length;
  renderChatScenario();
}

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

function copyPromptForPhoneAI() {
  const cur = state.chatScenarios[state.chatIdx];
  const draft = document.getElementById('user-draft-input').value.trim() || '（还没想好怎么表达）';
  const promptText = `对方说：“${cur.partnerEn}”\n我想回复：“${draft}”\n请帮我润色 1~2 句最自然地道、符合口语习惯的回复。`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(promptText).catch(() => {});
  }
  showToast('📋 已复制对话上下文，可直接粘贴给手机 AI');
}

function saveUpdatedReply() {
  const val = document.getElementById('new-saved-input').value.trim() || document.getElementById('user-draft-input').value.trim();
  if (!val) {
    showToast('先输入一句回复再保存哦');
    return;
  }
  SoundFX.taskSuccess();
  state.chatScenarios[state.chatIdx].savedReply = val;
  document.getElementById('yellow-btn-preview').textContent = val;
  closeReplyDrawer();
  showToast('✅ 新回复已存入防剧透参考卡');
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
  SoundFX.paperFlip();
  state.chatScenarios.unshift({ partnerEn: en, partnerZh: zh, savedReply: rep });
  state.chatIdx = 0;
  document.getElementById('new-partner-en').value = '';
  document.getElementById('new-partner-zh').value = '';
  document.getElementById('new-saved-reply-init').value = '';
  closeNewDialogueModal();
  renderChatScenario();
  goToScreen('screen-chat-practice');
  showToast('✅ 已添加到情景对聊椅');
}