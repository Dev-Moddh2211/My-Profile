import { getSettings } from './settings';

export type SoundKind = 'tick' | 'pop' | 'on' | 'off' | 'ok' | 'bad' | 'squeak';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let globalMuted = false;

function ensureAudio(): { ctx: AudioContext; master: GainNode } | null {
  if (globalMuted || !getSettings().sound) return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.15;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  return master ? { ctx, master } : null;
}

export function setGlobalMute(muted: boolean): void {
  globalMuted = muted;
}

export function playSound(kind: SoundKind): void {
  const audio = ensureAudio();
  if (!audio) return;
  const { ctx: c, master: m } = audio;
  const now = c.currentTime;

  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(m);

  if (kind === 'tick') {
    const detune = (Math.random() * 2 - 1) * 50; // ~5% detune
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.detune.setValueAtTime(detune, now);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.004);
    osc.start(now);
    osc.stop(now + 0.005);
    return;
  }

  if (kind === 'pop') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.055);
    return;
  }

  if (kind === 'on' || kind === 'off') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(kind === 'on' ? 440 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(kind === 'on' ? 680 : 380, now + 0.07);
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.085);
    return;
  }

  if (kind === 'ok') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.07);
    osc.frequency.setValueAtTime(783.99, now + 0.14);
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.29);
    return;
  }

  if (kind === 'bad') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(135, now + 0.16);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.19);
    return;
  }

  // squeak
  osc.type = 'sine';
  osc.frequency.setValueAtTime(740, now);
  osc.frequency.exponentialRampToValueAtTime(1180, now + 0.06);
  gain.gain.setValueAtTime(0.45, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.start(now);
  osc.stop(now + 0.085);
}

export function initSoundDelegation(): void {
  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target.closest('[data-sound]') : null;
    if (!el) return;
    const kind = el.getAttribute('data-sound') as SoundKind | null;
    if (kind) playSound(kind);
  });

  document.addEventListener(
    'pointerenter',
    (e) => {
      const el =
        e.target instanceof Element ? e.target.closest('[data-sound="tick"]') : null;
      if (el) playSound('tick');
    },
    true
  );
}
