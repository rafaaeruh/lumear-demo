const TDSound = () => {
  let ctx = null,
    music = 0.22,
    effects = 0.38;
  const voices = {
    passo: [125, 0.035, 'triangle'],
    pulo: [310, 0.07, 'sine'],
    pedra: [510, 0.09, 'triangle'],
    madeira: [240, 0.08, 'triangle'],
    gota: [760, 0.16, 'sine'],
    descoberta: [659, 0.25, 'sine'],
  };
  function tone(hz, length, type, gain, delay = 0) {
    if (ctx?.state !== 'running' || !gain) return;
    const at = ctx.currentTime + delay,
      osc = ctx.createOscillator(),
      vol = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    vol.gain.setValueAtTime(0.0001, at);
    vol.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.11), at + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      vol.disconnect();
    };
    osc.start(at);
    osc.stop(at + length + 0.02);
  }
  return {
    unlock() {
      try {
        ctx ||= new AudioContext();
        ctx.resume().catch(() => {});
      } catch {}
    },
    play(k) {
      const [f, d, t] = voices[k] || voices.gota;
      tone(f, d, t, effects);
      if (k === 'descoberta') {
        tone(830, 0.25, 'sine', effects, 0.13);
        tone(988, 0.4, 'sine', effects, 0.28);
      }
    },
    ambient(kind) {
      if (kind === 'ave') {
        tone(1370, 0.09, 'sine', effects * 0.38);
        tone(1690, 0.11, 'sine', effects * 0.32, 0.095);
      } else if (kind === 'água') {
        tone(600, 0.13, 'sine', effects * 0.26);
        tone(820, 0.1, 'sine', effects * 0.17, 0.21);
      } else if (kind === 'chuva') {
        for (let i = 0; i < 4; i++) tone(1300 + i * 130, 0.08, 'triangle', effects * 0.16, i * 0.13);
      } else tone(98, 0.8, 'sine', effects * 0.18);
    },
    note(i) {
      tone([392, 494, 587][i], 0.65, 'sine', effects);
    },
    song(i, night, deep, boss) {
      const notes = boss
        ? [147, 220, 196, 294, 147, 247, 220, 330]
        : deep
          ? [220, 0, 330, 247, 0, 294, 0, 196]
          : night
            ? [294, 440, 0, 392, 330, 0, 262, 0]
            : [392, 494, 587, 0, 523, 494, 392, 330, 0, 440, 392, 0];
      const f = notes[i % notes.length];
      if (f) tone(f, 1.2, 'sine', music);
      if (i % 4 === 0) tone(deep ? 110 : 147, 1.8, 'triangle', music * 0.5);
    },
    volume(m, f) {
      music = m;
      effects = f;
    },
    pause() {
      ctx?.suspend().catch(() => {});
    },
    close() {
      ctx?.close().catch(() => {});
      ctx = null;
    },
  };
};
