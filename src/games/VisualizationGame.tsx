import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameStageShell, GamePhase, StartGuideHint } from '../components/GameStageShell';
import { Sprite3D } from '../components/Sprite3D';
import { useApp } from '../context/AppContext';
import { pick } from '../i18n/translations';
import { GameResult } from '../types';
import { sound } from '../utils/sound';
import { drawCanvasSprite3D, preloadSpriteImages } from '../utils/spriteCatalog';

const GRID_ROWS = [
  '.####A####.',
  '.#...#...#.',
  '.#...#...#.',
  '.A#A#L#A#A.',
  '.#.#.#.#.#.',
  '.#.#.#.#.#.',
  '.A#A#A#A#A.',
  '.#.#.#.#.#.',
  '.#.#.D.#.#.',
  '.A#A#L#A#A.',
  '.#...#...#.',
  '.#...#...#.',
  '.####A####.',
  '.....X.....',
];

const INITIAL_ARROWS: Record<string, number> = {
  '5,0': 3,
  '1,3': 2,
  '3,3': 2,
  '7,3': 2,
  '9,3': 2,
  '1,6': 2,
  '3,6': 1,
  '5,6': 2,
  '7,6': 2,
  '9,6': 2,
  '1,9': 2,
  '3,9': 3,
  '7,9': 3,
  '9,9': 2,
  '5,12': 3,
};

interface Forklift {
  axis: 'h' | 'v';
  fixed: number;
  min: number;
  max: number;
  pos: number;
  dir: 1 | -1;
}

interface StarItem {
  id: number;
  c: number;
  r: number;
  golden: boolean;
}

function isTrack(c: number, r: number): boolean {
  if (r < 0 || r >= GRID_ROWS.length || c < 0 || c >= 11) return false;
  return GRID_ROWS[r][c] !== '.';
}

export const VisualizationGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { lang, t, logGameLaunch, submitGameScore } = useApp();

  const [phase, setPhase] = useState<GamePhase>('splash');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [starsCollected, setStarsCollected] = useState(0);
  const [lives, setLives] = useState(5);
  const [shaking, setShaking] = useState(false);
  const [trainLaunched, setTrainLaunched] = useState(false);
  const [voiceover, setVoiceover] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [guideActive, setGuideActive] = useState(false);

  const guideActiveRef = useRef(false);
  const floorImgRef = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    preloadSpriteImages(['star_3d', 'star_gold_3d']);
    const img = new Image();
    img.src = '/art/viz-floor-3d.jpg';
    img.onload = () => {
      floorImgRef.current = img;
    };
  }, []);
  useEffect(() => {
    guideActiveRef.current = guideActive;
  }, [guideActive]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const simRef = useRef({
    arrows: { ...INITIAL_ARROWS } as Record<string, number>,
    lights: { '5,3': false, '5,9': false } as Record<string, boolean>,
    trainLaunched: false,
    trainC: 5,
    trainR: 13,
    trainDir: 0,
    trainX: 0,
    trainY: 0,
    stunUntil: 0,
    crashCooldownUntil: 0,
    unloads: 0,
    cargo: 0,
    starsCollected: 0,
    starsSpawned: 0,
    nextStarId: 1,
    stars: [] as StarItem[],
    forklifts: [] as Forklift[],
    elapsedMs: 0,
    penaltyMs: 0,
    bonusMs: 0,
    crashes: 0,
    lives: 5,
    lastTs: 0,
    ended: false,
  });

  const tileCenter = (c: number, r: number) => ({
    x: 24 + c * 43.2,
    y: 44 + r * 47.5,
  });

  const spawnStar = useCallback((excludeC: number, excludeR: number) => {
    const s = simRef.current;
    const candidates: Array<{ c: number; r: number }> = [];
    for (let r = 0; r < 13; r++) {
      for (let c = 1; c <= 9; c++) {
        if (GRID_ROWS[r][c] === '#') {
          const occupied = s.stars.some((st) => st.c === c && st.r === r);
          const nearTrain = Math.abs(c - excludeC) + Math.abs(r - excludeR) < 3;
          if (!occupied && !nearTrain) {
            candidates.push({ c, r });
          }
        }
      }
    }
    if (candidates.length === 0) return;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    s.stars.push({
      id: s.nextStarId++,
      c: chosen.c,
      r: chosen.r,
      golden: s.starsSpawned > 2 && Math.random() < 0.25,
    });
    s.starsSpawned += 1;
  }, []);

  const resetSim = useCallback(() => {
    const s = simRef.current;
    s.arrows = { ...INITIAL_ARROWS };
    s.lights = { '5,3': false, '5,9': false };
    s.trainLaunched = false;
    s.trainC = 5;
    s.trainR = 13;
    s.trainDir = 0;
    const startPt = tileCenter(5, 13);
    s.trainX = startPt.x;
    s.trainY = startPt.y;
    s.stunUntil = 0;
    s.crashCooldownUntil = 0;
    s.unloads = 0;
    s.cargo = 0;
    s.starsCollected = 0;
    s.starsSpawned = 0;
    s.nextStarId = 1;
    s.stars = [];
    s.elapsedMs = 0;
    s.penaltyMs = 0;
    s.bonusMs = 0;
    s.crashes = 0;
    s.lives = 5;
    s.ended = false;
    s.lastTs = performance.now();

    for (let i = 0; i < 8; i++) {
      spawnStar(5, 13);
    }

    s.forklifts = [
      { axis: 'h', fixed: 1, min: 0.5, max: 9.5, pos: 1.5, dir: 1 },
      { axis: 'h', fixed: 4, min: 0.5, max: 9.5, pos: 8.5, dir: -1 },
      { axis: 'h', fixed: 7, min: 0.5, max: 9.5, pos: 2.5, dir: 1 },
      { axis: 'h', fixed: 10, min: 0.5, max: 9.5, pos: 7.5, dir: -1 },
      { axis: 'v', fixed: 2, min: 1, max: 11.5, pos: 3, dir: 1 },
      { axis: 'v', fixed: 4, min: 1, max: 11.5, pos: 9, dir: -1 },
      { axis: 'v', fixed: 6, min: 1, max: 11.5, pos: 5, dir: 1 },
      { axis: 'v', fixed: 8, min: 1, max: 11.5, pos: 10, dir: -1 },
    ];

    setStarsCollected(0);
    setLives(5);
    setShaking(false);
    setTrainLaunched(false);
    setElapsedMs(0);
    setResult(null);
  }, [spawnStar]);

  const finishGame = useCallback(
    (completedAll: boolean = true) => {
      const s = simRef.current;
      if (s.ended) return;
      s.ended = true;
      const effectiveMs = Math.max(15000, s.elapsedMs + s.penaltyMs - s.bonusMs);
      const score = completedAll
        ? Math.min(5000, Math.round(450000 / effectiveMs))
        : Math.max(150, s.starsCollected * 115);
      submitGameScore('vizualizace', score);
      setGuideActive(false);
      setPhase('ended');
      const endMsg = completedAll
        ? t('finishVoiceover')
        : pick(
            {
              en: 'Out of hearts! All 5 chances were used — watch out for patrolling forklifts next shift!',
              hi: 'सभी 5 हार्ट समाप्त हो गए! अगली बार फोर्कलिफ्ट से बचकर चलें!',
              mr: 'सर्व 5 संधी संपल्या! पुढच्या वेळी फोर्कलिफ्टपासून सावध रहा!',
            },
            lang,
          );
      setVoiceover(endMsg);
      setResult({
        score,
        durationSeconds: Math.round(s.elapsedMs / 1000),
        voiceover: endMsg,
        metrics: pick(
          {
            en: [
              `Time: ${(s.elapsedMs / 1000).toFixed(1)} s`,
              `Stars collected: ${s.starsCollected} of 25`,
              `Hearts remaining: ${s.lives} of 5 · Collisions: ${s.crashes}`,
            ],
            hi: [
              `समय: ${(s.elapsedMs / 1000).toFixed(1)} सेकंड`,
              `सितारे मिले: ${s.starsCollected} / 25`,
              `बाकी हार्ट (चांस): ${s.lives} / 5 · टक्करें: ${s.crashes}`,
            ],
            mr: [
              `वेळ: ${(s.elapsedMs / 1000).toFixed(1)} सेकंद`,
              `तारे गोळा: ${s.starsCollected} / 25`,
              `शिल्लक संधी (हार्ट): ${s.lives} / 5 · धडका: ${s.crashes}`,
            ],
          },
          lang,
        ),
      });
    },
    [lang, submitGameScore, t],
  );

  const startPlay = useCallback(() => {
    sound.unlock();
    sound.click(true);
    logGameLaunch('vizualizace');
    resetSim();
    setGuideActive(true);
    setPhase('playing');
    setVoiceover(
      pick(
        {
          en: 'First rotate blue junction arrows if needed, then tap the pulsing red train at the bottom to start!',
          hi: 'नीले जंक्शन तीरों से ट्रैक सेट करें और नीचे चमकती लाल ट्रेन पर टैप करके उसे चलाएं!',
          mr: 'निळ्या जंक्शन बाणांवर टॅप करून मार्ग ठरवा आणि खालील चमकणारी लाल ट्रेन सुरू करा!',
        },
        lang,
      ),
    );
  }, [lang, logGameLaunch, resetSim]);

  const startTutorial = useCallback(() => {
    sound.unlock();
    sound.click(true);
    resetSim();
    setGuideActive(true);
    setPhase('tutorial');
    setVoiceover(
      pick(
        {
          en: 'Tap blue arrows ↻ to turn intersections and tap traffic signals Red/Green. Tap red train to drive!',
          hi: 'मोड़ बदलने के लिए नीले तीर दबाएं, लाइट हरी करें और लाल ट्रेन दबाकर सभी 25 सितारे इकट्ठा करें!',
          mr: 'दिशा बदलण्यासाठी निळे बाण दाबा, सिग्नल हिरवा करा आणि लाल ट्रेन सुरू करून 25 तारे गोळा करा!',
        },
        lang,
      ),
    );
  }, [lang, resetSim]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing' && phase !== 'tutorial') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 480;
    const py = ((e.clientY - rect.top) / rect.height) * 720;

    const s = simRef.current;

    if (!s.trainLaunched) {
      const startPt = tileCenter(5, 13);
      if (Math.hypot(px - startPt.x, py - startPt.y) < 42) {
        s.trainLaunched = true;
        setTrainLaunched(true);
        sound.promote();
        if (phase === 'tutorial') {
          setPhase('playing');
          logGameLaunch('vizualizace');
        }
        return;
      }
    }

    for (const key of Object.keys(s.arrows)) {
      const [c, r] = key.split(',').map(Number);
      const pt = tileCenter(c, r);
      if (Math.hypot(px - pt.x, py - pt.y) < 28) {
        s.arrows[key] = (s.arrows[key] + 1) % 4;
        sound.click();
        return;
      }
    }

    for (const key of Object.keys(s.lights)) {
      const [c, r] = key.split(',').map(Number);
      const pt = tileCenter(c, r);
      if (Math.hypot(px - pt.x, py - pt.y) < 28) {
        s.lights[key] = !s.lights[key];
        sound.click(true);
        return;
      }
    }
  };

  useEffect(() => {
    let raf = 0;
    const dC = [0, 1, 0, -1];
    const dR = [-1, 0, 1, 0];

    const step = (now: number) => {
      const s = simRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - (s.lastTs || now)) / 1000));
      s.lastTs = now;

      if ((phase === 'playing' || phase === 'tutorial') && !s.ended) {
        if (phase === 'playing' && s.trainLaunched) {
          s.elapsedMs += dt * 1000;
          setElapsedMs(s.elapsedMs);
          if (guideActiveRef.current && s.starsCollected >= 2) {
            setGuideActive(false);
          }
          if (guideActiveRef.current && s.elapsedMs > 16000) {
            setGuideActive(false);
          }
        }

        s.forklifts.forEach((f) => {
          f.pos += f.dir * 1.35 * dt;
          if (f.pos >= f.max) {
            f.pos = f.max;
            f.dir = -1;
          } else if (f.pos <= f.min) {
            f.pos = f.min;
            f.dir = 1;
          }
        });

        if (s.trainLaunched && now > s.stunUntil) {
          const speedFactor = Math.min(1.8, 1 + s.unloads * 0.08);
          const speedPx = 110 * speedFactor;

          const nextC = s.trainC + dC[s.trainDir];
          const nextR = s.trainR + dR[s.trainDir];
          const lightKey = `${nextC},${nextR}`;

          const blockedByRed = GRID_ROWS[nextR]?.[nextC] === 'L' && s.lights[lightKey] === false;

          const targetPt = tileCenter(s.trainC, s.trainR);
          const dx = targetPt.x - s.trainX;
          const dy = targetPt.y - s.trainY;
          const distToCenter = Math.hypot(dx, dy);

          if (!blockedByRed) {
            if (distToCenter > 4) {
              s.trainX += (dx / distToCenter) * speedPx * dt;
              s.trainY += (dy / distToCenter) * speedPx * dt;
            } else {
              const cellChar = GRID_ROWS[s.trainR][s.trainC];

              const starIdx = s.stars.findIndex((st) => st.c === s.trainC && st.r === s.trainR);
              if (starIdx >= 0) {
                const picked = s.stars[starIdx];
                s.stars.splice(starIdx, 1);
                s.starsCollected += 1;
                s.cargo += picked.golden ? 2 : 1;
                if (picked.golden) s.bonusMs += 1500;
                setStarsCollected(s.starsCollected);
                sound.pop();

                if (s.starsCollected >= 25) {
                  finishGame(true);
                } else if (s.starsSpawned < 25) {
                  spawnStar(s.trainC, s.trainR);
                }
              }

              if (cellChar === 'D' && s.cargo > 0) {
                s.cargo = 0;
                s.unloads += 1;
                sound.success();
              }

              if (cellChar === 'L' && s.lights[`${s.trainC},${s.trainR}`]) {
                s.bonusMs += 1000;
              }

              let chosenDir = s.trainDir;
              if (cellChar === 'A') {
                const aDir = s.arrows[`${s.trainC},${s.trainR}`];
                if (isTrack(s.trainC + dC[aDir], s.trainR + dR[aDir])) {
                  chosenDir = aDir;
                }
              }

              if (!isTrack(s.trainC + dC[chosenDir], s.trainR + dR[chosenDir])) {
                const rev = (chosenDir + 2) % 4;
                const cand = [0, 1, 2, 3].find((d) => d !== rev && isTrack(s.trainC + dC[d], s.trainR + dR[d]));
                chosenDir = cand !== undefined ? cand : rev;
              }

              s.trainDir = chosenDir;
              const nC = s.trainC + dC[chosenDir];
              const nR = s.trainR + dR[chosenDir];
              if (isTrack(nC, nR)) {
                s.trainC = nC;
                s.trainR = nR;
              }
            }
          }

          if (now > s.crashCooldownUntil) {
            for (const f of s.forklifts) {
              const fPt = f.axis === 'h' ? tileCenter(f.pos, f.fixed) : tileCenter(f.fixed, f.pos);
              if (Math.hypot(fPt.x - s.trainX, fPt.y - s.trainY) < 22) {
                s.crashes += 1;
                s.lives = Math.max(0, s.lives - 1);
                setLives(s.lives);
                s.stunUntil = now + 750;
                s.crashCooldownUntil = now + 2400;
                setShaking(true);
                window.setTimeout(() => setShaking(false), 380);
                sound.fail();
                if (s.lives <= 0) {
                  finishGame(false);
                } else {
                  setVoiceover(
                    pick(
                      {
                        en: `Forklift collision! ${s.lives} hearts remaining.`,
                        hi: `फोर्कलिफ्ट से टक्कर! अभी ${s.lives} हार्ट बाकी हैं।`,
                        mr: `फोर्कलिफ्टला धडक! ${s.lives} संधी शिल्लक.`,
                      },
                      lang,
                    ),
                  );
                }
                break;
              }
            }
          }
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(0, 0, 480, 720, 22);
          ctx.clip();
          if (floorImgRef.current && floorImgRef.current.complete) {
            ctx.drawImage(floorImgRef.current, 0, 0, 480, 720);
          } else {
            ctx.fillStyle = '#efe0c4';
            ctx.fillRect(0, 0, 480, 720);
          }
          ctx.restore();

          ctx.fillStyle = 'rgba(214, 189, 148, 0.36)';
          [1, 4, 7, 10].forEach((r) => {
            const p = tileCenter(0, r);
            ctx.fillRect(10, p.y - 12, 460, 24);
          });
          [2, 4, 6, 8].forEach((c) => {
            const p = tileCenter(c, 0);
            ctx.fillRect(p.x - 10, 28, 20, 620);
          });

          // 3D Wood & Steel Shipping Crates on empty cells
          for (let r = 0; r < 13; r++) {
            for (let c = 0; c < 11; c++) {
              if (GRID_ROWS[r][c] === '.' && (r + c) % 3 === 0) {
                drawCanvasSprite3D(ctx, 'krabice', tileCenter(c, r).x, tileCenter(c, r).y, 24);
              }
            }
          }

          // Track shadow + steel rail + crossties
          ctx.strokeStyle = 'rgba(0,0,0,0.22)';
          ctx.lineWidth = 18;
          ctx.lineCap = 'round';
          for (let r = 0; r < 14; r++) {
            for (let c = 0; c < 11; c++) {
              if (!isTrack(c, r)) continue;
              const p1 = tileCenter(c, r);
              if (isTrack(c + 1, r)) {
                const p2 = tileCenter(c + 1, r);
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y + 3);
                ctx.lineTo(p2.x, p2.y + 3);
                ctx.stroke();
              }
              if (isTrack(c, r + 1)) {
                const p2 = tileCenter(c, r + 1);
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y + 3);
                ctx.lineTo(p2.x, p2.y + 3);
                ctx.stroke();
              }
            }
          }
          ctx.strokeStyle = '#254a5d';
          ctx.lineWidth = 14;
          ctx.lineCap = 'round';
          for (let r = 0; r < 14; r++) {
            for (let c = 0; c < 11; c++) {
              if (!isTrack(c, r)) continue;
              const p1 = tileCenter(c, r);
              if (isTrack(c + 1, r)) {
                const p2 = tileCenter(c + 1, r);
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
              }
              if (isTrack(c, r + 1)) {
                const p2 = tileCenter(c, r + 1);
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
              }
            }
          }

          const dPt = tileCenter(5, 8);
          ctx.fillStyle = '#78faae';
          ctx.beginPath();
          ctx.roundRect(dPt.x - 22, dPt.y - 20, 44, 40, 8);
          ctx.fill();
          ctx.fillStyle = '#0e3a2f';
          ctx.fillRect(dPt.x - 13, dPt.y - 10, 26, 20);
          ctx.fillStyle = '#78faae';
          ctx.fillRect(dPt.x - 8, dPt.y - 2, 16, 12);

          Object.entries(s.arrows).forEach(([key, dir]) => {
            const [c, r] = key.split(',').map(Number);
            const pt = tileCenter(c, r);
            ctx.save();
            ctx.translate(pt.x, pt.y);
            ctx.rotate((dir * Math.PI) / 2);
            ctx.fillStyle = '#194057';
            ctx.beginPath();
            ctx.roundRect(-17, -17, 34, 34, 5);
            ctx.fill();
            if (!s.trainLaunched && guideActiveRef.current && key === '5,12') {
              ctx.strokeStyle = '#ffe66d';
              ctx.lineWidth = 3;
              ctx.stroke();
            }
            ctx.fillStyle = '#c5eff9';
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(11, 2);
            ctx.lineTo(4, 2);
            ctx.lineTo(4, 11);
            ctx.lineTo(-4, 11);
            ctx.lineTo(-4, 2);
            ctx.lineTo(-11, 2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          });

          Object.entries(s.lights).forEach(([key, green]) => {
            const [c, r] = key.split(',').map(Number);
            const pt = tileCenter(c, r);
            ctx.fillStyle = '#37647e';
            ctx.beginPath();
            ctx.roundRect(pt.x - 14, pt.y - 20, 28, 40, 5);
            ctx.fill();
            ctx.fillStyle = green ? '#3d4f58' : '#f15252';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y - 9, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = green ? '#4e9f6f' : '#3d4f58';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y + 9, 6.5, 0, Math.PI * 2);
            ctx.fill();
          });

          s.stars.forEach((st) => {
            const pt = tileCenter(st.c, st.r);
            const g = ctx.createRadialGradient(pt.x - 4, pt.y - 4, 2, pt.x, pt.y, 15);
            g.addColorStop(0, '#185445');
            g.addColorStop(1, '#08261e');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = st.golden ? '#ffd75e' : '#7ff0a8';
            ctx.lineWidth = 2.2;
            ctx.stroke();
            drawCanvasSprite3D(ctx, st.golden ? 'star_gold_3d' : 'star_3d', pt.x, pt.y, 24);
          });

          s.forklifts.forEach((f) => {
            const pt = f.axis === 'h' ? tileCenter(f.pos, f.fixed) : tileCenter(f.fixed, f.pos);
            ctx.save();
            ctx.translate(pt.x, pt.y);
            if (f.axis === 'v') ctx.rotate(f.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
            else if (f.dir < 0) ctx.rotate(Math.PI);
            // Contact shadow
            ctx.fillStyle = 'rgba(0,0,0,0.32)';
            ctx.beginPath();
            ctx.roundRect(-14, -8, 28, 22, 5);
            ctx.fill();
            // Steel forks
            ctx.fillStyle = '#9cb1bf';
            ctx.fillRect(10, -8, 10, 3.2);
            ctx.fillRect(10, 4.8, 10, 3.2);
            // 3D Yellow Chassis & Overhead Roll Cage
            const fGrad = ctx.createLinearGradient(-14, -10, 10, 10);
            fGrad.addColorStop(0, '#ffe47a');
            fGrad.addColorStop(1, '#c48610');
            ctx.fillStyle = fGrad;
            ctx.beginPath();
            ctx.roundRect(-15, -11, 26, 22, 5);
            ctx.fill();
            ctx.fillStyle = '#193342';
            ctx.fillRect(-7, -7, 12, 14);
            // Orange rotating safety strobe
            ctx.fillStyle = '#ff6b4a';
            ctx.beginPath();
            ctx.arc(-10, 0, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });

          // 3D Red Milkrun Locomotive (blinks briefly after forklift impact)
          ctx.save();
          if (now < s.crashCooldownUntil && Math.floor(now / 120) % 2 === 0) {
            ctx.globalAlpha = 0.45;
          }
          ctx.translate(s.trainX, s.trainY);
          if (!s.trainLaunched) {
            const pulse = 24 + Math.sin(now / 160) * 6;
            ctx.strokeStyle = '#ffe66d';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, pulse, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.rotate((s.trainDir * Math.PI) / 2);
          ctx.fillStyle = 'rgba(0,0,0,0.36)';
          ctx.beginPath();
          ctx.roundRect(-14, -14, 30, 34, 8);
          ctx.fill();
          const trGrad = ctx.createLinearGradient(-14, -16, 14, 16);
          trGrad.addColorStop(0, '#ff857a');
          trGrad.addColorStop(0.5, '#d13630');
          trGrad.addColorStop(1, '#7a1210');
          ctx.fillStyle = trGrad;
          ctx.beginPath();
          ctx.roundRect(-14, -16, 28, 32, 7);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          // Cabin Windshield Glass
          ctx.fillStyle = '#1a4258';
          ctx.beginPath();
          ctx.roundRect(-10, -10, 20, 12, 3);
          ctx.fill();
          ctx.fillStyle = '#ffe66d';
          ctx.fillRect(-10, -18, 6, 3.5);
          ctx.fillRect(4, -18, 6, 3.5);
          ctx.restore();

          // Guided start callout next to red train before launch
          if (!s.trainLaunched && (guideActiveRef.current || phase === 'tutorial')) {
            ctx.save();
            const startPt = tileCenter(5, 13);
            ctx.fillStyle = '#0e3a2f';
            ctx.strokeStyle = '#ffe66d';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(startPt.x + 28, startPt.y - 22, 160, 36, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffe66d';
            ctx.font = '800 11.5px var(--font-sans)';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              pick({ en: '◀ TAP TRAIN TO START!', hi: '◀ ट्रेन चलाएं!', mr: '◀ ट्रेन सुरू करा!' }, lang),
              startPt.x + 108,
              startPt.y - 4,
            );
            ctx.restore();
          }
        }
      }

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [finishGame, lang, phase, spawnStar]);

  const formattedTime = (() => {
    const sec = elapsedMs / 1000;
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(1);
    return `${mins}:${Number(rem) < 10 ? '0' : ''}${rem}`;
  })();

  const guideHint: StartGuideHint | null = guideActive
    ? !trainLaunched
      ? {
          active: true,
          stepText: '1 / 2',
          what: pick(
            {
              en: 'Tap junction arrows ↻ & green lights, then launch the Red Train!',
              hi: 'जंक्शन तीर ↻ सेट करें और नीचे चमकती लाल ट्रेन को टैप करें!',
              mr: 'जंक्शन बाण ↻ फिरवा आणि खालील चमकणाऱ्या लाल ट्रेनला टॅप करा!',
            },
            lang,
          ),
          where: pick(
            {
              en: 'Tap the glowing Red Train at the bottom center (yellow ring)!',
              hi: 'सबसे नीचे बीच में पीले घेरे वाली लाल ट्रेन पर टैप करें!',
              mr: 'खाली मध्यभागी पिवळ्या रिंगमधील लाल ट्रेनवर टॅप करा!',
            },
            lang,
          ),
          onDismiss: () => setGuideActive(false),
        }
      : {
          active: true,
          stepText: '2 / 2',
          what: pick(
            {
              en: 'Collect 25 Stars & dodge yellow forklifts!',
              hi: '25 सितारे इकट्ठा करें और पीले फोर्कलिफ्ट से बचाएं!',
              mr: '25 तारे गोळा करा आणि पिवळ्या फोर्कलिफ्टपासून वाचवा!',
            },
            lang,
          ),
          where: pick(
            {
              en: 'Tap blue arrows ↻ & traffic lights ahead of the train to steer.',
              hi: 'ट्रेन मोड़ने के लिए आगे आने वाले नीले तीर ↻ या लाल लाइट दबाएं!',
              mr: 'ट्रेन वळवण्यासाठी पुढचे निळे बाण ↻ किंवा लाल सिग्नल दाबा!',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="hud-chip" style={{ gap: 3, padding: '4px 9px' }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <svg key={i} width="15" height="13" viewBox="0 0 58 50">
                  <path
                    d="M6.17,6.17c2.64-2.64,5.97-3.98,9.32-3.98s6.96,1.3,9.35,4.01l4.11,4.11,4.14-4.14c2.64-2.64,5.97-3.98,9.32-3.98s6.69,1.35,9.32,3.98c5.29,5.29,5.34,13.93-.01,18.96l-22.77,22.77L10.95,30.2l-4.79-5.09c-5.3-5.31-5.29-13.63.01-18.93Z"
                    fill={i < lives ? '#ff5c6c' : 'none'}
                    stroke={i < lives ? '#ff8e99' : '#58786d'}
                    strokeWidth="4.4"
                  />
                </svg>
              ))}
            </div>
            <div className="hud-chip">{formattedTime}</div>
            <div className="hud-chip">
              <Sprite3D id="star_3d" size={16} />
              <span>{starsCollected}</span>
              <span style={{ fontSize: 12, opacity: 0.78 }}>
                {pick({ en: 'of 25', hi: '/ 25', mr: '/ 25' }, lang)}
              </span>
            </div>
          </div>
        ) : null
      }
    >
      <div
        className={shaking ? 'animate-shake' : ''}
        style={{ padding: '56px 10px 10px', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <canvas
          ref={canvasRef}
          width={480}
          height={720}
          onPointerDown={handleCanvasPointerDown}
          style={{
            height: '100%',
            maxHeight: '100%',
            width: 'auto',
            maxWidth: '100%',
            aspectRatio: '480 / 720',
            borderRadius: 22,
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
            cursor: 'pointer',
            touchAction: 'none',
          }}
        />
      </div>
    </GameStageShell>
  );
};
