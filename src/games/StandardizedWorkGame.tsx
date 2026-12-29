import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Wrench, Zap } from 'lucide-react';
import { GameStageShell, GamePhase, StartGuideHint } from '../components/GameStageShell';
import { useApp } from '../context/AppContext';
import { pick } from '../i18n/translations';
import { GameResult, Language } from '../types';
import { sound } from '../utils/sound';

type TileKind = 'tap' | 'double' | 'U' | 'D' | 'L' | 'R';

interface ActiveNote {
  id: number;
  lane: number;
  kind: TileKind;
  noteCode: string;
  spawnAt: number;
  hitAt: number;
  tapsNeeded: number;
  tapsDone: number;
  resolved: boolean;
}

const NOTE_MAP: Record<string, { kind: TileKind; freq: number }> = {
  C: { kind: 'tap', freq: 523.25 },
  E: { kind: 'double', freq: 659.25 },
  G: { kind: 'L', freq: 392.0 },
  H: { kind: 'R', freq: 493.88 },
  C2: { kind: 'U', freq: 783.99 },
  E2: { kind: 'D', freq: 587.33 },
};

const PATTERNS: Array<Record<1 | 2 | 3, string[]>> = [
  {
    1: ['C', 'G', 'C2', 'G'],
    2: ['C', 'G', 'C2', 'G', 'E2', 'C2', 'H', 'G'],
    3: ['C', 'G', 'C2', 'G', 'E2', 'C2', 'H', 'G', 'E', 'G', 'E', 'H', 'C2', 'C2'],
  },
  {
    1: ['C', 'E2', 'H', 'C'],
    2: ['C', 'E2', 'H', 'C', 'G', 'C2', 'E2', 'C2'],
    3: ['C', 'E2', 'H', 'C', 'G', 'C2', 'E2', 'C2', 'E', 'G', 'H', 'C'],
  },
  {
    1: ['C', 'C2', 'H', 'E'],
    2: ['C', 'C2', 'H', 'E', 'G', 'E', 'G', 'E'],
    3: ['C', 'C2', 'H', 'E', 'G', 'E', 'G', 'E', 'E2', 'C2', 'H', 'C2', 'C'],
  },
];

const FALL_SECONDS = 2.2;
const HITLINE_PCT = 76;

function kindHintLabel(kind: TileKind, lang: Language): string {
  if (kind === 'tap') return pick({ en: 'TAP / SPACE', hi: 'टैप / Space', mr: 'टॅप / Space' }, lang);
  if (kind === 'double') return pick({ en: '2x TORQUE', hi: '2x टैप', mr: '2x टॅप' }, lang);
  if (kind === 'L') return pick({ en: 'SWIPE LEFT', hi: 'बाएँ स्वाइप', mr: 'डावीकडे स्वाइप' }, lang);
  if (kind === 'R') return pick({ en: 'SWIPE RIGHT', hi: 'दाएँ स्वाइप', mr: 'उजवीकडे स्वाइप' }, lang);
  if (kind === 'U') return pick({ en: 'SWIPE UP', hi: 'ऊपर स्वाइप', mr: 'वर स्वाइप' }, lang);
  return pick({ en: 'SWIPE DOWN', hi: 'नीचे स्वाइप', mr: 'खाली स्वाइप' }, lang);
}

export const StandardizedWorkGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { lang, t, logGameLaunch, submitGameScore } = useApp();

  const [phase, setPhase] = useState<GamePhase>('splash');
  const [lanes, setLanes] = useState<1 | 2 | 3>(1);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [notes, setNotes] = useState<ActiveNote[]>([]);
  const [laneFlash, setLaneFlash] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean; key: number } | null>(null);
  const [voiceover, setVoiceover] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [guideActive, setGuideActive] = useState(false);

  const guideActiveRef = useRef(false);
  useEffect(() => {
    guideActiveRef.current = guideActive;
  }, [guideActive]);

  const dragStartRef = useRef<{ lane: number; x: number; y: number } | null>(null);

  const simRef = useRef({
    nowSec: 0,
    startSec: 0,
    nextBeatSec: 1.25,
    beatDur: 1.2,
    noteSerial: 1,
    patternBankIdx: 0,
    patternStep: 0,
    lanes: 1 as 1 | 2 | 3,
    lives: 3,
    score: 0,
    combo: 0,
    bestStreak: 0,
    hits: 0,
    perfects: 0,
    wrongGesture: 0,
    missed: 0,
    notes: [] as ActiveNote[],
    ended: false,
  });

  const showFb = useCallback((text: string, ok: boolean) => {
    setFeedback({ text, ok, key: Date.now() + Math.random() });
  }, []);

  const endGame = useCallback(() => {
    const s = simRef.current;
    if (s.ended) return;
    s.ended = true;
    const dur = Math.max(1, Math.round(s.nowSec - s.startSec));
    submitGameScore('standardizace', s.score);
    setGuideActive(false);
    setPhase('ended');
    setVoiceover(t('finishVoiceover'));
    setResult({
      score: s.score,
      durationSeconds: dur,
      voiceover: t('finishVoiceover'),
      metrics: pick(
        {
          en: [
            `Stations: ${s.lanes} of 3`,
            `Longest streak: ${s.bestStreak}`,
            `Operations done: ${s.hits} (${s.perfects} perfect)`,
            `Wrong gestures: ${s.wrongGesture} · missed: ${s.missed}`,
          ],
          hi: [
            `स्टेशन: ${s.lanes} / 3`,
            `सबसे लंबी स्ट्रीक: ${s.bestStreak}`,
            `सही ऑपरेशन: ${s.hits} (${s.perfects} परफेक्ट)`,
            `गलत जेस्चर: ${s.wrongGesture} · छूटे: ${s.missed}`,
          ],
          mr: [
            `स्टेशन: ${s.lanes} / 3`,
            `सलग अचूक मालिका: ${s.bestStreak}`,
            `पूर्ण कामे: ${s.hits} (${s.perfects} अचूक)`,
            `चुकीचे स्वाइप: ${s.wrongGesture} · सुटलेले: ${s.missed}`,
          ],
        },
        lang,
      ),
    });
  }, [lang, submitGameScore, t]);

  const initSession = useCallback((isTut: boolean) => {
    const s = simRef.current;
    const now = performance.now() / 1000;
    s.nowSec = now;
    s.startSec = now;
    s.nextBeatSec = now + 1.25;
    s.beatDur = 1.2;
    s.noteSerial = 1;
    s.patternBankIdx = Math.floor(Math.random() * PATTERNS.length);
    s.patternStep = 0;
    s.lanes = 1;
    s.lives = 3;
    s.score = 0;
    s.combo = 0;
    s.bestStreak = 0;
    s.hits = 0;
    s.perfects = 0;
    s.wrongGesture = 0;
    s.missed = 0;
    s.notes = [];
    s.ended = false;

    if (isTut) {
      s.notes.push({
        id: s.noteSerial++,
        lane: 0,
        kind: 'tap',
        noteCode: 'C',
        spawnAt: now,
        hitAt: now + 2.4,
        tapsNeeded: 1,
        tapsDone: 0,
        resolved: false,
      });
    }

    setLanes(1);
    setLives(3);
    setScore(0);
    setCombo(0);
    setNotes([...s.notes]);
    setFeedback(null);
    setLaneFlash(null);
    setResult(null);
  }, []);

  const startPlay = useCallback(() => {
    sound.unlock();
    sound.click(true);
    logGameLaunch('standardizace');
    initSession(false);
    setGuideActive(true);
    setPhase('playing');
    setVoiceover(
      pick(
        {
          en: 'Tap or swipe right as each falling tile reaches the glowing dashed takt line!',
          hi: 'नीचे चमकती डैश लाइन पर टाइल पहुँचते ही टैप या तीर की दिशा में स्वाइप करें!',
          mr: 'खालच्या चमकणाऱ्या डॅश लाईनवर टाइल येताच टॅप किंवा बाणाच्या दिशेने स्वाइप करा!',
        },
        lang,
      ),
    );
  }, [initSession, lang, logGameLaunch]);

  const startTutorial = useCallback(() => {
    sound.unlock();
    sound.click(true);
    initSession(true);
    setGuideActive(true);
    setPhase('tutorial');
    setVoiceover(
      pick(
        {
          en: 'Tap the green dot tile right as it touches the dashed takt line! Missing costs 1 of 3 lives.',
          hi: 'हरी गोल टाइल जैसे ही डैश लाइन छुए, स्क्रीन पर टैप करें या Space दबाएं!',
          mr: 'हिरवे वर्तुळ डॅश लाईनला स्पर्श करताच टॅप करा किंवा Space दाबा!',
        },
        lang,
      ),
    );
  }, [initSession, lang]);

  const triggerGesture = useCallback(
    (laneIdx: number, gesture: TileKind) => {
      if (phase !== 'playing' && phase !== 'tutorial') return;
      const s = simRef.current;

      let bestNote: ActiveNote | null = null;
      let bestDiff = 0.36;
      for (const n of s.notes) {
        if (n.resolved || n.lane !== laneIdx) continue;
        const diff = Math.abs(s.nowSec - n.hitAt);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestNote = n;
        }
      }

      if (!bestNote) return;

      const matches = bestNote.kind === gesture || (bestNote.kind === 'double' && gesture === 'tap');

      if (!matches) {
        s.wrongGesture += 1;
        s.combo = 0;
        setCombo(0);
        sound.fail();
        showFb(pick({ en: 'Wrong gesture', hi: 'गलत स्वाइप', mr: 'चुकीची कृती' }, lang), false);
        return;
      }

      bestNote.tapsDone += 1;
      const noteFreq = NOTE_MAP[bestNote.noteCode]?.freq || 523.25;
      sound.tone(noteFreq, 120, 'triangle', 0.14);

      if (bestNote.tapsDone < bestNote.tapsNeeded) {
        setNotes([...s.notes]);
        return;
      }

      bestNote.resolved = true;
      const isPerfect = bestDiff <= 0.1;

      if (phase === 'tutorial') {
        sound.success();
        showFb(pick({ en: 'PERFECT!', hi: 'परफेक्ट!', mr: 'अचूक!' }, lang), true);
        window.setTimeout(startPlay, 380);
        return;
      }

      s.hits += 1;
      if (isPerfect) s.perfects += 1;
      s.combo += 1;
      s.bestStreak = Math.max(s.bestStreak, s.combo);

      if (s.hits >= 3 && guideActiveRef.current) {
        setGuideActive(false);
      }

      const basePts = 50 + Math.min(100, s.combo * 5);
      const pts = Math.round(isPerfect ? basePts * 1.5 : basePts);
      s.score += pts;

      setScore(s.score);
      setCombo(s.combo);
      showFb(isPerfect ? `PERFECT +${pts}` : `GOOD +${pts}`, true);

      if (s.lanes === 1 && s.combo >= 10) {
        s.lanes = 2;
        setLanes(2);
        sound.promote();
        setVoiceover(
          pick({ en: 'Promoted to Station 2!', hi: 'शाबाश! स्टेशन 2 अनलॉक हुआ!', mr: 'शाब्बास! स्टेशन 2 सुरू झाले!' }, lang),
        );
      } else if (s.lanes === 2 && s.combo >= 15) {
        s.lanes = 3;
        setLanes(3);
        sound.promote();
        setVoiceover(
          pick({ en: 'Promoted to Station 3!', hi: 'कमाल! स्टेशन 3 अनलॉक हुआ!', mr: 'उत्कृष्ट! स्टेशन 3 सुरू झाले!' }, lang),
        );
      }
      setNotes([...s.notes]);
    },
    [lang, phase, showFb, startPlay],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing' && phase !== 'tutorial') return;
      let gesture: TileKind | null = null;
      if (e.key === ' ' || e.key === 'Enter') gesture = 'tap';
      else if (e.key === 'ArrowUp' || e.key === 'w') gesture = 'U';
      else if (e.key === 'ArrowDown' || e.key === 's') gesture = 'D';
      else if (e.key === 'ArrowLeft' || e.key === 'a') gesture = 'L';
      else if (e.key === 'ArrowRight' || e.key === 'd') gesture = 'R';
      if (!gesture) return;
      e.preventDefault();

      const s = simRef.current;
      let targetLane = 0;
      let minAbs = 999;
      for (const n of s.notes) {
        if (n.resolved) continue;
        const abs = Math.abs(s.nowSec - n.hitAt);
        if (abs < minAbs) {
          minAbs = abs;
          targetLane = n.lane;
        }
      }
      triggerGesture(targetLane, gesture);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, triggerGesture]);

  useEffect(() => {
    if (phase !== 'playing' && phase !== 'tutorial') return;
    let raf = 0;
    const tick = () => {
      const s = simRef.current;
      if (s.ended) return;
      const now = performance.now() / 1000;
      s.nowSec = now;

      if (phase === 'playing') {
        const elapsed = now - s.startSec;
        if (guideActiveRef.current && elapsed > 14) {
          setGuideActive(false);
        }
        const tNorm = Math.min(1, elapsed / 240);
        const eased = tNorm * (2 - tNorm);
        s.beatDur = 1.2 + (0.42 - 1.2) * eased;

        if (now >= s.nextBeatSec) {
          const bank = PATTERNS[s.patternBankIdx][s.lanes];
          const code = bank[s.patternStep % bank.length];
          const spec = NOTE_MAP[code] || NOTE_MAP.C;
          const lane = s.lanes === 1 ? 0 : s.patternStep % s.lanes;
          s.notes.push({
            id: s.noteSerial++,
            lane,
            kind: spec.kind,
            noteCode: code,
            spawnAt: now,
            hitAt: now + FALL_SECONDS,
            tapsNeeded: spec.kind === 'double' ? 2 : 1,
            tapsDone: 0,
            resolved: false,
          });
          s.patternStep += 1;
          s.nextBeatSec = now + s.beatDur;
          sound.tone(180, 35, 'sine', 0.04);
        }

        for (const n of s.notes) {
          if (!n.resolved && now - n.hitAt > 0.25) {
            n.resolved = true;
            s.missed += 1;
            s.combo = 0;
            s.lives = Math.max(0, s.lives - 1);
            setLives(s.lives);
            setCombo(0);
            setLaneFlash(n.lane);
            window.setTimeout(() => setLaneFlash(null), 350);
            sound.fail();
            showFb(pick({ en: 'Missed operation', hi: 'मिस हो गया', mr: 'हुकले' }, lang), false);
            if (s.lives <= 0) {
              endGame();
              return;
            }
          }
        }
      } else if (phase === 'tutorial') {
        const tutNote = s.notes[0];
        if (tutNote && now > tutNote.hitAt + 0.4) {
          tutNote.spawnAt = now;
          tutNote.hitAt = now + 2.2;
        }
      }

      s.notes = s.notes.filter((n) => !n.resolved && now - n.hitAt < 0.6);
      setNotes([...s.notes]);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [endGame, lang, phase, showFb]);

  const renderTileVisual = (note: ActiveNote) => {
    const bgByKind: Record<TileKind, string> = {
      tap: 'linear-gradient(155deg, #9cf7c0 0%, #36c978 55%, #177844 100%)',
      double: 'linear-gradient(155deg, #d7b4f3 0%, #9867c5 55%, #5b3182 100%)',
      U: 'linear-gradient(155deg, #6ef5cb 0%, #14b584 55%, #09694b 100%)',
      D: 'linear-gradient(155deg, #6beff7 0%, #12b1bf 55%, #09626b 100%)',
      L: 'linear-gradient(155deg, #fff59e 0%, #e5cb34 55%, #8f7b0d 100%)',
      R: 'linear-gradient(155deg, #ffd185 0%, #ea9028 55%, #8a4906 100%)',
    };
    const symbolByKind: Record<TileKind, React.ReactNode> = {
      tap: <Wrench size={24} color="#06231b" strokeWidth={2.7} />,
      double: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#ffffff', fontWeight: 900, fontSize: 15 }}>
          <Zap size={20} color="#ffffff" fill="#ffe66d" strokeWidth={2.4} />
          <span>2x</span>
        </span>
      ),
      U: <ArrowUp size={26} color="#06231b" strokeWidth={3} />,
      D: <ArrowDown size={26} color="#06231b" strokeWidth={3} />,
      L: <ArrowLeft size={26} color="#06231b" strokeWidth={3} />,
      R: <ArrowRight size={26} color="#06231b" strokeWidth={3} />,
    };

    return (
      <div style={{ width: '82%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
        <div
          style={{
            width: '100%',
            height: 56,
            borderRadius: 15,
            background: bgByKind[note.kind],
            borderTop: '2.5px solid rgba(255,255,255,0.72)',
            borderBottom: '6px solid rgba(4, 22, 16, 0.55)',
            boxShadow:
              note.tapsDone > 0
                ? '0 0 0 3px #ffffff, 0 8px 20px rgba(255,255,255,0.88)'
                : '0 10px 18px rgba(0, 0, 0, 0.52), inset 0 2px 6px rgba(255,255,255,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {symbolByKind[note.kind]}
        </div>
        {(guideActive || phase === 'tutorial') && (
          <span
            style={{
              padding: '2px 7px',
              borderRadius: 999,
              backgroundColor: 'rgba(6, 35, 27, 0.9)',
              border: '1px solid #ffe66d',
              color: '#ffe66d',
              fontSize: 9.5,
              fontWeight: 900,
              whiteSpace: 'nowrap',
            }}
          >
            {kindHintLabel(note.kind, lang)}
          </span>
        )}
      </div>
    );
  };

  const nextUpcoming = notes.find((n) => !n.resolved);
  const guideHint: StartGuideHint | null = guideActive
    ? {
        active: true,
        stepText: nextUpcoming ? kindHintLabel(nextUpcoming.kind, lang) : '1 / 2',
        what: nextUpcoming
          ? `${pick({ en: 'Next action:', hi: 'अगला कदम:', mr: 'पुढची कृती:' }, lang)} ${kindHintLabel(nextUpcoming.kind, lang)}`
          : pick(
              {
                en: 'Wait for falling tiles and hit in rhythm!',
                hi: 'नीचे गिरती टाइल के साथ सही लय में टैप/स्वाइप करें!',
                mr: 'खाली येणाऱ्या टाइलनुसार अचूक लयीत टॅप/स्वाइप करा!',
              },
              lang,
            ),
        where: pick(
          {
            en: 'Hit ON the green dashed takt line near the bottom (Touch or Arrows/Space)!',
            hi: 'नीचे हरी डैश लाइन पर आते ही टैप या स्वाइप करें (या Space/Arrow दबाएं)!',
            mr: 'खालच्या हिरव्या डॅश लाईनवर येताच टॅप/स्वाइप करा (किंवा Space/Arrow वापरा)!',
          },
          lang,
        ),
        onDismiss: () => setGuideActive(false),
      }
    : null;

  return (
    <GameStageShell
      phase={phase}
      voiceover={voiceover}
      guide={guideHint}
      onReplayGuide={() => setGuideActive(true)}
      onBack={onExit}
      onStartPlay={startPlay}
      onStartTutorial={startTutorial}
      onSkipTutorial={startPlay}
      onPlayAgain={startPlay}
      result={result}
      hudCenter={
        phase === 'playing' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="hud-chip" style={{ gap: 4 }}>
              {[0, 1, 2].map((i) => (
                <svg key={i} width="17" height="15" viewBox="0 0 58 50">
                  <path
                    d="M6.17,6.17c2.64-2.64,5.97-3.98,9.32-3.98s6.96,1.3,9.35,4.01l4.11,4.11,4.14-4.14c2.64-2.64,5.97-3.98,9.32-3.98s6.69,1.35,9.32,3.98c5.29,5.29,5.34,13.93-.01,18.96l-22.77,22.77L10.95,30.2l-4.79-5.09c-5.3-5.31-5.29-13.63.01-18.93Z"
                    fill={i < lives ? '#78faae' : 'none'}
                    stroke="#78faae"
                    strokeWidth="4.4"
                  />
                </svg>
              ))}
            </div>
            <div className="hud-chip">{score}</div>
            {combo >= 2 && (
              <div className="hud-chip" style={{ borderColor: '#ffe66d', color: '#ffe66d' }}>
                ×{combo}
              </div>
            )}
          </div>
        ) : null
      }
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          padding: '62px 14px 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          backgroundImage: 'linear-gradient(180deg, rgba(6,35,27,0.42), rgba(6,35,27,0.68)), url(/art/std-work-3d.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: 20,
        }}
      >
        <div
          style={{
            padding: '5px 18px',
            borderRadius: '10px 10px 0 0',
            backgroundColor: '#78a7ba',
            color: '#06231b',
            fontSize: 12,
            fontWeight: 900,
            letterSpacing: '0.1em',
          }}
        >
          {pick(
            { en: `STATION ${lanes}`, hi: `स्टेशन ${lanes}`, mr: `स्टेशन ${lanes}` },
            lang,
          )}
        </div>

        <div
          style={{
            flex: 1,
            width: lanes === 1 ? '44%' : lanes === 2 ? '78%' : '98%',
            transition: 'width 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
            display: 'flex',
            gap: 10,
            position: 'relative',
          }}
        >
          {Array.from({ length: lanes }).map((_, laneIdx) => {
            const laneNotes = notes.filter((n) => n.lane === laneIdx);
            const isFlashed = laneFlash === laneIdx;
            return (
              <div
                key={laneIdx}
                onPointerDown={(e) => {
                  dragStartRef.current = { lane: laneIdx, x: e.clientX, y: e.clientY };
                }}
                onPointerUp={(e) => {
                  const start = dragStartRef.current;
                  dragStartRef.current = null;
                  if (!start) return;
                  const dx = e.clientX - start.x;
                  const dy = e.clientY - start.y;
                  if (Math.hypot(dx, dy) > 22) {
                    if (Math.abs(dx) > Math.abs(dy)) {
                      triggerGesture(laneIdx, dx > 0 ? 'R' : 'L');
                    } else {
                      triggerGesture(laneIdx, dy > 0 ? 'D' : 'U');
                    }
                  } else {
                    triggerGesture(laneIdx, 'tap');
                  }
                }}
                style={{
                  flex: 1,
                  position: 'relative',
                  borderLeft: '6px solid #78a7ba',
                  borderRight: '6px solid #78a7ba',
                  borderBottom: '12px solid #78a7ba',
                  borderRadius: '0 0 12px 12px',
                  background: isFlashed
                    ? 'rgba(255, 90, 110, 0.52)'
                    : 'repeating-linear-gradient(180deg, rgba(28, 62, 48, 0.86) 0 22px, rgba(16, 42, 32, 0.9) 22px 44px)',
                  boxShadow: 'inset 0 0 24px rgba(0, 0, 0, 0.65), 0 12px 24px rgba(0,0,0,0.45)',
                  overflow: 'hidden',
                  touchAction: 'none',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: `${HITLINE_PCT - 9}%`,
                    height: '18%',
                    backgroundColor: 'rgba(120, 250, 174, 0.22)',
                  }}
                />

                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: `${HITLINE_PCT}%`,
                    borderTop: '3px dashed #78faae',
                    pointerEvents: 'none',
                  }}
                />

                {(guideActive || phase === 'tutorial') && laneIdx === 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: `${HITLINE_PCT + 6}%`,
                      transform: 'translateX(-50%)',
                      padding: '2px 8px',
                      borderRadius: 999,
                      backgroundColor: '#78faae',
                      color: '#06231b',
                      fontSize: 9.5,
                      fontWeight: 900,
                      whiteSpace: 'nowrap',
                      pointerEvents: 'none',
                    }}
                  >
                    {pick({ en: 'HIT LINE', hi: 'यहाँ टैप/स्वाइप', mr: 'इथे टॅप/स्वाइप' }, lang)}
                  </div>
                )}

                {laneNotes.map((n) => {
                  const pct = HITLINE_PCT - ((n.hitAt - simRef.current.nowSec) / FALL_SECONDS) * HITLINE_PCT;
                  return (
                    <div
                      key={n.id}
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: `${pct}%`,
                        transform: 'translateY(-50%)',
                        display: 'flex',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                      }}
                    >
                      {renderTileVisual(n)}
                    </div>
                  );
                })}
              </div>
            );
          })}

          {feedback && (
            <div
              key={feedback.key}
              className="animate-float-up"
              style={{
                position: 'absolute',
                left: '50%',
                top: '28%',
                transform: 'translateX(-50%)',
                fontSize: 20,
                fontWeight: 900,
                color: feedback.ok ? '#9cf7c0' : '#ff5f52',
                textShadow: '0 2px 10px rgba(0,0,0,0.75)',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
            >
              {feedback.text}
            </div>
          )}
        </div>
      </div>
    </GameStageShell>
  );
};
