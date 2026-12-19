/**
 * Audio playback utility for Japanese pronunciation (Web Speech API ja-JP)
 * and gentle Web Audio API feedback chimes (correct, retry, celebration).
 * Fails gracefully in environments without speech voices or audio hardware.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playFeedbackTone(kind: 'correct' | 'encourage' | 'celebrate' | 'tap'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const playNote = (freq: number, start: number, duration: number, peakGain = 0.08) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'encourage' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    if (kind === 'tap') {
      playNote(520, now, 0.06, 0.04);
    } else if (kind === 'correct') {
      playNote(587.33, now, 0.14, 0.07); // D5
      playNote(880, now + 0.08, 0.22, 0.08); // A5
    } else if (kind === 'encourage') {
      playNote(349.23, now, 0.14, 0.05); // F4
      playNote(329.63, now + 0.09, 0.16, 0.04); // E4
    } else if (kind === 'celebrate') {
      // Gentle pentatonic koto-inspired rising arpeggio
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => playNote(n, now + idx * 0.075, 0.28, 0.075));
    }
  } catch {
    // Ignore audio synthesis issues
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopJapaneseSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancellation issues
  }
}

export function speakJapanese(
  text: string,
  options?: { slow?: boolean; onStart?: () => void; onEnd?: () => void }
): boolean {
  if (!text) return false;

  if (!isSpeechSupported()) {
    playFeedbackTone('tap');
    options?.onStart?.();
    setTimeout(() => options?.onEnd?.(), 350);
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = options?.slow ? 0.72 : 0.96;
    utterance.pitch = 1.04;

    const voices = synth.getVoices();
    const japaneseVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ja')) ?? null;
    if (japaneseVoice) {
      utterance.voice = japaneseVoice;
    }

    let ended = false;
    const finish = () => {
      if (!ended) {
        ended = true;
        options?.onEnd?.();
      }
    };

    utterance.onstart = () => options?.onStart?.();
    utterance.onend = finish;
    utterance.onerror = finish;

    options?.onStart?.();
    synth.speak(utterance);
    // Safety fallback timer in case headless browser never emits onend
    const rateFactor = options?.slow ? 230 : 170;
    const fallbackMs = Math.max(2600, Math.min(26000, text.length * rateFactor));
    setTimeout(finish, fallbackMs);
    return true;
  } catch {
    playFeedbackTone('tap');
    options?.onEnd?.();
    return false;
  }
}
