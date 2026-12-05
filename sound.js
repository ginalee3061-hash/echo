/**
 * 手绘语言记忆盒 · 物理声学与触感反馈引擎 (sound.js)
 * 特点：
 * 1. crispPaperTear / parchmentRustle / envelopeCrease 已换为温润轻柔的听感，彻底去掉刺耳撕裂噪音与吵闹折叠声；
 * 2. 支持随时填入你自己的 .mp3 / .wav 音频路径（MP3_MAP），找不到或未填写时自动走温润合成音。
 */
const SoundFX = (() => {
  let ctx = null;

  // 如果你想把某一步换成自己的录音，把 null 改成 './assets/你的文件名.mp3' 即可
  const MP3_MAP = {
    tear: null,     // 撕票时想用自己的录音可改成 './assets/tear.mp3'
    rustle: null,   // 翻票/推纸袋时想用自己的录音可改成 './assets/rustle.mp3'
    crease: null    // 开合纸袋时想用自己的录音可改成 './assets/crease.mp3'
  };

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

  function playMp3OrFallback(mp3Path, fallbackFn, rate = 1.0) {
    if (!mp3Path) {
      if (fallbackFn) fallbackFn();
      return;
    }
    try {
      const audio = new Audio(mp3Path);
      audio.playbackRate = rate;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (fallbackFn) fallbackFn();
        });
      }
    } catch (_) {
      if (fallbackFn) fallbackFn();
    }
  }

  function createNoiseBuffer(c, duration, shape = 'decay') {
    const len = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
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

  // 撕票步进声（新方案：轻巧清透的微升音，不刺耳）
  function synthPaperTear(step = 0) {
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    const baseFreq = 480 + step * 80;
    osc.frequency.setValueAtTime(baseFreq, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, c.currentTime + 0.05);
    gain.gain.setValueAtTime(0.07, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.055);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.06);
  }

  function crispPaperTear(step = 0) {
    vibrate(10);
    playMp3OrFallback(MP3_MAP.tear, () => synthPaperTear(step), 1 + step * 0.05);
  }

  // 翻票 / 推纸袋 / 纸张提示音（新方案：极轻柔的“嗒”一声）
  function synthParchmentRustle() {
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(260, c.currentTime + 0.045);
    gain.gain.setValueAtTime(0.06, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.055);
  }

  function parchmentRustle() {
    vibrate(8);
    playMp3OrFallback(MP3_MAP.rustle, synthParchmentRustle);
  }

  // 开合纸袋 / 折叠声（新方案：低沉轻柔的“咚”一下，音量克制不吵）
  function synthEnvelopeCrease() {
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(90, c.currentTime + 0.07);
    gain.gain.setValueAtTime(0.08, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.075);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.08);
  }

  function envelopeCrease() {
    vibrate(10);
    playMp3OrFallback(MP3_MAP.crease, synthEnvelopeCrease);
  }

  function inkPenStroke() {
    vibrate(9);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.14, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, c.currentTime);
    filter.Q.value = 3.0;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.12, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.14);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function feltMarkerSweep() {
    vibrate([10, 18, 10]);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.26, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, c.currentTime);
    filter.frequency.linearRampToValueAtTime(2000, c.currentTime + 0.26);
    filter.Q.value = 1.8;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.13, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.26);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function brassWaxSeal() {
    vibrate([24, 32, 42]);
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(52, c.currentTime + 0.2);
    gain.gain.setValueAtTime(0.16, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.22);
  }

  function oakDeskKnock() {
    vibrate(12);
    const c = getCtx();
    if (!c) return;
    [200, 310].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.58, c.currentTime + 0.08);
      gain.gain.setValueAtTime(idx === 0 ? 0.11 : 0.05, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.085);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.085);
    });
  }

  function folderTabSlide() {
    vibrate([8, 12, 8]);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.2, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(850, c.currentTime);
    filter.frequency.linearRampToValueAtTime(1350, c.currentTime + 0.2);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.12, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function porcelainClink() {
    vibrate([8, 20, 8]);
    const c = getCtx();
    if (!c) return;
    [1760, 2637, 3520].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + i * 0.015;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.055 / (i + 1), t0);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.26);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.28);
    });
  }

  function crtWarmHum() {
    vibrate(12);
    const c = getCtx();
    if (!c) return;
    [261.63, 392.0].forEach((freq) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, c.currentTime);
      gain.gain.setValueAtTime(0.001, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.055, c.currentTime + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.26);
    });
  }

  function thermalPrinterRoll() {
    vibrate([10, 16, 10, 16, 12]);
    const c = getCtx();
    if (!c) return;
    for (let i = 0; i < 4; i++) {
      const t0 = c.currentTime + i * 0.048;
      const src = c.createBufferSource();
      src.buffer = createNoiseBuffer(c, 0.032, 'decay');
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600 + i * 110, t0);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.032);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(t0);
    }
  }

  function tapeGlideTick(step = 0) {
    vibrate(10);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.08, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1950 + step * 320, c.currentTime);
    filter.Q.value = 2.0;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.11, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function mechKeySwitch(isCorrect = true) {
    vibrate(isCorrect ? 7 : [16, 20, 16]);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.025, 'decay');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isCorrect ? 2100 : 720, c.currentTime);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.11, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.025);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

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
      filter.frequency.setValueAtTime(1450 + i * 200, t0);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.09, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.035);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(t0);
    }
  }

  function cardFlipAir() {
    vibrate(9);
    const c = getCtx();
    if (!c) return;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, 0.12, 'bell');
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1050, c.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2000, c.currentTime + 0.12);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.11, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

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
      gain.gain.setValueAtTime(0.075, t0);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.26);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.28);
    });
  }

  function musicBoxChime() {
    vibrate([18, 26, 26, 26, 40]);
    const c = getCtx();
    if (!c) return;
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.075, t0);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.45);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.48);
    });
  }

  function pagerChirp() {
    vibrate([12, 22, 12]);
    const c = getCtx();
    if (!c) return;
    [784, 1046.5].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + i * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.055, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.13);
    });
  }

  function matDropThud() { oakDeskKnock(); }
  function bistroChairSlide() { folderTabSlide(); }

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
    gain.gain.setValueAtTime(0.07, c.currentTime);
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
