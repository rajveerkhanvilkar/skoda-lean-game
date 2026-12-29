import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameStageShell, GamePhase, StartGuideHint } from '../components/GameStageShell';
import { Sprite3D } from '../components/Sprite3D';
import { useApp } from '../context/AppContext';
import { pick } from '../i18n/translations';
import { GameResult, Localized } from '../types';
import { sound } from '../utils/sound';
import { SpriteId } from '../utils/spriteCatalog';

type ZoneId = 'rarely' | 'sometimes' | 'often';
type RobotMode = 'idle' | 'requesting' | 'working' | 'returning';

interface ToolDef {
  id: SpriteId;
  label: Localized;
  zone: ZoneId;
  slotX: number;
  slotY: number;
}

interface ClutterDef {
  id: SpriteId;
  uid: string;
  x: number;
  y: number;
  rot: number;
}

// 10 authentic ŠKODA car-assembly tools on shadow board
const TOOLS: ToolDef[] = [
  { id: 'tablet', label: { en: 'OBD Scanner', hi: 'OBD कार स्कैनर', mr: 'OBD कार स्कॅनर' }, zone: 'rarely', slotX: 28, slotY: 16 },
  { id: 'prilba', label: { en: 'Safety Helmet', hi: 'सेफ्टी हेलमेट', mr: 'सेफ्टी हेल्मेट' }, zone: 'rarely', slotX: 70, slotY: 16 },
  { id: 'ec_utahovacka', label: { en: 'Torque Driver', hi: 'टॉर्क ड्राइवर', mr: 'टॉर्क ड्रायव्हर' }, zone: 'sometimes', slotX: 16, slotY: 47 },
  { id: 'sparova_merka', label: { en: 'Engine Gauge', hi: 'इंजन गेज', mr: 'इंजिन गेज' }, zone: 'sometimes', slotX: 38, slotY: 47 },
  { id: 'sroub', label: { en: 'Wheel Lug Bolt', hi: 'व्हील लग बोल्ट', mr: 'व्हील लग बोल्ट' }, zone: 'sometimes', slotX: 62, slotY: 47 },
  { id: 'kleste_na_spony', label: { en: 'Brake Clamp', hi: 'ब्रेक क्लैंप', mr: 'ब्रेक क्लॅम्प' }, zone: 'sometimes', slotX: 84, slotY: 47 },
  { id: 'stipaci_kleste', label: { en: 'Wire Cutters', hi: 'वायर कटर', mr: 'वायर कटर' }, zone: 'often', slotX: 16, slotY: 82 },
  { id: 'zalestovacka', label: { en: 'Bay Light', hi: 'बे इंस्पेक्शन टॉर्च', mr: 'इंस्पेक्शन टॉर्च' }, zone: 'often', slotX: 38, slotY: 82 },
  { id: 'stranovy_klic', label: { en: '10mm Spanner', hi: '10mm पाना', mr: '10mm पाना' }, zone: 'often', slotX: 62, slotY: 82 },
  { id: 'aku_utahovacka', label: { en: 'Impact Gun', hi: 'इम्पैक्ट ड्रिल गन', mr: 'इम्पॅक्ट ड्रिल गन' }, zone: 'often', slotX: 84, slotY: 82 },
];

// Non-relevant shop-floor clutter (MUST all go into dustbin!)
const INITIAL_CLUTTER: ClutterDef[] = [
  { id: 'salam', uid: 'cl1', x: 20, y: 34, rot: -12 },
  { id: 'raminko', uid: 'cl2', x: 56, y: 54, rot: 14 },
  { id: 'rohlik', uid: 'cl3', x: 75, y: 21, rot: 20 },
  { id: 'klice', uid: 'cl4', x: 64, y: 38, rot: -18 },
  { id: 'noviny', uid: 'cl5', x: 42, y: 23, rot: 8 },
  { id: 'obalka', uid: 'cl6', x: 30, y: 65, rot: -16 },
  { id: 'diar', uid: 'cl7', x: 36, y: 49, rot: 6 },
  { id: 'bota', uid: 'cl8', x: 46, y: 74, rot: 12 },
  { id: 'lahev_s_vodou', uid: 'cl9', x: 80, y: 47, rot: -8 },
  { id: 'deodorant', uid: 'cl10', x: 68, y: 66, rot: 15 },
  { id: 'vidlicka', uid: 'cl11', x: 73, y: 35, rot: -22 },
  { id: 'penezenka', uid: 'cl12', x: 24, y: 78, rot: 10 },
  { id: 'slun_bryle', uid: 'cl13', x: 58, y: 80, rot: -12 },
  { id: 'hrnek', uid: 'cl14', x: 59, y: 44, rot: 5 },
  { id: 'kelimek_s_vodou', uid: 'cl15', x: 83, y: 32, rot: -8 },
  { id: 'cepice', uid: 'cl16', x: 48, y: 52, rot: -10 },
];

interface DragState {
  kind: 'clutter' | 'tool' | 'robotReturn';
  id: string; // clutter uid or tool id
  origin?: 'loose' | 'placed' | 'staged';
  stageIdx?: number;
  spriteId: SpriteId;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

export const FiveSGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { lang, t, logGameLaunch, submitGameScore } = useApp();

  const [phase, setPhase] = useState<GamePhase>('splash');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [clutter, setClutter] = useState<ClutterDef[]>(INITIAL_CLUTTER);
  const [trashedCount, setTrashedCount] = useState(0);
  const [placedTools, setPlacedTools] = useState<string[]>([]);
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [selectedReturnTool, setSelectedReturnTool] = useState(false);

  // Fast Robot Handover -> Assembly Work -> Shadow Return state
  const [robotMode, setRobotMode] = useState<RobotMode>('requesting');
  const [robotToolId, setRobotToolId] = useState<string | null>('aku_utahovacka');
  const [robotTimerSec, setRobotTimerSec] = useState(10);
  const [requestsDone, setRequestsDone] = useState(0);
  const [fastReturns, setFastReturns] = useState(0);
  const [stagingSlots, setStagingSlots] = useState<Array<string | null>>([null, null, null, null, null]);
  const [voiceover, setVoiceover] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [guideActive, setGuideActive] = useState(false);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean; key: number } | null>(null);

  const trashRef = useRef<HTMLDivElement | null>(null);
  const robotRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const stageRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const elapsedRef = useRef(0);
  const penaltyMsRef = useRef(0);
  const bonusScoreRef = useRef(0);
  const finishedRef = useRef(false);

  const popFb = useCallback((text: string, ok: boolean) => {
    setFeedback({ text, ok, key: Date.now() + Math.random() });
  }, []);

  const resetGame = useCallback((isTut: boolean) => {
    setClutter(isTut ? INITIAL_CLUTTER.slice(0, 3) : INITIAL_CLUTTER);
    setTrashedCount(0);
    setPlacedTools(isTut ? TOOLS.slice(0, 8).map((x) => x.id) : []);
    setSelectedToolId(null);
    setSelectedReturnTool(false);
    setRobotMode(isTut ? 'idle' : 'requesting');
    setRobotToolId(isTut ? null : 'aku_utahovacka');
    setRobotTimerSec(10);
    setRequestsDone(0);
    setFastReturns(0);
    setStagingSlots([null, null, null, null, null]);
    setDrag(null);
    setFeedback(null);
    elapsedRef.current = 0;
    penaltyMsRef.current = 0;
    bonusScoreRef.current = 0;
    finishedRef.current = false;
    setElapsedMs(0);
    setResult(null);
  }, []);

  const startPlay = useCallback(() => {
    sound.unlock();
    sound.click(true);
    logGameLaunch('5s');
    resetGame(false);
    setGuideActive(true);
    setPhase('playing');
    setVoiceover(
      pick(
        {
          en: 'Drag non-tools into the Dustbin, drag tools into Shadow Slots, and hurry when the Robot asks for a tool—then put it back fast!',
          hi: 'बेकार सामान खींचकर डस्टबिन में डालें, कार टूल्स को उनके खाँचे में लगाएं, और रोबोट को जल्दी टूल देकर काम के बाद वापस अपनी जगह रखें!',
          mr: 'अनावश्यक वस्तू ओढून कचरा डब्यात टाका, कार टूल्स साच्यांत ठेवा, आणि रोबोटला वेगाने साधन देऊन काम झाल्यावर परत साच्यात ठेवा!',
        },
        lang,
      ),
    );
  }, [lang, logGameLaunch, resetGame]);

  const startTutorial = useCallback(() => {
    sound.unlock();
    sound.click(true);
    resetGame(true);
    setGuideActive(true);
    setPhase('tutorial');
    setVoiceover(
      pick(
        {
          en: 'Drag irrelevant clutter (coffee, shoes) to the Dustbin, then drag remaining tools to their matching Shadow Slots!',
          hi: 'बेकार चीज़ें डस्टबिन में खींचें, फिर बचे हुए टूल को उसके चमकते खाँचे में लगाएं!',
          mr: 'नको असलेल्या वस्तू डब्यात टाका आणि साधने त्यांच्या चमकणाऱ्या साच्यांत ठेवा!',
        },
        lang,
      ),
    );
  }, [lang, resetGame]);

  const finishGame = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const sec = Math.max(8, (elapsedRef.current + penaltyMsRef.current) / 1000);
    const score = Math.min(5000, Math.round(5000 / (1 + sec / 110)) + requestsDone * 140 + bonusScoreRef.current);
    submitGameScore('5s', score);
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
            `Shift time: ${sec.toFixed(1)} s`,
            `ŠKODA bay tools slotted: 10 of 10`,
            `Non-tools trashed: ${trashedCount} · Fast returns: ${fastReturns}`,
          ],
          hi: [
            `शिफ्ट समय: ${sec.toFixed(1)} सेकंड`,
            `ŠKODA टूल व्यवस्थित: 10 / 10`,
            `कचरा हटाया: ${trashedCount} · तेज़ वापसी: ${fastReturns}`,
          ],
          mr: [
            `शिफ्ट वेळ: ${sec.toFixed(1)} सेकंद`,
            `ŠKODA साधने मांडली: 10 / 10`,
            `कचरा साफ: ${trashedCount} · जलद परत मांडणी: ${fastReturns}`,
          ],
        },
        lang,
      ),
    });
  }, [fastReturns, lang, requestsDone, submitGameScore, t, trashedCount]);

  // Spawn next tool request cleanly
  const queueNextRobotRequest = useCallback(
    (excludeId: string | null) => {
      const pool = TOOLS.filter((tl) => tl.id !== excludeId);
      const nextReq = pool[Math.floor(Math.random() * pool.length)];
      setRobotMode('requesting');
      setRobotToolId(nextReq.id);
      setRobotTimerSec(10);
      setSelectedReturnTool(false);
      setVoiceover(
        pick(
          {
            en: `Assembly Robot needs ${pick(nextReq.label, 'en')}! Drag it to the Robot Gripper fast!`,
            hi: `असेंबली रोबोट को ${pick(nextReq.label, 'hi')} चाहिए! जल्दी खींचकर रोबोट कार्ड पर दें!`,
            mr: `असेंबली रोबोटला ${pick(nextReq.label, 'mr')} हवे आहे! वेगाने रोबोट कार्डवर ओढा!`,
          },
          lang,
        ),
      );
    },
    [lang],
  );

  // Fast shift clock + Robot Request / Work / Urgent Return timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      elapsedRef.current += 100;
      setElapsedMs(elapsedRef.current);

      if (robotMode === 'requesting' && robotToolId) {
        setRobotTimerSec((prev) => {
          if (prev <= 0.1) {
            penaltyMsRef.current += 5000;
            sound.fail();
            popFb('+5s!', false);
            setVoiceover(
              pick(
                {
                  en: 'Too slow! Car line delayed—drag the requested tool to Robot Dock faster!',
                  hi: 'देर हो गई! रोबोट इंतज़ार में है — टूल जल्दी ड्रैग कर रोबोट को दें!',
                  mr: 'उशीर झाला! रोबोट वाट पाहत आहे — साधन वेगाने रोबोटला द्या!',
                },
                lang,
              ),
            );
            return 9;
          }
          return Number((prev - 0.1).toFixed(1));
        });
      } else if (robotMode === 'working' && robotToolId) {
        setRobotTimerSec((prev) => {
          if (prev <= 0.1) {
            setRobotMode('returning');
            sound.countdownBeep(true);
            setVoiceover(
              pick(
                {
                  en: 'Work DONE! Drag the finished tool BACK to its Shadow Slot right now!',
                  hi: 'रोबोट का काम पूरा! अब उस टूल को फौरन वापस अपनी शैडो जगह में रखो!',
                  mr: 'रोबोटचे काम पूर्ण! आता ते साधन त्वरित त्याच्या साच्यात परत ठेवा!',
                },
                lang,
              ),
            );
            return 8.5;
          }
          return Number((prev - 0.1).toFixed(1));
        });
      } else if (robotMode === 'returning' && robotToolId) {
        setRobotTimerSec((prev) => {
          if (prev <= 0.1) {
            penaltyMsRef.current += 5000;
            sound.fail();
            popFb('+5s 5S!', false);
            setVoiceover(
              pick(
                {
                  en: 'Keep 5S discipline! Return finished tools from Robot Tray back to their Shadow Slot fast!',
                  hi: '5S नियम मत तोड़ें! काम होने के बाद टूल को जल्दी उसकी शैडो जगह पर वापस रखें!',
                  mr: '5S शिस्त पाळा! काम झाल्यावर साधन वेगाने त्याच्या साच्यात परत ठेवा!',
                },
                lang,
              ),
            );
            return 8;
          }
          return Number((prev - 0.1).toFixed(1));
        });
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [lang, phase, popFb, robotMode, robotToolId]);

  const trashClutterItem = useCallback(
    (uid: string) => {
      sound.pop();
      setClutter((prev) => prev.filter((c) => c.uid !== uid));
      setTrashedCount((c) => {
        const next = c + 1;
        if (next >= 3 && placedTools.length >= 1) setGuideActive(false);
        return next;
      });
    },
    [placedTools.length],
  );

  const deliverToRobot = useCallback(
    (toolId: string) => {
      if (phase !== 'playing' || robotMode !== 'requesting' || !robotToolId) return false;
      if (toolId === robotToolId) {
        sound.promote();
        const fastBonus = robotTimerSec >= 5 ? 200 : 100;
        bonusScoreRef.current += fastBonus;
        popFb(`+${fastBonus}`, true);
        setSelectedToolId(null);
        // Temporarily lift tool off shadow board while robot uses it!
        setPlacedTools((prev) => prev.filter((p) => p !== toolId));
        setStagingSlots((prev) => prev.map((s) => (s === toolId ? null : s)));
        setRequestsDone((r) => r + 1);
        setRobotMode('working');
        setRobotTimerSec(2.4);
        setGuideActive(true);
        const tl = TOOLS.find((x) => x.id === toolId);
        setVoiceover(
          pick(
            {
              en: `Robot assembling with ${tl ? pick(tl.label, 'en') : 'tool'}... get ready to return it to Shadow Slot!`,
              hi: `रोबोट ${tl ? pick(tl.label, 'hi') : 'टूल'} से काम कर रहा है... होते ही वापस शैडो में रखो!`,
              mr: `रोबोट ${tl ? pick(tl.label, 'mr') : 'साधनाने'} काम करत आहे... पूर्ण होताच परत साच्यात ठेवा!`,
            },
            lang,
          ),
        );
        return true;
      }
      sound.fail();
      return false;
    },
    [lang, phase, popFb, robotMode, robotTimerSec, robotToolId],
  );

  const placeToolInSlot = useCallback(
    (slotTool: ToolDef, fromRobotReturn = false) => {
      const incomingId = fromRobotReturn ? robotToolId : selectedToolId;
      if (!incomingId || incomingId !== slotTool.id) {
        if (incomingId) sound.fail();
        return false;
      }

      sound.success();
      setSelectedToolId(null);
      setSelectedReturnTool(false);
      setStagingSlots((prev) => prev.map((s) => (s === slotTool.id ? null : s)));

      if (fromRobotReturn && robotMode === 'returning') {
        const speedPts = robotTimerSec >= 4 ? 250 : 120;
        bonusScoreRef.current += speedPts;
        setFastReturns((f) => f + 1);
        popFb(`5S +${speedPts}`, true);
      }

      setPlacedTools((prev) => {
        const next = prev.includes(slotTool.id) ? prev : [...prev, slotTool.id];
        if (next.length >= 2 && !fromRobotReturn) setGuideActive(false);

        const allDone = next.length >= TOOLS.length && clutter.length === 0;
        if (phase === 'tutorial' && next.length >= TOOLS.length) {
          window.setTimeout(startPlay, 350);
        } else if (phase === 'playing' && allDone) {
          window.setTimeout(finishGame, 350);
        } else if (fromRobotReturn && phase === 'playing') {
          window.setTimeout(() => queueNextRobotRequest(slotTool.id), 450);
        }
        return next;
      });
      return true;
    },
    [clutter.length, finishGame, phase, popFb, queueNextRobotRequest, robotMode, robotTimerSec, robotToolId, selectedToolId, startPlay],
  );

  // Auto-check victory whenever last clutter disappears & all 10 tools are in shadow cutouts
  useEffect(() => {
    if (
      phase === 'playing' &&
      clutter.length === 0 &&
      placedTools.length >= TOOLS.length &&
      robotMode !== 'working' &&
      robotMode !== 'returning'
    ) {
      window.setTimeout(finishGame, 350);
    }
  }, [clutter.length, finishGame, phase, placedTools.length, robotMode]);

  // Global window pointer move & pointer up for smooth Drag & Drop across bench -> Dustbin / Robot / Shadow
  useEffect(() => {
    if (!drag) return;

    const onMove = (e: PointerEvent) => {
      const moved = drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6;
      setDrag((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY, moved } : null));
    };

    const onUp = (e: PointerEvent) => {
      const d = drag;
      setDrag(null);

      // Treat tiny tap without drag as click behavior
      if (!d.moved) {
        if (d.kind === 'clutter') {
          trashClutterItem(d.id);
        } else if (d.kind === 'tool') {
          sound.click();
          setSelectedReturnTool(false);
          setSelectedToolId((curr) => (curr === d.id ? null : d.id));
        } else if (d.kind === 'robotReturn') {
          sound.click();
          setSelectedToolId(d.id);
          setSelectedReturnTool((curr) => !curr);
        }
        return;
      }

      const cx = e.clientX;
      const cy = e.clientY;
      const hitRect = (el: HTMLElement | null, pad = 16) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return cx >= r.left - pad && cx <= r.right + pad && cy >= r.top - pad && cy <= r.bottom + pad;
      };

      if (d.kind === 'clutter') {
        if (hitRect(trashRef.current, 22)) {
          trashClutterItem(d.id);
        } else {
          // Dropping non-tool on shadow board fails gently so clutter ONLY goes to Dustbin
          sound.fail();
          popFb(pick({ en: 'Trash only!', hi: 'कचरा डबबे में डालें!', mr: 'फक्त डब्यात टाका!' }, lang), false);
        }
        return;
      }

      if (d.kind === 'tool') {
        // 1. Check drop onto Robot Gripper Dock first if requesting (works whether dragged from bench, Shadow Slot, or Staging!)
        if (robotMode === 'requesting' && d.id === robotToolId && hitRect(robotRef.current, 24)) {
          deliverToRobot(d.id);
          return;
        }
        // 2. Check drop onto matching Shadow Slot
        const matchSlotEl = slotRefs.current[d.id];
        const toolDef = TOOLS.find((tDef) => tDef.id === d.id);
        if (toolDef && hitRect(matchSlotEl, 18)) {
          sound.success();
          setSelectedToolId(null);
          setSelectedReturnTool(false);
          setStagingSlots((prev) => prev.map((s) => (s === toolDef.id ? null : s)));
          setPlacedTools((prev) => {
            const next = prev.includes(toolDef.id) ? prev : [...prev, toolDef.id];
            if (next.length >= 2) setGuideActive(false);
            if (phase === 'tutorial' && next.length >= TOOLS.length) window.setTimeout(startPlay, 350);
            else if (phase === 'playing' && next.length >= TOOLS.length && clutter.length === 0) {
              window.setTimeout(finishGame, 350);
            }
            return next;
          });
          return;
        }
        // 3. Check drop onto any empty Staging Pocket
        for (let idx = 0; idx < 5; idx++) {
          if (hitRect(stageRefs.current[idx], 10)) {
            if (!stagingSlots[idx]) {
              sound.click();
              setSelectedToolId(null);
              if (d.origin === 'placed') {
                setPlacedTools((prev) => prev.filter((p) => p !== d.id));
              }
              setStagingSlots((prev) =>
                prev.map((val, i) => (i === idx ? d.id : val === d.id ? null : val)),
              );
              return;
            }
          }
        }
        sound.fail();
        return;
      }

      if (d.kind === 'robotReturn') {
        const matchSlotEl = slotRefs.current[d.id];
        const toolDef = TOOLS.find((tDef) => tDef.id === d.id);
        if (toolDef && hitRect(matchSlotEl, 22)) {
          placeToolInSlot(toolDef, true);
        } else {
          sound.fail();
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [clutter.length, deliverToRobot, drag, finishGame, lang, phase, placeToolInSlot, popFb, robotMode, robotToolId, stagingSlots, startPlay, trashClutterItem]);

  const handleStagingSlotClick = (slotIdx: number) => {
    if (phase !== 'playing' && phase !== 'tutorial') return;
    const occupying = stagingSlots[slotIdx];
    if (!occupying && selectedToolId && !selectedReturnTool) {
      sound.click();
      setStagingSlots((prev) => prev.map((v, i) => (i === slotIdx ? selectedToolId : v)));
      setSelectedToolId(null);
    } else if (occupying) {
      sound.click();
      setSelectedReturnTool(false);
      setSelectedToolId(occupying);
    }
  };

  const formattedTime = (() => {
    const sec = elapsedMs / 1000;
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(1);
    return `${mins}:${Number(rem) < 10 ? '0' : ''}${rem}`;
  })();

  const activeRobotTool = TOOLS.find((tl) => tl.id === robotToolId);
  const selectedTool = TOOLS.find((tl) => tl.id === selectedToolId);

  const guideHint: StartGuideHint | null =
    guideActive && robotMode === 'returning' && activeRobotTool
      ? {
          active: true,
          stepText: '5S RETURN!',
          what: pick(
            {
              en: `Robot finished! Drag “${pick(activeRobotTool.label, 'en')}” back into its pulsing Shadow Slot FAST!`,
              hi: `रोबोट का काम पूरा! “${pick(activeRobotTool.label, 'hi')}” को फौरन वापस उसकी चमकती शैडो जगह पर रखें!`,
              mr: `रोबोटचे काम झाले! “${pick(activeRobotTool.label, 'mr')}” ला लगेच त्याच्या चमकणाऱ्या साच्यात परत ठेवा!`,
            },
            lang,
          ),
          where: pick(
            {
              en: 'Drag from Robot Tray directly onto its glowing dashed Shadow cutout on the board!',
              hi: 'नीचे रोबोट ट्रे से खींचकर सीधे बोर्ड के चमकते खाँचे में छोड़ें!',
              mr: 'खालील रोबोट ट्रेमधून ओढून थेट चमकणाऱ्या साच्यात सोडा!',
            },
            lang,
          ),
          onDismiss: () => setGuideActive(false),
        }
      : guideActive
        ? selectedTool
          ? {
              active: true,
              stepText: '2 / 2',
              what: pick(
                {
                  en: `Drag or drop “${pick(selectedTool.label, 'en')}” into its Shadow Slot${robotMode === 'requesting' && selectedTool.id === robotToolId ? ' OR to Robot!' : '!'}`,
                  hi: `“${pick(selectedTool.label, 'hi')}” को उसके चमकते शैडो खाँचे में रखें${robotMode === 'requesting' && selectedTool.id === robotToolId ? ' या रोबोट को दें!' : '!'}`,
                  mr: `“${pick(selectedTool.label, 'mr')}” ला त्याच्या चमकणाऱ्या साच्यात ठेवा${robotMode === 'requesting' && selectedTool.id === robotToolId ? ' किंवा रोबोटला द्या!' : '!'}`,
                },
                lang,
              ),
              where: pick(
                {
                  en: 'Match the 3D shape silhouette on the board — or drag it onto the Robot Card!',
                  hi: 'बोर्ड पर मेल खाते खाँचे में रखें — या रोबोट कार्ड पर ड्रैग करें!',
                  mr: 'बोर्डवरील जुळणाऱ्या साच्यात ठेवा — किंवा रोबोट कार्डवर ओढा!',
                },
                lang,
              ),
              onDismiss: () => setGuideActive(false),
            }
          : {
              active: true,
              stepText: '1 / 2',
              what:
                clutter.length > 0
                  ? pick(
                      {
                        en: 'Drag messy non-tools to the Dustbin! Place car tools in Shadow Slots & serve the Robot fast!',
                        hi: 'गैर-ज़रूरी सामान खींचकर डस्टबिन में डालें, कार टूल्स खाँचों में रखें और रोबोट को तेज़ी से दें!',
                        mr: 'नको असलेल्या वस्तू कचरा डब्यात टाका, कार टूल्स साच्यांत ठेवा आणि रोबोटला वेगाने द्या!',
                      },
                      lang,
                    )
                  : pick(
                      {
                        en: 'Drag remaining ŠKODA tools to their Shadow Slots & answer Robot requests quickly!',
                        hi: 'बचे हुए ŠKODA टूल शैडो खाँचों में रखें और रोबोट की मांग तुरंत पूरी करें!',
                        mr: 'उरलेली ŠKODA साधने साच्यांत ठेवा आणि रोबोटची मागणी लगेच पूर्ण करा!',
                      },
                      lang,
                    ),
              where: pick(
                {
                  en: 'Drag clutter → Dustbin · Drag tools → Shadow Slot / Robot Hand!',
                  hi: 'कचरा → डस्टबिन · टूल → शैडो खाँचा / रोबोट हैंड (ड्रैग और ड्रॉप करें)!',
                  mr: 'कचरा → कचरा डबा · साधन → साचा / रोबोट हात (ड्रॅग आणि ड्रॉप करा)!',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="hud-chip">{formattedTime}</div>
            <div className="hud-chip">{placedTools.length}/10</div>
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
          maxWidth: 460,
          position: 'relative',
        }}
      >
        {/* Main 5S Real Industrial Steel & Butcher-Block Shadow Board */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            borderRadius: 20,
            border: '3px solid #8de3b0',
            overflow: 'hidden',
            backgroundColor: '#b2dfc0',
            boxShadow: '0 14px 32px rgba(0,0,0,0.45), inset 0 6px 20px rgba(6, 35, 27, 0.22)',
          }}
        >
          <img
            src="/art/bench-5s-3d.jpg"
            alt=""
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              pointerEvents: 'none',
            }}
          />
          <svg
            viewBox="0 0 440 520"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            <rect x="0" y="0" width="440" height="520" fill="rgba(120, 235, 165, 0.44)" />
            <path d="M0 0 H440 V332 Q330 356 220 330 Q110 304 0 332 Z" fill="rgba(225, 178, 52, 0.5)" />
            <path d="M0 0 H440 V166 Q330 190 220 162 Q110 134 0 166 Z" fill="rgba(239, 92, 88, 0.52)" />
          </svg>

          <span style={{ position: 'absolute', top: 6, left: 10, fontSize: 10, fontWeight: 800, color: '#ffffffdd', pointerEvents: 'none' }}>
            {pick({ en: 'RARELY USED', hi: 'कभी-कभी', mr: 'क्वचित' }, lang)}
          </span>
          <span style={{ position: 'absolute', top: '34%', left: 10, fontSize: 10, fontWeight: 800, color: '#06231bbb', pointerEvents: 'none' }}>
            {pick({ en: 'SOMETIMES', hi: 'अक्सर', mr: 'कधीकधी' }, lang)}
          </span>
          <span style={{ position: 'absolute', top: '66%', left: 10, fontSize: 10, fontWeight: 800, color: '#06231bbb', pointerEvents: 'none' }}>
            {pick({ en: 'OFTEN (CAR LINE)', hi: 'हमेशा (असेंबली)', mr: 'नेहमी (लाईन)' }, lang)}
          </span>

          {/* 10 Recessed Shadow Cutout Pockets & Loose Real Tools (NO flat square emoji tiles!) */}
          {TOOLS.map((tool, tIdx) => {
            const isPlaced = placedTools.includes(tool.id);
            const isDraggingPlaced = drag?.kind === 'tool' && drag.origin === 'placed' && drag.id === tool.id && drag.moved;
            const isDraggingLoose = drag?.kind === 'tool' && drag.origin !== 'placed' && drag.id === tool.id && drag.moved;
            const isInRobot = (robotMode === 'working' || robotMode === 'returning') && robotToolId === tool.id;
            const isStaged = stagingSlots.includes(tool.id);

            const isReturnTarget = robotMode === 'returning' && robotToolId === tool.id;
            const isRobotRequestingPlaced = robotMode === 'requesting' && robotToolId === tool.id && isPlaced;
            const isSelectedTarget = selectedToolId === tool.id && (selectedReturnTool || !isPlaced);
            const highlightSlot = isReturnTarget || isSelectedTarget || isRobotRequestingPlaced;

            return (
              <React.Fragment key={tool.id}>
                {/* 3D Recessed Shadow Cutout Pocket (can ALSO drag placed tools right back out if Robot requests them!) */}
                <button
                  ref={(el) => {
                    slotRefs.current[tool.id] = el;
                  }}
                  type="button"
                  onPointerDown={(e) => {
                    if (isPlaced && !isReturnTarget) {
                      e.preventDefault();
                      setDrag({
                        kind: 'tool',
                        id: tool.id,
                        origin: 'placed',
                        spriteId: tool.id,
                        x: e.clientX,
                        y: e.clientY,
                        startX: e.clientX,
                        startY: e.clientY,
                        moved: false,
                      });
                    }
                  }}
                  onClick={() => {
                    if (isReturnTarget) {
                      placeToolInSlot(tool, true);
                    } else if (!isPlaced) {
                      placeToolInSlot(tool, false);
                    }
                  }}
                  title={pick(tool.label, lang)}
                  style={{
                    position: 'absolute',
                    left: `${tool.slotX}%`,
                    top: `${tool.slotY}%`,
                    transform: `translate(-50%, -50%) scale(${highlightSlot ? 1.15 : 1})`,
                    width: 58,
                    height: 58,
                    borderRadius: 16,
                    border: highlightSlot
                      ? '3px dashed #ffe66d'
                      : isPlaced
                        ? '2px solid rgba(255,255,255,0.45)'
                        : '2px dashed rgba(6, 35, 27, 0.55)',
                    background:
                      isPlaced && !isDraggingPlaced
                        ? isRobotRequestingPlaced
                          ? 'radial-gradient(circle, rgba(255,230,109,0.42), rgba(6,35,27,0.45))'
                          : 'radial-gradient(circle, rgba(120,250,174,0.22), rgba(6,35,27,0.38))'
                        : highlightSlot
                          ? 'rgba(255, 230, 109, 0.35)'
                          : 'rgba(6, 35, 27, 0.36)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: highlightSlot
                      ? '0 0 18px #ffe66d'
                      : 'inset 0 4px 10px rgba(0, 0, 0, 0.45)',
                    zIndex: highlightSlot ? 14 : 2,
                    cursor: isPlaced && !isReturnTarget ? 'grab' : 'pointer',
                    touchAction: 'none',
                    padding: 0,
                  }}
                >
                  <Sprite3D
                    id={tool.id}
                    size={42}
                    style={{
                      opacity: isPlaced && !isDraggingPlaced ? 1 : 0.32,
                      filter:
                        isPlaced && !isDraggingPlaced
                          ? 'drop-shadow(0 6px 8px rgba(0,0,0,0.45))'
                          : 'brightness(0) opacity(0.55)',
                    }}
                  />
                </button>

                {/* Loose 3D Tool resting directly on the workbench before slotting */}
                {!isPlaced && !isStaged && !isInRobot && !isDraggingLoose && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setDrag({
                        kind: 'tool',
                        id: tool.id,
                        origin: 'loose',
                        spriteId: tool.id,
                        x: e.clientX,
                        y: e.clientY,
                        startX: e.clientX,
                        startY: e.clientY,
                        moved: false,
                      });
                    }}
                    title={pick(tool.label, lang)}
                    style={{
                      position: 'absolute',
                      left: `${Math.min(88, Math.max(12, tool.slotX + (tool.zone === 'often' ? -5 : 7)))}%`,
                      top: `${Math.min(90, tool.slotY + 11)}%`,
                      transform: `translate(-50%, -50%) scale(${selectedToolId === tool.id ? 1.18 : 1})`,
                      width: 50,
                      height: 50,
                      border: 'none',
                      background: 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: selectedToolId === tool.id ? 12 : tIdx % 2 === 0 ? 5 : 6,
                      touchAction: 'none',
                      cursor: 'grab',
                      padding: 0,
                      filter:
                        selectedToolId === tool.id || (robotMode === 'requesting' && robotToolId === tool.id)
                          ? 'drop-shadow(0 0 10px #ffe66d) drop-shadow(0 6px 8px rgba(0,0,0,0.45))'
                          : 'drop-shadow(0 6px 7px rgba(0,0,0,0.5))',
                    }}
                  >
                    <Sprite3D id={tool.id} size={46} />
                  </button>
                )}
              </React.Fragment>
            );
          })}

          {/* Natural Borderless 3D Non-Relevant Clutter Lying on Bench (Drag to Dustbin!) */}
          {clutter.map((item, idx) => {
            if (drag?.kind === 'clutter' && drag.id === item.uid && drag.moved) return null;
            const spotlightClutter = (guideActive || phase === 'tutorial') && idx === 0 && !selectedToolId;
            return (
              <button
                key={item.uid}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDrag({
                    kind: 'clutter',
                    id: item.uid,
                    spriteId: item.id,
                    x: e.clientX,
                    y: e.clientY,
                    startX: e.clientX,
                    startY: e.clientY,
                    moved: false,
                  });
                }}
                style={{
                  position: 'absolute',
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: `translate(-50%, -50%) rotate(${item.rot}deg)`,
                  width: 48,
                  height: 48,
                  border: spotlightClutter ? '2px dashed #ffe66d' : 'none',
                  borderRadius: '50%',
                  background: spotlightClutter ? 'rgba(255,230,109,0.22)' : 'transparent',
                  zIndex: spotlightClutter ? 15 : 8,
                  touchAction: 'none',
                  cursor: 'grab',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  filter: spotlightClutter
                    ? 'drop-shadow(0 0 10px #ffe66d) drop-shadow(0 6px 8px rgba(0,0,0,0.5))'
                    : 'drop-shadow(0 6px 7px rgba(0,0,0,0.48))',
                }}
              >
                <Sprite3D id={item.id} size={44} />
              </button>
            );
          })}

          {feedback && (
            <div
              key={feedback.key}
              className="animate-float-up"
              style={{
                position: 'absolute',
                left: '50%',
                top: '18%',
                transform: 'translateX(-50%)',
                fontSize: 20,
                fontWeight: 900,
                color: feedback.ok ? '#78faae' : '#ff5f52',
                textShadow: '0 3px 12px rgba(0,0,0,0.85)',
                zIndex: 25,
                pointerEvents: 'none',
              }}
            >
              {feedback.text}
            </div>
          )}
        </div>

        {/* Bottom Dock: Fast Robot Handover / Return Card + 3D Shop Dustbin */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div
            ref={robotRef}
            onClick={() => {
              if (robotMode === 'requesting' && selectedToolId && robotToolId) {
                deliverToRobot(selectedToolId);
              } else if (robotMode === 'returning' && robotToolId) {
                setSelectedToolId(robotToolId);
                setSelectedReturnTool((v) => !v);
                sound.click();
              }
            }}
            style={{
              flex: 1,
              height: 76,
              borderRadius: 16,
              border:
                robotMode === 'returning'
                  ? '3px solid #ffe66d'
                  : robotMode === 'working'
                    ? '2.5px solid #38bdf8'
                    : selectedToolId && selectedToolId === robotToolId
                      ? '3px solid #78faae'
                      : '2.5px solid #8de3b0',
              background:
                robotMode === 'returning'
                  ? 'linear-gradient(160deg, #3c3610, #171504)'
                  : 'linear-gradient(160deg, #103a2d, #071e17)',
              padding: '6px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              color: '#ffffff',
              cursor: 'pointer',
              boxShadow:
                robotMode === 'returning'
                  ? '0 0 18px rgba(255,230,109,0.55)'
                  : drag?.kind === 'tool'
                    ? '0 0 16px rgba(120,250,174,0.45)'
                    : 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <Sprite3D id="robot_hand" size={34} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: '0.06em', color: robotMode === 'returning' ? '#ffe66d' : '#78faae' }}>
                  {robotMode === 'requesting'
                    ? pick({ en: 'ROBOT REQUESTS:', hi: 'रोबोट को चाहिए:', mr: 'रोबोटला हवे:' }, lang)
                    : robotMode === 'working'
                      ? pick({ en: 'ROBOT WORKING...', hi: 'रोबोट काम कर रहा है...', mr: 'रोबोट काम करत आहे...' }, lang)
                      : robotMode === 'returning'
                        ? pick({ en: 'PUT BACK IN SHADOW!', hi: 'वापस शैडो में रखो!', mr: 'साच्यात परत ठेवा!' }, lang)
                        : pick({ en: 'WORKBENCH 5S', hi: '5S वर्कबेंच', mr: '5S वर्कबेंच' }, lang)}
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeRobotTool ? pick(activeRobotTool.label, lang) : pick({ en: 'Sort tools', hi: 'टूल्स जमाएं', mr: 'साधने मांडा' }, lang)}
                </div>
              </div>
            </div>

            {/* Draggable Return Tool Tray / Request Target Card */}
            <div
              onPointerDown={(e) => {
                if (robotMode === 'returning' && activeRobotTool) {
                  e.stopPropagation();
                  e.preventDefault();
                  setDrag({
                    kind: 'robotReturn',
                    id: activeRobotTool.id,
                    spriteId: activeRobotTool.id,
                    x: e.clientX,
                    y: e.clientY,
                    startX: e.clientX,
                    startY: e.clientY,
                    moved: false,
                  });
                }
              }}
              style={{
                width: 60,
                height: 60,
                borderRadius: 12,
                background:
                  robotMode === 'returning'
                    ? 'linear-gradient(145deg, #ffe97d, #eab308)'
                    : robotMode === 'working'
                      ? 'linear-gradient(145deg, #1e4d6b, #0e2c40)'
                      : 'linear-gradient(145deg, #fff6e6, #dfd0b8)',
                color: robotMode === 'working' ? '#ffffff' : '#06231b',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.6)',
                cursor: robotMode === 'returning' ? 'grab' : 'pointer',
                touchAction: 'none',
                flexShrink: 0,
              }}
            >
              <Sprite3D id={activeRobotTool ? activeRobotTool.id : 'wrench_shine'} size={34} />
              {activeRobotTool && (
                <span className="tabular-nums" style={{ fontSize: 10.5, fontWeight: 900, marginTop: -2 }}>
                  {Math.max(0, robotTimerSec).toFixed(robotMode === 'working' ? 1 : 0)}s
                </span>
              )}
            </div>
          </div>

          {/* Real Shop-Floor Green Dustbin */}
          <div
            ref={trashRef}
            style={{
              width: 84,
              height: 76,
              borderRadius: 16,
              border: drag?.kind === 'clutter' ? '3px solid #ffe66d' : '2px solid #8de3b0',
              background: 'linear-gradient(160deg, #9afcc1, #4fd98c)',
              color: '#06231b',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              flexShrink: 0,
              transform: drag?.kind === 'clutter' ? 'scale(1.06)' : 'scale(1)',
              boxShadow: drag?.kind === 'clutter' ? '0 0 18px rgba(255,230,109,0.8)' : 'none',
              transition: 'transform 0.15s ease',
            }}
          >
            <Sprite3D id="trash_bin" size={32} />
            <span className="tabular-nums" style={{ fontSize: 13 }}>
              {trashedCount}
            </span>
          </div>
        </div>

        {/* 5 Staging Buffer Pockets (support both Drag & Tap out!) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {stagingSlots.map((toolId, idx) => {
            const stagedTool = TOOLS.find((tl) => tl.id === toolId);
            const isDraggingThisStage = drag?.kind === 'tool' && drag.origin === 'staged' && drag.id === toolId && drag.moved;
            const isRobotWantingStaged = Boolean(stagedTool && robotMode === 'requesting' && robotToolId === stagedTool.id);
            return (
              <button
                key={idx}
                ref={(el) => {
                  stageRefs.current[idx] = el;
                }}
                type="button"
                onPointerDown={(e) => {
                  if (stagedTool) {
                    e.preventDefault();
                    setDrag({
                      kind: 'tool',
                      id: stagedTool.id,
                      origin: 'staged',
                      stageIdx: idx,
                      spriteId: stagedTool.id,
                      x: e.clientX,
                      y: e.clientY,
                      startX: e.clientX,
                      startY: e.clientY,
                      moved: false,
                    });
                  }
                }}
                onClick={() => {
                  if (!stagedTool) handleStagingSlotClick(idx);
                }}
                style={{
                  height: 50,
                  borderRadius: 12,
                  border: isRobotWantingStaged ? '2.5px dashed #ffe66d' : '2px dotted #8de3b0',
                  backgroundColor: stagedTool && !isDraggingThisStage ? 'rgba(255,255,255,0.14)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isRobotWantingStaged ? '0 0 12px rgba(255, 230, 109, 0.75)' : undefined,
                  cursor: stagedTool ? 'grab' : 'pointer',
                  touchAction: 'none',
                }}
              >
                {stagedTool && !isDraggingThisStage ? <Sprite3D id={stagedTool.id} size={32} /> : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Floating 3D Object Attached Under Cursor During Drag & Drop */}
      {drag?.moved && (
        <div
          style={{
            position: 'fixed',
            left: drag.x,
            top: drag.y,
            transform: 'translate(-50%, -50%) scale(1.22)',
            zIndex: 999,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 14px 20px rgba(0, 0, 0, 0.55))',
          }}
        >
          <Sprite3D id={drag.spriteId} size={56} />
        </div>
      )}
    </GameStageShell>
  );
};
