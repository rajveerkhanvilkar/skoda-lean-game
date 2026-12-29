import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Navigation } from 'lucide-react';
import { GameStageShell, GamePhase, StartGuideHint } from '../components/GameStageShell';
import { Sprite3D } from '../components/Sprite3D';
import { useApp } from '../context/AppContext';
import { pick } from '../i18n/translations';
import { GameResult, Localized } from '../types';
import { sound } from '../utils/sound';
import { SpriteId } from '../utils/spriteCatalog';

interface WasteTarget {
  id: string;
  spriteId: SpriteId;
  label: Localized;
  x: number;
  y: number;
  problemLabel: Localized;
  solvedLabel: Localized;
}

const WASTES: WasteTarget[] = [
  {
    id: 'inventory',
    spriteId: 'waste_inventory',
    label: { en: 'Excess Inventory', hi: 'अतिरिक्त स्टॉक', mr: 'अतिरिक्त साठा' },
    x: 260,
    y: 220,
    problemLabel: { en: 'Overflowing pallet stacks', hi: 'फालतू भरा गोदाम', mr: 'ओसंडून वाहणारा साठा' },
    solvedLabel: { en: 'Lean JIT stock level', hi: 'सही JIT स्टॉक', mr: 'योग्य JIT साठा' },
  },
  {
    id: 'overproduction',
    spriteId: 'waste_overproduction',
    label: { en: 'Overproduction', hi: 'अति-उत्पादन', mr: 'अतिउत्पादन' },
    x: 760,
    y: 190,
    problemLabel: { en: 'Unrequested batch buildup', hi: 'बिना ऑर्डर बने पार्ट्स', mr: 'मागणीशिवाय तयार माल' },
    solvedLabel: { en: 'One-piece flow in takt', hi: 'सही टैक्ट प्रवाह', mr: 'अचूक टॅक्ट प्रवाह' },
  },
  {
    id: 'transport',
    spriteId: 'waste_transport',
    label: { en: 'Transport', hi: 'अतिरिक्त ट्रांसपोर्ट', mr: 'अनावश्यक वाहतूक' },
    x: 1240,
    y: 220,
    problemLabel: { en: 'Long cross-plant hauling', hi: 'लंबी बेकार ढुलाई', mr: 'लांबपल्ल्याची वाहतूक' },
    solvedLabel: { en: 'Direct point-of-use flow', hi: 'सीधी छोटी सप्लाई', mr: 'थेट जवळचा मार्ग' },
  },
  {
    id: 'waiting',
    spriteId: 'waste_waiting',
    label: { en: 'Waiting', hi: 'प्रतीक्षा (Waiting)', mr: 'प्रतीक्षा (Waiting)' },
    x: 300,
    y: 470,
    problemLabel: { en: 'Idle robot waiting for part', hi: 'पार्ट के इंतज़ार में रोबोट', mr: 'रोबोट भागाची वाट पाहतोय' },
    solvedLabel: { en: 'Synchronized smooth cycle', hi: 'बिना रुकावट साइकिल', mr: 'सलग सुरळीत सायकल' },
  },
  {
    id: 'motion',
    spriteId: 'waste_motion',
    label: { en: 'Excess Motion', hi: 'अनावश्यक हलचल', mr: 'अनावश्यक हालचाल' },
    x: 750,
    y: 460,
    problemLabel: { en: 'Operator walking far for tools', hi: 'टूल के लिए दूर दौड़ना', mr: 'साधनांसाठी लांब चालणे' },
    solvedLabel: { en: 'Tools within arm reach', hi: 'हाथ के पास टूल', mr: 'हाताजवळ साधने' },
  },
  {
    id: 'ergonomics',
    spriteId: 'waste_ergonomics',
    label: { en: 'Poor Ergonomics', hi: 'खराब एर्गोनॉमिक्स', mr: 'चुकीचे अर्गोनॉमिक्स' },
    x: 1220,
    y: 470,
    problemLabel: { en: 'Awkward heavy lifting', hi: 'झुककर भारी उठाना', mr: 'जड वस्तू चुकीच्या पद्धतीने उचलणे' },
    solvedLabel: { en: 'Assisted ergonomic lift', hi: 'सुरक्षित लिफ्टर उपयोग', mr: 'सुरक्षित लिफ्टर वापर' },
  },
  {
    id: 'overprocessing',
    spriteId: 'waste_overprocessing',
    label: { en: 'Over-Processing', hi: 'अतिरिक्त प्रक्रिया', mr: 'अतिरिक्त प्रक्रिया' },
    x: 280,
    y: 720,
    problemLabel: { en: 'Duplicate manual sign-off', hi: 'दोहरी बेकार कागज़ी जांच', mr: 'दुहेरी अनावश्यक तपासणी' },
    solvedLabel: { en: 'Streamlined scan check', hi: 'तेज़ ऑटोमैटिक स्कैन', mr: 'जलद स्वयंचलित तपासणी' },
  },
  {
    id: 'communication',
    spriteId: 'waste_communication',
    label: { en: 'Unclear Communication', hi: 'अस्पष्ट संवाद', mr: 'अस्पष्ट संवाद' },
    x: 760,
    y: 720,
    problemLabel: { en: 'Confused handoff instructions', hi: 'अस्पष्ट शिफ्ट निर्देश', mr: 'गोंधळलेल्या सूचना' },
    solvedLabel: { en: 'Clear visual board standard', hi: 'साफ विज़ुअल बोर्ड', mr: 'स्पष्ट व्हिज्युअल बोर्ड' },
  },
  {
    id: 'defects',
    spriteId: 'waste_defects',
    label: { en: 'Defects & Rework', hi: 'त्रुटियाँ और सुधार', mr: 'दोष आणि दुरुस्ती' },
    x: 1230,
    y: 710,
    problemLabel: { en: 'Door panel defect rework', hi: 'दरवाज़े में दोबारा काम', mr: 'दरवाजा पॅनेलवर पुनर्काम' },
    solvedLabel: { en: 'First-time-right quality', hi: 'पहली बार में सही गुणवत्ता', mr: 'पहिल्याच प्रयत्नात अचूक गुणवत्ता' },
  },
];

const HUNT_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export const NineWastesGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { lang, t, logGameLaunch, submitGameScore } = useApp();

  const [phase, setPhase] = useState<GamePhase>('splash');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [radarPos, setRadarPos] = useState({ x: 750, y: 450 });
  const [huntStep, setHuntStep] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [wrongBadgeId, setWrongBadgeId] = useState<string | null>(null);
  const [penalties, setPenalties] = useState<Array<{ id: number; text: string }>>([]);
  const [penaltyCount, setPenaltyCount] = useState(0);
  const [curtainActive, setCurtainActive] = useState(false);
  const [voiceover, setVoiceover] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [guideActive, setGuideActive] = useState(false);

  const keysRef = useRef({ left: false, right: false, up: false, down: false });
  const dragRef = useRef<{ lastX: number; lastY: number } | null>(null);
  const penaltyMsRef = useRef(0);
  const elapsedRef = useRef(0);

  const currentTarget: WasteTarget =
    phase === 'tutorial' ? WASTES[7] : WASTES[HUNT_ORDER[Math.min(8, huntStep)]];

  const dxToTarget = currentTarget.x - radarPos.x;
  const dyToTarget = currentTarget.y - radarPos.y;
  const distToTarget = Math.hypot(dxToTarget, dyToTarget);
  const angleDeg = (Math.atan2(dyToTarget, dxToTarget) * 180) / Math.PI;
  const isTargetLocked = distToTarget < 115;
  const radarSignalStrength = Math.max(0, Math.min(1, 1 - distToTarget / 520));

  const resetSim = useCallback((isTutorial: boolean) => {
    setRadarPos(isTutorial ? { x: 760, y: 510 } : { x: 750, y: 450 });
    setHuntStep(0);
    setSolvedIds([]);
    setWrongBadgeId(null);
    setPenalties([]);
    setPenaltyCount(0);
    setCurtainActive(false);
    penaltyMsRef.current = 0;
    elapsedRef.current = 0;
    setElapsedMs(0);
    setResult(null);
  }, []);

  const startPlay = useCallback(() => {
    sound.unlock();
    sound.click(true);
    logGameLaunch('plytvani');
    resetSim(false);
    setGuideActive(true);
    setPhase('playing');
    const first = WASTES[HUNT_ORDER[0]];
    const firstName = pick(first.label, lang);
    setVoiceover(
      pick(
        {
          en: `Target is ${firstName}. Follow the yellow compass arrow inside the radar using buttons or dragging.`,
          hi: `लक्ष्य है ${firstName}! रडार में पीले दिशा-तीर का पीछा करें (बटन/तीर दबाएं या मैप खींचें)।`,
          mr: `लक्ष्य आहे ${firstName}! रडारमधील पिवळ्या बाणाच्या दिशेने बटणे दाबून किंवा नकाशा ओढून जा!`,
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
          en: 'Press the down arrow until the radar locks onto Unclear Communication, then tap the glowing badge below!',
          hi: 'नीचे तीर दबाकर अस्पष्ट संवाद पर रडार लाएं, फिर नीचे चमकते बैज पर टैप करें!',
          mr: 'खालील बाण दाबून अस्पष्ट संवाद वर रडार आणा, मग खालील चमकणाऱ्या बॅजवर टॅप करा!',
        },
        lang,
      ),
    );
  }, [lang, resetSim]);

  const finishGame = useCallback(
    (finalPenCount: number) => {
      const totalMs = elapsedRef.current + penaltyMsRef.current;
      const totalSec = Math.max(5, totalMs / 1000);
      const score = Math.max(500, Math.round(5000 / (1 + totalSec / 110)));
      submitGameScore('plytvani', score);
      setGuideActive(false);
      setPhase('ended');
      setVoiceover(t('finishVoiceover'));
      setResult({
        score,
        durationSeconds: Math.round(totalSec),
        voiceover: t('finishVoiceover'),
        metrics: pick(
          {
            en: [
              `Total time: ${totalSec.toFixed(1)} s`,
              `Wastes resolved: 9 of 9`,
              `Penalties (+5 s): ${finalPenCount}×`,
            ],
            hi: [
              `कुल समय: ${totalSec.toFixed(1)} सेकंड`,
              `वेस्ट हल किए: 9 / 9`,
              `पेनल्टी (+5 सेकंड): ${finalPenCount}×`,
            ],
            mr: [
              `एकूण वेळ: ${totalSec.toFixed(1)} सेकंद`,
              `अपव्यय सोडवले: 9 / 9`,
              `दंड (+5 सेकंद): ${finalPenCount}×`,
            ],
          },
          lang,
        ),
      });
    },
    [lang, submitGameScore, t],
  );

  useEffect(() => {
    if (phase !== 'playing' && phase !== 'tutorial') return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (phase === 'playing') {
        elapsedRef.current += dt * 1000;
        setElapsedMs(elapsedRef.current + penaltyMsRef.current);
      }

      const k = keysRef.current;
      const vx = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      const vy = (k.down ? 1 : 0) - (k.up ? 1 : 0);
      if (vx !== 0 || vy !== 0) {
        const speed = 340 * dt;
        setRadarPos((prev) => ({
          x: Math.max(150, Math.min(1350, prev.x + vx * speed)),
          y: Math.max(140, Math.min(760, prev.y + vy * speed)),
        }));
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w') keysRef.current.up = true;
      if (e.key === 'ArrowDown' || e.key === 's') keysRef.current.down = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w') keysRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's') keysRef.current.down = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const handleBadgeClick = (waste: WasteTarget) => {
    if (phase !== 'playing' && phase !== 'tutorial') return;
    if (waste.id !== currentTarget.id) return;

    if (isTargetLocked) {
      sound.success();
      setCurtainActive(true);
      window.setTimeout(() => setCurtainActive(false), 380);

      if (phase === 'tutorial') {
        window.setTimeout(startPlay, 420);
        return;
      }

      const nextSolved = [...solvedIds, waste.id];
      setSolvedIds(nextSolved);
      if (nextSolved.length >= 1 && guideActive) {
        setGuideActive(false);
      }

      if (huntStep + 1 >= WASTES.length) {
        window.setTimeout(() => finishGame(penaltyCount), 420);
      } else {
        const nextStep = huntStep + 1;
        setHuntStep(nextStep);
        const nextW = WASTES[HUNT_ORDER[nextStep]];
        const nLabel = pick(nextW.label, lang);
        setVoiceover(
          pick(
            {
              en: `Solved! Next target is ${nLabel}.`,
              hi: `शाबाश! अगला लक्ष्य है ${nLabel}।`,
              mr: `शाब्बास! पुढील लक्ष्य आहे ${nLabel}.`,
            },
            lang,
          ),
        );
      }
    } else {
      sound.fail();
      setWrongBadgeId(waste.id);
      window.setTimeout(() => setWrongBadgeId(null), 500);
      if (phase === 'playing') {
        penaltyMsRef.current += 5000;
        setPenaltyCount((c) => c + 1);
        setElapsedMs(elapsedRef.current + penaltyMsRef.current);
        const pid = Date.now() + Math.random();
        setPenalties((prev) => [...prev.slice(-3), { id: pid, text: '+5 s' }]);
        window.setTimeout(() => {
          setPenalties((prev) => prev.filter((p) => p.id !== pid));
        }, 900);
      }
    }
  };

  const formattedTime = (() => {
    const sec = elapsedMs / 1000;
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(1);
    return `${mins}:${Number(rem) < 10 ? '0' : ''}${rem}`;
  })();

  const arrowBtnStyle: React.CSSProperties = {
    width: 46,
    height: 46,
    borderRadius: 12,
    border: 'none',
    backgroundColor: '#d4a72c',
    color: '#06231b',
    fontSize: 20,
    fontWeight: 900,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
    touchAction: 'none',
  };

  const targetName = pick(currentTarget.label, lang);
  const guideHint: StartGuideHint | null = guideActive
    ? isTargetLocked
      ? {
          active: true,
          stepText: '2 / 2',
          what: pick(
            {
              en: `TARGET LOCKED! Now tap glowing "${targetName}" badge at the bottom!`,
              hi: `लक्ष्य मिल गया! अब नीचे चमकता "${targetName}" बटन दबाएं!`,
              mr: `लक्ष्य सापडले! आता खालील चमकणारे "${targetName}" बटण दाबा!`,
            },
            lang,
          ),
          where: pick(
            {
              en: 'Or tap the pulsing yellow hotspot circle directly inside the radar!',
              hi: 'या सीधे रडार के अंदर चमकते गोले पर टैप करें!',
              mr: 'किंवा रडारमधील चमकणाऱ्या वर्तुळावर थेट टॅप करा!',
            },
            lang,
          ),
          onDismiss: () => setGuideActive(false),
        }
      : {
          active: true,
          stepText: '1 / 2',
          what: pick(
            {
              en: `Find "${targetName}" — follow the yellow arrow inside the radar!`,
              hi: `"${targetName}" खोजें — रडार के अंदर पीले तीर की दिशा में जाएं!`,
              mr: `"${targetName}" शोधा — रडारमधील पिवळ्या बाणाच्या दिशेने जा!`,
            },
            lang,
          ),
          where: pick(
            {
              en: 'Use yellow ◀ ▶ ▲ ▼ buttons (or drag map) until radar border turns GOLD.',
              hi: 'नीचे के ◀ ▶ ▲ ▼ बटन दबाएं (या मैप खींचें) जब तक गोला सुनहरा न हो जाए।',
              mr: 'खालील ◀ ▶ ▲ ▼ बटणे दाबा (किंवा नकाशा ओढा) जोपर्यंत रिंग सोनेरी होत नाही.',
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
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          padding: '54px 12px 14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          maxWidth: 480,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 'clamp(195px, 34dvh, 270px)',
            height: 'clamp(195px, 34dvh, 270px)',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 4,
          }}
        >
          {[
            { top: -12, left: -12, rot: -45 },
            { top: -12, right: -12, rot: 45 },
            { bottom: -12, left: -12, rot: -135 },
            { bottom: -12, right: -12, rot: 135 },
          ].map((pos, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: pos.top,
                bottom: pos.bottom,
                left: pos.left,
                right: pos.right,
                width: 0,
                height: 0,
                borderLeft: '10px solid transparent',
                borderRight: '10px solid transparent',
                borderBottom: '18px solid #78faae',
                transform: `rotate(${pos.rot}deg)`,
                pointerEvents: 'none',
              }}
            />
          ))}

          <div
            onPointerDown={(e) => {
              dragRef.current = { lastX: e.clientX, lastY: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              const dx = e.clientX - dragRef.current.lastX;
              const dy = e.clientY - dragRef.current.lastY;
              dragRef.current = { lastX: e.clientX, lastY: e.clientY };
              setRadarPos((prev) => ({
                x: Math.max(150, Math.min(1350, prev.x - dx * 2)),
                y: Math.max(140, Math.min(760, prev.y - dy * 2)),
              }));
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              border: `5px solid ${isTargetLocked ? '#ffe66d' : '#78faae'}`,
              boxShadow: isTargetLocked
                ? '0 0 28px rgba(255, 230, 109, 0.7)'
                : '0 0 24px rgba(120, 250, 174, 0.3)',
              overflow: 'hidden',
              backgroundColor: '#97dcae',
              cursor: 'grab',
              touchAction: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                width: 1500,
                height: 900,
                left: '50%',
                top: '50%',
                transform: `translate(${-radarPos.x}px, ${-radarPos.y}px)`,
                backgroundColor: '#97dcae',
                backgroundImage: 'url(/art/waste-factory-3d.jpg)',
                backgroundSize: '100% 100%',
              }}
            >
              {/* Crisp 3D Glass Medallion Waste Hotspots positioned across the 3D factory */}

              {WASTES.map((w) => {
                const isSolved = solvedIds.includes(w.id);
                const isCurrent = w.id === currentTarget.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isCurrent) handleBadgeClick(w);
                    }}
                    style={{
                      position: 'absolute',
                      left: w.x,
                      top: w.y,
                      transform: 'translate(-50%, -50%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 78,
                        height: 78,
                        borderRadius: '50%',
                        background: isSolved
                          ? 'radial-gradient(circle at 30% 25%, #9cf7c0, #27c06d)'
                          : isCurrent
                            ? 'radial-gradient(circle at 30% 25%, #3c5420, #16260d)'
                            : 'radial-gradient(circle at 30% 25%, #174c3e, #071e17)',
                        border: `3.5px solid ${isSolved ? '#0e3a2f' : isCurrent ? '#ffe66d' : '#58a888'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#06231b',
                        boxShadow: isCurrent
                          ? '0 0 0 12px rgba(120, 250, 174, 0.35), 0 10px 22px rgba(0,0,0,0.45)'
                          : '0 8px 18px rgba(0,0,0,0.4)',
                      }}
                    >
                      {isSolved ? <Check size={32} color="#06231b" strokeWidth={3.4} /> : <Sprite3D id={w.spriteId} size={52} />}
                    </div>
                    <div
                      style={{
                        padding: '3px 8px',
                        borderRadius: 8,
                        backgroundColor: '#0e3a2f',
                        color: '#ffffff',
                        fontSize: 11,
                        fontWeight: 800,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isSolved ? pick(w.solvedLabel, lang) : pick(w.problemLabel, lang)}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Compass Arrow pointing directly toward current target when unlocked */}
            {(guideActive || phase === 'tutorial') && !isTargetLocked && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  transform: `rotate(${angleDeg}deg)`,
                  pointerEvents: 'none',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: '#ffe66d',
                    color: '#06231b',
                    width: 30,
                    height: 30,
                    borderRadius: '999px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: 16,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
                  }}
                >
                  <Navigation size={15} strokeWidth={2.8} style={{ transform: 'rotate(90deg)' }} />
                </div>
              </div>
            )}

            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                borderRadius: '50%',
                border: '2px solid rgba(120, 250, 174, 0.45)',
                boxShadow: `inset 0 0 40px rgba(120, 250, 174, ${0.12 + radarSignalStrength * 0.35})`,
              }}
            />

            {curtainActive && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(120, 250, 174, 0.85)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 46,
                  color: '#06231b',
                  fontWeight: 900,
                }}
              >
                <Check size={54} color="#06231b" strokeWidth={3.4} />
              </div>
            )}
          </div>
        </div>

        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#9cf7c0', textAlign: 'center', minHeight: 18 }}>
          {phase === 'playing' || phase === 'tutorial'
            ? pick(
                {
                  en: `Target: “${targetName}” (${solvedIds.length}/9 solved)`,
                  hi: `लक्ष्य: “${targetName}” (${solvedIds.length}/9 पूरे)`,
                  mr: `लक्ष्य: “${targetName}” (${solvedIds.length}/9 पूर्ण)`,
                },
                lang,
              )
            : ''}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <button
            type="button"
            aria-label="left"
            style={arrowBtnStyle}
            onPointerDown={() => { keysRef.current.left = true; }}
            onPointerUp={() => { keysRef.current.left = false; }}
            onPointerLeave={() => { keysRef.current.left = false; }}
          >
            <ArrowLeft size={20} strokeWidth={2.8} />
          </button>
          <button
            type="button"
            aria-label="right"
            style={arrowBtnStyle}
            onPointerDown={() => { keysRef.current.right = true; }}
            onPointerUp={() => { keysRef.current.right = false; }}
            onPointerLeave={() => { keysRef.current.right = false; }}
          >
            <ArrowRight size={20} strokeWidth={2.8} />
          </button>

          <div
            className="tabular-nums"
            style={{
              position: 'relative',
              minWidth: 102,
              padding: '7px 14px',
              border: '2.5px solid #78faae',
              borderRadius: 12,
              color: '#e2e3d1',
              fontSize: 22,
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            {formattedTime}
            {penalties.map((p) => (
              <span
                key={p.id}
                className="animate-float-up"
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: '105%',
                  transform: 'translateX(-50%)',
                  color: '#ff5f52',
                  fontSize: 15,
                  fontWeight: 900,
                }}
              >
                {p.text}
              </span>
            ))}
          </div>

          <button
            type="button"
            aria-label="up"
            style={arrowBtnStyle}
            onPointerDown={() => { keysRef.current.up = true; }}
            onPointerUp={() => { keysRef.current.up = false; }}
            onPointerLeave={() => { keysRef.current.up = false; }}
          >
            <ArrowUp size={20} strokeWidth={2.8} />
          </button>
          <button
            type="button"
            aria-label="down"
            style={arrowBtnStyle}
            onPointerDown={() => { keysRef.current.down = true; }}
            onPointerUp={() => { keysRef.current.down = false; }}
            onPointerLeave={() => { keysRef.current.down = false; }}
          >
            <ArrowDown size={20} strokeWidth={2.8} />
          </button>
        </div>

        <div
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
          }}
        >
          {WASTES.map((w) => {
            const isSolved = solvedIds.includes(w.id);
            const isCurrent = w.id === currentTarget.id && (phase === 'playing' || phase === 'tutorial');
            const isWrong = wrongBadgeId === w.id;

            return (
              <button
                key={w.id}
                type="button"
                disabled={!isCurrent}
                onClick={() => handleBadgeClick(w)}
                className={isWrong ? 'animate-shake' : ''}
                style={{
                  minHeight: 46,
                  padding: '5px 6px',
                  borderRadius: 16,
                  border: isWrong
                    ? '2.5px solid #ff5f52'
                    : isSolved
                      ? '2px solid #78faae'
                      : isCurrent
                        ? isTargetLocked
                          ? '3px solid #ffe66d'
                          : '3px solid #78faae'
                        : '2px dotted #78faae',
                  backgroundColor: isSolved
                    ? '#78faae'
                    : isCurrent && isTargetLocked
                      ? 'rgba(255, 230, 109, 0.22)'
                      : 'transparent',
                  color: isSolved ? '#0e3a2f' : isWrong ? '#e2e3d1' : isCurrent && isTargetLocked ? '#ffe66d' : '#78faae',
                  opacity: isSolved || isCurrent || isWrong ? 1 : 0.38,
                  fontSize: 10.5,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  letterSpacing: '0.02em',
                  textTransform: 'uppercase',
                  boxShadow: isCurrent ? '0 0 0 3px rgba(120, 250, 174, 0.22)' : 'none',
                }}
              >
                {pick(w.label, lang)}
              </button>
            );
          })}
        </div>
      </div>
    </GameStageShell>
  );
};
