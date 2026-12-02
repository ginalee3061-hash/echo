/**
 * 多样化物理质感音效 + 手机马达振动引擎（每个组件独立音色，绝不重复）
 */
const SoundFX = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  // 1. 铅笔划过纸面高光声（沙沙带通滤波）
  function highlighterSweep() {
    vibrate([12, 20, 12]);
    const c = getCtx();
    if (!c) return;
    const dur = 0.26;
    const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, c.currentTime);
    filter.frequency.linearRampToValueAtTime(2800, c.currentTime + dur);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.14, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 2. 手绘箭头轻快拨弦声
  function arrowDraw() {
    vibrate(10);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(620, c.currentTime + 0.09);
    gain.gain.setValueAtTime(0.1, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.1);
  }

  // 3. 信封折纸沙沙声
  function envelopeFold() {
    vibrate(15);
    const c = getCtx();
    if (!c) return;
    const dur = 0.16;
    const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.4));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, c.currentTime);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.18, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 4. 火漆盖章厚重落印声
  function waxStamp() {
    vibrate([35, 45, 65]);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(48, c.currentTime + 0.22);
    gain.gain.setValueAtTime(0.3, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.24);
  }

  // 5. 书桌木头轻敲声
  function deskWoodKnock() {
    vibrate(14);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(115, c.currentTime + 0.07);
    gain.gain.setValueAtTime(0.16, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.08);
  }

  // 6. 咖啡杯陶瓷清脆叮咚声
  function ceramicClink() {
    vibrate([8, 25, 8]);
    const c = getCtx();
    if (!c) return;
    [1320, 1980].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + i * 0.04;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.07, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.17);
    });
  }

  // 7. 笔记本电脑开机唤醒和弦
  function laptopBoot() {
    vibrate(16);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, c.currentTime + 0.14);
    gain.gain.setValueAtTime(0.09, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.16);
  }

  // 8. 文件夹翻动摩擦声
  function folderRustle() {
    vibrate([10, 15, 10]);
    envelopeFold();
  }

  // 9. 打印机点阵走纸声
  function printerBuzz() {
    vibrate([12, 20, 12, 20, 16]);
    const c = getCtx();
    if (!c) return;
    [0, 0.055, 0.11].forEach(offset => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(680, c.currentTime + offset);
      gain.gain.setValueAtTime(0.04, c.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + offset + 0.03);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(c.currentTime + offset);
      osc.stop(c.currentTime + offset + 0.035);
    });
  }

  // 10. 机械掌机开机哔声
  function pagerPowerOn() {
    vibrate([15, 30, 15]);
    const c = getCtx();
    if (!c) return;
    [880, 1174].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'square';
      const t0 = c.currentTime + i * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.05, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.06);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.065);
    });
  }

  // 11. 机械按键清脆反馈
  function keyClick(isCorrect = true) {
    vibrate(isCorrect ? 8 : [22, 28, 22]);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = isCorrect ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(isCorrect ? 820 : 185, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(isCorrect ? 390 : 105, c.currentTime + 0.035);
    gain.gain.setValueAtTime(0.08, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.04);
  }

  // 12. 纸箱沉稳落地声 & 拆封扣咔哒声
  function cardboardThud() {
    vibrate(20);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(62, c.currentTime + 0.12);
    gain.gain.setValueAtTime(0.2, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.13);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.13);
  }

  function sealSnap(step) {
    vibrate(14);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 + step * 140, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, c.currentTime + 0.05);
    gain.gain.setValueAtTime(0.11, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.055);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.06);
  }

  // 13. 卡片洗牌切换声
  function cardDeal() {
    vibrate(9);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(560, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, c.currentTime + 0.055);
    gain.gain.setValueAtTime(0.08, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.06);
  }

  // 14. 塑料椅子轻挪与气泡弹出声
  function chairCreak() {
    vibrate(12);
    cardDeal();
  }

  function paperSlide() {
    vibrate(11);
    envelopeFold();
  }

  function gearClick() {
    vibrate(8);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, c.currentTime);
    gain.gain.setValueAtTime(0.06, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.032);
  }

  function backPop() {
    vibrate(9);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(260, c.currentTime + 0.06);
    gain.gain.setValueAtTime(0.08, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.065);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.065);
  }

  // 15. 猫咪庆祝欢快四音符琶音 + 庆祝震动
  function taskCelebration() {
    vibrate([25, 35, 35, 35, 60]);
    const c = getCtx();
    if (!c) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      const t0 = c.currentTime + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.34);
    });
  }

  return {
    highlighterSweep,
    arrowDraw,
    envelopeFold,
    waxStamp,
    deskWoodKnock,
    ceramicClink,
    laptopBoot,
    folderRustle,
    printerBuzz,
    pagerPowerOn,
    keyClick,
    cardboardThud,
    sealSnap,
    cardDeal,
    chairCreak,
    paperSlide,
    gearClick,
    backPop,
    taskCelebration
  };
})();
