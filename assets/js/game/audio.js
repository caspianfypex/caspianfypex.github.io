// audio.js - tiny synthesised sound effects. Off until the player turns them on.

// Each sound is a list of [frequency in Hz, start time, length] in seconds
const SOUNDS = {
  open: [[440, 0, 0.07], [660, 0.07, 0.09]],
  achievement: [[523, 0, 0.09], [659, 0.09, 0.09], [784, 0.18, 0.16]],
  robot: [[880, 0, 0.06], [1175, 0.08, 0.06], [988, 0.16, 0.06], [1319, 0.24, 0.1]],
  win: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.3]]
};

export function createAudio() {
  let on = false;
  let context = null;

  function play(name) {
    if (!on || !context) return;
    try {
      SOUNDS[name].forEach(([frequency, start, length]) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const at = context.currentTime + start;
        oscillator.type = "square";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.05, at);
        gain.gain.exponentialRampToValueAtTime(0.001, at + length);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + length);
      });
    } catch {
      // Sound is a bonus: never let it break the game
    }
  }

  return {
    get on() { return on; },
    get state() { return context?.state ?? "none"; },
    /** Call from a click, because browsers only allow audio after a user action */
    toggle() {
      on = !on;
      if (on) {
        try {
          context ??= new AudioContext();
          context.resume();
          play("open");
        } catch {
          on = false;
        }
      }
      return on;
    },
    play
  };
}
