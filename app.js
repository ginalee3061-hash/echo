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
  targetLang: 'en',
  onboardStep: 0,
  hasSigned: false,
  tasksDone: { typing: false, unbox: false, swipe: false },
  typingSource: 'vocab', // 'vocab' 或 'drama'
  typingIdx: 0,
  boxIdx: 0,
  sealTapCount: 0,
  portraitReadMode: false,
  swipeIdx: 0,
  archiveTab: null,
  archiveFilter: 'all',
  vocabItems: [...langPresets.en.vocab],
  dramaItems: [
    { id: 101, scene: "在街角咖啡店点单", partner: "For here or to go?", mine: "To go, please.", status: "dormant" },
    { id: 102, scene: "逛店时婉拒店员推销", partner: "Looking for anything special?", mine: "I'm just browsing around.", status: "dormant" }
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
  state.vocabItems = p.vocab.map(item => ({ ...item }));
  state.chatScenarios = p.chats.map(item => ({ ...item }));
  state.typingIdx = 0;
  state.boxIdx = 0;
  state.chatIdx = 0;
  document.getElementById('desk-lang-badge').textContent = `${p.name} · 规则与设置`;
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
  t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

// 1. 引导气泡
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
  blurTypingInput();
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

// 5. 绿屏掌机打字（支持切换短语库/情景对话库 + 手机键盘自适应可视区 + 严格逐字校验）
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
  const input = document.getElementById('hidden-typing-input');
  input.focus();
}

function blurTypingInput() {
  document.getElementById('hidden-typing-input').blur();
  const stage = document.getElementById('typing-viewport-stage');
  if (stage) stage.style.transform = 'scale(1)';
}

// 监听手机虚拟键盘弹起，自动压缩调整打字舞台，保证绿屏完整露出在键盘上方
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', () => {
    const typingScreen = document.getElementById('screen-typing');
    const stage = document.getElementById('typing-viewport-stage');
    if (!typingScreen || !typingScreen.classList.contains('active')) return;

    const fullH = window.innerHeight;
    const visH = window.visualViewport.height;
    if (visH < fullH * 0.78) {
      const ratio = Math.max(0.56, (visH / fullH) * 0.94);
      stage.style.transform = `scale(${ratio})`;
    } else {
      stage.style.transform = 'scale(1)';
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

  if (val.length > 0) {
    const idx = val.length - 1;
    const isOk = idx < target.length && val[idx].toLowerCase() === target[idx].toLowerCase();
    SoundFX.keyClick(isOk);
  }

  const { allCorrect } = renderLcdText(val);

  // 严格校验：只有长度一致且每一个字符都打对，才算通关！乱打不给过
  if (val.length >= target.length) {
    if (allCorrect) {
      blurTypingInput();
      state.typingIdx = (state.typingIdx + 1) % pool.length;
      setTimeout(() => {
        SoundFX.taskSuccess();
        document.getElementById('typing-done-overlay').classList.add('open');
      }, 360);
    } else {
      showToast('❌ 有字母打错啦，按退格键修改正确才算通过哦');
    }
  }
});

// 6. 整理箱子（先点纸箱才进流水线 + 连点 3 下拆封扣，防误触浏览器返回）
function startUnboxGame() {
  goToScreen('screen-unbox');
  const intro = document.getElementById('unbox-intro');
  const mat = document.getElementById('cutting-mat-stage');
  document.getElementById('unbox-done-overlay').classList.remove('open');
  intro.classList.remove('transitioning');
  mat.classList.remove('active');
  resetCurrentBox();
}

function enterConveyorLine() {
  SoundFX.paperFlip();
  const intro = document.getElementById('unbox-intro');
  const mat = document.getElementById('cutting-mat-stage');
  intro.classList.add('transitioning');
  mat.classList.add('active');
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

  document.getElementById('box-top-img').style.opacity = '1';
  document.getElementById('box-top-img').style.transform = 'scale(1)';
  document.getElementById('unboxed-card-sheet').classList.remove('revealed');
}

function tapToUnsealBox() {
  state.sealTapCount++;
  SoundFX.keyClick(true);
  if (state.sealTapCount <= 3) {
    document.getElementById('seal-dot-' + state.sealTapCount).classList.add('lit');
    document.getElementById('seal-tap-count').textContent = `${state.sealTapCount}/3`;
  }
  if (state.sealTapCount >= 3) {
    SoundFX.paperFlip();
    setTimeout(() => {
      document.getElementById('seal-tap-zone').style.display = 'none';
      document.getElementById('box-top-img').style.opacity = '0.26';
      document.getElementById('box-top-img').style.transform = 'scale(1.06)';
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
  SoundFX.taskSuccess();
  document.getElementById('unbox-done-overlay').classList.add('open');
}

function stayForMoreBoxes() {
  document.getElementById('unbox-done-overlay').classList.remove('open');
  const box = document.getElementById('conveyor-box');
  box.classList.add('slide-out');
  setTimeout(() => {
    state.boxIdx++;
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

function handleSwipeChoice() {
  SoundFX.paperFlip();
  state.swipeIdx++;
  renderSwipeCard();
  finishAndReturn('swipe');
}

// 8. 双档案库（只展示状态，需在「聊看看」实战匹配才加分）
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
  showToast('✅ 已添加！去「聊看看」里用出来即可点亮熟练度');
}

// 9. 「查看聊天」多卡片滑动总览界面
function openChatCardsWall() {
  goToScreen('screen-chat-wall');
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
  SoundFX.paperFlip();
  state.chatIdx = idx;
  openChatPractice();
}

// 10. 「聊看看」红椅子对聊（黄色气泡保持空白 + 滑动切换 + 实战匹配加分）
function openChatPractice() {
  goToScreen('screen-chat-practice');
  renderChatScenario();
}

function renderChatScenario() {
  const cur = state.chatScenarios[state.chatIdx];
  document.getElementById('pink-prompt-bubble').textContent = cur.partnerEn;
  document.getElementById('sheet-partner-en').textContent = cur.partnerEn;
  document.getElementById('sheet-partner-zh').textContent = cur.partnerZh;
  document.getElementById('spoiler-saved-reply').textContent = cur.savedReply;

  // 渲染顶部圆点指示器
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

// 手机端左右滑动切换「聊看看」场景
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
      SoundFX.paperFlip();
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

// 核心实战计分：检测用户在对话回复中是否主动使用到了档案库里收藏的词句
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

  if (matchedWords.length > 0) {
    SoundFX.taskSuccess();
    showToast(`🌟 实战命中收藏词句「${matchedWords[0]}」！熟练度已点亮`);
  } else {
    SoundFX.softTap();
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
  SoundFX.taskSuccess();
  // 只存入防剧透参考卡，绝不填入外面的黄色气泡
  state.chatScenarios[state.chatIdx].savedReply = val;
  document.getElementById('spoiler-saved-reply').textContent = val;
  closeReplyDrawer();
  showToast('✅ 标准回复与解读已存入折叠参考卡（黄色气泡保持空白）');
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
  openChatPractice();
  showToast('✅ 已添加到情景对聊椅');
}
