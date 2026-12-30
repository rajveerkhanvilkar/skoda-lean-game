import { Language } from '../types';
import { TTS_CLIPS } from './ttsManifest';

const INDIAN_MALE_NAMES = [
  'prabhat',
  'madhur',
  'ravi',
  'manohar',
  'hemant',
  'rishi',
  'aarav',
  'kabir',
  'neeraj',
  'kiran',
  'arjun',
  'rohan',
  'veer',
  'siddharth',
  'vikram',
];

const GENERAL_MALE_HINTS = [
  ...INDIAN_MALE_NAMES,
  'david',
  'mark',
  'george',
  'daniel',
  'guy',
  'alex',
  'ryan',
  'andrew',
  'christopher',
  'james',
  'richard',
  'thomas',
  'male',
  'man',
];

// Known Chrome/Edge/OS female speaker names so Indian Male always takes strict priority
const FEMALE_HINTS = [
  'google हिन्दी',
  'google hindi',
  'google marathi',
  'google मराठी',
  'google us english',
  'google uk english female',
  'zira',
  'hazel',
  'susan',
  'heera',
  'kalpana',
  'swara',
  'neerja',
  'aarohi',
  'ananya',
  'lekha',
  'aditi',
  'raveena',
  'veena',
  'shruti',
  'aria',
  'jenny',
  'sonia',
  'libby',
  'natasha',
  'samantha',
  'victoria',
  'karen',
  'moira',
  'tessa',
  'female',
  'woman',
];

const PRESERVE_ACRONYMS = new Set(['OBD', 'JIT', 'PSI', 'EV', 'AI', 'LED', 'OK', 'TV', 'AR', '3D']);

let lastSpokenKey = '';
let lastSpokenAt = 0;
let activeAudio: HTMLAudioElement | null = null;
let activePlaySeq = 0;
let speakingNow = false;
const speechListeners = new Set<(speaking: boolean) => void>();

function setSpeakingState(next: boolean): void {
  if (speakingNow === next) return;
  speakingNow = next;
  speechListeners.forEach((cb) => {
    try {
      cb(next);
    } catch {
      // ignore listener error
    }
  });
}

export function subscribeRobotSpeech(cb: (speaking: boolean) => void): () => void {
  speechListeners.add(cb);
  return () => {
    speechListeners.delete(cb);
  };
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

/**
 * Fallback transliteration for Devanagari strings ONLY when a device lacks
 * any Hindi/Marathi Male voice so English Male voices speak cleanly instead of staying silent.
 */
function devanagariToRoman(input: string): string {
  const consonants: Record<string, string> = {
    क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ng',
    च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'ny',
    ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
    त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
    प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
    य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh',
    ष: 'sh', स: 's', ह: 'h', ळ: 'l', '\u0958': 'q', '\u0959': 'kh', '\u095A': 'gh', '\u095B': 'z', '\u095C': 'r', '\u095D': 'rh', '\u095E': 'f',
  };
  const indepVowels: Record<string, string> = {
    अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ऋ: 'ri',
    ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऑ: 'o',
  };
  const matras: Record<string, string> = {
    'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o',
  };
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];
    if (consonants[ch]) {
      out += consonants[ch];
      if (next === '्') {
        i += 1;
      } else if (matras[next]) {
        out += matras[next];
        i += 1;
      } else if (next && next !== ' ' && next !== ',' && next !== '.' && next !== '!') {
        out += 'a';
      }
    } else if (indepVowels[ch]) {
      out += indepVowels[ch];
    } else if (ch === 'ं' || ch === 'ँ') {
      out += 'n';
    } else if (ch === 'ः') {
      out += 'h';
    } else if (ch === '।') {
      out += '. ';
    } else if (ch !== '़') {
      out += ch;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function formatSpeechText(raw: string): string {
  return raw
    .replace(/ŠKODA|SKODA/gi, 'Skoda')
    .replace(/\b5S\b/gi, 'Five S')
    .replace(/COMM\./gi, 'Communication')
    .replace(/\b(\d+)\s*\/\s*(\d+)\b/g, '$1 of $2')
    .replace(/\b(\d+)\s*[x×]\b/gi, '$1 times')
    .replace(/\//g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[—–]+/g, ', ')
    .replace(/[◀▶▲▼↻✓➤×•·“”"]/g, ' ')
    .replace(/\b([A-Z]{3,})\b/g, (word) =>
      PRESERVE_ACRONYMS.has(word) ? word : word.toLowerCase(),
    )
    .replace(/\s+/g, ' ')
    .trim();
}

export function hashSpeechKey(lang: Language, formattedText: string): string {
  const input = `${lang}:${formattedText}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + i * 17;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return (h1.toString(36).padStart(7, '0') + h2.toString(36).padStart(7, '0')).slice(0, 12);
}

function isIndianVoice(v: SpeechSynthesisVoice): boolean {
  const vLang = v.lang.toLowerCase();
  const name = v.name.toLowerCase();
  return (
    vLang.includes('-in') ||
    vLang === 'hi' ||
    vLang === 'mr' ||
    name.includes('india') ||
    name.includes('indian') ||
    name.includes('hindi') ||
    name.includes('marathi') ||
    name.includes('हिन्दी') ||
    name.includes('मराठी')
  );
}

function isFemaleVoiceName(nameLower: string): boolean {
  return FEMALE_HINTS.some((f) => nameLower.includes(f));
}

function isMaleVoiceName(nameLower: string): boolean {
  return GENERAL_MALE_HINTS.some((m) => nameLower.includes(m));
}

function pickIndianMaleHumanVoice(lang: Language): {
  voice: SpeechSynthesisVoice | undefined;
  supportsDevanagari: boolean;
} {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { voice: undefined, supportsDevanagari: false };
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return { voice: undefined, supportsDevanagari: false };

  let best: SpeechSynthesisVoice | undefined;
  let bestScore = -99999;

  for (const v of voices) {
    const vLang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    const indian = isIndianVoice(v);
    const male = isMaleVoiceName(name);
    const female = isFemaleVoiceName(name);

    // Filter strictly to compatible English or Indian languages
    if (!vLang.startsWith('en') && !vLang.startsWith('hi') && !vLang.startsWith('mr')) {
      continue;
    }

    let score = 0;

    // 1. Prioritize AUTHENTIC INDIAN ACCENT first, then strict MALE speaker within Indian voices!
    if (indian && male && !female) {
      score += 10000; // e.g. Prabhat, Madhur, Manohar, Ravi, Hemant, Rishi
    } else if (indian && !female) {
      score += 6000; // e.g. Android Indian male system voices (en-in-x-end / hi-in-x-hid)
    } else if (indian) {
      score += 3200; // Keep Indian accent above US/UK foreign voices, lowered pitch-shifted if female
    } else if (male && !female) {
      score += 1200; // Last-resort non-Indian male only if zero Indian voices exist on device
    } else if (female) {
      score -= 3000;
    }

    // 2. Language alignment
    if (lang === 'en') {
      if (vLang.startsWith('en-in') || (indian && vLang.startsWith('en'))) score += 500;
      else if (vLang.startsWith('hi')) score += 320;
      else if (vLang.startsWith('en')) score += 120;
    } else if (lang === 'hi') {
      if (vLang.startsWith('hi')) score += 550;
      else if (vLang.startsWith('mr')) score += 350;
      else if (vLang.startsWith('en-in')) score += 260;
      else if (vLang.startsWith('en')) score += 60;
    } else {
      if (vLang.startsWith('mr')) score += 580;
      else if (vLang.startsWith('hi')) score += 420;
      else if (vLang.startsWith('en-in')) score += 260;
      else if (vLang.startsWith('en')) score += 60;
    }

    // 3. Natural neural voice quality
    if (name.includes('natural') || name.includes('online') || name.includes('neural')) {
      score += 90;
    }
    if (v.localService) {
      score += 20;
    }

    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }

  const chosenLang = best?.lang.toLowerCase() || '';
  const supportsDevanagari = chosenLang.startsWith('hi') || chosenLang.startsWith('mr');
  return { voice: best, supportsDevanagari };
}

export function stopRobotSpeech() {
  activePlaySeq += 1;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore audio stop errors
    }
    activeAudio = null;
  }
  setSpeakingState(false);
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore speech errors
  }
}

function speakBrowserFallback(clean: string, lang: Language, seq: number): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    setSpeakingState(false);
    return;
  }
  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const { voice, supportsDevanagari } = pickIndianMaleHumanVoice(lang);
    const hasDevanagari = /[\u0900-\u097F]/.test(clean);
    const spokenText =
      hasDevanagari && !supportsDevanagari ? devanagariToRoman(clean) : clean;

    const utter = new SpeechSynthesisUtterance(spokenText);
    utter.lang = voice?.lang || (lang === 'en' ? 'en-IN' : lang === 'hi' ? 'hi-IN' : 'mr-IN');
    if (voice) utter.voice = voice;

    const chosenFemaleFallback = voice ? isFemaleVoiceName(voice.name.toLowerCase()) : false;
    utter.pitch = chosenFemaleFallback ? 0.72 : voice?.localService ? 0.84 : 0.9;
    utter.rate = lang === 'en' ? 0.96 : 0.95;
    utter.volume = 1;

    utter.onstart = () => {
      if (seq === activePlaySeq) setSpeakingState(true);
    };
    utter.onend = () => {
      if (seq === activePlaySeq) setSpeakingState(false);
    };
    utter.onerror = () => {
      if (seq === activePlaySeq) setSpeakingState(false);
    };

    synth.speak(utter);
  } catch {
    if (seq === activePlaySeq) setSpeakingState(false);
  }
}

export function speakRobot(
  text: string | null | undefined,
  lang: Language,
  enabled: boolean,
  force = false,
): void {
  if (!enabled || !text || typeof window === 'undefined') {
    return;
  }
  const clean = formatSpeechText(text);
  if (!clean) return;

  const now = Date.now();
  const key = `${lang}:${clean}`;
  if (!force && key === lastSpokenKey && now - lastSpokenAt < 2500) {
    return;
  }
  lastSpokenKey = key;
  lastSpokenAt = now;

  stopRobotSpeech();
  const seq = activePlaySeq;

  const clipId = hashSpeechKey(lang, clean);
  const clipPathKey = `${lang}/${clipId}`;

  if (TTS_CLIPS.has(clipPathKey)) {
    try {
      const audio = new Audio(`/audio/tts/${clipPathKey}.mp3`);
      audio.volume = 1;
      activeAudio = audio;
      setSpeakingState(true);
      audio.onplaying = () => {
        if (seq === activePlaySeq) setSpeakingState(true);
      };
      audio.onended = () => {
        if (seq === activePlaySeq) {
          activeAudio = null;
          setSpeakingState(false);
        }
      };
      audio.onerror = () => {
        if (seq === activePlaySeq) {
          activeAudio = null;
          speakBrowserFallback(clean, lang, seq);
        }
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (seq === activePlaySeq) {
            activeAudio = null;
            speakBrowserFallback(clean, lang, seq);
          }
        });
      }
      return;
    } catch {
      // Fall through to Web Speech API
    }
  }

  speakBrowserFallback(clean, lang, seq);
}
