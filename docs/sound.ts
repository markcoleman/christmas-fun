import track from "./art/north-pole.mp3";

// Short UI sound effects are gated by a user gesture.
let context: AudioContext | undefined;
let mix: GainNode;
let music: HTMLAudioElement | undefined;
let enabled = false;
let theme = false;

export function tone(pitch: number, length = 0.33, delay = 0, volume = 0.13) {
  if (!enabled || !context) return;
  const when = context.currentTime + delay;
  const note = context.createOscillator();
  const envelope = context.createGain();
  note.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
  note.type = "sine";
  envelope.gain.setValueAtTime(0.0001, when);
  envelope.gain.exponentialRampToValueAtTime(volume, when + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, when + length);
  note.connect(envelope).connect(mix);
  note.start(when);
  note.stop(when + length);
}

export function chime(notes = [72, 76, 79, 84]) {
  notes.forEach((n, i) => tone(n, 0.6, i * 0.085));
}

export function setSound(on: boolean) {
  if (on && !context) {
    if (!window.AudioContext) return false;
    context = new AudioContext();
    mix = context.createGain();
    mix.connect(context.destination);
  }
  enabled = on;
  if (context) {
    mix.gain.setTargetAtTime(on ? 0.7 : 0, context.currentTime, 0.01);
    if (on) void context.resume();
  }
  if (on) chime();
  playTheme(theme);
  return enabled;
}
export function soundOn() {
  return enabled;
}

export function playTheme(want: boolean) {
  theme = want;
  if (!enabled || !theme || document.hidden) {
    music?.pause();
    return;
  }
  if (!music) {
    music = new Audio(track);
    music.loop = true;
    music.volume = 0.38;
  }
  void music.play().catch(() => {
    /* A browser can require another user gesture. */
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) void context?.suspend();
  else if (enabled) void context?.resume();
  playTheme(theme);
});
