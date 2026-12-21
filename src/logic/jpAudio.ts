/**
 * Reliable Japanese Audio Player:
 * 1. Primary: Plays real bundled native Japanese MP3 files (public/audio/jp/*.mp3)
 *    with adjustable playbackRate (1.0 normal / 0.72 slow) — zero kanji misreadings
 *    and zero Web Speech API silent stalls across iOS Safari, Android, and Desktop!
 * 2. Fallback (for live-translated custom Japanese text or file:// offline mode):
 *    Fixed Web Speech API with voiceschanged cache, GC-safe utterance ref,
 *    and 60ms post-cancel delay so Chrome/Safari never drop audio silently.
 */

let currentAudio: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let cachedJaVoice: SpeechSynthesisVoice | null = null;

function pickBestJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedJaVoice;

  const preferred =
    voices.find((v) => v.lang.toLowerCase() === 'ja-jp' && /kyoko|o-ren|google|haruka|nanami|ayumi/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase() === 'ja-jp') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ja')) ||
    null;

  if (preferred) cachedJaVoice = preferred;
  return preferred;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickBestJapaneseVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    pickBestJapaneseVoice();
  });
}

export function stopJapaneseAudio(): void {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }
  currentUtterance = null;
}

function speakWithWebSpeech(
  text: string,
  rate: number,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined') {
    onEnd?.();
    return;
  }
  if (!('speechSynthesis' in window)) {
    onEnd?.();
    window.open(
      `https://translate.google.com/?sl=ja&tl=zh-TW&text=${encodeURIComponent(text)}&op=translate`,
      '_blank',
      'noopener,noreferrer'
    );
    return;
  }

  const synth = window.speechSynthesis;
  const needsCancelDelay = synth.speaking || synth.pending;
  if (needsCancelDelay) {
    synth.cancel();
  }

  const runSpeak = () => {
    try {
      if (synth.paused) synth.resume();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ja-JP';
      utter.rate = rate;
      const jaVoice = pickBestJapaneseVoice();
      if (jaVoice) utter.voice = jaVoice;

      utter.onstart = () => onStart?.();
      utter.onend = () => {
        currentUtterance = null;
        onEnd?.();
      };
      utter.onerror = () => {
        currentUtterance = null;
        onEnd?.();
      };

      // Hold a module reference so Chromium GC never kills the utterance mid-speech
      currentUtterance = utter;
      synth.speak(utter);
    } catch {
      onEnd?.();
    }
  };

  if (needsCancelDelay) {
    window.setTimeout(runSpeak, 70);
  } else {
    runSpeak();
  }
}

export function playJapaneseAudio(params: {
  text: string;
  kanaFallback?: string;
  audioFile?: string;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}): void {
  const { text, kanaFallback, audioFile, rate = 1.0, onStart, onEnd } = params;
  stopJapaneseAudio();

  // 1. Prefer real bundled native Japanese MP3 when available (served over HTTP/HTTPS)
  const canUseBundledMp3 =
    Boolean(audioFile) &&
    typeof window !== 'undefined' &&
    window.location.protocol !== 'file:';

  if (canUseBundledMp3 && audioFile) {
    const base = import.meta.env.BASE_URL || '/';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    const url = `${normalizedBase}${audioFile.replace(/^\/+/, '')}`;

    const audio = new Audio(url);
    audio.playbackRate = rate;
    currentAudio = audio;

    audio.onplay = () => onStart?.();
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      // Fallback cleanly to fixed Web Speech API with kana text if MP3 fails
      const cleanKana = kanaFallback ? kanaFallback.replace(/\s+/g, '') : text;
      speakWithWebSpeech(cleanKana, rate, onStart, onEnd);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (currentAudio === audio) currentAudio = null;
        const cleanKana = kanaFallback ? kanaFallback.replace(/\s+/g, '') : text;
        speakWithWebSpeech(cleanKana, rate, onStart, onEnd);
      });
    }
    return;
  }

  // 2. Live-translated text or file:// offline fallback
  const speechInput = kanaFallback ? kanaFallback.replace(/\s+/g, '') : text;
  speakWithWebSpeech(speechInput, rate, onStart, onEnd);
}
