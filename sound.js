/**
 * 高级 ASMR 物理声学合成引擎（多层滤波共振 + 柔和包络 + 独立场景音色，告别廉价电子蜂鸣）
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

  // 生成带自然衰减包络的粉红/白噪声缓冲
  function createNoiseBuffer(c, duration, shape = 'decay') {
    const len = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // 粉红噪声滤波，听感温润不刺耳
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      const pink = (b0 + b1 + b2 + white * 0.1848) * 0.22;
      const t = i / len;
      const env = shape === 'bell' ? Math.sin(t * Math.PI) : Math.pow(1 - t, 1.8);
      data[i] = pink * env;
    }
    return buf;
  }

  // 1. 钢笔划过纸张（用于语言卡片与引导推进）
  function inkPenStroke() {
    vibrate(9);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.14, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, c.currentTime);
    filter.Q.value = 3.2;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.16, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.14);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 2. 马克笔高光涂抹（温润宽频沙沙声）
  function feltMarkerSweep() {
    vibrate([10, 18, 10]);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.28, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450, c.currentTime);
    filter.frequency.linearRampToValueAtTime(2150, c.currentTime + 0.28);
    filter.Q.value = 1.8;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.18, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.28);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 3. 厚牛皮纸信封折叠沙响
  function envelopeCrease() {
    vibrate(14);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.19, 'decay');
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, c.currentTime);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.24, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.19);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 4. 黄铜火漆印章重压盖章（低频木质共鸣 + 金属余韵）
  function brassWaxSeal() {
    vibrate([32, 40, 58]);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(42, c.currentTime + 0.24);
    gain.gain.setValueAtTime(0.32, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.26);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.26);
  }

  // 5. 橡木书桌轻叩（进入书桌首页）
  function oakDeskKnock() {
    vibrate(14);
    const c = getCtx();
    if (!c) return;
    [195, 310].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, c.currentTime + 0.08);
      gain.gain.setValueAtTime(idx === 0 ? 0.18 : 0.07, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.09);
    });
  }

  // 6. 档案夹标签抽拉滑出（进入档案库）
  function folderTabSlide() {
    vibrate([8, 14, 8]);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.22, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(850, c.currentTime);
    filter.frequency.linearRampToValueAtTime(1400, c.currentTime + 0.22);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.18, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.22);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 7. 骨瓷咖啡杯轻碰杯碟（进入咖啡角）
  function porcelainClink() {
    vibrate([8, 22, 8]);
    const c = getCtx();
    if (!c) return;
    [1760, 2637, 3520].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + i * 0.015;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.06 / (i + 1), t0);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.28);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  // 8. 复古电脑开机暖音（进入微任务列表）
  function crtWarmHum() {
    vibrate(14);
    const c = getCtx();
    if (!c) return;
    [261.63, 392.0].forEach((freq) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, c.currentTime);
      gain.gain.setValueAtTime(0.001, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, c.currentTime + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.26);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.28);
    });
  }

  // 9. 热敏打印机走纸棘轮声（打印打卡日历 / 出票机）
  function thermalPrinterRoll() {
    vibrate([10, 18, 10, 18, 14]);
    const c = getCtx();
    if (!c) return;
    for (let i = 0; i < 4; i++) {
      const t0 = c.currentTime + i * 0.048;
      const src = c.createBufferSource();
      src.buffer = createNoiseBuffer(c, 0.032, 'decay');
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1650 + i * 120, t0);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.14, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.032);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(t0);
    }
  }

  // 10. 手势撕纸纤维断裂声（随下拉进度升高张力）
  function crispPaperTear(step = 0) {
    vibrate(14);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.09, 'decay');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850 + step * 480, c.currentTime);
    filter.Q.value = 2.6;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.22, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.09);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 11. 手势抹平胶带粘合声
  function tapeGlideTick(step = 0) {
    vibrate(11);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.085, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100 + step * 350, c.currentTime);
    filter.Q.value = 2.2;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.16, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.085);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 12. 机械键盘轴体清脆段落声（打字游戏）
  function mechKeySwitch(isCorrect = true) {
    vibrate(isCorrect ? 7 : [18, 24, 18]);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.025, 'decay');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isCorrect ? 2300 : 750, c.currentTime);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.16, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.025);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 13. 牌堆洗牌扇形展开声（进入随便滑）
  function deckShuffleFan() {
    vibrate([8, 12, 8, 12, 8]);
    const c = getCtx();
    if (!c) return;
    for (let i = 0; i < 5; i++) {
      const t0 = c.currentTime + i * 0.028;
      const src = c.createBufferSource();
      src.buffer = createNoiseBuffer(c, 0.035, 'decay');
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500 + i * 220, t0);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.035);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(t0);
    }
  }

  // 14. 单张卡片破空飞走声（随便滑切牌）
  function cardFlipAir() {
    vibrate(9);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.13, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, c.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2200, c.currentTime + 0.13);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.14, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.13);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // 15. 黄铜金币清脆落袋声
  function brassCoinChime() {
    vibrate([10, 20, 14]);
    const c = getCtx();
    if (!c) return;
    [1318.5, 1975.5].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + i * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.08, t0);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.28);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  // 16. 音乐盒柔美和弦（任务完成庆祝）
  function musicBoxChime() {
    vibrate([20, 30, 30, 30, 50]);
    const c = getCtx();
    if (!c) return;
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.08, t0);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.48);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.5);
    });
  }

  function pagerChirp() {
    vibrate([12, 24, 12]);
    const c = getCtx();
    if (!c) return;
    [784, 1046.5].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + i * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.06, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.13);
    });
  }

  function matDropThud() { oakDeskKnock(); }
  function bistroChairSlide() { folderTabSlide(); }
  function parchmentRustle() { envelopeCrease(); }
  function softGearTick() {
    vibrate(7);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, c.currentTime);
    gain.gain.setValueAtTime(0.05, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.04);
  }
  function softReturnWood() {
    vibrate(9);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, c.currentTime + 0.07);
    gain.gain.setValueAtTime(0.08, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.08);
  }

  return {
    inkPenStroke,
    feltMarkerSweep,
    envelopeCrease,
    brassWaxSeal,
    oakDeskKnock,
    folderTabSlide,
    porcelainClink,
    crtWarmHum,
    thermalPrinterRoll,
    crispPaperTear,
    tapeGlideTick,
    mechKeySwitch,
    deckShuffleFan,
    cardFlipAir,
    brassCoinChime,
    musicBoxChime,
    pagerChirp,
    matDropThud,
    bistroChairSlide,
    parchmentRustle,
    softGearTick,
    softReturnWood
  };
})();
