/**
 * 轻量级无依赖物理音效与触感振动合成器
 * 无需外部 mp3 文件，兼容 iOS / Android / 桌面浏览器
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

  // 1. 轻触按键音（柔和木质点击）
  function softTap() {
    vibrate(10);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(240, c.currentTime + 0.045);
    gain.gain.setValueAtTime(0.08, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.05);
  }

  // 2. 纸张翻动/卡片抽出声（白噪声低通滤波模拟）
  function paperFlip() {
    vibrate(14);
    const c = getCtx();
    if (!c) return;
    const bufferSize = c.sampleRate * 0.12;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, c.currentTime);
    filter.Q.value = 1.2;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.14, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start();
  }

  // 3. 机械掌机打字键声（清脆微触反馈）
  function keyClick(isCorrect = true) {
    vibrate(isCorrect ? 8 : [20, 30, 20]);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = isCorrect ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(isCorrect ? 780 : 190, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(isCorrect ? 360 : 110, c.currentTime + 0.035);
    gain.gain.setValueAtTime(0.09, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.04);
  }

  // 4. 火漆盖章厚重落印声 + 双重震动
  function waxStamp() {
    vibrate([35, 45, 60]);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(52, c.currentTime + 0.18);
    gain.gain.setValueAtTime(0.28, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.2);
  }

  // 5. 撕胶带连续微震与摩擦声
  function tapeTearStep() {
    vibrate(6);
    const c = getCtx();
    if (!c) return;
    const bufferSize = c.sampleRate * 0.035;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2400, c.currentTime);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.06, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.035);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start();
  }

  // 6. 任务点亮橘色开关的温暖和弦 + 庆祝震动
  function taskSuccess() {
    vibrate([25, 40, 45]);
    const c = getCtx();
    if (!c) return;
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
    notes.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const startTime = c.currentTime + idx * 0.065;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.09, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  }

  // 7. 打印机吐小票节奏音
  function printerTick() {
    vibrate([12, 25, 12, 25, 18]);
    softTap();
  }

  return {
    softTap,
    paperFlip,
    keyClick,
    waxStamp,
    tapeTearStep,
    taskSuccess,
    printerTick
  };
})();