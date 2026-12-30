/**
 * 萌寵連連看 Cute Animal Onet — Web Audio API 零依賴音效與配樂引擎
 * - 首次 pointerdown 自動喚醒 AudioContext（支援 iOS Safari）
 * - 清脆 SFX 合成器（0.08s – 0.25s）與五聲音階連擊升調
 * - 20 首輕快循環 BGM（每關專屬一首單曲循環，進入下一關自動切換下一首 1→2→...→20→1）
 * - 預留外部 MP3 載入接口（registerExternalBgm）
 */

import { BGM_STYLES } from "./config.js";

// 大調五聲音階（C5 -> D5 -> E5 -> G5 -> A5 -> C6 -> D6 -> E6）
const PENTATONIC_SCALE = [
  523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51,
];

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class AudioEngine {
  static EXTRA_TRACKS = [
    // 11: 晨光長笛 (E - B - C#m - A)
    {
      chords: [[64, 68, 71], [59, 63, 66], [61, 64, 68], [57, 61, 64]],
      bass: [40, 47, 49, 45], bassBeats: [0, 4], bassDur: 2.2, bassVol: 0.11, bassWave: "sine",
      chordBeats: [0, 4], chordDur: 2.4, chordVol: 0.055, chordWave: "sine", strum: 0.015,
      lead: { 0: 76, 2: 80, 4: 83, 6: 80, 8: 78, 10: 75, 12: 78, 14: 83, 16: 80, 18: 76, 20: 73, 22: 76, 24: 73, 26: 76, 28: 80, 30: 76 },
      leadDur: 1.8, leadVol: 0.11, leadWave: "sine", leadPluck: false,
    },
    // 12: 咖啡廳爵士 (Fmaj7 - Dm7 - Gm7 - C7)
    {
      chords: [[53, 57, 60, 64], [50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 58]],
      bass: [41, 38, 43, 36], bassBeats: [0, 2, 4, 6], fifthOnFour: true, bassDur: 1.3, bassVol: 0.12, bassWave: "triangle",
      chordBeats: [0, 3, 6], chordDur: 1.4, chordVol: 0.06, chordWave: "sine", strum: 0.012,
      lead: { 1: 72, 4: 76, 7: 74, 9: 77, 12: 74, 15: 72, 17: 74, 20: 70, 23: 74, 25: 76, 28: 72, 30: 70 },
      leadDur: 1.5, leadVol: 0.09, leadWave: "triangle", leadPluck: true,
    },
    // 13: 草地野餐 (D - G - A - D)
    {
      chords: [[62, 66, 69], [55, 59, 62], [57, 61, 64], [62, 66, 69]],
      bass: [50, 43, 45, 50], bassBeats: [0, 4], bassDur: 1.4, bassVol: 0.13, bassWave: "sine",
      chordBeats: [0, 2, 3, 5, 6], chordDur: 1.0, chordVol: 0.062, chordWave: "triangle", strum: 0.008,
      lead: { 0: 74, 2: 78, 4: 81, 6: 78, 8: 79, 10: 83, 12: 79, 14: 74, 16: 76, 18: 81, 20: 85, 22: 81, 24: 78, 26: 76, 28: 74, 30: 78 },
      leadDur: 1.2, leadVol: 0.1, leadWave: "triangle", leadPluck: true,
    },
    // 14: 泡泡樂園 (Ab - Fm - Db - Eb)
    {
      chords: [[56, 60, 63], [53, 56, 60], [61, 65, 68], [58, 63, 67]],
      bass: [44, 41, 49, 51], bassBeats: [0, 4], bassDur: 1.3, bassVol: 0.11, bassWave: "sine",
      chordBeats: [0, 6], chordDur: 1.5, chordVol: 0.05, chordWave: "sine",
      arp: [0, 1, 2, 1, 2, 0, 2, 1], arpBeats: [0, 1, 2, 3, 4, 5, 6, 7], arpVol: 0.065, arpWave: "sine",
      lead: { 0: 80, 3: 84, 5: 80, 8: 77, 11: 80, 14: 75, 16: 85, 19: 80, 22: 77, 24: 79, 27: 82, 30: 80 },
      leadDur: 1.1, leadVol: 0.095, leadWave: "sine", leadPluck: true,
    },
    // 15: 秋楓吉他 (Am - G - F - E)
    {
      chords: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]],
      bass: [45, 43, 41, 40], bassBeats: [0, 4], bassDur: 2.0, bassVol: 0.125, bassWave: "triangle",
      chordBeats: [0, 2, 5, 6], chordDur: 1.7, chordVol: 0.065, chordWave: "triangle", strum: 0.018,
      lead: { 0: 72, 3: 76, 4: 74, 7: 72, 8: 71, 11: 74, 12: 71, 15: 67, 16: 69, 19: 72, 20: 76, 22: 72, 24: 71, 26: 74, 28: 76, 30: 71 },
      leadDur: 1.6, leadVol: 0.095, leadWave: "triangle", leadPluck: true,
    },
    // 16: 星空搖籃曲 (C - Am - F - G)
    {
      chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
      bass: [48, 45, 41, 43], bassBeats: [0], bassDur: 5.5, bassVol: 0.095, bassWave: "sine",
      chordBeats: [0, 4], chordDur: 3.4, chordVol: 0.05, chordWave: "sine", strum: 0.025,
      lead: { 0: 76, 4: 79, 6: 76, 8: 72, 12: 76, 14: 74, 16: 72, 20: 69, 22: 72, 24: 74, 28: 71, 30: 67 },
      leadDur: 2.8, leadVol: 0.09, leadWave: "sine", leadPluck: false,
    },
    // 17: 小火車啟程 (G - C - D - G)
    {
      chords: [[55, 59, 62], [60, 64, 67], [50, 54, 57], [55, 59, 62]],
      bass: [43, 48, 50, 43], bassBeats: [0, 2, 4, 6], fifthOnFour: true, bassDur: 0.72, bassVol: 0.11, bassWave: "triangle",
      chordBeats: [1, 3, 5, 7], chordDur: 0.65, chordVol: 0.052, chordWave: "triangle", strum: 0.004,
      lead: [79, 79, 83, 79, 86, 83, 81, 79, 84, 84, 79, 84, 88, 84, 83, 79, 86, 86, 81, 86, 84, 81, 78, 81, 79, 81, 83, 86, 83, 81, 79, 74],
      leadDur: 0.85, leadVol: 0.095, leadWave: "sine", leadPluck: true,
    },
    // 18: 夏日祭典 (D 五聲音階祭典拍)
    {
      chords: [[62, 69, 74], [59, 66, 71], [55, 62, 67], [57, 64, 69]],
      bass: [50, 47, 43, 45], bassBeats: [0, 3, 4, 7], bassDur: 0.9, bassVol: 0.125, bassWave: "triangle",
      chordBeats: [0, 4], chordDur: 1.1, chordVol: 0.058, chordWave: "triangle",
      lead: { 0: 74, 2: 76, 3: 78, 5: 81, 6: 86, 8: 81, 10: 78, 12: 76, 14: 74, 16: 78, 18: 81, 20: 86, 22: 81, 24: 78, 26: 76, 28: 74, 30: 76 },
      leadDur: 1.15, leadVol: 0.105, leadWave: "triangle", leadPluck: true,
    },
    // 19: 蜜糖蛋糕 (Eb - Cm - Fm - Bb)
    {
      chords: [[63, 67, 70], [60, 63, 67], [53, 56, 60], [58, 62, 65]],
      bass: [51, 48, 41, 46], bassBeats: [0, 4], bassDur: 1.7, bassVol: 0.11, bassWave: "sine",
      chordBeats: [0, 3, 6], chordDur: 1.4, chordVol: 0.06, chordWave: "sine", strum: 0.011,
      arp: [0, 2, 1, 2], arpBeats: [2, 5, 7], arpVol: 0.062, arpWave: "triangle",
      lead: { 0: 79, 2: 75, 4: 79, 6: 82, 8: 79, 10: 75, 12: 72, 14: 75, 16: 77, 18: 80, 20: 84, 22: 80, 24: 77, 26: 79, 28: 82, 30: 75 },
      leadDur: 1.35, leadVol: 0.1, leadWave: "sine", leadPluck: true,
    },
    // 20: 雲霄飛車 (C - G - F - G 活力滿點終極樂章)
    {
      chords: [[60, 64, 67], [55, 59, 62], [53, 57, 60], [55, 59, 62]],
      bass: [48, 43, 41, 43], bassBeats: [0, 2, 4, 6], fifthOnFour: true, bassDur: 0.65, bassVol: 0.115, bassWave: "triangle",
      chordBeats: [0, 2, 4, 6], chordDur: 0.6, chordVol: 0.055, chordWave: "triangle", strum: 0.004,
      lead: [72, 76, 79, 84, 83, 79, 76, 79, 74, 79, 83, 86, 84, 83, 79, 74, 77, 81, 84, 89, 88, 84, 81, 77, 79, 83, 86, 83, 79, 76, 74, 72],
      leadDur: 0.78, leadVol: 0.095, leadWave: "triangle", leadPluck: true,
    },
  ];

  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;

    this.bgmMuted = false;
    this.sfxMuted = false;
    this.styleIndex = 0;

    this.isBgmPlaying = false;
    this.urgentTempo = false;
    this.schedulerTimer = null;
    this.nextStepTime = 0;
    this.stepIndex = 0;
    this.onTrackChange = null;

    // 外部 MP3 預留接口（BGM / 動物叫聲）
    this.externalUrls = new Map();
    this.externalBuffers = new Map();
    this.externalSource = null;
    this.externalVoiceBuffers = new Map();
    this.noiseBuffer = null;
  }

  getNoiseBuffer() {
    if (!this.ctx) return null;
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  /**
   * 預留外部動物叫聲 MP3/WAV 載入接口
   * 用法：audio.registerExternalAnimalVoice("animal_04", "./assets/audio/duck.mp3")
   */
  async registerExternalAnimalVoice(animalType, url) {
    if (!this.ctx) return false;
    try {
      const resp = await fetch(url);
      if (!resp.ok) return false;
      const arrBuf = await resp.arrayBuffer();
      const audioBuf = await this.ctx.decodeAudioData(arrBuf);
      this.externalVoiceBuffers.set(animalType, audioBuf);
      return true;
    } catch {
      return false;
    }
  }

  initOrUnlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmMuted ? 0 : 0.24;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxMuted ? 0 : 0.6;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    if (this.isBgmPlaying && !this.schedulerTimer && !this.externalSource) {
      this.startBgm(this.styleIndex);
    }
  }

  setBgmMuted(muted) {
    this.bgmMuted = Boolean(muted);
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(
        this.bgmMuted ? 0 : 0.24,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  setSfxMuted(muted) {
    this.sfxMuted = Boolean(muted);
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(
        this.sfxMuted ? 0 : 0.6,
        this.ctx.currentTime,
        0.03
      );
    }
  }

  getStyleMeta() {
    return BGM_STYLES[this.styleIndex % BGM_STYLES.length];
  }

  setStyle(index) {
    const normalized = ((index % BGM_STYLES.length) + BGM_STYLES.length) % BGM_STYLES.length;
    if (normalized === this.styleIndex && this.isBgmPlaying) return this.getStyleMeta();
    this.styleIndex = normalized;
    this.stepIndex = 0;
    if (this.isBgmPlaying) {
      this.stopExternalBgm();
      if (this.ctx && this.ctx.state === "running") {
        this.startBgm(this.styleIndex);
      }
    }
    return this.getStyleMeta();
  }

  cycleStyle() {
    return this.setStyle(this.styleIndex + 1);
  }

  /**
   * 預留外部 MP3 BGM 載入接口
   * 用法：audio.registerExternalBgm(0, "./assets/audio/bgm_a.mp3")
   */
  async registerExternalBgm(styleIndex, url) {
    this.externalUrls.set(styleIndex, url);
    if (!this.ctx) return false;
    try {
      const resp = await fetch(url);
      if (!resp.ok) return false;
      const arrBuf = await resp.arrayBuffer();
      const audioBuf = await this.ctx.decodeAudioData(arrBuf);
      this.externalBuffers.set(styleIndex, audioBuf);
      if (this.isBgmPlaying && this.styleIndex === styleIndex) {
        this.startBgm(styleIndex);
      }
      return true;
    } catch {
      return false;
    }
  }

  stopExternalBgm() {
    if (this.externalSource) {
      try {
        this.externalSource.stop();
        this.externalSource.disconnect();
      } catch {
        // ignore
      }
      this.externalSource = null;
    }
  }

  startBgm(styleIndex = this.styleIndex) {
    this.styleIndex =
      ((styleIndex % BGM_STYLES.length) + BGM_STYLES.length) % BGM_STYLES.length;
    this.isBgmPlaying = true;
    this.stopScheduler();
    this.stopExternalBgm();

    if (!this.ctx) return;

    // 若已載入外部 MP3 Buffer，優先播放 MP3
    const extBuf = this.externalBuffers.get(this.styleIndex);
    if (extBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = extBuf;
      src.loop = true;
      src.connect(this.bgmGain);
      src.start();
      this.externalSource = src;
      return;
    }

    this.stepIndex = 0;
    this.nextStepTime = this.ctx.currentTime + 0.08;
    this.schedulerTimer = setInterval(() => this.scheduleLoop(), 100);
  }

  stopBgm() {
    this.isBgmPlaying = false;
    this.stopScheduler();
    this.stopExternalBgm();
  }

  stopScheduler() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  setUrgentTempo(urgent) {
    this.urgentTempo = Boolean(urgent);
  }

  scheduleLoop() {
    if (!this.ctx || !this.isBgmPlaying || this.ctx.state !== "running") return;
    const lookahead = 0.28;
    const stepDurations = [
      0.255, // 1: 陽光烏克麗麗
      0.235, // 2: 輕快木琴
      0.29,  // 3: 慵懶 Bossa
      0.278, // 4: 八音盒星夜
      0.25,  // 5: 海邊微風
      0.242, // 6: 森林圓舞曲
      0.30,  // 7: 雲端鋼琴
      0.22,  // 8: 糖果跳跳糖
      0.312, // 9: 冬雪暖泉
      0.228, // 10: 彩虹嘉年華
      0.272, // 11: 晨光長笛
      0.306, // 12: 咖啡廳爵士
      0.246, // 13: 草地野餐
      0.231, // 14: 泡泡樂園
      0.285, // 15: 秋楓吉他
      0.34,  // 16: 星空搖籃曲
      0.217, // 17: 小火車啟程
      0.238, // 18: 夏日祭典
      0.258, // 19: 蜜糖蛋糕
      0.211, // 20: 雲霄飛車
    ];
    const baseStep = stepDurations[this.styleIndex] || 0.25;
    // 時間剩餘 <= 30% 時，BGM 自動加速 14% 營造刺激感
    const stepDur = this.urgentTempo ? baseStep * 0.86 : baseStep;

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      const step = this.stepIndex % 32;
      this.playTrackStep(this.styleIndex, step, this.nextStepTime, stepDur);
      this.nextStepTime += stepDur;
      this.stepIndex++;
    }
  }

  playTrackStep(idx, step, time, stepDur) {
    if (idx === 0) return this.playUkuleleStep(step, time, stepDur);
    if (idx === 1) return this.playMarimbaStep(step, time, stepDur);
    if (idx === 2) return this.playBossaStep(step, time, stepDur);
    if (idx === 3) return this.playMusicBoxStep(step, time, stepDur);
    if (idx === 4) return this.playBreezeStep(step, time, stepDur);
    if (idx === 5) return this.playWaltzStep(step, time, stepDur);
    if (idx === 6) return this.playCloudPianoStep(step, time, stepDur);
    if (idx === 7) return this.playCandyChipStep(step, time, stepDur);
    if (idx === 8) return this.playOnsenKotoStep(step, time, stepDur);
    if (idx === 9) return this.playCarnivalStep(step, time, stepDur);
    const extra = AudioEngine.EXTRA_TRACKS[idx - 10];
    if (extra) return this.playDataTrackStep(extra, step, time, stepDur);
    return this.playUkuleleStep(step, time, stepDur);
  }

  playDataTrackStep(track, step, time, stepDur) {
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    const chord = track.chords[bar];

    if (track.bassBeats.includes(beat)) {
      const bassNote = track.bass[bar] + (beat === 4 && track.fifthOnFour ? 7 : 0);
      this.playTone(midiToFreq(bassNote), time, stepDur * track.bassDur, track.bassVol, track.bassWave);
    }

    if (track.chordBeats.includes(beat)) {
      chord.forEach((n, i) => {
        this.playPluck(
          midiToFreq(n + (track.chordOct || 0)),
          time + i * (track.strum || 0.008),
          stepDur * track.chordDur,
          track.chordVol,
          track.chordWave
        );
      });
    }

    if (track.arp) {
      const arpNote = chord[track.arp[beat] % chord.length] + 12;
      if (track.arpBeats.includes(beat)) {
        this.playPluck(midiToFreq(arpNote), time, stepDur * 1.1, track.arpVol || 0.06, track.arpWave || "sine");
      }
    }

    const note = Array.isArray(track.lead) ? track.lead[step] : track.lead[step];
    if (note !== undefined && note !== null && note > 0) {
      if (track.leadPluck) {
        this.playPluck(midiToFreq(note), time, stepDur * track.leadDur, track.leadVol, track.leadWave);
      } else {
        this.playTone(midiToFreq(note), time, stepDur * track.leadDur, track.leadVol, track.leadWave);
      }
    }
  }

  // Track 4: 八音盒星夜 (D - A - Bm - G)
  playMusicBoxStep(step, time, stepDur) {
    const chords = [
      [62, 66, 69], [57, 61, 64], [59, 62, 66], [55, 59, 62],
    ];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    const chord = chords[bar];
    if (beat === 0 || beat === 4) {
      this.playTone(midiToFreq(chord[0] - 12), time, stepDur * 2.4, 0.1, "sine");
    }
    const arp = [0, 1, 2, 1, 2, 0, 1, 2][beat];
    this.playPluck(midiToFreq(chord[arp] + 12), time, stepDur * 1.9, 0.08, "sine");
    const melody = {
      0: 81, 3: 78, 4: 76, 6: 74,
      8: 73, 11: 76, 12: 81, 14: 78,
      16: 74, 19: 78, 20: 83, 22: 81,
      24: 79, 26: 78, 28: 76, 30: 74,
    };
    if (melody[step] !== undefined) {
      this.playPluck(midiToFreq(melody[step]), time, stepDur * 2.1, 0.1, "triangle");
    }
  }

  // Track 5: 海邊微風 (Eb - Bb - Cm - Ab)
  playBreezeStep(step, time, stepDur) {
    const chords = [
      [63, 67, 70], [58, 62, 65], [60, 63, 67], [56, 60, 63],
    ];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    if ([0, 3, 5, 7].includes(beat)) {
      chords[bar].forEach((n, i) => {
        this.playPluck(midiToFreq(n), time + i * 0.012, stepDur * 1.3, 0.07, "triangle");
      });
    }
    if (beat === 0 || beat === 4) {
      this.playTone(midiToFreq(chords[bar][0] - 12), time, stepDur * 1.8, 0.13, "sine");
    }
    const lead = {
      0: 75, 2: 79, 4: 82, 6: 79,
      8: 77, 10: 79, 12: 74, 14: 75,
      16: 75, 18: 79, 20: 80, 22: 79,
      24: 77, 26: 75, 28: 72, 30: 70,
    };
    if (lead[step] !== undefined) {
      this.playPluck(midiToFreq(lead[step]), time, stepDur * 1.5, 0.105, "sine");
    }
  }

  // Track 6: 森林圓舞曲 (A - F#m - D - E)
  playWaltzStep(step, time, stepDur) {
    const roots = [57, 54, 50, 52];
    const triads = [
      [61, 64, 69], [57, 61, 66], [54, 57, 62], [56, 59, 64],
    ];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    if (beat === 0 || beat === 4) {
      this.playTone(midiToFreq(roots[bar] - 12), time, stepDur * 1.4, 0.14, "triangle");
    } else if (beat === 2 || beat === 6) {
      triads[bar].forEach((n) => this.playPluck(midiToFreq(n), time, stepDur * 1.0, 0.06, "sine"));
    }
    const melody = {
      0: 76, 2: 73, 4: 76, 6: 81,
      8: 78, 10: 76, 12: 73, 14: 71,
      16: 74, 18: 76, 20: 78, 22: 81,
      24: 80, 26: 76, 28: 74, 30: 73,
    };
    if (melody[step] !== undefined) {
      this.playPluck(midiToFreq(melody[step]), time, stepDur * 1.3, 0.105, "triangle");
    }
  }

  // Track 7: 雲端鋼琴 (Bbmaj7 - Gm7 - Ebmaj7 - F7)
  playCloudPianoStep(step, time, stepDur) {
    const chords = [
      [58, 62, 65, 69], [55, 58, 62, 65], [51, 55, 58, 62], [53, 57, 60, 63],
    ];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    if (beat === 0) {
      chords[bar].forEach((n, i) => {
        this.playTone(midiToFreq(n), time + i * 0.02, stepDur * 5.2, 0.058, "sine");
      });
    } else if (beat === 4) {
      this.playTone(midiToFreq(chords[bar][2] + 12), time, stepDur * 2.5, 0.065, "sine");
    }
    const lead = {
      1: 77, 4: 74, 6: 72,
      9: 74, 12: 77, 14: 79,
      17: 75, 20: 74, 22: 70,
      25: 72, 28: 75, 30: 77,
    };
    if (lead[step] !== undefined) {
      this.playTone(midiToFreq(lead[step]), time, stepDur * 2.3, 0.08, "triangle");
    }
  }

  // Track 8: 糖果跳跳糖 (C - F - G - C 輕巧可愛遊戲風)
  playCandyChipStep(step, time, stepDur) {
    const bass = [48, 53, 55, 48];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    if (beat % 2 === 0) {
      this.playPluck(midiToFreq(bass[bar] + (beat % 4 === 2 ? 7 : 0)), time, stepDur * 0.72, 0.095, "triangle");
    }
    const melody = [
      72, 76, 79, 84, 79, 76, 74, 76,
      77, 81, 84, 81, 79, 77, 74, 72,
      74, 79, 83, 79, 77, 74, 71, 74,
      72, 76, 79, 81, 79, 76, 74, 72,
    ];
    if (step % 2 === 0 || step % 8 === 3 || step % 8 === 7) {
      this.playPluck(midiToFreq(melody[step]), time, stepDur * 0.78, 0.085, "triangle");
    }
  }

  // Track 9: 冬雪暖泉 (G 五聲療癒系古箏感)
  playOnsenKotoStep(step, time, stepDur) {
    const bass = [43, 47, 45, 40];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    if (beat === 0) {
      this.playTone(midiToFreq(bass[bar]), time, stepDur * 4.2, 0.11, "sine");
    }
    const penta = [
      67, 71, 74, 76, 74, 71, 69, 67,
      71, 74, 79, 76, 74, 71, 67, 64,
      69, 71, 74, 76, 79, 76, 74, 71,
      67, 69, 71, 74, 71, 69, 67, 62,
    ];
    if ([0, 2, 3, 5, 6].includes(beat)) {
      this.playPluck(midiToFreq(penta[step]), time, stepDur * 1.9, 0.088, "triangle");
    }
  }

  // Track 10: 彩虹嘉年華 (G - D - Em - C 歡樂派對)
  playCarnivalStep(step, time, stepDur) {
    const chords = [
      [55, 59, 62], [50, 54, 57], [52, 55, 59], [48, 52, 55],
    ];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    if ([0, 2, 4, 6].includes(beat)) {
      this.playTone(midiToFreq(chords[bar][0] - (beat % 4 === 0 ? 12 : 0)), time, stepDur * 0.8, 0.115, "sine");
    }
    if ([1, 3, 5, 7].includes(beat)) {
      chords[bar].forEach((n) => this.playPluck(midiToFreq(n + 12), time, stepDur * 0.65, 0.055, "triangle"));
    }
    const melody = {
      0: 79, 2: 83, 3: 86, 4: 84, 6: 83,
      8: 81, 10: 78, 12: 81, 14: 86,
      16: 83, 18: 79, 20: 83, 22: 81,
      24: 79, 25: 81, 26: 83, 28: 86, 30: 79,
    };
    if (melody[step] !== undefined) {
      this.playPluck(midiToFreq(melody[step]), time, stepDur * 1.05, 0.11, "sine");
    }
  }

  // Style A: 陽光烏克麗麗 (C - G - Am - F)
  playUkuleleStep(step, time, stepDur) {
    const chords = [
      [60, 64, 67, 72], // C
      [55, 59, 62, 67], // G
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
    ];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    const chord = chords[bar];

    // 撥弦節奏: D - D U - U D U
    if ([0, 2, 3, 5, 6, 7].includes(beat)) {
      const vol = beat === 0 ? 0.14 : 0.08;
      chord.forEach((n, idx) => {
        this.playPluck(midiToFreq(n), time + idx * 0.011, 0.22, vol, "triangle");
      });
    }

    // 輕快點綴主旋律
    const melody = {
      0: 76, 3: 79, 4: 76, 6: 74,
      8: 74, 10: 79, 12: 74, 14: 71,
      16: 72, 19: 76, 20: 79, 22: 76,
      24: 77, 26: 76, 28: 74, 30: 72,
    };
    if (melody[step] !== undefined) {
      this.playPluck(midiToFreq(melody[step]), time, stepDur * 1.4, 0.11, "sine");
    }
  }

  // Style B: 輕快木琴 (F - C - Dm - Bb)
  playMarimbaStep(step, time, stepDur) {
    const bass = [53, 48, 50, 46];
    const bar = Math.floor(step / 8);
    const beat = step % 8;

    if (beat === 0 || beat === 4) {
      this.playTone(midiToFreq(bass[bar] - 12), time, 0.18, 0.16, "sine");
    }

    const pattern = [
      65, 69, 72, 74, 72, 69, 72, 77,
      72, 76, 79, 76, 74, 72, 69, 72,
      69, 74, 77, 74, 72, 69, 65, 69,
      70, 74, 77, 74, 72, 70, 69, 65,
    ];
    if (beat % 2 === 0 || beat === 3 || beat === 7) {
      this.playPluck(midiToFreq(pattern[step]), time, stepDur * 0.85, 0.13, "sine");
    }
  }

  // Style C: 慵懶可愛 Bossa Nova (Gmaj7 - Em7 - Am7 - D7)
  playBossaStep(step, time, stepDur) {
    const chords = [
      [55, 59, 62, 66], // Gmaj7
      [52, 55, 59, 62], // Em7
      [57, 60, 64, 67], // Am7
      [50, 54, 57, 60], // D7
    ];
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    const chord = chords[bar];

    // Bossa 切分和弦
    if ([0, 3, 6].includes(beat)) {
      chord.forEach((n, idx) => {
        this.playPluck(
          midiToFreq(n),
          time + idx * 0.008,
          stepDur * 1.6,
          0.075,
          "sine"
        );
      });
    }

    // 柔和貝斯
    const bassNotes = [43, 40, 45, 38];
    if (beat === 0) {
      this.playTone(midiToFreq(bassNotes[bar]), time, stepDur * 2.2, 0.14, "triangle");
    } else if (beat === 4) {
      this.playTone(midiToFreq(bassNotes[bar] + 7), time, stepDur * 1.6, 0.11, "triangle");
    }

    // 輕柔裝飾音
    const lead = {
      2: 74, 5: 78, 10: 76, 13: 74, 18: 72, 21: 76, 26: 74, 30: 71,
    };
    if (lead[step] !== undefined) {
      this.playPluck(midiToFreq(lead[step]), time, stepDur * 1.5, 0.09, "triangle");
    }
  }

  playTone(freq, time, duration, volume, type = "sine") {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  playPluck(freq, time, duration, volume, type = "triangle") {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  // ==================== SFX 合成器 (0.08s – 0.25s) ====================

  // 點選卡牌：短促明亮的高頻正弦波滑音（清脆「啵」）
  playSelect() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.075);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  // 配對成功：清脆水晶鈴聲 + 大調五聲音階連擊升調
  playMatch(combo = 1) {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const idx = Math.min(PENTATONIC_SCALE.length - 1, Math.max(0, combo - 1));
    const baseFreq = PENTATONIC_SCALE[idx];

    // 主音 (三角波)
    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(baseFreq, t);
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(0.34, t + 0.01);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc1.connect(g1);
    g1.connect(this.sfxGain);
    osc1.start(t);
    osc1.stop(t + 0.23);

    // 高八度微泛音 (正弦波)
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(baseFreq * 2, t + 0.02);
    g2.gain.setValueAtTime(0.0001, t + 0.02);
    g2.gain.linearRampToValueAtTime(0.16, t + 0.032);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
    osc2.connect(g2);
    g2.connect(this.sfxGain);
    osc2.start(t + 0.02);
    osc2.stop(t + 0.22);
  }

  // 配對失敗：短促柔和的低頻木頭敲擊聲
  playFail() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(125, t + 0.09);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  // 泡泡破裂
  playBubblePop() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(1080, t + 0.09);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.25, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  // 道具觸發閃亮上行琶音 (<= 0.25s)
  playPowerup() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [659.25, 880, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      const start = t + i * 0.038;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.12);
    });
  }

  // 魔法洗牌
  playShuffle() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
    notes.forEach((f, i) => {
      const start = t + i * 0.032;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.1);
    });
  }

  // 時間冰凍
  playFreeze() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [1174.66, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      const start = t + i * 0.025;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.15, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  // 驚喜禮物盒 / Fever
  playBonus() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [783.99, 1046.5, 1318.51].forEach((f, i) => {
      const start = t + i * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.24, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.14);
    });
  }

  // 翻開神秘問號牌
  playFlip() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxGlide("sine", 380, [740, 620], t, 0.11, 0.22);
    this.sfxNoiseBurst(t, 0.04, 0.06, 1800, 2.0);
  }

  // 餅乾脆牆裂開 / 碎裂
  playCookieCrack(shattered = false) {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxNoiseBurst(t, shattered ? 0.14 : 0.08, shattered ? 0.16 : 0.12, shattered ? 1500 : 1200, 2.4);
    this.sfxGlide("triangle", shattered ? 540 : 360, shattered ? 210 : 180, t, 0.09, 0.14);
  }

  // Fever 集氣爆發大號角
  playFeverBurst() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      const start = t + i * 0.042;
      this.sfxGlide("triangle", f, f * 1.02, start, 0.18, 0.22);
    });
  }

  // 選擇肉鴿祝福
  playBlessing() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [659.25, 880, 1174.66, 1567.98];
    notes.forEach((f, i) => {
      const start = t + i * 0.045;
      this.sfxGlide("sine", f, f, start, 0.16, 0.22);
    });
  }

  // 本關幸運主角技能發動
  playHeroSkill() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [587.33, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, i) => {
      const start = t + i * 0.04;
      this.sfxGlide("triangle", f, f * 1.03, start, 0.17, 0.22);
    });
  }

  // 萌寵羈絆隱藏彩蛋
  playBond() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [783.99, 987.77, 1318.51, 1567.98].forEach((f, i) => {
      this.sfxGlide("sine", f, f * 1.01, t + i * 0.055, 0.16, 0.2);
    });
  }

  // 鬧鐘拆彈成功
  playBombDefuse() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxGlide("triangle", 880, 1320, t, 0.12, 0.22);
    this.sfxGlide("sine", 1320, 1760, t + 0.08, 0.16, 0.2);
  }

  // 鬧鐘響起扣秒
  playBombExplode() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxNoiseBurst(t, 0.14, 0.14, 520, 1.5, "lowpass");
    this.sfxGlide("sawtooth", 240, 110, t, 0.18, 0.16, { type: "lowpass", freq: 640 });
  }

  // 小炸彈道具引爆（Q彈低音碰聲 + 閃亮火花）
  playBombProp() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxNoiseBurst(t, 0.22, 0.24, 680, 1.1, "lowpass");
    this.sfxGlide("sine", 210, 52, t, 0.22, 0.28);
    this.sfxGlide("triangle", 880, 1320, t + 0.08, 0.12, 0.12);
  }

  // 許願流星全盤消除（閃耀上行豎琴琶音）
  playStarBlast() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98, 1760];
    notes.forEach((f, i) => {
      this.sfxGlide("sine", f, f * 1.03, t + i * 0.045, 0.22, 0.19);
    });
    this.sfxNoiseBurst(t + 0.05, 0.18, 0.07, 4200, 1.8, "bandpass");
  }

  // 提示放大鏡：清脆雷達雙「叮叮」聚光音
  playHintProp() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxGlide("sine", 1046.5, 1396.91, t, 0.11, 0.2);
    this.sfxGlide("sine", 1567.98, 2093, t + 0.09, 0.16, 0.22);
  }

  // 彩虹魔杖：夢幻仙女豎琴滑音琶音
  playWandProp() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [659.25, 783.99, 987.77, 1318.51, 1567.98, 1975.53];
    notes.forEach((f, i) => {
      this.sfxGlide("triangle", f, f * 1.04, t + i * 0.032, 0.14, 0.17);
    });
    this.sfxNoiseBurst(t + 0.04, 0.14, 0.06, 5200, 2.2, "bandpass");
  }

  // 許願流星待命：輕盈閃耀星星提示鈴
  playStarArm() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxGlide("sine", 987.77, 1479.98, t, 0.12, 0.18);
    this.sfxGlide("triangle", 1975.53, 2217.46, t + 0.06, 0.14, 0.13);
  }

  // 旋風洗牌道具（場上版）：風吹呼嘯＋快速翻牌跳音
  playShuffleProp() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxNoiseBurst(t, 0.22, 0.15, 1100, 1.4, "bandpass");
    [440, 587.33, 739.99, 987.77, 659.25, 1174.66].forEach((f, i) => {
      this.sfxGlide("sine", f, f * 1.12, t + i * 0.028, 0.08, 0.14);
    });
  }

  // 雙倍連擊 Fever 卡觸發：元氣充電上揚和弦
  playFeverTrigger() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.sfxGlide("sawtooth", f, f * 1.05, t + i * 0.026, 0.15, 0.08, { type: "lowpass", freq: 2400 });
    });
    this.sfxGlide("triangle", 1046.5, 1567.98, t + 0.06, 0.18, 0.2);
  }

  // Fever 自動雷射消除：明亮電光「咻叮！」
  playFeverAutoClear() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxGlide("triangle", 1760, 587.33, t, 0.11, 0.16);
    this.sfxGlide("sine", 880, 1760, t + 0.04, 0.14, 0.18);
  }

  // 魔法沙漏道具（清脆時光鈴聲 +8s）
  playHourglassProp() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxGlide("sine", 783.99, 1046.5, t, 0.14, 0.2);
    this.sfxGlide("triangle", 1046.5, 1318.51, t + 0.07, 0.16, 0.18);
    this.sfxGlide("sine", 1567.98, 2093, t + 0.14, 0.18, 0.14);
  }

  // 商店購買造型 / 牧場擺設
  playShopBuy() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.sfxGlide("triangle", 987.77, 1318.51, t, 0.1, 0.22);
    this.sfxGlide("sine", 1318.51, 1975.53, t + 0.06, 0.15, 0.2);
  }

  // 魔王擊敗勝利號角
  playBossDefeat() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      this.sfxGlide("triangle", f, f * 1.02, t + i * 0.065, 0.24, 0.24);
    });
  }

  // 過關星星逐顆登場榮耀音效（第 1→2→3 顆音高攀升＋閃耀泛音）
  playStarAward(starIndex = 1) {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const freqs = [587.33, 783.99, 1046.5];
    const base = freqs[Math.min(2, Math.max(0, starIndex - 1))];
    this.sfxGlide("triangle", base * 0.96, base, t, 0.24, 0.28);
    this.sfxGlide("sine", base * 2, base * 2.02, t + 0.03, 0.22, 0.16);
    if (starIndex >= 3) {
      this.sfxGlide("triangle", 1318.51, 1567.98, t + 0.07, 0.3, 0.22);
      this.sfxNoiseBurst(t + 0.02, 0.18, 0.06, 4800, 2.0, "bandpass");
    }
  }

  // 過關慶祝音效
  playClear() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      const start = t + i * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.24, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.23);
    });
  }

  // 遊戲結束（輕柔不刺耳）
  playGameOver() {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [440, 392, 349.23, 293.66];
    notes.forEach((f, i) => {
      const start = t + i * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  // ==================== 20 種可愛動物專屬短促叫聲合成器 ====================

  sfxGlide(type, fStart, fEnd, start, dur, vol, filterCfg = null) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, fStart), start);
    if (Array.isArray(fEnd)) {
      const step = dur / fEnd.length;
      fEnd.forEach((freq, idx) => {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(40, freq),
          start + step * (idx + 1)
        );
      });
    } else {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), start + dur);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + Math.min(0.018, dur * 0.22));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    if (filterCfg) {
      const filt = this.ctx.createBiquadFilter();
      filt.type = filterCfg.type || "bandpass";
      filt.frequency.setValueAtTime(filterCfg.freq || 1000, start);
      if (filterCfg.q !== undefined) filt.Q.setValueAtTime(filterCfg.q, start);
      osc.connect(filt);
      filt.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  sfxNoiseBurst(start, dur, vol, freq = 1200, q = 2.5, type = "bandpass") {
    const buf = this.getNoiseBuffer();
    if (!buf || !this.ctx || !this.sfxGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = type;
    filt.frequency.setValueAtTime(freq, start);
    filt.Q.setValueAtTime(q, start);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + Math.min(0.012, dur * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(filt);
    filt.connect(gain);
    gain.connect(this.sfxGain);
    src.start(start);
    src.stop(start + dur + 0.02);
  }

  sfxTremoloVoice(waveType, baseFreq, lfoFreq, lfoDepth, start, dur, vol, filterFreq = 1200) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const ampGain = this.ctx.createGain();
    const filt = this.ctx.createBiquadFilter();

    osc.type = waveType;
    osc.frequency.setValueAtTime(baseFreq, start);
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(lfoFreq, start);
    lfoGain.gain.setValueAtTime(lfoDepth, start);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filt.type = "bandpass";
    filt.frequency.setValueAtTime(filterFreq, start);
    filt.Q.setValueAtTime(1.8, start);

    ampGain.gain.setValueAtTime(0.0001, start);
    ampGain.gain.linearRampToValueAtTime(vol, start + 0.018);
    ampGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filt);
    filt.connect(ampGain);
    ampGain.connect(this.sfxGain);

    osc.start(start);
    lfo.start(start);
    osc.stop(start + dur + 0.02);
    lfo.stop(start + dur + 0.02);
  }

  /**
   * 播放對應動物的可愛短促叫聲（約 0.16s – 0.32s）
   * 對應 assets/animals/animal_01.png ~ animal_20.png 的實際動物順序
   */
  playAnimalVoice(animalType) {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;

    // 優先使用已註冊的外部 MP3/WAV
    const extVoice = this.externalVoiceBuffers.get(animalType);
    if (extVoice) {
      const src = this.ctx.createBufferSource();
      src.buffer = extVoice;
      src.connect(this.sfxGain);
      src.start(this.ctx.currentTime + 0.02);
      return;
    }

    const t = this.ctx.currentTime + 0.035;

    switch (animalType) {
      case "animal_01": // 橘貓：甜美「喵~」
        this.sfxGlide("triangle", 580, [940, 700], t, 0.24, 0.26, { type: "bandpass", freq: 1450, q: 1.6 });
        this.sfxGlide("sine", 1160, [1880, 1400], t, 0.21, 0.1);
        break;

      case "animal_02": // 小獅子：迷你可愛「嗷嗚~」
        this.sfxGlide("sawtooth", 190, [265, 165], t, 0.25, 0.2, { type: "lowpass", freq: 720, q: 2 });
        this.sfxNoiseBurst(t, 0.14, 0.07, 680, 2.2);
        break;

      case "animal_03": // 長頸鹿：溫柔鼻音「嗯~嗯~」
        this.sfxGlide("triangle", 290, [360, 310], t, 0.13, 0.2, { type: "lowpass", freq: 900 });
        this.sfxGlide("triangle", 340, [420, 355], t + 0.11, 0.15, 0.18, { type: "lowpass", freq: 950 });
        break;

      case "animal_04": // 小鴨：超經典兩聲「呱呱！」
        this.sfxGlide("sawtooth", 560, [430, 300], t, 0.105, 0.26, { type: "bandpass", freq: 1220, q: 3.4 });
        this.sfxGlide("sawtooth", 520, [390, 270], t + 0.01, 0.09, 0.14, { type: "bandpass", freq: 1680, q: 3.2 });
        this.sfxGlide("sawtooth", 590, [450, 310], t + 0.125, 0.11, 0.28, { type: "bandpass", freq: 1260, q: 3.5 });
        this.sfxGlide("sawtooth", 540, [410, 290], t + 0.135, 0.09, 0.14, { type: "bandpass", freq: 1750, q: 3.2 });
        break;

      case "animal_05": // 小豬：俏皮兩聲「哼哼 / 呼呼」
        this.sfxGlide("sawtooth", 250, [360, 230], t, 0.095, 0.19, { type: "bandpass", freq: 620, q: 3.0 });
        this.sfxNoiseBurst(t, 0.06, 0.06, 820, 3.0);
        this.sfxGlide("sawtooth", 280, [390, 250], t + 0.11, 0.105, 0.21, { type: "bandpass", freq: 680, q: 3.0 });
        this.sfxNoiseBurst(t + 0.11, 0.06, 0.06, 880, 3.0);
        break;

      case "animal_06": // 兔子：可愛軟萌「啾啾」
        this.sfxGlide("sine", 1320, [1720, 1480], t, 0.08, 0.19);
        this.sfxGlide("sine", 1460, [1880, 1620], t + 0.095, 0.09, 0.2);
        break;

      case "animal_07": // 紅鶴：熱帶鼻音「嘎！嘎！」
        this.sfxGlide("sawtooth", 710, [560, 480], t, 0.095, 0.2, { type: "bandpass", freq: 1380, q: 3.8 });
        this.sfxGlide("sawtooth", 680, [520, 460], t + 0.11, 0.105, 0.19, { type: "bandpass", freq: 1320, q: 3.8 });
        break;

      case "animal_08": // 無尾熊：呆萌低聲「嚕嚕」
        this.sfxTremoloVoice("triangle", 195, 20, 28, t, 0.24, 0.24, 520);
        break;

      case "animal_09": // 狐狸：輕快「嗷！嗷！」
        this.sfxGlide("triangle", 760, [1260, 680], t, 0.1, 0.24, { type: "bandpass", freq: 1600, q: 1.8 });
        this.sfxGlide("triangle", 820, [1320, 740], t + 0.115, 0.105, 0.22, { type: "bandpass", freq: 1650, q: 1.8 });
        break;

      case "animal_10": // 柴犬：元氣兩聲「汪汪！」
        this.sfxGlide("triangle", 390, [570, 290], t, 0.09, 0.3, { type: "bandpass", freq: 880, q: 1.8 });
        this.sfxNoiseBurst(t, 0.045, 0.09, 1100, 1.8);
        this.sfxGlide("triangle", 430, [620, 320], t + 0.115, 0.095, 0.3, { type: "bandpass", freq: 940, q: 1.8 });
        this.sfxNoiseBurst(t + 0.115, 0.045, 0.08, 1200, 1.8);
        break;

      case "animal_11": // 樹蛙：冒泡「呱嚕／咕呱！」
        this.sfxTremoloVoice("sawtooth", 240, 28, 55, t, 0.11, 0.22, 760);
        this.sfxGlide("triangle", 220, [480, 340], t + 0.105, 0.12, 0.25, { type: "bandpass", freq: 880, q: 2.8 });
        break;

      case "animal_12": // 鯨魚：夢幻「嗚—」+ 小水泡
        this.sfxGlide("sine", 420, [780, 560, 340], t, 0.28, 0.24);
        this.sfxGlide("sine", 980, 1480, t + 0.2, 0.07, 0.1);
        break;

      case "animal_13": // 貓頭鷹：溫暖「咕～咕～」
        this.sfxGlide("sine", 540, 480, t, 0.11, 0.26);
        this.sfxGlide("sine", 520, 445, t + 0.135, 0.15, 0.28);
        break;

      case "animal_14": // 小恐龍：可愛迷你「嗷！」
        this.sfxGlide("sawtooth", 560, [860, 330], t, 0.21, 0.2, { type: "lowpass", freq: 1450, q: 2.2 });
        this.sfxNoiseBurst(t + 0.02, 0.1, 0.06, 900, 2.0);
        break;

      case "animal_15": // 熊貓：軟萌「咩嗚～」
        this.sfxTremoloVoice("triangle", 460, 12, 24, t, 0.22, 0.22, 1100);
        break;

      case "animal_16": // 乳牛：迷你溫和「哞～」
        this.sfxGlide("sawtooth", 185, [225, 178], t, 0.28, 0.22, { type: "lowpass", freq: 520, q: 2.2 });
        this.sfxGlide("triangle", 185, [225, 178], t, 0.27, 0.16);
        break;

      case "animal_17": // 綿羊：顫音「咩～咩～」
        this.sfxTremoloVoice("sawtooth", 450, 15, 36, t, 0.12, 0.18, 1250);
        this.sfxTremoloVoice("sawtooth", 480, 16, 40, t + 0.13, 0.14, 0.18, 1300);
        break;

      case "animal_18": // 水豚：佛系輕哼「唧～」
        this.sfxGlide("sine", 1080, [1180, 960], t, 0.16, 0.14);
        this.sfxGlide("triangle", 320, 260, t + 0.02, 0.14, 0.12);
        break;

      case "animal_19": // 刺蝟：俏皮「噗嘰！」
        this.sfxNoiseBurst(t, 0.065, 0.08, 1800, 2.4);
        this.sfxGlide("sine", 1480, [1960, 1600], t + 0.055, 0.095, 0.19);
        break;

      case "animal_20": // 企鵝：可愛兩聲「唧唧！」
        this.sfxGlide("square", 720, [940, 680], t, 0.085, 0.13, { type: "bandpass", freq: 1450, q: 2.6 });
        this.sfxGlide("square", 780, [1020, 720], t + 0.105, 0.095, 0.14, { type: "bandpass", freq: 1520, q: 2.6 });
        break;

      case "animal_21": // 小老虎：迷你可愛「嗷吼！」
        this.sfxGlide("sawtooth", 220, [340, 155], t, 0.24, 0.22, { type: "lowpass", freq: 860, q: 2.4 });
        this.sfxNoiseBurst(t, 0.12, 0.09, 760, 2.0);
        this.sfxGlide("triangle", 190, [290, 145], t + 0.01, 0.22, 0.14);
        break;

      case "animal_22": // 小海豹：俏皮雙聲「歐歐！」
        this.sfxGlide("triangle", 420, [620, 350], t, 0.1, 0.28, { type: "bandpass", freq: 920, q: 2.2 });
        this.sfxGlide("triangle", 460, [660, 380], t + 0.115, 0.11, 0.28, { type: "bandpass", freq: 980, q: 2.2 });
        break;

      case "animal_23": // 小浣熊：調皮顫音「唧呼！」
        this.sfxTremoloVoice("triangle", 760, 22, 68, t, 0.14, 0.2, 1600);
        this.sfxGlide("sine", 980, [1260, 840], t + 0.1, 0.11, 0.19);
        break;

      case "animal_24": // 小海獺：軟萌高音「啾咿！」
        this.sfxGlide("sine", 1120, [1680, 1320], t, 0.11, 0.22);
        this.sfxGlide("sine", 1280, [1820, 1440], t + 0.1, 0.1, 0.2);
        break;

      case "animal_25": // 小倉鼠：超萌急促「嘰嘰！」
        this.sfxGlide("sine", 1680, [2180, 1740], t, 0.075, 0.2);
        this.sfxGlide("sine", 1780, [2280, 1820], t + 0.088, 0.075, 0.21);
        this.sfxGlide("sine", 1860, 2080, t + 0.175, 0.06, 0.16);
        break;

      case "animal_26": // 小羊駝：溫柔鼻音哼鳴「嗯咩～」
        this.sfxTremoloVoice("triangle", 330, 13, 28, t, 0.24, 0.22, 920);
        this.sfxGlide("sine", 360, [430, 340], t, 0.22, 0.12);
        break;

      case "animal_27": // 小棕熊：圓潤暖男低鳴「吼嚕～」
        this.sfxGlide("sawtooth", 155, [215, 138], t, 0.26, 0.22, { type: "lowpass", freq: 560, q: 1.8 });
        this.sfxNoiseBurst(t, 0.11, 0.06, 480, 1.8, "lowpass");
        break;

      case "animal_28": // 小海龜：療癒水泡「咕嘟～」
        this.sfxGlide("sine", 320, [560, 280], t, 0.12, 0.24);
        this.sfxGlide("sine", 620, 1080, t + 0.11, 0.09, 0.16);
        break;

      case "animal_29": // 小獨角獸：夢幻閃亮「嘶嘶～✨」
        this.sfxGlide("triangle", 660, [1320, 988, 1568], t, 0.24, 0.2);
        this.sfxGlide("sine", 1318.5, 1975.5, t + 0.06, 0.18, 0.14);
        this.sfxGlide("sine", 1760, 2349, t + 0.13, 0.14, 0.1);
        break;

      case "animal_30": // 小蜜蜂：元氣俏皮「嗡嗡！」
        this.sfxTremoloVoice("sawtooth", 215, 28, 30, t, 0.12, 0.18, 920);
        this.sfxTremoloVoice("sawtooth", 248, 30, 34, t + 0.135, 0.12, 0.18, 980);
        break;

      default: // 萬能彩虹星：魔法閃亮雙連音
        this.sfxGlide("triangle", 880, 1318.5, t, 0.12, 0.18);
        this.sfxGlide("sine", 1174.66, 1760, t + 0.075, 0.15, 0.16);
        break;
    }
  }
}
