/*
 * The computer's sounds: a key clack and a short blip, made on the spot with Web Audio (no files to
 * load). They play when someone presses a key or picks a site, never by themselves, and the button in
 * the header turns them off.
 */

export type Sound = "left" | "right" | "enter";

const STORAGE_KEY = "mortise-sound";
const listeners = new Set<() => void>();
let on: boolean | undefined;
let audio: AudioContext | undefined;

/** Whether sound is on. Remembered in this browser, where it allows that. */
export function soundIsOn() {
  if (on === undefined) {
    try {
      on = localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      on = true;
    }
  }
  return on;
}

export function setSound(next: boolean) {
  on = next;
  try {
    localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
  } catch {
    // Private windows may refuse; the choice still holds for this visit.
  }
  listeners.forEach((listener) => listener());
}

/** For useSyncExternalStore. */
export function onSoundChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const PITCH = { left: 494, right: 740, enter: 330 };

/** Plays a key: one of the computer's, or any other at its own pitch (in hertz). */
export function playSound(sound: Sound | number) {
  if (!soundIsOn()) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    const t = audio.currentTime;

    // The clack: a very short burst of noise.
    const noise = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.05), audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 4;
    }
    const clack = new AudioBufferSourceNode(audio, { buffer: noise });
    const tone = new BiquadFilterNode(audio, { type: "bandpass", frequency: sound === "enter" ? 1200 : 2100, Q: 1.1 });
    clack.connect(tone).connect(new GainNode(audio, { gain: 0.45 })).connect(audio.destination);
    clack.start(t);

    // The blip: higher for →, lower for ←, and falling away for Enter.
    const blip = new OscillatorNode(audio, {
      type: "square",
      frequency: typeof sound === "number" ? sound : PITCH[sound],
    });
    const volume = new GainNode(audio, { gain: 0 });
    if (sound === "enter") {
      blip.frequency.setValueAtTime(PITCH.enter, t + 0.02);
      blip.frequency.exponentialRampToValueAtTime(70, t + 0.3);
    }
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(0.05, t + 0.03);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + (sound === "enter" ? 0.32 : 0.12));
    blip.connect(volume).connect(audio.destination);
    blip.start(t + 0.02);
    blip.stop(t + 0.4);
  } catch {
    // No audio here. Everything else still works.
  }
}
