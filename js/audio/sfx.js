(function () {
  'use strict';

  const JG = window.JingyanGame;

  let ctx = null;
  let stretchOsc = null;
  let stretchGain = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(type, startFreq, endFreq, duration, volume, delay) {
    if (JG.state && JG.state.muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, volume, filterFreq, filterType) {
    if (JG.state && JG.state.muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const bufferSize = Math.max(1, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = filterType || 'bandpass';
    filter.frequency.value = filterFreq || 1400;

    const gain = ac.createGain();
    const now = ac.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
  }

  JG.sfx = {
    unlock() {
      ensureContext();
    },

    updateStretch(ratio, active) {
      if (!active || (JG.state && JG.state.muted)) {
        if (stretchGain && ctx) {
          stretchGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
        }
        return;
      }
      const ac = ensureContext();
      if (!ac) return;
      if (!stretchOsc) {
        stretchOsc = ac.createOscillator();
        stretchGain = ac.createGain();
        stretchOsc.type = 'triangle';
        stretchGain.gain.value = 0.0001;
        stretchOsc.connect(stretchGain);
        stretchGain.connect(ac.destination);
        stretchOsc.start();
      }
      const freq = 150 + Math.min(1.3, ratio) * 460;
      stretchOsc.frequency.setTargetAtTime(freq, ac.currentTime, 0.025);
      stretchGain.gain.setTargetAtTime(0.03 + Math.min(1, ratio) * 0.06, ac.currentTime, 0.03);
    },

    wingGrab() {
      tone('square', 280, 420, 0.07, 0.08);
    },

    wingSnap() {
      // Elastic twang + feather pop!
      tone('sawtooth', 520, 140, 0.16, 0.12);
      tone('triangle', 220, 680, 0.14, 0.11, 0.04);
      noiseBurst(0.09, 0.09, 2600, 'highpass');
    },

    slap() {
      noiseBurst(0.07, 0.16, 1800, 'bandpass');
      tone('square', 360, 120, 0.08, 0.08);
    },

    hornDong() {
      tone('triangle', 740, 680, 0.24, 0.12);
      tone('sine', 1110, 1020, 0.2, 0.07, 0.01);
    },

    meowShriek() {
      tone('sawtooth', 560, 980, 0.09, 0.08);
      tone('sawtooth', 980, 440, 0.14, 0.07, 0.09);
    },

    hammerSqueak() {
      // Classic comedy toy hammer PIIKO!
      tone('square', 160, 90, 0.08, 0.12);
      tone('triangle', 760, 1480, 0.11, 0.13, 0.03);
      tone('triangle', 1480, 920, 0.08, 0.09, 0.14);
    },

    spray() {
      noiseBurst(0.22, 0.15, 4200, 'highpass');
      tone('sawtooth', 620, 290, 0.16, 0.05, 0.06);
    },

    tickle() {
      tone('square', 680, 920, 0.05, 0.07, 0);
      tone('square', 820, 1140, 0.05, 0.07, 0.05);
      tone('square', 960, 1280, 0.06, 0.07, 0.1);
    },

    paperFan() {
      noiseBurst(0.09, 0.22, 1300, 'bandpass');
      tone('square', 520, 140, 0.11, 0.11);
    },

    bbqSizzle() {
      noiseBurst(0.26, 0.12, 3400, 'bandpass');
      tone('triangle', 440, 620, 0.1, 0.07);
      tone('triangle', 620, 880, 0.1, 0.07, 0.08);
    },

    counterCrit() {
      tone('square', 523, 523, 0.06, 0.12, 0);
      tone('square', 659, 659, 0.06, 0.12, 0.06);
      tone('square', 1046, 1318, 0.16, 0.13, 0.12);
    },

    koFanfare() {
      tone('square', 392, 370, 0.14, 0.1, 0);
      tone('square', 349, 330, 0.14, 0.1, 0.14);
      tone('square', 311, 293, 0.14, 0.1, 0.28);
      tone('sawtooth', 261, 180, 0.35, 0.11, 0.42);
    },

    feverStart() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, idx) => {
        tone('square', n, n * 1.02, 0.09, 0.1, idx * 0.065);
      });
    },

    achievement() {
      tone('triangle', 659, 659, 0.08, 0.1, 0);
      tone('triangle', 880, 880, 0.08, 0.1, 0.08);
      tone('triangle', 1318, 1318, 0.18, 0.12, 0.16);
    },

    talkBlip(high) {
      tone('square', high ? 620 : 390, high ? 740 : 450, 0.03, 0.03);
    }
  };
})();
