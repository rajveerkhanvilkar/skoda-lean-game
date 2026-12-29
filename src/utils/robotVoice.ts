import { Language } from '../types';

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

// Explicitly includes Chrome/Edge remote/system voices that have female speakers without "female" in their name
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
    .replace(/\b(\d+)\s*x\b/gi, '$1 times')
    .replace(/&/g, ' and ')
    .replace(/[—–]+/g, ', ')
    .replace(/[◀▶▲▼↻✓➤×•·“”"']/g, ' ')
    .replace(/\b([A-Z]{3,})\b/g, (word) =>
      PRESERVE_ACRONYMS.has(word) ? word : word.toLowerCase(),
    )
    .replace(/\s+/g, ' ')
    .trim();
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

function pickMaleHumanVoice(lang: Language): {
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

    // 1. STRICT MAN VOICE LOCK (+3000 for male, -3000 for female!)
    if (male && !female) {
      score += 3000;
    } else if (female) {
      score -= 3000;
    }

    // 2. Massive boost for Indian voices so Indian Male (Prabhat/Madhur/Manohar/Ravi/Hemant/Rishi) always takes #1!
    if (indian) {
      score += 1200;
    }

    // 3. Language alignment
    if (lang === 'en') {
      if (vLang.startsWith('en-in') || (indian && vLang.startsWith('en'))) score += 400;
      else if (vLang.startsWith('hi') && male) score += 320;
      else if (vLang.startsWith('en')) score += 180;
    } else if (lang === 'hi') {
      if (vLang.startsWith('hi')) score += 450;
      else if (vLang.startsWith('mr')) score += 300;
      else if (vLang.startsWith('en-in')) score += 220;
      else if (vLang.startsWith('en')) score += 80;
    } else {
      if (vLang.startsWith('mr')) score += 480;
      else if (vLang.startsWith('hi')) score += 360;
      else if (vLang.startsWith('en-in')) score += 220;
      else if (vLang.startsWith('en')) score += 80;
    }

    // 4. Natural neural voice quality & local Pitch control reliability
    if (name.includes('natural') || name.includes('online') || name.includes('neural')) {
      score += 80;
    }
    if (v.localService) {
      score += 25;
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
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore speech errors
  }
}

export function speakRobot(
  text: string | null | undefined,
  lang: Language,
  enabled: boolean,
  force = false,
): void {
  if (!enabled || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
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

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const { voice, supportsDevanagari } = pickMaleHumanVoice(lang);
    const hasDevanagari = /[\u0900-\u097F]/.test(clean);
    const spokenText =
      hasDevanagari && !supportsDevanagari ? devanagariToRoman(clean) : clean;

    const utter = new SpeechSynthesisUtterance(spokenText);
    utter.lang = voice?.lang || (lang === 'en' ? 'en-IN' : lang === 'hi' ? 'hi-IN' : 'mr-IN');
    if (voice) utter.voice = voice;

    // Warm deep natural human man pitch (0.82 on local voices gives crisp heavy baritone)
    utter.pitch = voice?.localService ? 0.82 : 0.88;
    utter.rate = lang === 'en' ? 0.96 : 0.95;
    utter.volume = 1;

    synth.speak(utter);
  } catch {
    // Graceful no-op when browser blocks or lacks TTS voices
  }
}
