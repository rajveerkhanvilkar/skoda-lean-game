import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameStageShell, GamePhase, StartGuideHint } from '../components/GameStageShell';
import { Sprite3D } from '../components/Sprite3D';
import { useApp } from '../context/AppContext';
import { pick } from '../i18n/translations';
import { GameResult, Localized } from '../types';
import { sound } from '../utils/sound';
import { drawCanvasSprite3D, preloadSpriteImages, SpriteId } from '../utils/spriteCatalog';

type WasteCategory = 'elektro' | 'bio' | 'sklo' | 'plast' | 'papir';

interface WasteItemDef {
  id: SpriteId;
  category: WasteCategory;
  label: Localized;
}

const WASTE_ITEMS: WasteItemDef[] = [
  // elektro
  { id: 'baterka', category: 'elektro', label: { en: 'Battery', hi: 'बैटरी', mr: 'बॅटरी' } },
  { id: 'klavesnice', category: 'elektro', label: { en: 'Keyboard', hi: 'कीबोर्ड', mr: 'कीबोर्ड' } },
  { id: 'mys', category: 'elektro', label: { en: 'Mouse', hi: 'माउस', mr: 'माऊस' } },
  { id: 'nabijecka', category: 'elektro', label: { en: 'Charger', hi: 'चार्जर', mr: 'चार्जर' } },
  { id: 'radio', category: 'elektro', label: { en: 'Radio', hi: 'रेडियो', mr: 'रेडिओ' } },
  { id: 'tablet', category: 'elektro', label: { en: 'Phone / Tablet', hi: 'फ़ोन / टैबलेट', mr: 'फोन / टॅबलेट' } },
  { id: 'zarovka', category: 'elektro', label: { en: 'Bulb', hi: 'बल्ब', mr: 'बल्ब' } },
  // bio
  { id: 'caj_sacek', category: 'bio', label: { en: 'Tea waste', hi: 'चाय पत्ती', mr: 'चहाचा चोथा' } },
  { id: 'jablko', category: 'bio', label: { en: 'Apple core', hi: 'सेब', mr: 'सफरचंद' } },
  { id: 'kukurice', category: 'bio', label: { en: 'Corn', hi: 'मक्का', mr: 'मका' } },
  { id: 'kvetiny', category: 'bio', label: { en: 'Flowers', hi: 'फूल', mr: 'फुले' } },
  { id: 'mrkev', category: 'bio', label: { en: 'Vegetable scrap', hi: 'गाजर', mr: 'गाजर' } },
  { id: 'rohlik', category: 'bio', label: { en: 'Bread', hi: 'रोटी / ब्रेड', mr: 'ब्रेड' } },
  { id: 'skorapky', category: 'bio', label: { en: 'Eggshells', hi: 'अंडा / छिलका', mr: 'अंडे' } },
  // sklo
  { id: 'lahev_cira', category: 'sklo', label: { en: 'Glass bottle', hi: 'कांच की बोतल', mr: 'काचेची बाटली' } },
  { id: 'sklenice_marmelada', category: 'sklo', label: { en: 'Glass jar', hi: 'कांच का जार', mr: 'काचेची बरणी' } },
  { id: 'laboratorni_sklo', category: 'sklo', label: { en: 'Test tube', hi: 'टेस्ट ट्यूब', mr: 'टेस्ट ट्यूब' } },
  { id: 'strep', category: 'sklo', label: { en: 'Glassware', hi: 'कांच का ग्लास', mr: 'काचेचा पेला' } },
  // plast
  { id: 'pet_modra', category: 'plast', label: { en: 'Plastic bottle', hi: 'प्लास्टिक बोतल', mr: 'प्लॅस्टिक बाटली' } },
  { id: 'jogurt_velky', category: 'plast', label: { en: 'Plastic cup', hi: 'प्लास्टिक कप', mr: 'प्लॅस्टिक कप' } },
  { id: 'taska_barevna', category: 'plast', label: { en: 'Plastic bag', hi: 'प्लास्टिक थैली', mr: 'प्लॅस्टिक पिशवी' } },
  { id: 'domestos', category: 'plast', label: { en: 'Cleaner sponge', hi: 'स्पंज / पैक', mr: 'स्पंज पॅक' } },
  // papir
  { id: 'krabice', category: 'papir', label: { en: 'Cardboard box', hi: 'गत्ते का डिब्बा', mr: 'पुठ्ठ्याचा खोका' } },
  { id: 'noviny', category: 'papir', label: { en: 'Newspaper', hi: 'अखबार', mr: 'वृत्तपत्र' } },
  { id: 'obalka', category: 'papir', label: { en: 'Envelope', hi: 'लिफाफा', mr: 'पाकीट' } },
  { id: 'sesit', category: 'papir', label: { en: 'Notebook', hi: 'कॉपी', mr: 'वही' } },
  { id: 'diar', category: 'papir', label: { en: 'Diary / Paper', hi: 'डायरी / कागज़', mr: 'डायरी / कागद' } },
];

interface BinDef {
  category: WasteCategory;
  color: string;
  lightColor: string;
  darkColor: string;
  label: Localized;
  y: number;
  emblem: SpriteId;
}

const BINS: BinDef[] = [
  { category: 'elektro', lightColor: '#ff7070', color: '#d84545', darkColor: '#7d1b1b', label: { en: 'E-WASTE', hi: 'ई-वेस्ट', mr: 'ई-वेस्ट' }, y: 245, emblem: 'bolt_3d' },
  { category: 'bio', lightColor: '#bd834d', color: '#8f5f34', darkColor: '#4c2c11', label: { en: 'BIO', hi: 'बायो', mr: 'बायो' }, y: 355, emblem: 'jablko' },
  { category: 'sklo', lightColor: '#66cc92', color: '#429f6b', darkColor: '#1d5636', label: { en: 'GLASS', hi: 'कांच', mr: 'काच' }, y: 465, emblem: 'lahev_cira' },
  { category: 'plast', lightColor: '#ffcf54', color: '#d4a72c', darkColor: '#7f5e0c', label: { en: 'PLASTIC', hi: 'प्लास्टिक', mr: 'प्लॅस्टिक' }, y: 575, emblem: 'pet_modra' },
  { category: 'papir', lightColor: '#65a8eb', color: '#3b79b6', darkColor: '#193e63', label: { en: 'PAPER', hi: 'कागज़', mr: 'कागद' }, y: 685, emblem: 'krabice' },
];

interface BeltItem {
  uid: number;
  def: WasteItemDef;
  y: number;
  angle: number;
}

interface FloatingBonus {
  id: number;
  text: string;
}

export const SustainabilityGame: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { lang, t, logGameLaunch, submitGameScore } = useApp();

  const [phase, setPhase] = useState<GamePhase>('splash');
  const [timeLeftMs, setTimeLeftMs] = useState(60000);
  const [starsLit, setStarsLit] = useState(0);
  const [bonuses, setBonuses] = useState<FloatingBonus[]>([]);
  const [voiceover, setVoiceover] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [tutStep, setTutStep] = useState<'pick' | 'bin'>('pick');
  const [guideActive, setGuideActive] = useState(false);
  const [heldItemDef, setHeldItemDef] = useState<WasteItemDef | null>(null);
  const [frontItemDef, setFrontItemDef] = useState<WasteItemDef | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const guideActiveRef = useRef(false);
  const ecoPlantImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    preloadSpriteImages([
      ...WASTE_ITEMS.map((w) => w.id),
      'bolt_3d',
      'eco_leaf',
      'star_gold_3d',
    ]);
    const eco = new Image();
    eco.src = '/art/sustain-plant-3d.jpg';
    ecoPlantImgRef.current = eco;
  }, []);

  useEffect(() => {
    guideActiveRef.current = guideActive;
  }, [guideActive]);

  const stateRef = useRef({
    score: 0,
    sorted: 0,
    missed: 0,
    streak: 0,
    bestStreak: 0,
    greenery: 0,
    binCounts: { elektro: 0, bio: 0, sklo: 0, plast: 0, papir: 0 } as Record<WasteCategory, number>,
    beltOffset: 0,
    items: [] as BeltItem[],
    nextId: 1,
    spawnTimerMs: 0,
    heldItem: null as WasteItemDef | null,
    robotY: 420,
    targetRobotY: 420,
    armReach: 0,
    armTargetReach: 0,
    flashBin: null as { category: WasteCategory; ok: boolean; until: number } | null,
    turbineAngle: 0,
    lastTs: 0,
    remainingMs: 60000,
    ended: false,
    frontId: '',
  });

  const addBonusPopup = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setBonuses((prev) => [...prev.slice(-3), { id, text }]);
    window.setTimeout(() => {
      setBonuses((prev) => prev.filter((b) => b.id !== id));
    }, 850);
  }, []);

  const resetGameState = useCallback((isTutorial: boolean) => {
    const s = stateRef.current;
    s.score = 0;
    s.sorted = 0;
    s.missed = 0;
    s.streak = 0;
    s.bestStreak = 0;
    s.greenery = 0;
    s.binCounts = { elektro: 0, bio: 0, sklo: 0, plast: 0, papir: 0 };
    s.beltOffset = 0;
    s.items = [];
    s.nextId = 1;
    s.spawnTimerMs = isTutorial ? 999999 : 150;
    s.heldItem = null;
    s.robotY = 430;
    s.targetRobotY = 430;
    s.armReach = 0;
    s.armTargetReach = 0;
    s.flashBin = null;
    s.remainingMs = 60000;
    s.ended = false;
    s.lastTs = performance.now();
    s.frontId = '';

    const starter = WASTE_ITEMS.find((i) => i.id === 'radio') || WASTE_ITEMS[0];
    s.items.push({ uid: s.nextId++, def: starter, y: 390, angle: 0 });
    setFrontItemDef(starter);
    setHeldItemDef(null);
    if (isTutorial) setTutStep('pick');

    setStarsLit(0);
    setTimeLeftMs(60000);
    setResult(null);
  }, []);

  const startPlay = useCallback(() => {
    sound.unlock();
    sound.click(true);
    logGameLaunch('udrzitelnost');
    resetGameState(false);
    setGuideActive(true);
    setPhase('playing');
    setVoiceover(
      pick(
        {
          en: 'Shift started! First tap an item on the right conveyor belt, then tap its matching colored bin on the left.',
          hi: 'शिफ्ट शुरू! पहले दाईं बेल्ट से चमकते कचरे पर टैप करें, फिर बाईं तरफ सही रंग के डिब्बे में डालें।',
          mr: 'शिफ्ट सुरू! आधी उजव्या बेल्टवरील चमकणाऱ्या वस्तूवर टॅप करा, मग डावीकडील योग्य डब्यात टाका.',
        },
        lang,
      ),
    );
  }, [lang, logGameLaunch, resetGameState]);

  const startTutorial = useCallback(() => {
    sound.unlock();
    sound.click(true);
    resetGameState(true);
    setGuideActive(true);
    setPhase('tutorial');
    setVoiceover(
      pick(
        {
          en: 'Pick the glowing Radio on the belt, then drop it into the red E-WASTE bin #1!',
          hi: 'बेल्ट पर चमकते रेडियो को चुनें, फिर उसे लाल ई-वेस्ट डिब्बे #1 में डालें!',
          mr: 'बेल्टवरील चमकणारा रेडिओ निवडा, मग तो लाल ई-वेस्ट डबा #1 मध्ये टाका!',
        },
        lang,
      ),
    );
  }, [lang, resetGameState]);

  const finishGame = useCallback(() => {
    const s = stateRef.current;
    if (s.ended) return;
    s.ended = true;
    const finalScore = s.score;
    submitGameScore('udrzitelnost', finalScore);
    setGuideActive(false);
    setPhase('ended');
    setVoiceover(t('finishVoiceover'));
    setResult({
      score: finalScore,
      durationSeconds: 60,
      voiceover: t('finishVoiceover'),
      metrics: pick(
        {
          en: [
            `Sorted: ${s.sorted} · missed: ${s.missed}`,
            `Longest streak: ${s.bestStreak}`,
            `Greenery on the roof: ${s.greenery} of 15`,
          ],
          hi: [
            `छांटे गए: ${s.sorted} · छूट गए: ${s.missed}`,
            `सबसे लंबी स्ट्रीक: ${s.bestStreak}`,
            `फैक्ट्री हरियाली: ${s.greenery} / 15`,
          ],
          mr: [
            `वर्गीकरण: ${s.sorted} · सुटले: ${s.missed}`,
            `सलग अचूक मालिका: ${s.bestStreak}`,
            `छतावरील हिरवळ: ${s.greenery} / 15`,
          ],
        },
        lang,
      ),
    });
  }, [lang, submitGameScore, t]);

  const dropIntoBin = useCallback(
    (category: WasteCategory) => {
      const s = stateRef.current;
      if (!s.heldItem) return;
      const bin = BINS.find((b) => b.category === category);
      if (!bin) return;

      s.targetRobotY = bin.y + 42;
      s.armTargetReach = -1;
      window.setTimeout(() => {
        s.armTargetReach = 0;
      }, 220);

      const isCorrect = s.heldItem.category === category;
      s.heldItem = null;
      setHeldItemDef(null);

      if (phase === 'tutorial') {
        if (isCorrect) {
          sound.success();
          s.flashBin = { category, ok: true, until: performance.now() + 450 };
          resetGameState(false);
          logGameLaunch('udrzitelnost');
          setGuideActive(true);
          setPhase('playing');
          setVoiceover(
            pick(
              {
                en: 'Great job! Now let’s sort on the live 60-second line!',
                hi: 'बहुत बढ़िया! अब 60 सेकंड की असली शिफ्ट शुरू होती है!',
                mr: 'शाब्बास! आता 60 सेकंदांची प्रत्यक्ष शिफ्ट सुरू करूया!',
              },
              lang,
            ),
          );
        } else {
          sound.fail();
          const radio = WASTE_ITEMS.find((i) => i.id === 'radio') || WASTE_ITEMS[0];
          s.heldItem = radio;
          setHeldItemDef(radio);
          s.flashBin = { category, ok: false, until: performance.now() + 450 };
        }
        return;
      }

      if (isCorrect) {
        s.sorted += 1;
        s.streak += 1;
        s.bestStreak = Math.max(s.bestStreak, s.streak);
        const pts = 100 + Math.min(250, (s.streak - 1) * 25);
        s.score += pts;
        s.binCounts[category] += 1;
        s.flashBin = { category, ok: true, until: performance.now() + 400 };
        sound.pop();
        addBonusPopup(`+${pts}`);

        if (s.sorted >= 2 && guideActiveRef.current) setGuideActive(false);

        if (s.binCounts[category] >= 3) {
          s.binCounts[category] = 0;
          s.score += 250;
          s.greenery = Math.min(15, s.greenery + 3);
          const nextStars = Math.min(5, Math.ceil(s.greenery / 3));
          setStarsLit(nextStars);
          sound.promote();
          addBonusPopup('+250 ECO');
          setVoiceover(
            pick(
              {
                en: 'Bin emptied! Your factory unlocked new eco-friendly features!',
                hi: 'डब्बा खाली हुआ! आपकी फैक्ट्री में नई हरियाली अनलॉक हुई!',
                mr: 'डबा रिकामा झाला! तुमच्या फॅक्टरीला नवीन हरित सुविधा मिळाल्या!',
              },
              lang,
            ),
          );
        }
      } else {
        s.streak = 0;
        s.flashBin = { category, ok: false, until: performance.now() + 450 };
        sound.fail();
        setVoiceover(
          pick(
            {
              en: 'Watch out! Match the item type with the colored bin label.',
              hi: 'ध्यान दें! आइटम के अनुसार सही रंग के डिब्बे में डालें।',
              mr: 'सावधान! वस्तूच्या प्रकारानुसार योग्य रंगाच्या डब्यात टाका.',
            },
            lang,
          ),
        );
      }
    },
    [addBonusPopup, lang, logGameLaunch, phase, resetGameState],
  );

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing' && phase !== 'tutorial') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 450;
    const y = ((e.clientY - rect.top) / rect.height) * 850;

    const s = stateRef.current;

    if (x >= 25 && x <= 165) {
      for (const bin of BINS) {
        if (y >= bin.y - 10 && y <= bin.y + 96) {
          if (s.heldItem) dropIntoBin(bin.category);
          return;
        }
      }
    }

    if (!s.heldItem || phase === 'playing') {
      let bestIdx = -1;
      let bestDist = 72;
      s.items.forEach((it, idx) => {
        const dist = Math.hypot(x - 386, y - it.y);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      if (bestIdx >= 0 && !s.heldItem) {
        const picked = s.items[bestIdx];
        s.items.splice(bestIdx, 1);
        s.heldItem = picked.def;
        setHeldItemDef(picked.def);
        s.targetRobotY = picked.y;
        s.armTargetReach = 1;
        window.setTimeout(() => {
          s.armTargetReach = 0;
        }, 200);
        sound.click();
        if (phase === 'tutorial') setTutStep('bin');
      }
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing' && phase !== 'tutorial') return;
      const idx = ['1', '2', '3', '4', '5'].indexOf(e.key);
      if (idx >= 0 && stateRef.current.heldItem) {
        dropIntoBin(BINS[idx].category);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dropIntoBin, phase]);

  useEffect(() => {
    let rafId = 0;
    const render = (now: number) => {
      const canvas = canvasRef.current;
      const s = stateRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - (s.lastTs || now)) / 1000));
      s.lastTs = now;

      if (phase === 'playing' && !s.ended) {
        s.remainingMs = Math.max(0, s.remainingMs - dt * 1000);
        setTimeLeftMs(s.remainingMs);
        if (s.remainingMs <= 0) finishGame();
        if (guideActiveRef.current && s.remainingMs <= 44000) setGuideActive(false);

        const progress = 1 - s.remainingMs / 60000;
        const speedMult = guideActiveRef.current ? 0.56 : 1;
        const beltSpeed = (72 + progress * 68) * speedMult;
        s.beltOffset = (s.beltOffset + beltSpeed * dt) % 28;

        s.spawnTimerMs -= dt * 1000;
        if (s.spawnTimerMs <= 0) {
          const def = WASTE_ITEMS[Math.floor(Math.random() * WASTE_ITEMS.length)];
          s.items.push({
            uid: s.nextId++,
            def,
            y: 215,
            angle: (Math.random() - 0.5) * 0.16,
          });
          s.spawnTimerMs = Math.max(620, 1750 - progress * 950) / speedMult;
        }

        for (let i = s.items.length - 1; i >= 0; i--) {
          s.items[i].y += beltSpeed * dt;
          if (s.items[i].y > 682) {
            s.items.splice(i, 1);
            s.missed += 1;
            s.streak = 0;
          }
        }

        const firstItem = s.items[0]?.def || null;
        if ((firstItem?.id || '') !== s.frontId) {
          s.frontId = firstItem?.id || '';
          setFrontItemDef(firstItem);
        }
      } else if (phase === 'tutorial') {
        s.beltOffset = (s.beltOffset + 18 * dt) % 28;
      }

      s.robotY += (s.targetRobotY - s.robotY) * Math.min(1, dt * 12);
      s.armReach += (s.armTargetReach - s.armReach) * Math.min(1, dt * 14);
      s.turbineAngle += dt * 2.6;

      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 450, 850);
          const bgGrad = ctx.createRadialGradient(225, 420, 40, 225, 420, 480);
          bgGrad.addColorStop(0, '#0c3b2d');
          bgGrad.addColorStop(1, '#051f18');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, 450, 850);

          // 1. Real 3D Pixar Eco EV Factory + Dynamic Eco Unlocks
          const plantImg = ecoPlantImgRef.current;
          if (plantImg && plantImg.complete && plantImg.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(plantImg, 54, 18, 342, 182);
            // Smooth top/bottom dark vignette blend into #072a20 canvas
            const fadeGrad = ctx.createLinearGradient(0, 170, 0, 204);
            fadeGrad.addColorStop(0, 'rgba(7, 42, 32, 0)');
            fadeGrad.addColorStop(1, '#072a20');
            ctx.fillStyle = fadeGrad;
            ctx.fillRect(50, 170, 350, 34);
            ctx.restore();
          }

          if (s.greenery >= 4) {
            const treePositions = [32, 68, 405, 424, 15];
            const count = Math.min(5, Math.max(0, s.greenery - 3));
            for (let i = 0; i < count; i++) {
              const tx = treePositions[i];
              ctx.fillStyle = '#5c4128';
              ctx.fillRect(tx - 3, 172, 6, 20);
              const tg = ctx.createRadialGradient(tx - 4, 160, 2, tx, 165, 16);
              tg.addColorStop(0, '#9cf7c0');
              tg.addColorStop(1, '#1e8c50');
              ctx.fillStyle = tg;
              ctx.beginPath();
              ctx.arc(tx, 165, 15, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          if (s.greenery >= 7) {
            const bushX = [98, 128, 360, 384];
            const bCount = Math.min(4, s.greenery - 6);
            ctx.fillStyle = '#27c06d';
            for (let i = 0; i < bCount; i++) {
              ctx.beginPath();
              ctx.arc(bushX[i], 188, 9, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          if (s.greenery >= 10) {
            [40, 412].slice(0, s.greenery >= 12 ? 2 : 1).forEach((wx) => {
              ctx.strokeStyle = '#d8f6e4';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(wx, 185);
              ctx.lineTo(wx, 108);
              ctx.stroke();
              for (let b = 0; b < 3; b++) {
                const ang = s.turbineAngle + (b * Math.PI * 2) / 3;
                ctx.beginPath();
                ctx.moveTo(wx, 108);
                ctx.lineTo(wx + Math.cos(ang) * 20, 108 + Math.sin(ang) * 20);
                ctx.stroke();
              }
            });
          }

          // 2. Center 3D metallic rail
          const railGrad = ctx.createLinearGradient(216, 0, 224, 0);
          railGrad.addColorStop(0, '#2a564c');
          railGrad.addColorStop(0.45, '#78b5a2');
          railGrad.addColorStop(1, '#20453c');
          ctx.fillStyle = railGrad;
          ctx.fillRect(216, 194, 8, 565);
          ctx.fillStyle = '#78a7ba';
          ctx.beginPath();
          ctx.roundRect(195, 756, 50, 22, 8);
          ctx.fill();

          // 3. 3D Conveyor belt on right
          ctx.fillStyle = '#7ca7bc';
          ctx.fillRect(334, 192, 10, 495);
          ctx.fillRect(426, 192, 10, 495);
          const beltGrad = ctx.createLinearGradient(344, 0, 426, 0);
          beltGrad.addColorStop(0, '#274c3f');
          beltGrad.addColorStop(0.5, '#3b6a5a');
          beltGrad.addColorStop(1, '#224136');
          ctx.fillStyle = beltGrad;
          ctx.fillRect(344, 192, 82, 495);

          ctx.strokeStyle = '#153026';
          ctx.lineWidth = 3;
          for (let cy = 192 + s.beltOffset; cy < 685; cy += 28) {
            ctx.beginPath();
            ctx.moveTo(352, cy);
            ctx.lineTo(385, cy + 10);
            ctx.lineTo(418, cy);
            ctx.stroke();
          }

          ctx.fillStyle = '#192a34';
          ctx.beginPath();
          ctx.roundRect(334, 676, 102, 92, 16);
          ctx.fill();
          ctx.fillStyle = '#375060';
          ctx.beginPath();
          ctx.roundRect(326, 668, 118, 22, 8);
          ctx.fill();

          // 4. Five 3D Glossy Sorted Bins
          const targetBinCat = (guideActiveRef.current || phase === 'tutorial') && s.heldItem ? s.heldItem.category : null;
          BINS.forEach((bin, idx) => {
            const bx = 42;
            const by = bin.y;
            const fillCount = s.binCounts[bin.category];
            const isFlashing = s.flashBin && s.flashBin.category === bin.category && s.flashBin.until > now;
            const isGuidedBin = targetBinCat === bin.category;

            ctx.save();
            if (isGuidedBin) {
              ctx.strokeStyle = '#78faae';
              ctx.lineWidth = 4;
              ctx.shadowColor = '#78faae';
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.roundRect(bx - 6, by, 114, 106, 16);
              ctx.stroke();
            } else if (isFlashing) {
              ctx.shadowColor = s.flashBin!.ok ? '#78faae' : '#e2231a';
              ctx.shadowBlur = 18;
            }

            const binBodyGrad = ctx.createLinearGradient(bx + 8, by + 18, bx + 94, by + 86);
            binBodyGrad.addColorStop(0, bin.lightColor);
            binBodyGrad.addColorStop(0.45, bin.color);
            binBodyGrad.addColorStop(1, bin.darkColor);
            ctx.fillStyle = binBodyGrad;
            ctx.beginPath();
            ctx.roundRect(bx + 8, by + 18, 86, 68, 12);
            ctx.fill();

            ctx.fillStyle = bin.darkColor;
            ctx.beginPath();
            ctx.roundRect(bx, by + 6, 102, 20, 8);
            ctx.fill();
            // Lid specular highlight
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx + 10, by + 10);
            ctx.lineTo(bx + 92, by + 10);
            ctx.stroke();

            // 3D emblem sprite inside subtle dark badge on bin
            drawCanvasSprite3D(ctx, bin.emblem, bx + 51, by + 56, 30);

            for (let p = 0; p < 3; p++) {
              ctx.fillStyle = p < fillCount ? '#78faae' : 'rgba(0,0,0,0.42)';
              ctx.beginPath();
              ctx.arc(bx + 36 + p * 15, by + 31, 4.2, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.fillStyle = '#ffffff';
            ctx.font = '800 11px var(--font-sans)';
            ctx.textAlign = 'center';
            ctx.fillText(`${idx + 1} · ${pick(bin.label, lang)}`, bx + 51, by + 99);

            if (isGuidedBin) {
              const dropTxt = pick({ en: '◀ DROP HERE', hi: '◀ यहाँ डालें', mr: '◀ इथे टाका' }, lang);
              ctx.fillStyle = '#ffe66d';
              ctx.beginPath();
              ctx.roundRect(156, by + 26, 122, 34, 10);
              ctx.fill();
              ctx.fillStyle = '#06231b';
              ctx.font = '800 12.5px var(--font-sans)';
              ctx.fillText(dropTxt, 217, by + 47);
            }
            ctx.restore();
          });

          // 5. 3D Sprite Items on Belt
          s.items.forEach((it, idx) => {
            const spotlightItem = (guideActiveRef.current || phase === 'tutorial') && !s.heldItem && idx === 0;
            ctx.save();
            ctx.translate(385, it.y);
            if (spotlightItem) {
              const pulseR = 33 + Math.sin(now / 150) * 5;
              ctx.strokeStyle = '#ffe66d';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
              ctx.stroke();

              const pickLabel = pick({ en: 'TAP ITEM ▶', hi: 'यहाँ टैप करें ▶', mr: 'इथे टॅप करा ▶' }, lang);
              ctx.fillStyle = '#ffe66d';
              ctx.beginPath();
              ctx.roundRect(-146, -16, 108, 32, 10);
              ctx.fill();
              ctx.fillStyle = '#06231b';
              ctx.font = '800 12px var(--font-sans)';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(pickLabel, -92, 0);
            }
            ctx.rotate(it.angle);

            // Soft contact shadow directly on the moving rubber belt (no white emoji-sticker disc!)
            ctx.fillStyle = 'rgba(4, 20, 14, 0.42)';
            ctx.beginPath();
            ctx.ellipse(0, 12, 22, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            drawCanvasSprite3D(ctx, it.def.id, 0, 0, 50);
            ctx.restore();
          });

          // 6. 3D Yellow Sliding Robot on Rail
          const rx = 220;
          const ry = s.robotY;
          ctx.save();
          const clawX = rx + s.armReach * 115 + (s.heldItem ? 0 : 35);
          const clawY = ry - 26;
          ctx.strokeStyle = '#f3ce52';
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rx, ry - 20);
          ctx.lineTo((rx + clawX) / 2, ry - 52);
          ctx.lineTo(clawX, clawY);
          ctx.stroke();

          ctx.fillStyle = '#78faae';
          ctx.beginPath();
          ctx.arc(clawX, clawY, 7, 0, Math.PI * 2);
          ctx.fill();

          if (s.heldItem) {
            drawCanvasSprite3D(ctx, s.heldItem.id, clawX, clawY + 14, 46);
          }

          const chassisGrad = ctx.createLinearGradient(rx - 34, ry - 26, rx + 34, ry + 50);
          chassisGrad.addColorStop(0, '#ffe47a');
          chassisGrad.addColorStop(0.5, '#e0be46');
          chassisGrad.addColorStop(1, '#9b7c19');
          ctx.fillStyle = chassisGrad;
          ctx.beginPath();
          ctx.roundRect(rx - 34, ry - 26, 68, 76, 18);
          ctx.fill();
          ctx.fillStyle = '#194057';
          ctx.beginPath();
          ctx.roundRect(rx - 22, ry - 12, 44, 28, 8);
          ctx.fill();
          // Glowing green robot eyes
          ctx.fillStyle = '#78faae';
          ctx.beginPath();
          ctx.arc(rx - 9, ry + 2, 4, 0, Math.PI * 2);
          ctx.arc(rx + 9, ry + 2, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#78faae';
          ctx.font = '800 10px var(--font-sans)';
          ctx.textAlign = 'center';
          ctx.fillText('ROBOT', rx, ry + 34);
          ctx.restore();

          if (phase === 'tutorial') {
            ctx.save();
            if (tutStep === 'pick') {
              ctx.fillStyle = '#ceb33e';
              ctx.beginPath();
              ctx.roundRect(66, 268, 224, 58, 14);
              ctx.fill();
              ctx.fillStyle = '#06231b';
              ctx.font = '800 13px var(--font-sans)';
              ctx.textAlign = 'left';
              ctx.fillText(
                pick({ en: '1. Tap item on the belt ▶', hi: '1. बेल्ट पर वस्तु चुनें ▶', mr: '1. बेल्टवर वस्तू निवडा ▶' }, lang),
                82,
                302,
              );
            } else {
              ctx.fillStyle = '#ceb33e';
              ctx.beginPath();
              ctx.roundRect(156, 194, 240, 56, 14);
              ctx.fill();
              ctx.fillStyle = '#06231b';
              ctx.font = '800 13px var(--font-sans)';
              ctx.textAlign = 'left';
              ctx.fillText(
                pick({ en: '◀ 2. Drop in E-WASTE bin!', hi: '◀ 2. लाल ई-वेस्ट में डालें!', mr: '◀ 2. लाल ई-वेस्टमध्ये टाका!' }, lang),
                172,
                227,
              );
            }
            ctx.restore();
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [finishGame, lang, phase, tutStep]);

  const secLeft = (timeLeftMs / 1000).toFixed(1);
  const formattedTimer = `0:${Number(secLeft) < 10 ? '0' : ''}${secLeft}`;

  const matchedBinIdx = heldItemDef ? BINS.findIndex((b) => b.category === heldItemDef.category) : -1;
  const matchedBin = matchedBinIdx >= 0 ? BINS[matchedBinIdx] : null;

  const guideHint: StartGuideHint | null = guideActive
    ? heldItemDef && matchedBin
      ? {
          active: true,
          stepText: '2 / 2',
          what: pick(
            {
              en: `Put "${pick(heldItemDef.label, 'en')}" into ${pick(matchedBin.label, 'en')} bin!`,
              hi: `"${pick(heldItemDef.label, 'hi')}" को ${pick(matchedBin.label, 'hi')} डिब्बे में डालें!`,
              mr: `"${pick(heldItemDef.label, 'mr')}" ला ${pick(matchedBin.label, 'mr')} डब्यात टाका!`,
            },
            lang,
          ),
          where: pick(
            {
              en: `Glowing Left Bin #${matchedBinIdx + 1} (${pick(matchedBin.label, 'en')}) · or Key ${matchedBinIdx + 1}`,
              hi: `बाएँ चमकता डिब्बा #${matchedBinIdx + 1} (${pick(matchedBin.label, 'hi')}) दबाएं · या कुंजी ${matchedBinIdx + 1}`,
              mr: `डावीकडील चमकणारा डबा #${matchedBinIdx + 1} (${pick(matchedBin.label, 'mr')}) दाबा · किंवा की ${matchedBinIdx + 1}`,
            },
            lang,
          ),
          onDismiss: () => setGuideActive(false),
        }
      : {
          active: true,
          stepText: '1 / 2',
          what: frontItemDef
            ? pick(
                {
                  en: `Tap "${pick(frontItemDef.label, 'en')}" on the right conveyor belt`,
                  hi: `दाईं बेल्ट पर चमकता "${pick(frontItemDef.label, 'hi')}" टैप करें`,
                  mr: `उजव्या बेल्टवरील चमकणारी "${pick(frontItemDef.label, 'mr')}" वस्तू टॅप करा`,
                },
                lang,
              )
            : pick(
                {
                  en: 'Tap any waste item on the right conveyor belt',
                  hi: 'दाईं बेल्ट पर आ रही किसी भी चीज़ पर टैप करें',
                  mr: 'उजव्या बेल्टवरून येणाऱ्या वस्तूवर टॅप करा',
                },
                lang,
              ),
          where: pick(
            {
              en: 'Right Conveyor Belt → Click yellow-ringed item first',
              hi: 'दायाँ बेल्ट → पीले घेरे वाली वस्तु पर क्लिक/टैप करें',
              mr: 'उजवा बेल्ट → पिवळ्या रिंगमधील वस्तूवर क्लिक करा',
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
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div className="hud-chip">{formattedTimer}</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Sprite3D
                  key={star}
                  id="star_gold_3d"
                  size={17}
                  style={{
                    opacity: star <= starsLit ? 1 : 0.25,
                    filter: star <= starsLit ? 'drop-shadow(0 0 6px #ffe66d)' : 'grayscale(1)',
                    transform: star <= starsLit ? 'scale(1.15)' : 'scale(1)',
                    transition: 'transform 0.25s ease, opacity 0.25s ease',
                  }}
                />
              ))}
            </div>
            {bonuses.map((b) => (
              <div
                key={b.id}
                className="animate-float-up"
                style={{
                  position: 'absolute',
                  top: 52,
                  color: '#ffe66d',
                  fontWeight: 900,
                  fontSize: 18,
                  textShadow: '0 2px 8px rgba(0,0,0,0.7)',
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Sprite3D id="eco_leaf" size={20} />
                <span>{b.text}</span>
              </div>
            ))}
          </div>
        ) : null
      }
    >
      <canvas
        ref={canvasRef}
        width={450}
        height={850}
        onPointerDown={handleCanvasPointerDown}
        style={{
          height: '100%',
          maxHeight: '100%',
          width: 'auto',
          maxWidth: '100%',
          aspectRatio: '450 / 850',
          display: 'block',
          cursor: 'pointer',
          touchAction: 'none',
        }}
      />
    </GameStageShell>
  );
};
