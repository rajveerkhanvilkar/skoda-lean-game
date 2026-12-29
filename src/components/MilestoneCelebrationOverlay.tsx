import React, { useCallback, useEffect, useRef } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNumber, pick } from '../i18n/translations';
import { speakRobot } from '../utils/robotVoice';
import { sound } from '../utils/sound';

interface RisingShell {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hueColor: string;
  coreColor: string;
  kind: 'chrysanthemum' | 'willow' | 'doubleRing' | 'cracklePalm';
  trail: Array<{ x: number; y: number }>;
}

interface EmberSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  core: string;
  size: number;
  life: number;
  maxLife: number;
  drag: number;
  gravity: number;
  strobe: boolean;
  crackleSplit: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface SkyFlash {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

const PYRO_PALETTE = [
  { color: '#ffb830', core: '#fff7d6' }, // Deep Gold Kamuro
  { color: '#5ef29d', core: '#e6fff2' }, // Emerald Mint
  { color: '#ff4238', core: '#ffd4d1' }, // Crimson Chrysanthemum
  { color: '#38bdf8', core: '#e0f4ff' }, // Electric Titanium Blue
  { color: '#f59e0b', core: '#fff0c2' }, // Warm Amber Willow
  { color: '#e879f9', core: '#fce8ff' }, // Violet Pearl
];

/** Clean 3D Shaded Championship Trophy Emblem */
const TrophyEmblem: React.FC = () => (
  <svg viewBox="0 0 110 110" style={{ width: 76, height: 76, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.55))' }}>
    <defs>
      <radialGradient id="ogTrophyAura" cx="50%" cy="45%" r="50%">
        <stop offset="0%" stopColor="#ffd24c" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#ffd24c" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ogTrophyGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fff7bf" />
        <stop offset="35%" stopColor="#ffd24c" />
        <stop offset="78%" stopColor="#cf8913" />
        <stop offset="100%" stopColor="#7a4804" />
      </linearGradient>
    </defs>
    <circle cx="55" cy="48" r="44" fill="url(#ogTrophyAura)" />
    <path d="M29 28 C14 28 14 54 32 54" fill="none" stroke="url(#ogTrophyGold)" strokeWidth="6" strokeLinecap="round" />
    <path d="M81 28 C96 28 96 54 78 54" fill="none" stroke="url(#ogTrophyGold)" strokeWidth="6" strokeLinecap="round" />
    <path
      d="M28 20 H82 L76 54 C73 68 65 74 55 74 C45 74 37 68 34 54 Z"
      fill="url(#ogTrophyGold)"
      stroke="#784804"
      strokeWidth="2"
    />
    <path d="M35 25 H45 L42 58 C41 64 38 66 36 55 Z" fill="rgba(255,255,255,0.45)" />
    <polygon
      points="55,31 59,41 69,41 61,47 64,57 55,51 46,57 49,47 41,41 51,41"
      fill="#06231b"
      opacity="0.85"
    />
    <rect x="49" y="74" width="12" height="14" fill="url(#ogTrophyGold)" />
    <rect x="32" y="88" width="46" height="11" rx="4" fill="#0e3a2f" stroke="#78faae" strokeWidth="2.2" />
  </svg>
);

export const MilestoneCelebrationOverlay: React.FC = () => {
  const { player, lang, totalScore, activeMilestone, dismissMilestone } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const pyroRef = useRef<{
    shells: RisingShell[];
    embers: EmberSpark[];
    flashes: SkyFlash[];
  }>({
    shells: [],
    embers: [],
    flashes: [],
  });

  // Launch realistic sky mortar shells from BOTH far-left & far-right margins
  const launchSideShell = useCallback((w: number, h: number, side: 'left' | 'right') => {
    const startX =
      side === 'left'
        ? Math.max(16, w * (0.04 + Math.random() * 0.14))
        : Math.min(w - 16, w * (0.82 + Math.random() * 0.14));

    const burstX =
      side === 'left'
        ? w * (0.12 + Math.random() * 0.24)
        : w * (0.64 + Math.random() * 0.24);

    const burstY = h * (0.14 + Math.random() * 0.36);
    const swatch = PYRO_PALETTE[Math.floor(Math.random() * PYRO_PALETTE.length)];
    const kinds: RisingShell['kind'][] = ['chrysanthemum', 'willow', 'doubleRing', 'cracklePalm'];

    const flightTime = 0.44 + Math.random() * 0.2;
    const g = 460;
    const startY = h - 6;
    const vx = (burstX - startX) / flightTime;
    const vy = (burstY - startY - 0.5 * g * flightTime * flightTime) / flightTime;

    pyroRef.current.shells.push({
      x: startX,
      y: startY,
      vx,
      vy,
      targetY: burstY,
      hueColor: swatch.color,
      coreColor: swatch.core,
      kind: kinds[Math.floor(Math.random() * kinds.length)],
      trail: [],
    });
  }, []);

  // Also allow direct low-altitude side fountain / ground-cracker jets on both left & right edges
  const emitSideFountainJet = useCallback((w: number, h: number, side: 'left' | 'right') => {
    const x = side === 'left' ? 18 : w - 18;
    const y = h - 18;
    const baseAngle = side === 'left' ? -Math.PI * 0.37 : -Math.PI * 0.63;
    const embers = pyroRef.current.embers;

    for (let i = 0; i < 38; i++) {
      const ang = baseAngle + (Math.random() - 0.5) * 0.42;
      const spd = 480 + Math.random() * 680;
      const isMint = Math.random() < 0.28;
      embers.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: isMint ? '#5ef29d' : '#ffb830',
        core: '#fffbe6',
        size: 1.9 + Math.random() * 1.4,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.45,
        drag: 0.96,
        gravity: 360,
        strobe: Math.random() < 0.3,
        crackleSplit: Math.random() < 0.14,
        trail: [],
      });
    }
  }, []);

  const triggerPyroShow = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    sound.celebrateMilestone();

    // Immediate fiery fountain jets + staggered aerial rockets bursting cleanly on both left & right sides!
    emitSideFountainJet(w, h, 'left');
    emitSideFountainJet(w, h, 'right');

    const schedule: Array<{ ms: number; side: 'left' | 'right'; fountain?: boolean }> = [
      { ms: 40, side: 'left' },
      { ms: 160, side: 'right' },
      { ms: 340, side: 'left', fountain: true },
      { ms: 380, side: 'right', fountain: true },
      { ms: 580, side: 'left' },
      { ms: 760, side: 'right' },
      { ms: 1220, side: 'left' },
      { ms: 1420, side: 'right' },
      { ms: 1600, side: 'left', fountain: true },
      { ms: 1640, side: 'right', fountain: true },
      { ms: 1960, side: 'left' },
      { ms: 2180, side: 'right' },
    ];

    const timers: number[] = [];
    schedule.forEach((evt) => {
      const id = window.setTimeout(() => {
        const curW = window.innerWidth;
        const curH = window.innerHeight;
        if (evt.fountain) {
          emitSideFountainJet(curW, curH, evt.side);
        } else {
          launchSideShell(curW, curH, evt.side);
        }
      }, evt.ms);
      timers.push(id);
    });
    return timers;
  }, [emitSideFountainJet, launchSideShell]);

  useEffect(() => {
    if (!activeMilestone) return;

    const milestoneLabel = formatNumber(activeMilestone, lang);
    const spoken = pick(
      {
        en: `Congratulations ${player.nickname}! You crossed ${milestoneLabel} overall points in Škoda Lean Arena!`,
        hi: `बधाई हो ${player.nickname}! आपने Škoda Lean Arena में ${milestoneLabel} कुल स्कोर पार कर लिया है!`,
        mr: `अभिनंदन ${player.nickname}! तुम्ही Škoda Lean Arena मध्ये ${milestoneLabel} एकूण गुण पार केले आहेत!`,
      },
      lang,
    );
    if (player.commentsEnabled) {
      speakRobot(spoken, lang, player.soundEnabled, false);
    }

    const timers = triggerPyroShow();

    let raf = 0;
    let lastTs = performance.now();

    const detonateShell = (s: RisingShell) => {
      const { embers, flashes } = pyroRef.current;

      flashes.push({
        x: s.x,
        y: s.y,
        r: 12,
        maxR: s.kind === 'willow' ? 165 : 140,
        color: s.hueColor,
        alpha: 0.92,
      });

      const radialRing = (count: number, minSpd: number, maxSpd: number, color: string, life: number, grav: number, drag: number, cracklePct: number) => {
        for (let i = 0; i < count; i++) {
          const baseAng = (i / count) * Math.PI * 2;
          const jitterAng = baseAng + (Math.random() - 0.5) * 0.1;
          const spd = minSpd + Math.random() * (maxSpd - minSpd);
          embers.push({
            x: s.x,
            y: s.y,
            vx: Math.cos(jitterAng) * spd,
            vy: Math.sin(jitterAng) * spd,
            color,
            core: s.coreColor,
            size: s.kind === 'willow' ? 2.4 : 2.1 + Math.random() * 1.4,
            life: 0,
            maxLife: life + Math.random() * 0.38,
            drag,
            gravity: grav,
            strobe: Math.random() < cracklePct,
            crackleSplit: Math.random() < 0.08,
            trail: [],
          });
        }
      };

      if (s.kind === 'willow') {
        radialRing(76, 120, 320, '#ffca45', 1.45, 225, 0.955, 0.45);
        radialRing(28, 80, 170, '#ffe89c', 1.15, 210, 0.96, 0.25);
      } else if (s.kind === 'doubleRing') {
        radialRing(52, 260, 290, s.hueColor, 0.92, 165, 0.938, 0.25);
        const innerTint = s.hueColor === '#ffb830' ? '#5ef29d' : '#ffdf6b';
        radialRing(34, 145, 170, innerTint, 0.85, 165, 0.94, 0.35);
      } else if (s.kind === 'cracklePalm') {
        radialRing(64, 160, 355, s.hueColor, 1.0, 185, 0.935, 0.72);
      } else {
        // Classic crisp chrysanthemum peony
        radialRing(84, 140, 345, s.hueColor, 1.05, 175, 0.942, 0.32);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, w, h);

          // Additive optical glow rendering for photorealistic real fireworks
          ctx.globalCompositeOperation = 'lighter';
          const st = pyroRef.current;

          // 1. Hot Sky Bloom Flashes
          for (let i = st.flashes.length - 1; i >= 0; i--) {
            const fl = st.flashes[i];
            fl.r += (fl.maxR - fl.r) * Math.min(1, dt * 10);
            fl.alpha -= dt * 2.5;
            if (fl.alpha <= 0.01) {
              st.flashes.splice(i, 1);
              continue;
            }
            const grad = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.r);
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            grad.addColorStop(0.22, fl.color);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.globalAlpha = fl.alpha;
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // 2. Ascending Shell Rockets Leaving Glowing Amber Spark Filaments
          for (let i = st.shells.length - 1; i >= 0; i--) {
            const sh = st.shells[i];
            sh.trail.push({ x: sh.x, y: sh.y });
            if (sh.trail.length > 12) sh.trail.shift();

            sh.vy += 460 * dt;
            sh.x += sh.vx * dt;
            sh.y += sh.vy * dt;

            if (sh.trail.length > 1) {
              for (let t = 1; t < sh.trail.length; t++) {
                const segAlpha = (t / sh.trail.length) * 0.85;
                ctx.globalAlpha = segAlpha;
                ctx.strokeStyle = '#ffcf56';
                ctx.lineWidth = (t / sh.trail.length) * 3.2;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(sh.trail[t - 1].x, sh.trail[t - 1].y);
                ctx.lineTo(sh.trail[t].x, sh.trail[t].y);
                ctx.stroke();
              }
            }

            ctx.globalAlpha = 1;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(sh.x, sh.y, 3.5, 0, Math.PI * 2);
            ctx.fill();

            if (sh.vy >= -30 || sh.y <= sh.targetY) {
              detonateShell(sh);
              st.shells.splice(i, 1);
            }
          }

          // 3. Exploding Incandescent Embers with Tapering Multi-Segment Streaks & Crackle Strobes
          for (let i = st.embers.length - 1; i >= 0; i--) {
            const sp = st.embers[i];
            sp.life += dt;
            if (sp.life >= sp.maxLife) {
              // Secondary micro-crackle flash at tail death
              if (sp.crackleSplit && st.embers.length < 1800) {
                for (let k = 0; k < 3; k++) {
                  const ca = Math.random() * Math.PI * 2;
                  const cs = 55 + Math.random() * 65;
                  st.embers.push({
                    x: sp.x,
                    y: sp.y,
                    vx: Math.cos(ca) * cs,
                    vy: Math.sin(ca) * cs,
                    color: '#fff6c7',
                    core: '#ffffff',
                    size: 1.8,
                    life: 0,
                    maxLife: 0.18 + Math.random() * 0.12,
                    drag: 0.9,
                    gravity: 120,
                    strobe: true,
                    crackleSplit: false,
                    trail: [],
                  });
                }
              }
              st.embers.splice(i, 1);
              continue;
            }

            sp.trail.push({ x: sp.x, y: sp.y });
            if (sp.trail.length > 10) sp.trail.shift();

            const dragPow = Math.pow(sp.drag, dt * 60);
            sp.vx *= dragPow;
            sp.vy = sp.vy * dragPow + sp.gravity * dt;
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;

            const ratio = 1 - sp.life / sp.maxLife;
            const strobeDip = sp.strobe && ratio < 0.45 && Math.random() < 0.4 ? 0.15 : 1;
            const alpha = Math.max(0, Math.pow(ratio, 0.72) * strobeDip);

            if (sp.trail.length > 1) {
              for (let t = 1; t < sp.trail.length; t++) {
                const segRatio = t / sp.trail.length;
                ctx.globalAlpha = alpha * segRatio * 0.88;
                ctx.strokeStyle = t > sp.trail.length - 3 ? sp.core : sp.color;
                ctx.lineWidth = Math.max(0.8, sp.size * segRatio * 1.15);
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(sp.trail[t - 1].x, sp.trail[t - 1].y);
                ctx.lineTo(sp.trail[t].x, sp.trail[t].y);
                ctx.stroke();
              }
            }

            ctx.globalAlpha = alpha;
            ctx.fillStyle = ratio > 0.55 ? '#ffffff' : sp.color;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size * (0.55 + ratio * 0.65), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      cancelAnimationFrame(raf);
      pyroRef.current = { shells: [], embers: [], flashes: [] };
    };
  }, [activeMilestone, lang, player.commentsEnabled, player.nickname, player.soundEnabled, triggerPyroShow]);

  if (!activeMilestone) return null;

  const nextMilestone =
    activeMilestone < 15000 ? 15000 : activeMilestone < 20000 ? 20000 : activeMilestone < 25000 ? 25000 : null;

  return (
    <>
      {/* Night-sky Vignette Behind Real Fireworks */}
      <div
        onClick={dismissMilestone}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'radial-gradient(circle at 50% 45%, rgba(6, 26, 20, 0.72), rgba(2, 10, 7, 0.86))',
          backdropFilter: 'blur(3px)',
          zIndex: 1998,
        }}
      />

      {/* Fullscreen OG Aerial Fireworks Canvas (bursting cleanly from BOTH sides, zero cones!) */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 2006,
        }}
      />

      {/* Center Milestone Congratulations Modal */}
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          zIndex: 2004,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 380,
            borderRadius: 28,
            background: 'linear-gradient(160deg, #124839 0%, #07231b 100%)',
            border: '3px solid #ffd24c',
            boxShadow: '0 0 46px rgba(255, 210, 76, 0.38), 0 24px 50px rgba(0, 0, 0, 0.72)',
            padding: '22px 22px 20px',
            textAlign: 'center',
            color: '#ffffff',
            pointerEvents: 'auto',
            animation: 'popIn 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
            <TrophyEmblem />
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 14px',
              borderRadius: 999,
              background: 'linear-gradient(145deg, #ffe77a, #eab308)',
              color: '#06231b',
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: '0.08em',
            }}
          >
            <Trophy size={13} />
            <span>{formatNumber(activeMilestone, lang)}+ {pick({ en: 'MILESTONE', hi: 'मील का पत्थर', mr: 'टप्पा' }, lang)}</span>
          </div>

          <h2
            style={{
              margin: '12px 0 4px',
              fontSize: 24,
              fontWeight: 900,
              color: '#ffffff',
              lineHeight: 1.18,
            }}
          >
            {pick({ en: 'CONGRATULATIONS!', hi: 'बधाई हो!', mr: 'अभिनंदन!' }, lang)}
          </h2>

          <p
            style={{
              margin: '4px 0 14px',
              fontSize: 14,
              lineHeight: 1.45,
              color: '#d8f6e4',
              fontWeight: 600,
            }}
          >
            {pick(
              {
                en: `${player.nickname || 'Champion'}, your overall Lean Arena score crossed ${formatNumber(activeMilestone, 'en')} points!`,
                hi: `${player.nickname || 'चैंपियन'}, आपका कुल Škoda Lean Arena स्कोर ${formatNumber(activeMilestone, 'hi')} अंक के पार पहुँच गया है!`,
                mr: `${player.nickname || 'चॅम्पियन'}, तुमचा एकूण Škoda Lean Arena स्कोर ${formatNumber(activeMilestone, 'mr')} गुणांच्या पुढे गेला आहे!`,
              },
              lang,
            )}
          </p>

          <div
            style={{
              backgroundColor: 'rgba(6, 25, 19, 0.72)',
              border: '1.5px solid rgba(120, 250, 174, 0.35)',
              borderRadius: 16,
              padding: '10px 14px',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: '#9fc4b2', letterSpacing: '0.08em' }}>
                {pick({ en: 'YOUR OVERALL SCORE', hi: 'आपका कुल स्कोर', mr: 'तुमचा एकूण स्कोर' }, lang)}
              </div>
              <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 900, color: '#78faae' }}>
                {formatNumber(totalScore, lang)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: '#ffd24c' }}>
                {nextMilestone
                  ? pick(
                      {
                        en: `Next: ${formatNumber(nextMilestone, 'en')}`,
                        hi: `अगला लक्ष्य: ${formatNumber(nextMilestone, 'hi')}`,
                        mr: `पुढील टप्पा: ${formatNumber(nextMilestone, 'mr')}`,
                      },
                      lang,
                    )
                  : pick({ en: '25K LEGEND!', hi: '25K चैंपियन!', mr: '25K चॅम्पियन!' }, lang)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => triggerPyroShow()}
              style={{
                flex: 1,
                height: 46,
                borderRadius: 14,
                border: '1.5px solid #78faae',
                backgroundColor: 'rgba(120, 250, 174, 0.14)',
                color: '#78faae',
                fontSize: 13.5,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <RotateCcw size={15} />
              <span>{pick({ en: 'Fire Again', hi: 'फिर फोड़ें', mr: 'पुन्हा फटाके' }, lang)}</span>
            </button>
            <button
              type="button"
              onClick={dismissMilestone}
              style={{
                flex: 1.2,
                height: 46,
                borderRadius: 14,
                border: 'none',
                background: 'linear-gradient(145deg, #9cf7c0, #4fd98c)',
                color: '#06231b',
                fontSize: 14.5,
                fontWeight: 900,
                boxShadow: '0 6px 18px rgba(79, 217, 140, 0.45)',
              }}
            >
              {pick({ en: 'Awesome!', hi: 'शानदार!', mr: 'उत्कृष्ट!' }, lang)}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
