import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { GameStageShell, GamePhase, StartGuideHint } from '../components/GameStageShell';
import { Sprite3D } from '../components/Sprite3D';
import { useApp } from '../context/AppContext';
import { pick } from '../i18n/translations';
import { GameResult, Language, Localized } from '../types';
import { sound } from '../utils/sound';
import { SpriteId } from '../utils/spriteCatalog';

type StationKind =
  | 'barrel'
  | 'weight'
  | 'manipulator'
  | 'chair'
  | 'monitor'
  | 'table'
  | 'stretching'
  | 'tidy';

type HazardKind = 'lighting' | 'noise' | 'temperature';

interface WeightPart {
  id: string;
  label: string;
  kg: number;
  tray: 'top' | 'bottom';
  spriteId: SpriteId;
}

// Calibrated to key objects inside public/art/ergo-factory-3d.jpg diorama
const STATION_META: Record<
  StationKind,
  { title: Localized; guideWhat: Localized; guideWhere: Localized; x: number; y: number }
> = {
  barrel: {
    title: { en: 'Fill drum to green band', hi: 'ड्रम को ग्रीन ज़ोन तक भरें', mr: 'ड्रम हिरव्या झोनपर्यंत भरा' },
    guideWhat: { en: 'Fill pressurized barrel into GREEN band', hi: 'बटन दबाकर ड्रम को हरी पट्टी तक भरें', mr: 'बटण दाबून ड्रम हिरव्या पट्ट्यात भरा' },
    guideWhere: { en: 'Press & hold "Hold valve", release inside green!', hi: '"वॉल्व दबाएं" पकड़ें और हरी पट्टी पर छोड़ें!', mr: '"व्हॉल्व्ह दाबा" धरून ठेवा आणि हिरव्या भागात सोडा!' },
    x: 21,
    y: 63,
  },
  weight: {
    title: { en: 'Balance crates ≤ 4 kg', hi: 'दोनों ट्रे ≤ 4 किग्रा रखें', mr: 'दोन्ही ट्रे ≤ 4 किलो ठेवा' },
    guideWhat: { en: 'Split heavy parts so BOTH trays ≤ 4 kg', hi: 'पार्ट्स बांटकर दोनों ट्रे 4 किग्रा से कम करें', mr: 'भाग वाटून दोन्ही ट्रे 4 किलोपेक्षा कमी करा' },
    guideWhere: { en: 'Tap parts inside overloaded red bin to shift them!', hi: 'लाल डिब्बे वाले भारी पार्ट पर टैप करके दूसरी ट्रे में भेजें!', mr: 'लाल ट्रेमधील जड भागावर टॅप करून दुसऱ्या ट्रेमध्ये हलवा!' },
    x: 75,
    y: 44,
  },
  manipulator: {
    title: { en: 'Guide wheel crane', hi: 'व्हील क्रेन को लक्ष्य पर लाएं', mr: 'व्हील क्रेन लक्ष्यावर न्या' },
    guideWhat: { en: 'Pull overhead tire gripper along rail track', hi: 'क्रेन ग्रिपर से पहिये को हरे डॉक तक लाएं', mr: 'क्रेन ग्रिपरने चाक हिरव्या डॉकपर्यंत न्या' },
    guideWhere: { en: 'Drag or tap the wheel down to the green dock!', hi: 'पहिये को नीचे हरे घेरे तक खींचें या टैप करें!', mr: 'चाक खालील हिरव्या वर्तुळापर्यंत ओढा किंवा टॅप करा!' },
    x: 61,
    y: 55,
  },
  chair: {
    title: { en: 'Ergonomic chair setup', hi: 'कुर्सी की ऊँचाई व झुकाव', mr: 'खुर्चीची उंची व कल' },
    guideWhat: { en: 'Align pneumatic height & backrest tilt', hi: 'कुर्सी की ऊँचाई और झुकाव सही स्थिति में लाएं', mr: 'खुर्चीची उंची व कल योग्य स्थितीत आणा' },
    guideWhere: { en: 'Slide BOTH bars into the green alignment range!', hi: 'दोनों स्लाइडर हरे निशान के अंदर लाएं!', mr: 'दोन्ही स्लाइडर हिरव्या भागात आणा!' },
    x: 29,
    y: 55,
  },
  monitor: {
    title: { en: 'Eye-level monitor', hi: 'आँख के स्तर पर मॉनिटर', mr: 'डोळ्यांच्या पातळीवर मॉनिटर' },
    guideWhat: { en: 'Lock dual monitor arm at green eye level', hi: 'मॉनिटर आर्म को हरी लेज़र लाइन पर लॉक करें', mr: 'मॉनिटर आर्म हिरव्या लेझर लाईनवर लॉक करा' },
    guideWhere: { en: 'Tap "Lock in" when monitor reaches green line!', hi: 'मॉनिटर हरी लाइन पर आते ही "सेट करें" दबाएं!', mr: 'मॉनिटर हिरव्या रेषेवर येताच "लॉक करा" दाबा!' },
    x: 27,
    y: 44,
  },
  table: {
    title: { en: 'Sit-stand desk height', hi: 'डेस्क की सही ऊँचाई', mr: 'टेबलची अचूक उंची' },
    guideWhat: { en: 'Lock motorized workbench in green waist zone', hi: 'टेबल की ऊँचाई हरी लाइन के बीच में रोकें', mr: 'टेबलची उंची हिरव्या पट्ट्यात लॉक करा' },
    guideWhere: { en: 'Tap "Lock in" while deck indicator is GREEN!', hi: 'इंडिकेटर हरा होने पर "सेट करें" दबाएं!', mr: 'इंडिकेटर हिरवा असताना "लॉक करा" दाबा!' },
    x: 27,
    y: 52,
  },
  stretching: {
    title: { en: 'Micro-break stretch', hi: 'स्ट्रेचिंग ब्रेक!', mr: 'स्ट्रेचिंग विश्रांती!' },
    guideWhat: { en: 'Complete 3 ergonomic posture stretches', hi: 'थकान कम करने के लिए 3 स्ट्रेच पूरे करें', mr: 'थकवा टाळण्यासाठी 3 स्ट्रेच पूर्ण करा' },
    guideWhere: { en: 'Tap the "Stretch!" button 3 times!', hi: '"स्ट्रेच करें!" बटन 3 बार दबाएं!', mr: '"स्ट्रेच करा!" बटण 3 वेळा दाबा!' },
    x: 42,
    y: 74,
  },
  tidy: {
    title: { en: 'Clear reach zone', hi: 'वर्क-ज़ोन व्यवस्थित करें', mr: 'कामाची जागा आवरा' },
    guideWhat: { en: 'Remove 4 loose items blocking primary reach zone', hi: 'काम के दायरे से 4 बिखरी वस्तुएं हटाएं', mr: 'कामाच्या जागेतील 4 वस्तू बाजूला करा' },
    guideWhere: { en: 'Tap all 4 objects on the desk mat!', hi: 'डेस्क मैट पर रखी चारों वस्तुओं पर टैप करें!', mr: 'डेस्क मॅटवरील चारही वस्तूंवर टॅप करा!' },
    x: 74,
    y: 58,
  },
};

const SHIFT_POOLS: Array<{ vikram: StationKind[]; ananya: StationKind[] }> = [
  { vikram: ['barrel', 'manipulator'], ananya: ['weight', 'chair'] },
  { vikram: ['monitor', 'tidy'], ananya: ['table', 'stretching'] },
  { vikram: ['weight', 'chair'], ananya: ['barrel', 'manipulator'] },
];

export const ErgonomicsGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { lang, t, logGameLaunch, submitGameScore } = useApp();

  const [phase, setPhase] = useState<GamePhase>('splash');
  const [shift, setShift] = useState(1);
  const [betweenCountdown, setBetweenCountdown] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [voiceover, setVoiceover] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);

  const [vikramIdx, setVikramIdx] = useState(0);
  const [ananyaIdx, setAnanyaIdx] = useState(0);
  const [stationsSolved, setStationsSolved] = useState(0);
  const [hazardsSolved, setHazardsSolved] = useState(0);
  const [activeHazard, setActiveHazard] = useState<HazardKind | null>(null);
  const [hazardClicks, setHazardClicks] = useState(0);
  const [guideActive, setGuideActive] = useState(false);

  const currentVikramTask: StationKind | null =
    phase === 'tutorial'
      ? 'barrel'
      : shift <= 3 && vikramIdx < 2
        ? SHIFT_POOLS[shift - 1].vikram[vikramIdx]
        : null;

  const currentAnanyaTask: StationKind | null =
    phase === 'tutorial'
      ? null
      : shift <= 3 && ananyaIdx < 2
        ? SHIFT_POOLS[shift - 1].ananya[ananyaIdx]
        : null;

  const finishGame = useCallback(
    (finalElapsedMs: number, solvedCount: number, hazCount: number) => {
      const sec = Math.max(5, finalElapsedMs / 1000);
      const score = Math.round(5000 / (1 + sec / 95)) + hazCount * 120;
      submitGameScore('ergonomie', score);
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
              `Total time: ${sec.toFixed(1)} s`,
              `Shifts completed: 3 of 3`,
              `Stations solved: ${solvedCount} · Hazards fixed: ${hazCount}`,
            ],
            hi: [
              `कुल समय: ${sec.toFixed(1)} सेकंड`,
              `शिफ्ट पूरी: 3 / 3`,
              `स्टेशन हल: ${solvedCount} · अलर्ट ठीक किए: ${hazCount}`,
            ],
            mr: [
              `एकूण वेळ: ${sec.toFixed(1)} सेकंद`,
              `शिफ्ट पूर्ण: 3 / 3`,
              `स्टेशन सोडवले: ${solvedCount} · अलर्ट दुरुस्त: ${hazCount}`,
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
    logGameLaunch('ergonomie');
    setShift(1);
    setVikramIdx(0);
    setAnanyaIdx(0);
    setStationsSolved(0);
    setHazardsSolved(0);
    setActiveHazard(null);
    setBetweenCountdown(null);
    setElapsedMs(0);
    setResult(null);
    setGuideActive(true);
    setPhase('playing');
    setVoiceover(
      pick(
        {
          en: 'Help BOTH Vikram and Ananya adjust workstations! Watch for hall lighting, noise, and temperature alerts.',
          hi: 'Vikram और Ananya दोनों का कार्यस्थल सही करें! हॉल में रोशनी, शोर और तापमान अलर्ट पर भी ध्यान दें।',
          mr: 'Vikram आणि Ananya दोघांचे कार्यस्थळ अचूक करा! प्रकाश, आवाज आणि तापमान अलर्टकडे लक्ष ठेवा.',
        },
        lang,
      ),
    );
  }, [lang, logGameLaunch]);

  const startTutorial = useCallback(() => {
    sound.unlock();
    sound.click(true);
    setShift(1);
    setVikramIdx(0);
    setAnanyaIdx(0);
    setActiveHazard(null);
    setBetweenCountdown(null);
    setElapsedMs(0);
    setGuideActive(true);
    setPhase('tutorial');
    setVoiceover(
      pick(
        {
          en: 'Hold the valve button until the fluid inside Vikram’s industrial barrel fills into the green target band!',
          hi: 'नीचे "वॉल्व दबाएं" पकड़कर रखें जब तक Vikram के ड्रम में तरल हरी पट्टी तक न भर जाए!',
          mr: 'खालील "व्हॉल्व्ह दाबा" धरून ठेवा जोपर्यंत Vikram च्या ड्रममधील द्रव हिरव्या पट्ट्यात भरत नाही!',
        },
        lang,
      ),
    );
  }, [lang]);

  useEffect(() => {
    if (phase !== 'playing' || betweenCountdown !== null) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setElapsedMs((prev) => prev + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, betweenCountdown]);

  useEffect(() => {
    if (phase !== 'playing' || betweenCountdown !== null || activeHazard !== null) return;
    const id = window.setTimeout(() => {
      const types: HazardKind[] = ['lighting', 'noise', 'temperature'];
      const chosen = types[(shift + stationsSolved) % types.length];
      setActiveHazard(chosen);
      setHazardClicks(0);
      sound.fail();
      setVoiceover(
        chosen === 'lighting'
          ? pick(
              {
                en: 'Lights went dim! Tap the hall alert twice to restore bright assembly lighting.',
                hi: 'हॉल में अंधेरा! रोशनी ठीक करने के लिए अलर्ट पर 2 बार टैप करें।',
                mr: 'हॉलमध्ये अंधार! प्रकाश पूर्ववत करण्यासाठी अलर्टवर 2 वेळा टॅप करा.',
              },
              lang,
            )
          : chosen === 'noise'
            ? pick(
                {
                  en: 'High acoustic noise! Tap ear defenders twice on the map.',
                  hi: 'तेज़ शोर चेतावनी! ईयर-मफ़्स लगाने के लिए 2 बार टैप करें।',
                  mr: 'जास्त आवाज! कानांचे संरक्षण लावण्यासाठी 2 वेळा टॅप करा.',
                },
                lang,
              )
            : pick(
                {
                  en: 'Heat alert on the line! Tap cooling ventilation twice.',
                  hi: 'लाइन पर अधिक गर्मी! कूलिंग चालू करने के लिए 2 बार टैप करें।',
                  mr: 'जास्त उष्णता! कूलिंग सुरू करण्यासाठी 2 वेळा टॅप करा.',
                },
                lang,
              ),
      );
    }, 9500);
    return () => window.clearTimeout(id);
  }, [activeHazard, betweenCountdown, lang, phase, shift, stationsSolved]);

  const handleCompleteTask = useCallback(
    (who: 'vikram' | 'ananya') => {
      sound.success();
      if (phase === 'tutorial') {
        startPlay();
        return;
      }

      const nextVikram = who === 'vikram' ? vikramIdx + 1 : vikramIdx;
      const nextAnanya = who === 'ananya' ? ananyaIdx + 1 : ananyaIdx;
      const nextTotalSolved = stationsSolved + 1;
      setStationsSolved(nextTotalSolved);
      if (nextTotalSolved >= 2) setGuideActive(false);

      if (who === 'vikram') setVikramIdx(nextVikram);
      else setAnanyaIdx(nextAnanya);

      if (nextVikram >= 2 && nextAnanya >= 2) {
        if (shift >= 3) {
          finishGame(elapsedMs, nextTotalSolved, hazardsSolved);
        } else {
          setBetweenCountdown(3);
          sound.promote();
        }
      }
    },
    [ananyaIdx, elapsedMs, finishGame, hazardsSolved, phase, shift, startPlay, stationsSolved, vikramIdx],
  );

  useEffect(() => {
    if (betweenCountdown === null) return;
    if (betweenCountdown <= 0) {
      setBetweenCountdown(null);
      setShift((s) => s + 1);
      setVikramIdx(0);
      setAnanyaIdx(0);
      sound.countdownBeep(true);
      return;
    }
    sound.countdownBeep(false);
    const tId = window.setTimeout(() => setBetweenCountdown((c) => (c !== null ? c - 1 : null)), 800);
    return () => window.clearTimeout(tId);
  }, [betweenCountdown]);

  const handleHazardAction = () => {
    if (!activeHazard) return;
    sound.click(true);
    if (hazardClicks + 1 >= 2) {
      sound.success();
      setHazardsSolved((h) => h + 1);
      setActiveHazard(null);
      setHazardClicks(0);
      setVoiceover(
        pick(
          {
            en: 'Workplace environment restored!',
            hi: 'कार्यस्थल का माहौल ठीक हो गया!',
            mr: 'कार्यस्थळाचे वातावरण सुधारले!',
          },
          lang,
        ),
      );
    } else {
      setHazardClicks((c) => c + 1);
    }
  };

  const formattedTime = useMemo(() => {
    const sec = elapsedMs / 1000;
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(1);
    return `${mins}:${Number(rem) < 10 ? '0' : ''}${rem}`;
  }, [elapsedMs]);

  const spotlightTask = currentVikramTask || currentAnanyaTask;
  const guideHint: StartGuideHint | null =
    guideActive && activeHazard
      ? {
          active: true,
          stepText: '!',
          what: pick(
            {
              en: 'Environment Alert on Shop Floor!',
              hi: 'शॉप-फ्लोर पर पर्यावरण चेतावनी!',
              mr: 'शॉप-फ्लोरवर पर्यावरण अलर्ट!',
            },
            lang,
          ),
          where: pick(
            {
              en: 'Tap the flashing overlay diorama box twice (2×) right now!',
              hi: 'ऊपर चमक रहे अलर्ट बॉक्स पर तुरंत 2 बार टैप करें!',
              mr: 'वरच्या चमकणाऱ्या अलर्ट बॉक्सवर लगेच 2 वेळा टॅप करा!',
            },
            lang,
          ),
          onDismiss: () => setGuideActive(false),
        }
      : guideActive && spotlightTask
        ? {
            active: true,
            stepText: `${stationsSolved + 1} / 2`,
            what: pick(STATION_META[spotlightTask].guideWhat, lang),
            where: pick(STATION_META[spotlightTask].guideWhere, lang),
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="hud-chip">{formattedTime}</div>
            <div className="hud-chip">
              {pick({ en: `Shift ${shift} / 3`, hi: `शिफ्ट ${shift} / 3`, mr: `शिफ्ट ${shift} / 3` }, lang)}
            </div>
          </div>
        ) : null
      }
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          padding: '58px 12px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          maxWidth: 480,
          position: 'relative',
        }}
      >
        {/* Upper 3D Pixar Diorama Factory Scene */}
        <div
          style={{
            position: 'relative',
            flex: '0 0 38%',
            borderRadius: 22,
            border: '4px solid #f6b143',
            backgroundColor: '#e2e3d1',
            overflow: 'hidden',
            boxShadow: '0 12px 26px rgba(0,0,0,0.4)',
          }}
        >
          {/* Real 3D Pixar Isometric Factory Diorama Render */}
          <img
            src="/art/ergo-factory-3d.jpg"
            alt="ŠKODA Assembly Workstation"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: activeHazard === 'lighting' ? 'brightness(0.28)' : 'none',
              transition: 'filter 0.3s ease',
            }}
          />

          {/* Subtle top vignette for crisp HUD contrast */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(6,35,27,0.38) 0%, transparent 32%, transparent 80%, rgba(6,35,27,0.28) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* 3 Top 3D Environmental Hazard Sensors */}
          <div
            style={{
              position: 'relative',
              zIndex: 4,
              display: 'flex',
              justifyContent: 'space-between',
              padding: 10,
            }}
          >
            {(
              [
                { id: 'lighting', icon: 'hazard_light' as SpriteId, label: pick({ en: 'Light', hi: 'रोशनी', mr: 'प्रकाश' }, lang) },
                { id: 'noise', icon: 'hazard_noise' as SpriteId, label: pick({ en: 'Noise', hi: 'शोर', mr: 'आवाज' }, lang) },
                { id: 'temperature', icon: 'hazard_temp' as SpriteId, label: pick({ en: 'Temp', hi: 'तापमान', mr: 'तापमान' }, lang) },
              ] as const
            ).map((h) => {
              const isAlert = activeHazard === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={isAlert ? handleHazardAction : undefined}
                  title={h.label}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '999px',
                    border: `2.5px solid ${isAlert ? '#e2231a' : '#f6b143'}`,
                    backgroundColor: isAlert ? '#fff4e0' : 'rgba(14, 58, 47, 0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.35)',
                    animation: isAlert ? 'pulseRing 1.1s infinite' : undefined,
                    padding: 0,
                  }}
                >
                  <Sprite3D id={h.icon} size={22} />
                </button>
              );
            })}
          </div>

          {/* Interactive 3D Station Pins with Vikram & Ananya Pixar Avatars */}
          {(Object.keys(STATION_META) as StationKind[]).map((sk) => {
            const m = STATION_META[sk];
            const isVikramHere = currentVikramTask === sk;
            const isAnanyaHere = currentAnanyaTask === sk;
            const isActive = isVikramHere || isAnanyaHere;
            return (
              <div
                key={sk}
                style={{
                  position: 'absolute',
                  left: `${m.x}%`,
                  top: `${m.y}%`,
                  transform: 'translate(-50%, -50%)',
                  width: isActive ? 34 : 14,
                  height: isActive ? 34 : 14,
                  borderRadius: '999px',
                  overflow: 'hidden',
                  backgroundColor: isVikramHere ? '#78faae' : isAnanyaHere ? '#f6b143' : 'rgba(255,255,255,0.6)',
                  border: isActive ? '2.5px solid #ffffff' : '1.5px solid #0e3a2f',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isActive ? '0 0 14px rgba(120,250,174,0.9)' : 'none',
                  animation: isActive ? 'pulseRing 1.3s infinite' : undefined,
                  zIndex: isActive ? 3 : 2,
                }}
              >
                {isVikramHere ? (
                  <img src="/art/vikram-3d.jpg" alt="Vikram" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : isAnanyaHere ? (
                  <img src="/art/ananya-3d.jpg" alt="Ananya" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : null}
              </div>
            );
          })}

          {activeHazard && (
            <button
              type="button"
              onClick={handleHazardAction}
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 5,
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                color: activeHazard === 'noise' ? '#06231b' : '#ffffff',
                backgroundColor:
                  activeHazard === 'lighting'
                    ? 'rgba(6, 35, 27, 0.78)'
                    : activeHazard === 'noise'
                      ? 'rgba(120, 250, 174, 0.85)'
                      : 'rgba(214, 84, 74, 0.82)',
                fontWeight: 800,
                fontSize: 15,
                backdropFilter: 'blur(2px)',
              }}
            >
              <Sprite3D
                id={activeHazard === 'lighting' ? 'hazard_light' : activeHazard === 'noise' ? 'hazard_noise' : 'hazard_temp'}
                size={48}
              />
              <span>
                {activeHazard === 'lighting'
                  ? pick({ en: `Restore lights (${hazardClicks}/2)`, hi: `लाइट चालू करें (${hazardClicks}/2)`, mr: `लाईट सुरू करा (${hazardClicks}/2)` }, lang)
                  : activeHazard === 'noise'
                    ? pick({ en: `Equip ear protection (${hazardClicks}/2)`, hi: `कान सुरक्षा लगाएं (${hazardClicks}/2)`, mr: `कान संरक्षण लावा (${hazardClicks}/2)` }, lang)
                    : pick({ en: `Cool down hall (${hazardClicks}/2)`, hi: `कूलिंग चालू करें (${hazardClicks}/2)`, mr: `कूलिंग सुरू करा (${hazardClicks}/2)` }, lang)}
              </span>
            </button>
          )}
        </div>

        {/* Lower 2-Column 3D Interactive Worker Consoles: VIKRAM & ANANYA */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, minHeight: 0 }}>
          <EmployeePanel
            name="VIKRAM"
            avatarSide="left"
            task={currentVikramTask}
            lang={lang}
            guideActive={guideActive}
            onSolved={() => handleCompleteTask('vikram')}
          />
          <EmployeePanel
            name="ANANYA"
            avatarSide="right"
            task={currentAnanyaTask}
            lang={lang}
            guideActive={guideActive}
            onSolved={() => handleCompleteTask('ananya')}
          />
        </div>

        {betweenCountdown !== null && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(6, 35, 27, 0.84)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              zIndex: 20,
              borderRadius: 20,
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: '0.1em', color: '#78faae', textTransform: 'uppercase' }}>
              {pick({ en: 'New shift', hi: 'नई शिफ्ट', mr: 'नवीन शिफ्ट' }, lang)}
            </div>
            <div className="tabular-nums" style={{ fontSize: 52, fontWeight: 900, color: '#ffffff' }}>
              {betweenCountdown}
            </div>
          </div>
        )}
      </div>
    </GameStageShell>
  );
};

interface EmployeePanelProps {
  name: 'VIKRAM' | 'ANANYA';
  avatarSide: 'left' | 'right';
  task: StationKind | null;
  lang: Language;
  guideActive: boolean;
  onSolved: () => void;
}

const EmployeePanel: React.FC<EmployeePanelProps> = ({
  name,
  avatarSide,
  task,
  lang,
  guideActive,
  onSolved,
}) => {
  const title = task ? pick(STATION_META[task].title, lang) : '';

  return (
    <div
      style={{
        borderRadius: 22,
        border: `4px solid ${task ? '#f6b143' : '#1c5a43'}`,
        background: 'linear-gradient(170deg, #104235, #08231b)',
        boxShadow: task
          ? guideActive
            ? '0 0 0 2px #78faae, 0 0 18px -2px rgba(120, 250, 174, 0.55)'
            : '0 8px 20px rgba(0, 0, 0, 0.35)'
          : 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '10px 8px 8px',
        overflow: 'hidden',
      }}
    >
      <div style={{ fontSize: 11.5, fontWeight: 800, color: '#78faae', textAlign: 'center', minHeight: 28 }}>
        {title || pick({ en: 'Done!', hi: 'पूरा!', mr: 'पूर्ण!' }, lang)}
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px 0' }}>
        {task ? (
          <StationWidget kind={task} lang={lang} guideActive={guideActive} onSolved={onSolved} />
        ) : (
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '999px',
              background: 'linear-gradient(145deg, #9cf7c0, #27c06d)',
              color: '#06231b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              fontWeight: 900,
              boxShadow: '0 6px 14px rgba(39,192,109,0.45)',
            }}
          >
            <Check size={24} strokeWidth={3.4} />
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexDirection: avatarSide === 'left' ? 'row' : 'row-reverse',
          justifyContent: 'space-between',
          gap: 6,
          paddingTop: 4,
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: '999px',
            backgroundColor: '#eaf1ec',
            border: '2.5px solid #f6b143',
            overflow: 'hidden',
            boxShadow: '0 4px 10px rgba(0,0,0,0.35)',
          }}
        >
          <img
            src={name === 'VIKRAM' ? '/art/vikram-3d.jpg' : '/art/ananya-3d.jpg'}
            alt={name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <span style={{ fontSize: 13, fontWeight: 900, color: '#78faae', letterSpacing: '0.06em' }}>
          {name}
        </span>
      </div>
    </div>
  );
};

const StationWidget: React.FC<{
  kind: StationKind;
  lang: Language;
  guideActive: boolean;
  onSolved: () => void;
}> = ({ kind, lang, guideActive, onSolved }) => {
  // 1. 3D Industrial Pressurized Drum
  const [fill, setFill] = useState(0);
  const holdingRef = useRef(false);
  useEffect(() => {
    if (kind !== 'barrel') return;
    setFill(0);
    const id = window.setInterval(() => {
      if (!holdingRef.current) return;
      setFill((prev) => {
        const next = Math.min(100, prev + 2.4);
        if (next >= 100) return 0;
        return next;
      });
    }, 30);
    return () => window.clearInterval(id);
  }, [kind]);

  // 2. 3D Weight Split Bins
  const [parts, setParts] = useState<WeightPart[]>([
    { id: 'p1', label: '1 kg', kg: 1, tray: 'top', spriteId: 'sroub' },
    { id: 'p2', label: '0.5 kg', kg: 0.5, tray: 'top', spriteId: 'stranovy_klic' },
    { id: 'p3', label: '0.5 kg', kg: 0.5, tray: 'top', spriteId: 'stranovy_klic' },
    { id: 'p4', label: '0.5 kg', kg: 0.5, tray: 'top', spriteId: 'stipaci_kleste' },
    { id: 'p5', label: '2 kg', kg: 2, tray: 'bottom', spriteId: 'hammer_3d' },
    { id: 'p6', label: '2.5 kg', kg: 2.5, tray: 'bottom', spriteId: 'gear_3d' },
  ]);
  useEffect(() => {
    if (kind !== 'weight') return;
    setParts([
      { id: 'p1', label: '1 kg', kg: 1, tray: 'top', spriteId: 'sroub' },
      { id: 'p2', label: '0.5 kg', kg: 0.5, tray: 'top', spriteId: 'stranovy_klic' },
      { id: 'p3', label: '0.5 kg', kg: 0.5, tray: 'top', spriteId: 'stranovy_klic' },
      { id: 'p4', label: '0.5 kg', kg: 0.5, tray: 'top', spriteId: 'stipaci_kleste' },
      { id: 'p5', label: '2 kg', kg: 2, tray: 'bottom', spriteId: 'hammer_3d' },
      { id: 'p6', label: '2.5 kg', kg: 2.5, tray: 'bottom', spriteId: 'gear_3d' },
    ]);
  }, [kind]);

  // 3. 3D Overhead Manipulator Rail
  const [manipProg, setManipProg] = useState(0);
  useEffect(() => {
    if (kind === 'manipulator') setManipProg(0);
  }, [kind]);

  // 4. Live Articulated 3D Chair
  const [chairH, setChairH] = useState(20);
  const [chairTilt, setChairTilt] = useState(82);
  useEffect(() => {
    if (kind === 'chair') {
      setChairH(18);
      setChairTilt(82);
    }
  }, [kind]);

  // 5 & 6. Live Animated Monitor / Table Lifting Gauge
  const [cursorPct, setCursorPct] = useState(10);
  useEffect(() => {
    if (kind !== 'monitor' && kind !== 'table') return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const s = (now - t0) / 1350;
      setCursorPct((Math.sin(s * Math.PI * 2) * 0.5 + 0.5) * 100);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [kind]);

  // 7. Animated 3-stage Stretch
  const [stretch, setStretch] = useState(0);
  useEffect(() => {
    if (kind === 'stretching') setStretch(0);
  }, [kind]);

  // 8. 3D Studio Desk Mat Tidy
  const [tidyLeft, setTidyLeft] = useState<SpriteId[]>(['krabice', 'kelimek_s_vodou', 'paperclip_3d', 'stranovy_klic']);
  useEffect(() => {
    if (kind === 'tidy') setTidyLeft(['krabice', 'kelimek_s_vodou', 'paperclip_3d', 'stranovy_klic']);
  }, [kind]);

  if (kind === 'barrel') {
    const inZone = fill >= 65 && fill <= 88;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%' }}>
        {/* 3D Ribbed Steel Industrial Drum with Cutaway Sight Tube */}
        <svg viewBox="0 0 110 130" style={{ width: 92, height: 112 }}>
          <defs>
            <linearGradient id="drumBody" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#194e7a" />
              <stop offset="32%" stopColor="#4c9be0" />
              <stop offset="70%" stopColor="#2673b8" />
              <stop offset="100%" stopColor="#0f3454" />
            </linearGradient>
            <linearGradient id="fluidGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0d8c52" />
              <stop offset="50%" stopColor="#78faae" />
              <stop offset="100%" stopColor="#147348" />
            </linearGradient>
          </defs>
          {/* Steel Drum Cylinder */}
          <rect x="20" y="18" width="70" height="98" rx="10" fill="url(#drumBody)" stroke="#0c263d" strokeWidth="2" />
          <ellipse cx="55" cy="18" rx="35" ry="7" fill="#5daae8" stroke="#0c263d" strokeWidth="1.5" />
          {/* Steel Drum Ribs */}
          <path d="M18 46 Q55 52 92 46" fill="none" stroke="#103657" strokeWidth="4" />
          <path d="M18 82 Q55 88 92 82" fill="none" stroke="#103657" strokeWidth="4" />
          {/* Top Brass Valve */}
          <rect x="51" y="4" width="8" height="13" fill="#cfa032" />
          <ellipse cx="55" cy="5" rx="12" ry="3.5" fill="#ffd24c" stroke="#7c4b06" strokeWidth="1.5" />
          {/* Frosted Glass Level Sight Gauge */}
          <rect x="43" y="30" width="24" height="78" rx="6" fill="#06231b" stroke="#9cf7c0" strokeWidth="2" />
          {/* Rising Fluid inside Sight Gauge */}
          <rect
            x="45"
            y={106 - (fill * 74) / 100}
            width="20"
            height={(fill * 74) / 100}
            rx="4"
            fill={inZone ? 'url(#fluidGlow)' : '#38bdf8'}
          />
          {/* Target Green Band Overlay */}
          <rect
            x="42"
            y={106 - 0.88 * 74}
            width="26"
            height={0.23 * 74}
            fill="rgba(120,250,174,0.22)"
            stroke="#78faae"
            strokeWidth="1.6"
            strokeDasharray="3 2"
          />
        </svg>

        <button
          type="button"
          onPointerDown={() => {
            holdingRef.current = true;
          }}
          onPointerUp={() => {
            holdingRef.current = false;
            if (fill >= 65 && fill <= 88) onSolved();
            else sound.fail();
          }}
          onPointerLeave={() => {
            holdingRef.current = false;
          }}
          style={{
            padding: '8px 14px',
            borderRadius: 999,
            border: guideActive ? '2px solid #ffe66d' : 'none',
            background: 'linear-gradient(145deg, #9cf7c0, #4fd98c)',
            color: '#06231b',
            fontSize: 12,
            fontWeight: 800,
            boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
          }}
        >
          {pick({ en: 'Hold valve', hi: 'वॉल्व दबाएं', mr: 'व्हॉल्व्ह दाबा' }, lang)}
        </button>
      </div>
    );
  }

  if (kind === 'weight') {
    const topKg = parts.filter((p) => p.tray === 'top').reduce((a, b) => a + b.kg, 0);
    const botKg = parts.filter((p) => p.tray === 'bottom').reduce((a, b) => a + b.kg, 0);
    const topOk = topKg <= 4;
    const botOk = botKg <= 4;

    const togglePart = (id: string) => {
      sound.click();
      setParts((prev) => {
        const next = prev.map((p) =>
          p.id === id ? { ...p, tray: p.tray === 'top' ? ('bottom' as const) : ('top' as const) } : p,
        );
        const tk = next.filter((p) => p.tray === 'top').reduce((a, b) => a + b.kg, 0);
        const bk = next.filter((p) => p.tray === 'bottom').reduce((a, b) => a + b.kg, 0);
        if (tk <= 4 && bk <= 4) window.setTimeout(onSolved, 220);
        return next;
      });
    };

    const renderTray = (tray: 'top' | 'bottom', kg: number, ok: boolean) => (
      <div style={{ width: '100%' }}>
        <div
          className="tabular-nums"
          style={{
            fontSize: 11,
            fontWeight: 800,
            textAlign: 'right',
            color: ok ? '#78faae' : '#ff6b6b',
            marginBottom: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 3,
          }}
        >
          <span>{kg} / 4 kg</span>
          {ok ? <Check size={12} strokeWidth={3} /> : <span>!</span>}
        </div>
        <div
          style={{
            minHeight: 58,
            borderRadius: 12,
            background: ok
              ? 'linear-gradient(155deg, #1b4c63, #0e2d3d)'
              : 'linear-gradient(155deg, #4b2323, #2b1111)',
            border: `2.5px solid ${ok ? '#78faae' : '#ef443b'}`,
            padding: 5,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 4,
            justifyContent: 'center',
            boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.35)',
          }}
        >
          {parts
            .filter((p) => p.tray === tray)
            .map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePart(p.id)}
                style={{
                  padding: '3px 7px',
                  borderRadius: 8,
                  border: !ok && guideActive ? '1.5px solid #ffe66d' : '1px solid rgba(255,255,255,0.25)',
                  background: 'linear-gradient(145deg, #154e3f, #092c22)',
                  color: '#ffffff',
                  fontSize: 10.5,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  boxShadow: '0 3px 6px rgba(0,0,0,0.3)',
                }}
              >
                <Sprite3D id={p.spriteId} size={17} />
                <span>{p.label}</span>
              </button>
            ))}
        </div>
      </div>
    );

    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {renderTray('top', topKg, topOk)}
        {renderTray('bottom', botKg, botOk)}
      </div>
    );
  }

  if (kind === 'manipulator') {
    const cx = 60 + Math.sin(manipProg * Math.PI * 2) * 32;
    const cy = 18 + manipProg * 124;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: '100%' }}>
        <svg
          viewBox="0 0 120 160"
          style={{ width: 118, height: 150, touchAction: 'none', cursor: 'pointer' }}
          onPointerMove={(e) => {
            if (e.buttons !== 1 && e.pointerType === 'mouse') return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relY = Math.max(0, Math.min(1, (e.clientY - rect.top - 14) / (rect.height - 28)));
            if (relY > manipProg) {
              setManipProg(relY);
              if (relY >= 0.94) onSolved();
            }
          }}
          onClick={() => {
            sound.click();
            setManipProg((p) => {
              const next = Math.min(1, p + 0.34);
              if (next >= 0.95) window.setTimeout(onSolved, 150);
              return next;
            });
          }}
        >
          {/* Steel Overhead Rail Guide */}
          <path
            d="M60 18 C105 42, 15 80, 60 112 C90 130, 60 142, 60 142"
            fill="none"
            stroke="#1e3e52"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M60 18 C105 42, 15 80, 60 112 C90 130, 60 142, 60 142"
            fill="none"
            stroke="#78faae"
            strokeWidth="4"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
          {/* Target Hub Dock */}
          <circle cx="60" cy="142" r="12" fill="#27c06d" stroke="#d2ffea" strokeWidth="2.5" />
          {/* Yellow Manipulator Arm Link from Top Pivot */}
          <line x1="60" y1="6" x2={cx} y2={cy} stroke="#ffd24c" strokeWidth="5" strokeLinecap="round" />
          {/* 3D Rubber Wheel + Alloy Rim */}
          <circle cx={cx} cy={cy} r="15" fill="#182b36" stroke="#ffd24c" strokeWidth="2.5" />
          <circle cx={cx} cy={cy} r="8" fill="#cbd5e1" />
          <circle cx={cx} cy={cy} r="3" fill="#0e3a2f" />
        </svg>
      </div>
    );
  }

  if (kind === 'chair') {
    const hOk = chairH >= 42 && chairH <= 64;
    const tOk = chairTilt >= 42 && chairTilt <= 64;
    const seatOffsetY = (50 - chairH) * 0.16; // raises/lowers physically
    const backTiltDeg = (chairTilt - 50) * 0.45; // leans forward/back physically

    const checkSolved = (nh: number, nt: number) => {
      if (nh >= 42 && nh <= 64 && nt >= 42 && nt <= 64) {
        window.setTimeout(onSolved, 200);
      }
    };

    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 6, padding: '0 4px' }}>
        {/* Live 3D Articulated Ergonomic Chair Rig */}
        <svg viewBox="0 0 110 82" style={{ width: '100%', height: 74 }}>
          <defs>
            <linearGradient id="chairChrome" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5f7482" />
              <stop offset="50%" stopColor="#e2edf2" />
              <stop offset="100%" stopColor="#465763" />
            </linearGradient>
            <linearGradient id="chairPadOk" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a6ffca" />
              <stop offset="55%" stopColor="#27c06d" />
              <stop offset="100%" stopColor="#0f5c32" />
            </linearGradient>
            <linearGradient id="chairPadIdle" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4c7a96" />
              <stop offset="60%" stopColor="#25485e" />
              <stop offset="100%" stopColor="#122736" />
            </linearGradient>
          </defs>
          <rect x="33" y="13" width="44" height="53" rx="9" fill="none" stroke="rgba(120,250,174,0.38)" strokeDasharray="4 3" strokeWidth="1.5" />
          <path d="M27 74 L55 67 L83 74" stroke="url(#chairChrome)" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <circle cx="27" cy="76" r="3.5" fill="#10212b" />
          <circle cx="55" cy="76" r="3.5" fill="#10212b" />
          <circle cx="83" cy="76" r="3.5" fill="#10212b" />
          <rect x="52" y={48 + seatOffsetY} width="6" height={22 - seatOffsetY} rx="2" fill="url(#chairChrome)" />
          <g transform={`translate(0, ${seatOffsetY})`}>
            <g transform={`rotate(${backTiltDeg} 42 46)`}>
              <rect x="34" y="14" width="14" height="34" rx="6" fill={tOk ? 'url(#chairPadOk)' : 'url(#chairPadIdle)'} stroke="#9cf7c0" strokeWidth="1.5" />
              <line x1="38" y1="19" x2="38" y2="41" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" />
            </g>
            <rect x="35" y="43" width="40" height="9.5" rx="4.5" fill={hOk ? 'url(#chairPadOk)' : 'url(#chairPadIdle)'} stroke="#9cf7c0" strokeWidth="1.5" />
          </g>
        </svg>

        <div>
          <div style={{ fontSize: 10.5, color: hOk ? '#78faae' : '#9fc4b2', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span>{pick({ en: 'Seat height', hi: 'सीट ऊँचाई', mr: 'सीट उंची' }, lang)}</span>
            {hOk && <Check size={12} strokeWidth={3} />}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={chairH}
            onChange={(e) => {
              const v = Number(e.target.value);
              setChairH(v);
              checkSolved(v, chairTilt);
            }}
            style={{ width: '100%', accentColor: hOk ? '#78faae' : '#f6b143' }}
          />
        </div>
        <div>
          <div style={{ fontSize: 10.5, color: tOk ? '#78faae' : '#9fc4b2', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span>{pick({ en: 'Backrest tilt', hi: 'बैक झुकाव', mr: 'पाठ कल' }, lang)}</span>
            {tOk && <Check size={12} strokeWidth={3} />}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={chairTilt}
            onChange={(e) => {
              const v = Number(e.target.value);
              setChairTilt(v);
              checkSolved(chairH, v);
            }}
            style={{ width: '100%', accentColor: tOk ? '#78faae' : '#f6b143' }}
          />
        </div>
      </div>
    );
  }

  if (kind === 'monitor' || kind === 'table') {
    const inZone = cursorPct >= 38 && cursorPct <= 62;
    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        {/* Live 3D Articulating Monitor / Workbench Graphic */}
        <svg viewBox="0 0 110 74" style={{ width: 98, height: 66 }}>
          <defs>
            <linearGradient id="steelPost" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#566977" />
              <stop offset="50%" stopColor="#e3eef5" />
              <stop offset="100%" stopColor="#3c4c57" />
            </linearGradient>
            <linearGradient id="screenSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7ad3ff" />
              <stop offset="60%" stopColor="#2687cc" />
              <stop offset="100%" stopColor="#124a78" />
            </linearGradient>
            <linearGradient id="woodDesk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe1a8" />
              <stop offset="100%" stopColor="#c98f49" />
            </linearGradient>
          </defs>
          <rect x="14" y="58" width="82" height="7" rx="3.5" fill="url(#steelPost)" />
          <line x1="12" y1="34" x2="98" y2="34" stroke="#78faae" strokeWidth="2" strokeDasharray="4 3" />
          <g transform={`translate(0, ${(cursorPct - 50) * 0.25})`}>
            {kind === 'monitor' ? (
              <>
                <rect x="49" y="38" width="12" height="20" rx="2" fill="url(#steelPost)" />
                <rect x="26" y="13" width="58" height="34" rx="5" fill="#132a38" stroke={inZone ? '#78faae' : '#f6b143'} strokeWidth="2.4" />
                <rect x="30" y="17" width="50" height="25" rx="3" fill="url(#screenSky)" />
                <path d="M33 20 L48 20 L38 38 L33 38 Z" fill="rgba(255,255,255,0.22)" />
              </>
            ) : (
              <>
                <rect x="24" y="28" width="7" height="30" rx="2" fill="url(#steelPost)" />
                <rect x="79" y="28" width="7" height="30" rx="2" fill="url(#steelPost)" />
                <rect x="17" y="23" width="76" height="10" rx="4" fill="url(#woodDesk)" stroke={inZone ? '#78faae' : '#f6b143'} strokeWidth="2.2" />
              </>
            )}
          </g>
        </svg>

        <div
          style={{
            position: 'relative',
            width: '92%',
            height: 20,
            borderRadius: 999,
            backgroundColor: '#06231b',
            border: '2px solid #1c5a43',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', left: '38%', width: '24%', top: 0, bottom: 0, backgroundColor: 'rgba(120, 250, 174, 0.35)' }} />
          <div
            style={{
              position: 'absolute',
              left: `${cursorPct}%`,
              top: 2,
              bottom: 2,
              width: 8,
              borderRadius: 999,
              transform: 'translateX(-50%)',
              backgroundColor: inZone ? '#78faae' : '#f6b143',
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            if (inZone) onSolved();
            else sound.fail();
          }}
          style={{
            padding: '7px 16px',
            borderRadius: 999,
            border: inZone ? '2px solid #ffe66d' : 'none',
            background: 'linear-gradient(145deg, #9cf7c0, #4fd98c)',
            color: '#06231b',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          {pick({ en: 'Lock in', hi: 'सेट करें', mr: 'लॉक करा' }, lang)}
        </button>
      </div>
    );
  }

  if (kind === 'stretching') {
    const armAngle = stretch === 0 ? 15 : stretch === 1 ? -45 : -78;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        {/* Live 3-Stage Animated 3D Pixar Worker Stretch */}
        <svg viewBox="0 0 90 92" style={{ width: 82, height: 82 }}>
          <defs>
            <radialGradient id="skin3d" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffe4c4" />
              <stop offset="65%" stopColor="#f0ba83" />
              <stop offset="100%" stopColor="#b87b46" />
            </radialGradient>
            <linearGradient id="vest3d" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#78faae" />
              <stop offset="55%" stopColor="#27c06d" />
              <stop offset="100%" stopColor="#0b4f2b" />
            </linearGradient>
          </defs>
          <ellipse cx="45" cy="84" rx="18" ry="4" fill="rgba(0,0,0,0.4)" />
          <g transform={`rotate(${armAngle} 33 36)`}>
            <rect x="11" y="32" width="22" height="9" rx="4.5" fill="url(#skin3d)" stroke="#8a562c" strokeWidth="1.2" />
          </g>
          <g transform={`rotate(${-armAngle} 57 36)`}>
            <rect x="57" y="32" width="22" height="9" rx="4.5" fill="url(#skin3d)" stroke="#8a562c" strokeWidth="1.2" />
          </g>
          <rect x="35" y="54" width="8.5" height="28" rx="4" fill="#184359" stroke="#0c2633" strokeWidth="1.2" />
          <rect x="46.5" y="54" width="8.5" height="28" rx="4" fill="#184359" stroke="#0c2633" strokeWidth="1.2" />
          <rect x="32" y="30" width="26" height="28" rx="8" fill="url(#vest3d)" stroke="#08381e" strokeWidth="1.5" />
          <circle cx="45" cy="18" r="11" fill="url(#skin3d)" stroke="#855129" strokeWidth="1.4" />
          <path d="M35 15 C37 8 53 8 55 15 C51 11 39 11 35 15 Z" fill="#1d2b36" />
          <path d="M37 16 L53 16" stroke="#78faae" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#ffffff' }}>{stretch} / 3</div>
        <button
          type="button"
          onClick={() => {
            sound.pop();
            const next = stretch + 1;
            setStretch(next);
            if (next >= 3) onSolved();
          }}
          style={{
            padding: '8px 14px',
            borderRadius: 999,
            border: guideActive ? '2px solid #ffe66d' : 'none',
            background: 'linear-gradient(145deg, #9cf7c0, #4fd98c)',
            color: '#06231b',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          {pick({ en: 'Stretch!', hi: 'स्ट्रेच करें!', mr: 'स्ट्रेच करा!' }, lang)}
        </button>
      </div>
    );
  }

  // tidy
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {tidyLeft.map((spriteId, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              sound.pop();
              const next = tidyLeft.filter((_, i) => i !== idx);
              setTidyLeft(next);
              if (next.length === 0) onSolved();
            }}
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              border: guideActive ? '2px solid #ffe66d' : '1.5px solid #9cf7c0',
              background: 'linear-gradient(145deg, #134739, #06231b)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
              padding: 0,
            }}
          >
            <Sprite3D id={spriteId} size={30} />
          </button>
        ))}
      </div>
    </div>
  );
};
