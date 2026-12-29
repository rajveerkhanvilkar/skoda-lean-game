import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { GameStageShell, GamePhase, StartGuideHint } from '../components/GameStageShell';
import { Sprite3D } from '../components/Sprite3D';
import { useApp } from '../context/AppContext';
import { pick } from '../i18n/translations';
import { GameResult, Localized } from '../types';
import { sound } from '../utils/sound';
import { drawCanvasSprite3D, preloadSpriteImages, SpriteId } from '../utils/spriteCatalog';

interface EraSpec {
  id: number;
  year: string;
  label: Localized;
  roadTint: string;
  lineHex: string;
  roles: Localized<string[]>;
  toolSprites: SpriteId[]; // 5 color-mapped tools corresponding 1-to-1 with roleIndex 0..4
  obstacles: SpriteId[];
  workerArts: string[];
}

const TOOLS_PER_ROLE = 2; // Collect & deliver multiple tools per role (10 tool deliveries per era!)
const MAX_CARRY_TOOLS = 5;

const ERAS: EraSpec[] = [
  {
    id: 0,
    year: '1925',
    label: { en: 'HISTORY', hi: 'इतिहास', mr: 'इतिहास' },
    roadTint: 'rgba(92, 68, 34, 0.24)',
    lineHex: '#e7d2aa',
    roles: {
      en: ['Saddler', 'Painter', 'Tinsmith', 'Welder', 'Toolmaker'],
      hi: ['काठी कारीगर', 'पेंटर', 'टिनस्मिथ', 'वेल्डर', 'टूलमेकर'],
      mr: ['खोगीर कारागीर', 'पेंटर', 'टिनस्मिथ', 'वेल्डर', 'टूलमेकर'],
    },
    toolSprites: ['hammer_3d', 'screwdriver_3d', 'toolbox_3d', 'stranovy_klic', 'ruler_square'],
    obstacles: ['horse_cart', 'log_pile'],
    workerArts: ['/art/team-worker-1925.jpg'],
  },
  {
    id: 1,
    year: '2026',
    label: { en: 'PRESENT', hi: 'वर्तमान', mr: 'वर्तमान' },
    roadTint: 'rgba(10, 46, 36, 0.14)',
    lineHex: '#e8f5ef',
    roles: {
      en: ['Mechanic', 'Logistics', 'Operator', 'Electrician', 'Painter'],
      hi: ['मैकेनिक', 'लॉजिस्टिक्स', 'ऑपरेटर', 'इलेक्ट्रीशियन', 'पेंटर'],
      mr: ['मेकॅनिक', 'लॉजिस्टिक्स', 'ऑपरेटर', 'इलेक्ट्रीशियन', 'पेंटर'],
    },
    toolSprites: ['ec_utahovacka', 'toolbox_3d', 'stranovy_klic', 'aku_utahovacka', 'tablet'],
    obstacles: ['bus_3d', 'scooter_3d'],
    workerArts: ['/art/team-worker-2026.jpg', '/art/vikram-3d.jpg', '/art/ananya-3d.jpg'],
  },
  {
    id: 2,
    year: '2040',
    label: { en: 'FUTURE', hi: 'भविष्य', mr: 'भविष्य' },
    roadTint: 'rgba(8, 38, 48, 0.28)',
    lineHex: '#78faae',
    roles: {
      en: ['AI Expert', 'Robotics', 'Data Analyst', 'Energy Eng.', 'Architect'],
      hi: ['AI विशेषज्ञ', 'रोबोटिक्स', 'डेटा विश्लेषक', 'ऊर्जा इंजी.', 'आर्किटेक्ट'],
      mr: ['AI तज्ज्ञ', 'रोबोटिक्स', 'डेटा विश्लेषक', 'ऊर्जा अभि.', 'आर्किटेक्ट'],
    },
    toolSprites: ['bolt_3d', 'robot_hand', 'satellite_3d', 'pocitac', 'sparova_merka'],
    obstacles: ['cone_3d', 'ufo_drone'],
    workerArts: ['/art/team-worker-2040.jpg'],
  },
];

const ROLE_COLORS = ['#e24b3a', '#8b5cf6', '#3598db', '#27c06d', '#f5c24b'];

interface RoadEntity {
  id: number;
  kind: 'tool' | 'obstacle';
  lane: number;
  y: number;
  roleIndex?: number;
  spriteId: SpriteId;
}

interface RoadsideWorker {
  id: number;
  side: 'left' | 'right';
  y: number;
  roleIndex: number;
  artPath: string;
  delivered: boolean;
  celebrateUntil: number;
}

interface DeliveryArc {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
  spriteId: SpriteId;
  progress: number;
}

export const TeamEvolutionGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { lang, t, logGameLaunch, submitGameScore } = useApp();

  const [phase, setPhase] = useState<GamePhase>('splash');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [eraIdx, setEraIdx] = useState(0);
  const [roleCounts, setRoleCounts] = useState<number[]>([0, 0, 0, 0, 0]);
  const [heldTools, setHeldTools] = useState<number[]>([]);
  const [totalDeliveries, setTotalDeliveries] = useState(0);
  const [popup, setPopup] = useState<{ spriteId: SpriteId; label: string; color: string; key: number } | null>(null);
  const [showFinale, setShowFinale] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [voiceover, setVoiceover] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [guideActive, setGuideActive] = useState(false);

  const guideActiveRef = useRef(false);
  const roadImgRef = useRef<HTMLImageElement | null>(null);
  const portraitCacheRef = useRef<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    preloadSpriteImages([
      'hammer_3d',
      'screwdriver_3d',
      'toolbox_3d',
      'stranovy_klic',
      'ruler_square',
      'ec_utahovacka',
      'aku_utahovacka',
      'tablet',
      'bolt_3d',
      'robot_hand',
      'satellite_3d',
      'pocitac',
      'sparova_merka',
      'horse_cart',
      'log_pile',
      'bus_3d',
      'scooter_3d',
      'cone_3d',
      'ufo_drone',
    ]);

    const rImg = new Image();
    rImg.src = '/art/team-road-3d.jpg';
    rImg.onload = () => {
      roadImgRef.current = rImg;
    };

    const portraits = [
      '/art/team-worker-1925.jpg',
      '/art/team-worker-2026.jpg',
      '/art/team-worker-2040.jpg',
      '/art/vikram-3d.jpg',
      '/art/ananya-3d.jpg',
    ];
    portraits.forEach((src) => {
      const pImg = new Image();
      pImg.src = src;
      pImg.onload = () => {
        portraitCacheRef.current[src] = pImg;
      };
    });
  }, []);

  useEffect(() => {
    guideActiveRef.current = guideActive;
  }, [guideActive]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef({ left: false, right: false });

  const simRef = useRef({
    eraIdx: 0,
    carX: 225,
    scrollOffset: 0,
    speed: 315,
    slowUntil: 0,
    elapsedMs: 0,
    spawnTimerMs: 240,
    workerSpawnTimerMs: 320,
    nextWorkerSide: 'left' as 'left' | 'right',
    entities: [] as RoadEntity[],
    workers: [] as RoadsideWorker[],
    arcs: [] as DeliveryArc[],
    nextId: 1,
    roleCounts: [0, 0, 0, 0, 0] as number[],
    heldTools: [] as number[],
    toolsCollected: 0,
    toolsDelivered: 0,
    crashes: 0,
    erasCleared: 0,
    lastTs: 0,
    ended: false,
  });

  const finishGame = useCallback(
    (clearedAll: boolean) => {
      const s = simRef.current;
      if (s.ended) return;
      s.ended = true;
      const sec = Math.max(5, s.elapsedMs / 1000);
      const base = Math.round(5200 / (1 + sec / 95));
      const score = Math.max(
        900,
        base + s.toolsDelivered * 190 + s.erasCleared * 450 - s.crashes * 160,
      );
      submitGameScore('tym', score);
      setShowFinale(false);
      setGuideActive(false);
      setPhase('ended');
      setVoiceover(t('finishVoiceover'));
      setResult({
        score,
        durationSeconds: Math.round(sec),
        voiceover: t('finishVoiceover'),
        metrics: pick(
          {
            en: [
              `Drive time: ${sec.toFixed(1)} s`,
              `Eras completed: ${clearedAll ? 3 : s.erasCleared} of 3`,
              `Tools delivered to team: ${s.toolsDelivered} · Obstacles hit: ${s.crashes}`,
            ],
            hi: [
              `ड्राइव समय: ${sec.toFixed(1)} सेकंड`,
              `पूरे किए युग: ${clearedAll ? 3 : s.erasCleared} / 3`,
              `टीम को दिए गए टूल: ${s.toolsDelivered} · टक्करें: ${s.crashes}`,
            ],
            mr: [
              `प्रवास वेळ: ${sec.toFixed(1)} सेकंद`,
              `पूर्ण युग: ${clearedAll ? 3 : s.erasCleared} / 3`,
              `टीमला दिलेली साधने: ${s.toolsDelivered} · धडका: ${s.crashes}`,
            ],
          },
          lang,
        ),
      });
    },
    [lang, submitGameScore, t],
  );

  const resetSim = useCallback((isTutorial: boolean) => {
    const s = simRef.current;
    s.eraIdx = 0;
    s.carX = 225;
    s.scrollOffset = 0;
    s.speed = 315;
    s.slowUntil = 0;
    s.elapsedMs = 0;
    s.spawnTimerMs = 200;
    s.workerSpawnTimerMs = 280;
    s.nextWorkerSide = 'left';
    s.entities = [];
    s.workers = [];
    s.arcs = [];
    s.nextId = 1;
    s.roleCounts = [0, 0, 0, 0, 0];
    // Start with 1 tool in tutorial so user immediately sees glowing roadside worker!
    s.heldTools = isTutorial ? [0] : [];
    s.toolsCollected = 0;
    s.toolsDelivered = 0;
    s.crashes = 0;
    s.erasCleared = 0;
    s.ended = false;
    s.lastTs = performance.now();

    if (isTutorial) {
      s.workers.push({
        id: s.nextId++,
        side: 'left',
        y: 120,
        roleIndex: 0,
        artPath: '/art/team-worker-1925.jpg',
        delivered: false,
        celebrateUntil: 0,
      });
    }

    setEraIdx(0);
    setRoleCounts([0, 0, 0, 0, 0]);
    setHeldTools(isTutorial ? [0] : []);
    setTotalDeliveries(0);
    setElapsedMs(0);
    setShowFinale(false);
    setResult(null);
  }, []);

  const startPlay = useCallback(() => {
    sound.unlock();
    sound.click(true);
    logGameLaunch('tym');
    resetSim(false);
    setGuideActive(true);
    setPhase('playing');
    setVoiceover(
      pick(
        {
          en: 'Pick up colored tools on the road. Roadside teammates needing your tool will glow in that color — drive beside them to deliver!',
          hi: 'सड़क से रंगीन टूल उठाएं! जिस टूल की उन्हें ज़रूरत होगी, किनारे खड़े टीम सदस्य उसी रंग में चमकेंगे — पास जाकर टूल दें!',
          mr: 'रस्त्यावरील रंगीत साधने उचला! तुमच्याकडील साधनाची गरज असलेले बाजूचे सहकारी त्याच रंगात चमकतील — जवळ जाऊन साधन द्या!',
        },
        lang,
      ),
    );
  }, [lang, logGameLaunch, resetSim]);

  const startTutorial = useCallback(() => {
    sound.unlock();
    sound.click(true);
    resetSim(true);
    setGuideActive(true);
    setPhase('tutorial');
    setVoiceover(
      pick(
        {
          en: 'Look! You hold a red hammer, so the left roadside craftsman glows red! Steer left to pass him the tool!',
          hi: 'देखिए! आपके पास लाल हथौड़ा है, इसलिए बाएँ किनारे वाला कारीगर लाल चमक रहा है — बाएँ मुड़कर उसे टूल दें!',
          mr: 'पहा! तुमच्याकडे लाल हातोडा आहे, म्हणून डावीकडचा कारागीर लाल रंगात चमकत आहे — डावीकडे वळून त्याला साधन द्या!',
        },
        lang,
      ),
    );
  }, [lang, resetSim]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') inputRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') inputRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') inputRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') inputRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const laneCenters = [132, 225, 318];
    const carY = 602;

    const step = (now: number) => {
      const s = simRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - (s.lastTs || now)) / 1000));
      s.lastTs = now;

      const era = ERAS[s.eraIdx];
      const braking = now < s.slowUntil;
      const activeSpeed =
        phase === 'playing' || phase === 'tutorial'
          ? braking
            ? s.speed * 0.42
            : s.speed + s.eraIdx * 36
          : 130;

      if ((phase === 'playing' || phase === 'tutorial') && !s.ended && !showFinale) {
        if (phase === 'playing') {
          s.elapsedMs += dt * 1000;
          setElapsedMs(s.elapsedMs);
        }

        s.scrollOffset = (s.scrollOffset + activeSpeed * dt) % 820;

        if (!braking) {
          if (inputRef.current.left) s.carX = Math.max(114, s.carX - 285 * dt);
          if (inputRef.current.right) s.carX = Math.min(336, s.carX + 285 * dt);
        }

        // Unfilled roles in current era
        const pendingRoles = s.roleCounts
          .map((cnt, idx) => (cnt < TOOLS_PER_ROLE ? idx : -1))
          .filter((idx) => idx >= 0);

        if (phase === 'playing') {
          // 1. Spawn road collectibles (color tools) & obstacles
          s.spawnTimerMs -= dt * 1000;
          if (s.spawnTimerMs <= 0) {
            const lane = Math.floor(Math.random() * 3);
            const roll = Math.random();
            if (roll < 0.72) {
              // Smart weighted tool selection favoring pending roles so player collects lots of relevant tools
              const pickFrom = pendingRoles.length > 0 && Math.random() < 0.85 ? pendingRoles : [0, 1, 2, 3, 4];
              const roleIdx = pickFrom[Math.floor(Math.random() * pickFrom.length)];
              s.entities.push({
                id: s.nextId++,
                kind: 'tool',
                lane,
                y: -45,
                roleIndex: roleIdx,
                spriteId: era.toolSprites[roleIdx],
              });
            } else {
              const obsSprite = era.obstacles[Math.floor(Math.random() * era.obstacles.length)];
              s.entities.push({
                id: s.nextId++,
                kind: 'obstacle',
                lane,
                y: -45,
                spriteId: obsSprite,
              });
            }
            s.spawnTimerMs = Math.max(410, 680 - s.eraIdx * 80);
          }

          // 2. Spawn realistic roadside team workers along BOTH left and right bays
          s.workerSpawnTimerMs -= dt * 1000;
          if (s.workerSpawnTimerMs <= 0) {
            const side = s.nextWorkerSide;
            s.nextWorkerSide = side === 'left' ? 'right' : 'left';

            // Bias roadside worker needs toward held tools or pending roles for responsive active play
            let chosenRole = 0;
            const heldPending = s.heldTools.filter((r) => s.roleCounts[r] < TOOLS_PER_ROLE);
            if (heldPending.length > 0 && Math.random() < 0.65) {
              chosenRole = heldPending[Math.floor(Math.random() * heldPending.length)];
            } else if (pendingRoles.length > 0) {
              chosenRole = pendingRoles[Math.floor(Math.random() * pendingRoles.length)];
            } else {
              chosenRole = Math.floor(Math.random() * 5);
            }

            const artIdx = chosenRole % era.workerArts.length;
            s.workers.push({
              id: s.nextId++,
              side,
              y: -70,
              roleIndex: chosenRole,
              artPath: era.workerArts[artIdx],
              delivered: false,
              celebrateUntil: 0,
            });
            s.workerSpawnTimerMs = 820;
          }
        } else if (phase === 'tutorial') {
          if (s.workers.length === 0 && s.toolsDelivered === 0) {
            s.workers.push({
              id: s.nextId++,
              side: 'left',
              y: -60,
              roleIndex: 0,
              artPath: '/art/team-worker-1925.jpg',
              delivered: false,
              celebrateUntil: 0,
            });
          }
        }

        // 3. Move & handle road entities (tool pickups & obstacle impacts)
        for (let i = s.entities.length - 1; i >= 0; i--) {
          const ent = s.entities[i];
          const entSpeed = ent.kind === 'obstacle' ? activeSpeed * 0.72 : activeSpeed;
          ent.y += entSpeed * dt;

          const ex = laneCenters[ent.lane];
          if (Math.abs(ex - s.carX) < 38 && Math.abs(ent.y - carY) < 42) {
            s.entities.splice(i, 1);
            if (ent.kind === 'tool' && ent.roleIndex !== undefined) {
              if (s.heldTools.length < MAX_CARRY_TOOLS) {
                s.heldTools.push(ent.roleIndex);
              } else {
                s.heldTools = [...s.heldTools.slice(1), ent.roleIndex];
              }
              s.toolsCollected += 1;
              setHeldTools([...s.heldTools]);
              sound.pop();
              const rName = pick(era.roles, lang)[ent.roleIndex];
              setPopup({
                spriteId: ent.spriteId,
                label: `+ ${rName}`,
                color: ROLE_COLORS[ent.roleIndex],
                key: Date.now() + Math.random(),
              });
            } else if (ent.kind === 'obstacle') {
              s.crashes += 1;
              s.slowUntil = now + 950;
              sound.fail();
              setShaking(true);
              window.setTimeout(() => setShaking(false), 360);
              if (s.heldTools.length > 0) {
                s.heldTools.pop();
                setHeldTools([...s.heldTools]);
              }
            }
            continue;
          }
          if (ent.y > 880) s.entities.splice(i, 1);
        }

        // 4. Move roadside team workers & check tool delivery when glowing + car near matching side!
        for (let i = s.workers.length - 1; i >= 0; i--) {
          const w = s.workers[i];
          w.y += activeSpeed * dt;

          const matchingToolIdx = s.heldTools.indexOf(w.roleIndex);
          const isGlowing = !w.delivered && matchingToolIdx >= 0;
          const workerX = w.side === 'left' ? 40 : 410;
          const nearSide = w.side === 'left' ? s.carX <= 198 : s.carX >= 252;

          if (isGlowing && nearSide && Math.abs(w.y - carY) < 72) {
            // Deliver collected tool to this glowing roadside teammate!
            s.heldTools.splice(matchingToolIdx, 1);
            setHeldTools([...s.heldTools]);

            w.delivered = true;
            w.celebrateUntil = now + 1100;
            s.roleCounts[w.roleIndex] = Math.min(TOOLS_PER_ROLE, s.roleCounts[w.roleIndex] + 1);
            s.toolsDelivered += 1;

            if (s.toolsDelivered >= 2 && guideActiveRef.current && phase === 'playing') {
              setGuideActive(false);
            }

            setRoleCounts([...s.roleCounts]);
            setTotalDeliveries(s.toolsDelivered);
            sound.success();

            s.arcs.push({
              fromX: s.carX,
              fromY: carY,
              toX: workerX,
              toY: w.y,
              color: ROLE_COLORS[w.roleIndex],
              spriteId: era.toolSprites[w.roleIndex],
              progress: 0,
            });

            const rName = pick(era.roles, lang)[w.roleIndex];
            setPopup({
              spriteId: era.toolSprites[w.roleIndex],
              label: `${rName} +1`,
              color: '#78faae',
              key: Date.now() + Math.random(),
            });

            if (phase === 'tutorial') {
              window.setTimeout(startPlay, 650);
            } else if (s.roleCounts.every((cnt) => cnt >= TOOLS_PER_ROLE)) {
              s.erasCleared += 1;
              if (s.eraIdx < 2) {
                s.eraIdx += 1;
                s.roleCounts = [0, 0, 0, 0, 0];
                s.heldTools = [];
                s.entities = [];
                s.workers = [];
                setEraIdx(s.eraIdx);
                setRoleCounts([0, 0, 0, 0, 0]);
                setHeldTools([]);
                sound.promote();
                const nextEra = ERAS[s.eraIdx];
                setVoiceover(
                  pick(
                    {
                      en: `Full team equipped! Advancing to ${nextEra.year} ${pick(nextEra.label, 'en')}.`,
                      hi: `पूरी टीम तैयार! अब ${nextEra.year} ${pick(nextEra.label, 'hi')} में बढ़ते हैं!`,
                      mr: `संपूर्ण टीम सज्ज! आता ${nextEra.year} ${pick(nextEra.label, 'mr')} मध्ये जाऊया!`,
                    },
                    lang,
                  ),
                );
                break;
              } else {
                setShowFinale(true);
                sound.rocket();
                setVoiceover(
                  pick(
                    {
                      en: 'Future team equipped! Launching into the future!',
                      hi: 'भविष्य की टीम तैयार! रॉकेट लॉन्च हो रहा है!',
                      mr: 'भविष्याची टीम सज्ज! रॉकेट उड्डाण करत आहे!',
                    },
                    lang,
                  ),
                );
                window.setTimeout(() => finishGame(true), 3500);
                break;
              }
            }
          }

          if (w.y > 900) s.workers.splice(i, 1);
        }

        // 5. Update flying tool delivery arcs
        for (let i = s.arcs.length - 1; i >= 0; i--) {
          s.arcs[i].progress += dt * 4.2;
          if (s.arcs[i].progress >= 1) s.arcs.splice(i, 1);
        }
      } else {
        s.scrollOffset = (s.scrollOffset + 90 * dt) % 820;
      }

      // === RENDER 3D CANVAS ===
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 450, 820);

          // 1. Scrolling 3D Pixar Top-Down Road & Dual Paved Curbside Bays
          if (roadImgRef.current && roadImgRef.current.complete) {
            ctx.drawImage(roadImgRef.current, 0, s.scrollOffset - 820, 450, 820);
            ctx.drawImage(roadImgRef.current, 0, s.scrollOffset, 450, 820);
          } else {
            ctx.fillStyle = '#2d4d3e';
            ctx.fillRect(0, 0, 450, 820);
            ctx.fillStyle = '#3d4952';
            ctx.fillRect(82, 0, 286, 820);
          }

          // Subtle Era Lighting Wash (Sepia 1925 / Emerald 2026 / Electric Night Teal 2040)
          ctx.fillStyle = era.roadTint;
          ctx.fillRect(0, 0, 450, 820);

          // Scrolling Crisp Highway Lane Markings (between Left/Center/Right lanes)
          ctx.strokeStyle = era.lineHex;
          ctx.lineWidth = 3.5;
          ctx.setLineDash([26, 28]);
          ctx.lineDashOffset = -s.scrollOffset;
          [178, 272].forEach((lx) => {
            ctx.beginPath();
            ctx.moveTo(lx, 0);
            ctx.lineTo(lx, 820);
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // 2. Roadside Team Members on BOTH Left & Right Sidewalk Bays!
          s.workers.forEach((w) => {
            const wx = w.side === 'left' ? 40 : 410;
            const wy = w.y;
            const roleCol = ROLE_COLORS[w.roleIndex];
            const hasMatchingTool = !w.delivered && s.heldTools.includes(w.roleIndex);
            const justDelivered = w.delivered && now < w.celebrateUntil;
            const toolId = era.toolSprites[w.roleIndex];

            ctx.save();

            // ONLY glow brightly in tool's color IF car currently holds that required tool!
            if (hasMatchingTool) {
              const pulse = 38 + Math.sin(now / 110) * 6;
              const aura = ctx.createRadialGradient(wx, wy, 10, wx, wy, pulse);
              aura.addColorStop(0, roleCol);
              aura.addColorStop(0.55, `${roleCol}88`);
              aura.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = aura;
              ctx.beginPath();
              ctx.arc(wx, wy, pulse, 0, Math.PI * 2);
              ctx.fill();

              // Delivery magnetic guide arc onto edge lane
              ctx.strokeStyle = roleCol;
              ctx.lineWidth = 2.6;
              ctx.setLineDash([5, 5]);
              ctx.beginPath();
              const laneEdgeX = w.side === 'left' ? 114 : 336;
              ctx.moveTo(wx, wy);
              ctx.lineTo(laneEdgeX, wy);
              ctx.stroke();
              ctx.setLineDash([]);
            } else if (justDelivered) {
              const winAura = ctx.createRadialGradient(wx, wy, 8, wx, wy, 42);
              winAura.addColorStop(0, '#78faae');
              winAura.addColorStop(1, 'rgba(120,250,174,0)');
              ctx.fillStyle = winAura;
              ctx.beginPath();
              ctx.arc(wx, wy, 42, 0, Math.PI * 2);
              ctx.fill();
            }

            // Ground shadow under worker
            ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
            ctx.beginPath();
            ctx.ellipse(wx, wy + 25, 22, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            // 3D Metallic Pedestal Ring + Clipped Real 3D Pixar Engineer Portrait
            ctx.save();
            const avatarR = hasMatchingTool ? 25 : 22;
            ctx.beginPath();
            ctx.arc(wx, wy, avatarR, 0, Math.PI * 2);
            ctx.fillStyle = '#0d2922';
            ctx.fill();
            ctx.clip();

            const pImg = portraitCacheRef.current[w.artPath];
            if (pImg && pImg.complete) {
              ctx.drawImage(pImg, wx - avatarR, wy - avatarR, avatarR * 2, avatarR * 2);
            }
            // Dim calmly if they don't glow yet so glowing teammates pop unmistakably!
            if (!hasMatchingTool && !justDelivered) {
              ctx.fillStyle = 'rgba(6, 20, 16, 0.38)';
              ctx.fillRect(wx - avatarR, wy - avatarR, avatarR * 2, avatarR * 2);
            }
            ctx.restore();

            // Pedestal Metallic / Glowing Rim
            ctx.strokeStyle = justDelivered
              ? '#78faae'
              : hasMatchingTool
                ? roleCol
                : 'rgba(200, 218, 210, 0.42)';
            ctx.lineWidth = hasMatchingTool || justDelivered ? 4 : 2;
            if (hasMatchingTool) {
              ctx.shadowColor = roleCol;
              ctx.shadowBlur = 16;
            }
            ctx.beginPath();
            ctx.arc(wx, wy, hasMatchingTool ? 25 : 22, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Requested Tool Bubble Sitting Above/Side of Roadside Worker
            if (!w.delivered) {
              const bx = w.side === 'left' ? wx + 22 : wx - 22;
              const by = wy - 20;
              ctx.fillStyle = hasMatchingTool ? roleCol : 'rgba(10, 32, 26, 0.92)';
              ctx.strokeStyle = hasMatchingTool ? '#ffffff' : roleCol;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.arc(bx, by, 14, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              drawCanvasSprite3D(ctx, toolId, bx, by, 20);
            } else {
              // Delivered checkmark orb
              ctx.fillStyle = '#78faae';
              ctx.beginPath();
              ctx.arc(wx, wy - 28, 10, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#06231b';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(wx - 4, wy - 28);
              ctx.lineTo(wx - 1, wy - 25);
              ctx.lineTo(wx + 5, wy - 31);
              ctx.stroke();
            }

            ctx.restore();
          });

          // 3. Road Items (Color-Coded 3D Tools & Traffic Obstacles)
          s.entities.forEach((ent) => {
            const ex = laneCenters[ent.lane];
            if (ent.kind === 'tool' && ent.roleIndex !== undefined) {
              const col = ROLE_COLORS[ent.roleIndex];
              ctx.save();
              ctx.fillStyle = 'rgba(0,0,0,0.42)';
              ctx.beginPath();
              ctx.ellipse(ex, ent.y + 15, 20, 7, 0, 0, Math.PI * 2);
              ctx.fill();

              // Color-coded beacon halo around collectible tool
              const gOrb = ctx.createRadialGradient(ex, ent.y, 4, ex, ent.y, 26);
              gOrb.addColorStop(0, `${col}cc`);
              gOrb.addColorStop(0.6, `${col}44`);
              gOrb.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = gOrb;
              ctx.beginPath();
              ctx.arc(ex, ent.y, 26, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = col;
              ctx.lineWidth = 2.8;
              ctx.beginPath();
              ctx.arc(ex, ent.y, 21, 0, Math.PI * 2);
              ctx.stroke();

              drawCanvasSprite3D(ctx, ent.spriteId, ex, ent.y, 38);
              ctx.restore();
            } else {
              ctx.save();
              ctx.fillStyle = 'rgba(0,0,0,0.48)';
              ctx.beginPath();
              ctx.ellipse(ex, ent.y + 16, 25, 9, 0, 0, Math.PI * 2);
              ctx.fill();
              drawCanvasSprite3D(ctx, ent.spriteId, ex, ent.y, 50);
              ctx.restore();
            }
          });

          // 4. Flying Tool Delivery Beams from Car to Glowing Worker
          s.arcs.forEach((arc) => {
            const px = arc.fromX + (arc.toX - arc.fromX) * arc.progress;
            const py = arc.fromY + (arc.toY - arc.fromY) * arc.progress - Math.sin(arc.progress * Math.PI) * 32;
            ctx.save();
            ctx.strokeStyle = arc.color;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(arc.fromX, arc.fromY);
            ctx.lineTo(px, py);
            ctx.stroke();
            drawCanvasSprite3D(ctx, arc.spriteId, px, py, 32);
            ctx.restore();
          });

          // 5. Realistic 3D Shaded Škoda Hero Car + Trunk Carried Tool Lights
          const cx = s.carX;
          ctx.save();
          ctx.translate(cx, carY);
          // Asphalt Drop Shadow
          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
          ctx.beginPath();
          ctx.roundRect(-24, -30, 52, 74, 16);
          ctx.fill();
          // 3D Tires
          ctx.fillStyle = '#0c151a';
          ctx.fillRect(-26, -24, 7, 16);
          ctx.fillRect(19, -24, 7, 16);
          ctx.fillRect(-26, 12, 7, 16);
          ctx.fillRect(19, 12, 7, 16);
          // Sculpted 3D Metallic Car Body Gradient by Era
          const cGrad = ctx.createLinearGradient(-22, -35, 22, 35);
          if (s.eraIdx === 0) {
            cGrad.addColorStop(0, '#6db3dc');
            cGrad.addColorStop(0.5, '#2b6b94');
            cGrad.addColorStop(1, '#12374f');
          } else if (s.eraIdx === 1) {
            cGrad.addColorStop(0, '#a6ffca');
            cGrad.addColorStop(0.45, '#28ba6c');
            cGrad.addColorStop(1, '#094f2b');
          } else {
            cGrad.addColorStop(0, '#e3fff2');
            cGrad.addColorStop(0.5, '#64f5a8');
            cGrad.addColorStop(1, '#0a5e44');
          }
          ctx.fillStyle = cGrad;
          ctx.beginPath();
          ctx.roundRect(-22, -35, 44, 70, s.eraIdx === 0 ? 8 : 15);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.8)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Hood contour lines
          ctx.strokeStyle = 'rgba(255,255,255,0.32)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-12, -31);
          ctx.lineTo(-9, -18);
          ctx.moveTo(12, -31);
          ctx.lineTo(9, -18);
          ctx.stroke();

          // Tinted Panoramic Windshield & Roof
          ctx.fillStyle = '#122c3d';
          ctx.beginPath();
          ctx.roundRect(-16, -16, 32, 24, 6);
          ctx.fill();

          // Show tiny colored LED dots on rear deck for carried tools!
          s.heldTools.slice(0, 5).forEach((rIdx, idx) => {
            const ox = (idx - (Math.min(5, s.heldTools.length) - 1) / 2) * 8;
            ctx.fillStyle = ROLE_COLORS[rIdx];
            ctx.beginPath();
            ctx.arc(ox, 19, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.stroke();
          });

          // Headlight Cones
          ctx.fillStyle = 'rgba(255, 232, 128, 0.28)';
          ctx.beginPath();
          ctx.moveTo(-14, -36);
          ctx.lineTo(-30, -90);
          ctx.lineTo(-2, -90);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(14, -36);
          ctx.lineTo(2, -90);
          ctx.lineTo(30, -90);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffe97d';
          ctx.fillRect(-17, -36, 9, 4);
          ctx.fillRect(8, -36, 9, 4);
          ctx.restore();
        }
      }

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [finishGame, lang, phase, showFinale, startPlay]);

  const currentEra = ERAS[eraIdx];
  const formattedTime = (() => {
    const sec = elapsedMs / 1000;
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(1);
    return `${mins}:${Number(rem) < 10 ? '0' : ''}${rem}`;
  })();

  const guideHint: StartGuideHint | null = guideActive
    ? heldTools.length === 0
      ? {
          active: true,
          stepText: '1 / 2',
          what: pick(
            {
              en: 'Collect colored tools on the road first!',
              hi: 'पहले सड़क पर दिखने वाले रंगीन टूल इकट्ठा करें!',
              mr: 'आधी रस्त्यावरील रंगीत साधने गोळा करा!',
            },
            lang,
          ),
          where: pick(
            {
              en: 'Roadside team workers ONLY glow when your car holds their matching tool!',
              hi: 'किनारे खड़े टीम सदस्य तभी चमकेंगे जब आपके पास उनका टूल होगा!',
              mr: 'तुमच्याकडे त्यांचे साधन असल्यासच बाजूचे सहकारी त्या रंगात चमकतील!',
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
              en: 'Now drive near the glowing Left or Right roadside worker!',
              hi: 'अब चमकते हुए बाएँ या दाएँ टीम सदस्य के करीब गाड़ी ले जाएं!',
              mr: 'आता चमकणाऱ्या डाव्या किंवा उजव्या सहकाऱ्याजवळ गाडी न्या!',
            },
            lang,
          ),
          where: pick(
            {
              en: 'Steer into the Left or Right lane beside the glowing person to hand over the tool!',
              hi: 'चमकते सदस्य की तरफ बाईं या दाईं लेन में जाकर टूल डिलीवर करें!',
              mr: 'चमकणाऱ्या व्यक्तीच्या बाजूला डाव्या किंवा उजव्या लेनमध्ये जाऊन साधन द्या!',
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
            <div className="hud-chip">{formattedTime}</div>
            <div className="hud-chip">
              {currentEra.year} · {pick(currentEra.label, lang)} · {totalDeliveries}
            </div>
          </div>
        ) : null
      }
    >
      <div
        className={shaking ? 'animate-shake' : ''}
        style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', justifyContent: 'center' }}
      >
        {/* Carried Tools Inventory Bar Floating Top Below HUD */}
        {(phase === 'playing' || phase === 'tutorial') && !showFinale && (
          <div
            style={{
              position: 'absolute',
              top: 52,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 15,
              background: 'rgba(6, 26, 20, 0.88)',
              border: '1.5px solid rgba(120, 250, 174, 0.45)',
              borderRadius: 999,
              padding: '4px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              pointerEvents: 'none',
            }}
          >
            <span style={{ fontSize: 10, fontWeight: 900, color: '#9fc4b2', letterSpacing: '0.06em' }}>
              {pick({ en: 'TOOLS:', hi: 'टूल्स:', mr: 'साधने:' }, lang)}
            </span>
            {heldTools.length === 0 ? (
              <span style={{ fontSize: 10.5, fontWeight: 700, color: '#ffe66d' }}>
                {pick({ en: 'Empty (collect on road)', hi: 'खाली', mr: 'रिकामे' }, lang)}
              </span>
            ) : (
              heldTools.map((rIdx, i) => (
                <div
                  key={`${rIdx}-${i}`}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '999px',
                    backgroundColor: ROLE_COLORS[rIdx],
                    border: '2px solid #ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 0 8px ${ROLE_COLORS[rIdx]}`,
                  }}
                >
                  <Sprite3D id={currentEra.toolSprites[rIdx]} size={15} />
                </div>
              ))
            )}
          </div>
        )}

        {popup && (
          <div
            key={popup.key}
            className="animate-float-up"
            style={{
              position: 'absolute',
              top: 138,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 16,
              padding: '4px 12px',
              borderRadius: 999,
              border: `2px solid ${popup.color}`,
              backgroundColor: 'rgba(6, 35, 27, 0.88)',
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 800,
              pointerEvents: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              whiteSpace: 'nowrap',
            }}
          >
            <Sprite3D id={popup.spriteId} size={18} />
            <span>{popup.label}</span>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={450}
          height={820}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width;
            if (relX < 0.5) inputRef.current.left = true;
            else inputRef.current.right = true;
          }}
          onPointerUp={() => {
            inputRef.current.left = false;
            inputRef.current.right = false;
          }}
          onPointerCancel={() => {
            inputRef.current.left = false;
            inputRef.current.right = false;
          }}
          style={{
            height: '100%',
            maxHeight: '100%',
            width: 'auto',
            maxWidth: '100%',
            aspectRatio: '450 / 820',
            display: 'block',
            touchAction: 'none',
            cursor: 'pointer',
          }}
        />

        {/* Bottom 5 Team Quota Badges (0/2 -> 2/2 per role) */}
        {(phase === 'playing' || phase === 'tutorial') && !showFinale && (
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 15,
              background: 'rgba(6, 35, 27, 0.9)',
              border: '1.5px solid rgba(120, 250, 174, 0.45)',
              borderRadius: 16,
              padding: '6px 10px',
              display: 'flex',
              gap: 8,
              pointerEvents: 'none',
            }}
          >
            {ROLE_COLORS.map((col, idx) => {
              const cnt = roleCounts[idx];
              const done = cnt >= TOOLS_PER_ROLE;
              const roleLabel = pick(currentEra.roles, lang)[idx];
              const hasHeld = heldTools.includes(idx);
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '999px',
                      border: `2.5px solid ${col}`,
                      backgroundColor: done ? col : hasHeld ? `${col}44` : 'rgba(6, 20, 16, 0.75)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10.5,
                      color: '#ffffff',
                      fontWeight: 900,
                      boxShadow: hasHeld && !done ? `0 0 10px ${col}` : 'none',
                    }}
                  >
                    {done ? (
                      <Check size={14} strokeWidth={3.2} />
                    ) : (
                      <span>{cnt}/{TOOLS_PER_ROLE}</span>
                    )}
                  </div>
                  <span style={{ fontSize: 8.5, fontWeight: 700, color: '#d8f6e4' }}>{roleLabel}</span>
                </div>
              );
            })}
          </div>
        )}

        {showFinale && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#061820',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingBottom: 56,
              zIndex: 24,
              color: '#ffffff',
              overflow: 'hidden',
            }}
          >
            <img
              src="/art/rocket-scene-3d.jpg"
              alt="ŠKODA Team Future Launch"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                backgroundColor: 'rgba(6, 24, 32, 0.78)',
                border: '2px solid #78faae',
                borderRadius: 18,
                padding: '10px 22px',
                fontSize: 18,
                fontWeight: 900,
                color: '#78faae',
                textAlign: 'center',
                backdropFilter: 'blur(6px)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
              }}
            >
              {pick(
                {
                  en: 'ŠKODA TEAM LAUNCHING INTO THE FUTURE!',
                  hi: 'ŠKODA टीम भविष्य की उड़ान भर रही है!',
                  mr: 'ŠKODA टीम भविष्यात झेपावत आहे!',
                },
                lang,
              )}
            </div>
          </div>
        )}
      </div>
    </GameStageShell>
  );
};
