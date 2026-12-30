import React from 'react';
import { GameSlug } from '../types';

export const LeanArenaWordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={className}
    style={{
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: 2,
      lineHeight: 1,
    }}
  >
    <img
      src="/art/skoda-vw-hero.png"
      alt="ŠKODA | VOLKSWAGEN"
      draggable={false}
      style={{
        height: 19,
        width: 'auto',
        maxWidth: 'min(176px, 44vw)',
        objectFit: 'contain',
        display: 'block',
      }}
    />
    <span
      style={{
        fontSize: 10.5,
        fontWeight: 900,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        color: '#ffffff',
      }}
    >
      LEAN <span style={{ color: '#78faae' }}>ARENA</span>
    </span>
  </div>
);

/** Verbatim LEAN METODY gear+brain symbol from /brand/favicon.svg */
export const BrainGearSymbol: React.FC<{ color?: string; className?: string }> = ({
  color = 'currentColor',
  className = '',
}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="86.75 89.5 110 110" className={className} fill={color}>
    <path d="M126.3,97.7l-.9.2-1.8,7.7c-1.3.5-2.7,1-4,1.6l-6.7-4.3-.8.5c-6.3,3.8-11.6,9.1-15.5,15.3l-.5.8,4.2,6.8c-.7,1.4-1.2,2.7-1.7,4l-7.8,1.7-.2.9c-.3,1-.5,2.1-.7,3.2-.4,2.5-.7,5.1-.7,7.7,0,3.7.4,7.4,1.2,10.9l.2.9,7.7,1.8c.5,1.4,1,2.7,1.7,4l-4.3,6.7.5.8c3.7,6.2,9,11.6,15.3,15.6l.8.5,6.8-4.2c1.3.6,2.7,1.2,4,1.7l1.7,7.8.9.2c3.5.9,7.2,1.3,10.9,1.4h1.5s.2-25.3.2-25.3v-1.5c0,0-1.5,0-1.5,0-7.9,0-14.9-4.5-18.5-11.5-1.5-3-2.2-6.2-2.2-9.5,0-5.6,2.2-10.8,6.2-14.7,4-3.9,9.2-6,14.8-6h1.5s.2-26.8.2-26.8h-1.5c-3.7,0-7.4.4-10.9,1.2ZM135.7,120.4c-5.8.3-11.3,2.7-15.5,6.8-4.5,4.5-7,10.4-7.1,16.8,0,3.8.8,7.4,2.5,10.8,3.8,7.6,11.2,12.5,19.7,13.1l-.2,21c-2.7-.1-5.3-.4-7.9-1l-1.7-7.6-.8-.3c-1.7-.6-3.4-1.3-5.1-2.2l-.7-.4-6.6,4.1c-5.3-3.5-9.8-8.1-13.1-13.3l4.2-6.5-.4-.7c-.8-1.7-1.6-3.5-2.1-5.2l-.3-.8-7.6-1.8c-.6-3-.9-6.2-.9-9.3,0-2.4.2-4.8.6-7.2.1-.7.3-1.5.4-2.1l7.6-1.7.3-.8c.6-1.7,1.3-3.4,2.2-5.2l.4-.7-4.1-6.6c3.4-5.2,8-9.7,13.3-13.1l6.5,4.2.7-.4c1.7-.8,3.5-1.6,5.2-2.1l.8-.3,1.8-7.5c2.6-.5,5.3-.8,8-.9l-.2,20.9Z" />
    <path d="M194.2,151.5c.4-4.6-1.4-7.6-3-9.4v-1.4c.6-1.9,1.1-4.9.4-7.3-.8-2.9-2.5-4.8-3.4-5.7l-.6-1.2c.1-2-.3-5.1-1.7-7.8-1.5-2.9-4.2-4.4-5.8-5.1l-.4-.5c-.2-2-.8-5.3-2.9-7.8-2.8-3.2-5.8-4.1-7.5-4.4l-1-.3c-.7-1.1-2.4-3.4-5.4-4.8-2.9-1.3-5.8-1.2-7.6-.7h-1.3c-1.5-.6-3.3-.6-5,0-1.7.6-3.1,1.7-3.8,3.2v.3c-.1,0-.3,87.9-.3,87.9v.3s.1.3.1.3c.9,2.1,2.7,6.1,8.7,6.8s.8,0,1.2,0c3.7,0,7.1-2.1,8.9-3.5l.9-.3c.1,0,.2,0,.3,0,2.3.5,6.7,1.4,11-2.1,3.4-2.7,5-6,5.9-8.5l.7-.7c2.4-1,7.5-3.6,8.8-8.2,1.2-4,1-7.5-.7-10.4v-.5c1.8-1.8,3.2-5.2,3.4-8.4ZM188.5,158l-.2.2-5-.3-1.1-8-7.3-.2v2.9c0,0,4.7.1,4.7.1l.9,6.5-1.1,5-7.2.4v2.9c.1,0,9.6-.5,9.6-.5l1.3-6.2,4.6.3v.2c1.6,2.2,1.8,5,.8,8.5-1,3.6-5.7,5.7-7.3,6.4l-3.8-3.7-2.1,2.1,3.7,3.6h0c-.7,2.2-2.1,5.1-5,7.5-3.3,2.6-6.3,2-8.6,1.5-.2,0-.3,0-.4,0l-1.5-4.2,6.1-5.9-3.2-8.7-2.8,1,2.5,6.9-4.9,4.7-7.8-1.6-.6,2.9,7.8,1.6,1.4,4h0c-1.3,1.1-4.7,3.5-8.2,3.1-4.1-.5-5.3-2.8-6.2-4.8v-27.5s7-2.2,7-2.2l-.9-2.8-6.1,2v-26.6s5.3-.4,5.3-.4l-.2-2.9-5,.4v-26.7c.4-.6,1.1-1.1,1.9-1.4,1.1-.4,2.2-.3,3.1.1h.3c0,.1.4,4.9.4,4.9l-3.6,7.3,2.6,1.3,4-8-.4-5.5c1.1-.3,3.3-.4,5.5.6,2.9,1.3,4.2,3.7,4.3,4v.3c.1,0-2.7,4.6-2.7,4.6l4.8,4.7-3.4,4.9,2.4,1.7,4.9-7-4.9-4.8,1.9-3.1c1.2.2,3.5,1,5.6,3.4,1.9,2.2,2.2,5.3,2.3,6.6v.3s-3.7,2.9-3.7,2.9l1.8,2.3,3.8-3h0c1.2.4,3.4,1.5,4.6,3.8,1.3,2.4,1.5,5.2,1.4,6.5v.3s-3.4,1.3-3.4,1.3l-7.2-3.3-7.8,5.8,1.8,2.4,6.4-4.8,6.8,3.1,4.8-1.9h0c.5.5,2.1,2.1,2.8,4.5.5,1.9,0,4.5-.5,5.7l-.2.4h0s-7.1,1.7-7.1,1.7l.7,2.9,6.8-1.6h0c0,.1.3.5.3.5,1.4,1.5,2.9,3.8,2.6,7.6-.2,3-1.6,5.7-2.7,6.8Z" />
    <polygon points="167.4 141.4 157.8 136.1 164.8 124.5 157.4 119.7 160.7 113.6 158.1 112.2 153.5 120.8 160.8 125.4 153.7 137.2 167.6 144.9 175.2 139.1 173.4 136.8 167.4 141.4" />
    <polygon points="162.2 148.6 154 144.3 152.6 146.9 159.7 150.6 161.7 157.7 153.7 163.5 156 172.7 158.9 172 157 164.7 163.9 159.7 174.1 159.9 174.1 156.9 164.6 156.8 162.2 148.6" />
  </svg>
);

export const HeaderBrainGearWatermark: React.FC = () => (
  <div
    aria-hidden="true"
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      opacity: 0.07,
    }}
  >
    <div style={{ position: 'absolute', left: '-28px', top: '-20px', width: 165, height: 165 }}>
      <BrainGearSymbol color="#ffffff" className="w-full h-full" />
    </div>
    <div style={{ position: 'absolute', left: '34%', top: '12%', width: 148, height: 148 }}>
      <BrainGearSymbol color="#ffffff" className="w-full h-full" />
    </div>
    <div style={{ position: 'absolute', right: '-14px', top: '-10px', width: 168, height: 168 }}>
      <BrainGearSymbol color="#ffffff" className="w-full h-full" />
    </div>
  </div>
);

/** Crisp 3D Pixar-shaded vector illustration of the Škoda Car-Robot Mascot ("Transformer") */
export const MascotSvg: React.FC<{
  pose?: 'wave' | 'peace';
  talking?: boolean;
  className?: string;
}> = ({ pose = 'wave', talking = false, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 360 300"
    className={className}
    role="img"
    aria-label="Škoda Lean Bot"
  >
    <defs>
      <radialGradient id="mascotAura" cx="50%" cy="52%" r="48%">
        <stop offset="0%" stopColor="#78faae" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#78faae" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="carPaint3D" cx="35%" cy="22%" r="72%">
        <stop offset="0%" stopColor="#ff9a92" />
        <stop offset="38%" stopColor="#f14e4a" />
        <stop offset="78%" stopColor="#c42422" />
        <stop offset="100%" stopColor="#7e1111" />
      </radialGradient>
      <linearGradient id="carDoor3D" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#ff8880" />
        <stop offset="52%" stopColor="#ea433f" />
        <stop offset="100%" stopColor="#941818" />
      </linearGradient>
      <linearGradient id="glass3D" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#5d94b3" />
        <stop offset="45%" stopColor="#1e4d69" />
        <stop offset="100%" stopColor="#0d2534" />
      </linearGradient>
      <radialGradient id="tire3D" cx="36%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#46697e" />
        <stop offset="55%" stopColor="#193b4f" />
        <stop offset="100%" stopColor="#0a1c28" />
      </radialGradient>
      <radialGradient id="eyeMint3D" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#d2ffea" />
        <stop offset="45%" stopColor="#78faae" />
        <stop offset="100%" stopColor="#1fa65c" />
      </radialGradient>
      <radialGradient id="floorShadow3D" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#02120c" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#02120c" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="180" cy="150" r="138" fill="url(#mascotAura)" />
    <ellipse cx="180" cy="278" rx="88" ry="12" fill="url(#floorShadow3D)" />

    {talking && (
      <g className="robot-signal-wave" stroke="#78faae" fill="none" strokeWidth="4" strokeLinecap="round">
        <path d="M150 48 Q180 28 210 48" />
        <path d="M135 34 Q180 8 225 34" opacity="0.65" />
      </g>
    )}

    {/* Left open gullwing door */}
    <g>
      <path d="M98 118 L34 64 C28 58 29 48 36 44 L86 24 C94 21 103 24 108 31 L142 84 Z" fill="url(#carDoor3D)" stroke="#881919" strokeWidth="3" />
      <path d="M52 58 L84 39 L126 79 L95 102 Z" fill="url(#glass3D)" />
      <line x1="72" y1="48" x2="96" y2="85" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
      <line x1="86" y1="43" x2="108" y2="78" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
    </g>

    {/* Right open gullwing door */}
    <g>
      <path d="M262 118 L326 64 C332 58 331 48 324 44 L274 24 C266 21 257 24 252 31 L218 84 Z" fill="url(#carDoor3D)" stroke="#881919" strokeWidth="3" />
      <path d="M308 58 L276 39 L234 79 L265 102 Z" fill="url(#glass3D)" />
      <line x1="288" y1="48" x2="264" y2="85" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
      <line x1="274" y1="43" x2="252" y2="78" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
    </g>

    {/* Left robot arm & 3D tire forearm */}
    <g>
      <rect x="64" y="138" width="44" height="22" rx="9" transform="rotate(-18 86 149)" fill="url(#tire3D)" />
      <ellipse cx="64" cy="176" rx="18" ry="28" transform="rotate(-12 64 176)" fill="url(#tire3D)" stroke="#5b89a3" strokeWidth="3" />
      <path d="M58 178 L72 204 L96 196 L84 170 Z" fill="url(#carPaint3D)" />
      {pose === 'peace' ? (
        <g transform="translate(36, 118)">
          <circle cx="24" cy="36" r="14" fill="url(#carPaint3D)" />
          <rect x="14" y="6" width="8" height="24" rx="4" transform="rotate(-14 18 18)" fill="url(#carPaint3D)" />
          <rect x="26" y="6" width="8" height="24" rx="4" transform="rotate(14 30 18)" fill="url(#carPaint3D)" />
        </g>
      ) : null}
    </g>

    {/* Right robot arm waving */}
    <g>
      <rect x="252" y="136" width="46" height="20" rx="8" transform="rotate(-24 275 146)" fill="url(#tire3D)" />
      <ellipse cx="294" cy="138" rx="15" ry="24" transform="rotate(24 294 138)" fill="url(#tire3D)" stroke="#5b89a3" strokeWidth="3" />
      <path d="M278 134 L304 106 L320 118 L296 148 Z" fill="url(#carPaint3D)" />
      <g transform="translate(298, 72)">
        <circle cx="22" cy="30" r="14" fill="url(#carPaint3D)" />
        <rect x="6" y="10" width="6" height="18" rx="3" transform="rotate(-22 9 19)" fill="url(#carPaint3D)" />
        <rect x="14" y="4" width="6" height="20" rx="3" transform="rotate(-8 17 14)" fill="url(#carPaint3D)" />
        <rect x="22" y="4" width="6" height="20" rx="3" transform="rotate(8 25 14)" fill="url(#carPaint3D)" />
        <rect x="30" y="9" width="6" height="18" rx="3" transform="rotate(22 33 18)" fill="url(#carPaint3D)" />
      </g>
    </g>

    {/* Waist & 3D Robot Legs */}
    <path d="M134 186 H226 L218 206 H142 Z" fill="url(#tire3D)" />
    <rect x="146" y="202" width="26" height="18" rx="4" fill="#37647e" />
    <rect x="188" y="202" width="26" height="18" rx="4" fill="#37647e" />
    <path d="M132 216 L158 216 L152 268 L118 268 Z" fill="#b32424" />
    <path d="M114 264 C114 252 152 252 152 266 L152 278 C152 284 114 284 114 276 Z" fill="url(#carPaint3D)" />
    <path d="M126 232 L114 226 L124 242 Z" fill="#f15252" />
    <path d="M122 246 L110 242 L120 256 Z" fill="#f15252" />
    <path d="M202 216 L228 216 L242 268 L208 268 Z" fill="#b32424" />
    <path d="M208 266 C208 252 246 252 246 264 L246 276 C246 284 208 284 208 278 Z" fill="url(#carPaint3D)" />
    <path d="M234 232 L246 226 L236 242 Z" fill="#f15252" />
    <path d="M238 246 L250 242 L240 256 Z" fill="#f15252" />

    {/* Main 3D Metallic Car-Body Chest / Face */}
    <path d="M126 76 L234 76 L248 108 L260 124 L252 174 C248 186 234 192 218 192 H142 C126 192 112 186 108 174 L100 124 L112 108 Z" fill="url(#carPaint3D)" stroke="#8e1b1b" strokeWidth="2.2" />
    <path d="M134 78 L226 78 L236 104 L124 104 Z" fill="url(#glass3D)" />
    <path d="M140 81 L176 81 L164 101 L130 101 Z" fill="#ffffff" opacity="0.22" />
    <path d="M126 106 L234 106 L248 124 L112 124 Z" fill="#d33131" opacity="0.65" />
    <path d="M132 109 H228" stroke="#ffffff" strokeWidth="2" opacity="0.35" strokeLinecap="round" />
    <text x="180" y="121" textAnchor="middle" fill="#ffe6e6" fontSize="9" fontWeight="800" letterSpacing="1.6">SKODA</text>

    {/* Green 3D glowing headlights (eyes with white catchlights) */}
    <polygon points="108,130 144,136 140,152 109,148" fill="#133245" />
    <polygon points="113,134 139,138 136,149 114,145" fill="url(#eyeMint3D)" />
    <circle cx="122" cy="139" r="2.6" fill="#ffffff" opacity="0.9" />
    <polygon points="252,130 216,136 220,152 251,148" fill="#133245" />
    <polygon points="247,134 221,138 224,149 246,145" fill="url(#eyeMint3D)" />
    <circle cx="238" cy="139" r="2.6" fill="#ffffff" opacity="0.9" />

    {/* Grille / 3D Smile */}
    <path d="M148 158 Q180 174 212 158 L206 175 Q180 185 154 175 Z" fill="#112b3c" />
    <path
      className={talking ? 'robot-mouth-talking' : undefined}
      d="M153 160 Q180 172 207 160 Q196 174 180 175 Q164 174 153 160 Z"
      fill={talking ? '#78faae' : '#ffffff'}
    />
  </svg>
);

/** Static backup of PixarRobotAvatar (preserved for instant revert if requested) */
export const StaticPixarRobotAvatar: React.FC<{
  size?: number | string;
  talking?: boolean;
  className?: string;
  ringColor?: string;
}> = ({ size = 160, talking = false, className = '', ringColor = '#78faae' }) => (
  <div
    className={className}
    style={{
      width: size,
      height: size,
      borderRadius: '999px',
      backgroundColor: '#ffffff',
      border: `3.5px solid ${ringColor}`,
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: talking
        ? '0 0 0 6px rgba(120, 250, 174, 0.35), 0 12px 26px rgba(0,0,0,0.45)'
        : '0 10px 24px rgba(0,0,0,0.38)',
      transform: talking ? 'scale(1.04)' : 'scale(1)',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      flexShrink: 0,
    }}
  >
    <img
      src="/art/robot-mascot-3d.jpg"
      alt="Škoda Lean Bot"
      draggable={false}
      style={{
        width: '104%',
        height: '104%',
        objectFit: 'cover',
        objectPosition: 'center 30%',
      }}
    />
  </div>
);

export type RobotMood =
  | 'idle'
  | 'greet'
  | 'celebrate'
  | 'warn'
  | 'curious'
  | 'steer'
  | 'work'
  | 'proud';

export function inferRobotMood(text?: string | null, talking = false): RobotMood {
  const s = (text || '').trim();
  if (!s) return talking ? 'work' : 'idle';

  // 0. True conversational openings ("Hey buddy!", "Namaste!") stay authentic greet
  if (/^(hey\b|hello\b|hi\b|namaste\b|namaskar\b|नमस्ते|नमस्कार)/i.test(s)) {
    return 'greet';
  }

  // 1. Celebrations, wins, milestones, praise, completions
  if (
    /\b(congrats|congratulations|milestone|crossed|bravo|awesome|perfect|great job|excellent|super|promoted|equipped|launching|unlocked|solved|won|winner|champion|finish line|shabash|wah|kamaal|badhai|bhari|mast|zabardast|100%|zero waste|well done)\b|बधाई|शाबाश|कमाल|शाब्बास|अभिनंदन|उत्कृष्ट/i.test(
      s,
    )
  ) {
    return 'celebrate';
  }

  // 2. Alerts, hazards, errors, collisions, clutter/trash urgency
  if (
    /\b(wrong|oops|ouch|crash|collision|hazard|dim|noise|heat|too slow|delayed|out of hearts|remaining|hearts|missed|damage|careful|beware|danger|alert|mistake|blocked|overflow|stuck|clutter|non-tools|irrelevant|trash|dustbin|dodge|watch out|galat|chook|bachke|bacho|dhakka|nuksan|fail|retry|avoid|stop)\b|गलत|धोका|सावधान|चूक|टक्कर|अंधेरा|शोर|गर्मी|कचरा|अनावश्यक|बेकार|देर हो गई/i.test(
      s,
    )
  ) {
    return 'warn';
  }

  // 3. Questions, searching, radar, spotting, wondering
  if (
    /\?|\b(find|spot|locate|radar|compass|which|why|how|guess|wonder|mystery|kya|kaise|kyu|kaun|kaunsa|kasa|kay|khojein|shodha)\b|क्या|कैसे|क्यों|काय|कसे|खोजें|शोधा/i.test(
      s,
    )
  ) {
    return 'curious';
  }

  // 4. Driving, steering, trains, tracks, junctions, lanes, roadside team delivery
  if (
    /\b(drive|steer|lane|road|roadside|train|track|junction|traffic|lights|switch|intersection|curb|beside|mod|gaadi|raste|patari|सिग्नल)\b|गाड़ी|सड़क|बाएँ|दाएँ|ट्रेन|ट्रैक|रस्त्या|गाडी/i.test(
      s,
    )
  ) {
    return 'steer';
  }

  // 5. Pride, creator, Skoda heritage, tips, readiness
  if (
    /\b(rajveer|khanvilkar|psi|pro tip|production system|always ready|created by|master|waiting|play)\b|निर्मित|निर्मिती/i.test(
      s,
    )
  ) {
    return 'proud';
  }

  // 6. Hands-on factory actions, dragging, balancing, tools, tasks, sorting
  if (
    /\b(drag|drop|shadow|slot|gripper|robot|needs|assembling|return|hold|valve|fill|barrel|balance|tray|crane|pull|chair|monitor|stretch|clear|tap|swipe|takt|belt|conveyor|bin|put|pick|collect|adjust|lock|enter your nickname|choose)\b|ड्रैग|डालें|रखें|दबाएं|खींचें|भरें|संतुलित|स्ट्रेच|रोबोट|टैप|स्वाइप|उचला|ओढा|ठेवा|टाका|दाबा|निवडा/i.test(
      s,
    )
  ) {
    return 'work';
  }

  return talking ? 'work' : 'proud';
}

function hashSentenceVariant(text?: string | null): 0 | 1 | 2 {
  if (!text) return 0;
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) >>> 0;
  }
  return (h % 3) as 0 | 1 | 2;
}

/** Animated Articulated 3D Transformer Car-Robot Avatar built from real 3D mascot layers */
export const PixarRobotAvatar: React.FC<{
  size?: number | string;
  talking?: boolean;
  className?: string;
  ringColor?: string;
  mood?: 'auto' | RobotMood;
  message?: string | null;
}> = ({ size = 160, talking = false, className = '', ringColor = '#78faae', mood = 'auto', message }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const resolvedMood: RobotMood = mood !== 'auto' ? mood : inferRobotMood(message, talking);
  const variant = hashSentenceVariant(message);

  let pose = 'idle';
  if (talking) {
    if (resolvedMood === 'greet') {
      pose = variant === 1 ? 'greet1' : 'greet0';
    } else if (resolvedMood === 'celebrate') {
      pose = variant === 1 ? 'celebrate1' : 'celebrate0';
    } else if (resolvedMood === 'warn') {
      pose = 'warn';
    } else if (resolvedMood === 'curious') {
      pose = variant === 1 ? 'curious1' : 'curious0';
    } else if (resolvedMood === 'steer') {
      pose = variant === 1 ? 'steer1' : 'steer0';
    } else if (resolvedMood === 'proud') {
      pose = 'proud';
    } else {
      pose = variant === 0 ? 'work0' : variant === 1 ? 'work1' : 'work2';
    }
  }

  const haloColor =
    resolvedMood === 'warn'
      ? 'rgba(255, 107, 74, 0.5)'
      : resolvedMood === 'celebrate'
        ? 'rgba(246, 177, 67, 0.54)'
        : resolvedMood === 'steer'
          ? 'rgba(56, 189, 248, 0.44)'
          : 'rgba(120, 250, 174, 0.44)';

  const vocalGradId = `talkVocalGlow-${uid}`;
  const warnVocalGradId = `warnVocalGlow-${uid}`;
  const mintBeamId = `headlightMint-${uid}`;
  const warnBeamId = `headlightWarn-${uid}`;
  const goldBeamId = `headlightGold-${uid}`;
  const chinPlateId = `chinPlate-${uid}`;

  const activeBeamUrl =
    resolvedMood === 'warn'
      ? `url(#${warnBeamId})`
      : resolvedMood === 'celebrate'
        ? `url(#${goldBeamId})`
        : `url(#${mintBeamId})`;

  const hideHappySmile =
    resolvedMood === 'warn' ||
    resolvedMood === 'curious' ||
    resolvedMood === 'steer' ||
    resolvedMood === 'work' ||
    !talking;

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: '999px',
        background:
          resolvedMood === 'warn'
            ? 'radial-gradient(circle at 50% 34%, #fff8f6 0%, #fde6df 65%, #f5c3b5 100%)'
            : resolvedMood === 'celebrate'
              ? 'radial-gradient(circle at 50% 34%, #ffffff 0%, #eefce5 62%, #d4f4be 100%)'
              : 'radial-gradient(circle at 50% 34%, #ffffff 0%, #defaec 65%, #aeeed0 100%)',
        border: ringColor === 'transparent' ? 'none' : `3.5px solid ${ringColor}`,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: talking
          ? `0 0 0 6px ${haloColor}, 0 12px 28px rgba(0,0,0,0.45)`
          : '0 10px 24px rgba(0,0,0,0.38)',
        transform: talking
          ? resolvedMood === 'celebrate'
            ? 'scale(1.06)'
            : 'scale(1.04)'
          : 'scale(1)',
        transition: 'transform 0.22s ease, box-shadow 0.22s ease, background 0.25s ease',
        flexShrink: 0,
      }}
    >
      <svg
        viewBox="108 76 798 760"
        style={{ width: '102%', height: '102%', display: 'block' }}
        role="img"
        aria-label="Škoda Transformer Bot"
      >
        <defs>
          <radialGradient id={vocalGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#78faae" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#27c06d" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#27c06d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={warnVocalGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffb39e" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#e2231a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#e2231a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={mintBeamId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#78faae" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#78faae" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={warnBeamId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4ee" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#ff6b4a" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#ff6b4a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={goldBeamId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="55%" stopColor="#f6b143" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#f6b143" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={chinPlateId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a0a7ab" />
            <stop offset="50%" stopColor="#858b8f" />
            <stop offset="100%" stopColor="#6f7579" />
          </linearGradient>
        </defs>

        {/* Main Breathing Torso Coordinate Container */}
        <g
          className={`bot-torso-${pose}`}
          style={{ transformBox: 'view-box', transformOrigin: '512px 580px' }}
        >
          {/* 1. Back Gullwing Car Door Wings */}
          <g
            className={`bot-door-l-${pose}`}
            style={{ transformBox: 'view-box', transformOrigin: '412px 298px' }}
          >
            <image href="/art/bot-rig/door-l.png" x="0" y="0" width="1024" height="1024" />
          </g>
          <g
            className={`bot-door-r-${pose}`}
            style={{ transformBox: 'view-box', transformOrigin: '642px 296px' }}
          >
            <image href="/art/bot-rig/door-r.png" x="0" y="0" width="1024" height="1024" />
          </g>

          {/* 2. Articulated Left Mechanical Arm (shoulder pivot inside hood socket) */}
          <g
            className={`bot-arm-l-${pose}`}
            style={{ transformBox: 'view-box', transformOrigin: '348px 386px' }}
          >
            <image href="/art/bot-rig/arm-l.png" x="0" y="0" width="1024" height="1024" />
          </g>

          {/* 3. Articulated Right Mechanical Arm */}
          <g
            className={`bot-arm-r-${pose}`}
            style={{ transformBox: 'view-box', transformOrigin: '674px 368px' }}
          >
            <image href="/art/bot-rig/arm-r.png" x="0" y="0" width="1024" height="1024" />
          </g>

          {/* 4. Glossy Red Supercar Hood Chest, Waist & Legs */}
          <image href="/art/bot-rig/body.png" x="0" y="0" width="1024" height="1024" />

          {/* Dynamic Mood Headlight Flares when active */}
          {talking && (
            <g>
              <circle cx="384" cy="410" r={resolvedMood === 'celebrate' ? 42 : 34} fill={activeBeamUrl} />
              <circle cx="576" cy="402" r={resolvedMood === 'celebrate' ? 42 : 34} fill={activeBeamUrl} />
            </g>
          )}

          {/* 5. Articulated Helmet Head + Emotion Eyes + Brows + Dynamic Metallic Mouth Faceplate */}
          <g
            className={`bot-head-${pose}`}
            style={{ transformBox: 'view-box', transformOrigin: '528px 282px' }}
          >
            <image href="/art/bot-rig/head.png" x="0" y="0" width="1024" height="1024" />

            {/* Happy ^ ^ Glowing Optic Arcs on Celebrate (exact eye centers: 496,200 and 573,198) */}
            {resolvedMood === 'celebrate' && (
              <g>
                <rect x="472" y="177" width="48" height="44" rx="16" fill="#0d221c" />
                <rect x="549" y="177" width="48" height="44" rx="16" fill="#0d221c" />
                <path
                  d="M478 208 Q496 184 514 208"
                  fill="none"
                  stroke="#78faae"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M555 206 Q573 182 591 206"
                  fill="none"
                  stroke="#78faae"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Smooth natural robotic eyelid blink when eyes are open */}
            {resolvedMood !== 'celebrate' && (
              <>
                <rect
                  className="bot-eyelid"
                  x="472"
                  y="179"
                  width="46"
                  height="42"
                  rx="16"
                  fill="#8c1618"
                  style={{ transformBox: 'view-box', transformOrigin: '495px 179px' }}
                />
                <rect
                  className="bot-eyelid"
                  x="551"
                  y="178"
                  width="46"
                  height="42"
                  rx="16"
                  fill="#8c1618"
                  style={{ transformBox: 'view-box', transformOrigin: '574px 178px' }}
                />
              </>
            )}

            {/* Warn Expression: Amber Eye Sheen + Stern Crimson V-Shaped Brow Armor Plates */}
            {resolvedMood === 'warn' && (
              <g>
                <rect x="474" y="180" width="42" height="39" rx="14" fill="#ff6b4a" opacity="0.38" />
                <rect x="553" y="179" width="42" height="39" rx="14" fill="#ff6b4a" opacity="0.38" />
                <polygon points="468,172 522,193 519,203 466,186" fill="#6b0f12" stroke="#3a0709" strokeWidth="2" />
                <polygon points="602,172 548,193 551,203 604,186" fill="#6b0f12" stroke="#3a0709" strokeWidth="2" />
              </g>
            )}

            {/* Curious Expression: Asymmetric Raised Left Brow + Lowered Right Brow */}
            {resolvedMood === 'curious' && (
              <g>
                <path
                  d="M469 175 Q496 161 521 176 L519 183 Q496 170 471 182 Z"
                  fill="#6b0f12"
                  stroke="#3a0709"
                  strokeWidth="1.5"
                />
                <rect x="549" y="179" width="50" height="9" rx="4" fill="#6b0f12" stroke="#3a0709" strokeWidth="1.5" />
              </g>
            )}

            {/* Steer / Work Expression: Focused Tactical Visor Brow Plates */}
            {(resolvedMood === 'steer' || resolvedMood === 'work') && talking && (
              <g opacity="0.92">
                <rect x="471" y="176" width="48" height="8" rx="3.5" fill="#701012" />
                <rect x="550" y="175" width="48" height="8" rx="3.5" fill="#701012" />
              </g>
            )}

            {/* Seamless Brushed-Metallic Chin Faceplate replacing permanent happy teeth for non-greet moods */}
            {hideHappySmile && (
              <g>
                <path
                  d="M481 226 Q529 221 576 226 Q574 268 552 275 Q529 279 506 275 Q484 268 481 226 Z"
                  fill={`url(#${chinPlateId})`}
                  stroke="#494f55"
                  strokeWidth="1.5"
                />
                {!talking ? (
                  /* Calm closed robot mouth seam at rest (or proud smirk) */
                  resolvedMood === 'warn' ? (
                    <path
                      d="M498 254 Q529 240 560 254"
                      fill="none"
                      stroke="#2b2626"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  ) : resolvedMood === 'curious' ? (
                    <ellipse cx="534" cy="249" rx="10" ry="8" fill="#1b2429" stroke="#535c63" strokeWidth="2" />
                  ) : resolvedMood === 'proud' ? (
                    <path
                      d="M498 249 Q531 258 561 240"
                      fill="none"
                      stroke="#202a2e"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M499 246 Q529 257 559 245"
                      fill="none"
                      stroke="#252f34"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  )
                ) : resolvedMood === 'warn' ? (
                  /* Talking Stern Frown Vocal Slot */
                  <g className="bot-talk-jaw" style={{ transformBox: 'view-box', transformOrigin: '529px 248px' }}>
                    <path
                      d="M495 256 Q529 236 563 256 Q550 264 529 257 Q508 264 495 256 Z"
                      fill="#1d181a"
                      stroke="#4b3a3a"
                      strokeWidth="2"
                    />
                    <ellipse cx="529" cy="252" rx="24" ry="5" fill={`url(#${warnVocalGradId})`} />
                  </g>
                ) : resolvedMood === 'curious' ? (
                  /* Talking Inquisitive Rounded 'O' Mouth */
                  <g className="bot-talk-jaw" style={{ transformBox: 'view-box', transformOrigin: '533px 249px' }}>
                    <ellipse cx="533" cy="249" rx="15" ry="12" fill="#182028" stroke="#444c54" strokeWidth="2" />
                    <ellipse cx="533" cy="249" rx="11" ry="8" fill={`url(#${vocalGradId})`} />
                  </g>
                ) : (
                  /* Focused Talking Mechanical Grille (Work / Steer) */
                  <g className="bot-talk-jaw" style={{ transformBox: 'view-box', transformOrigin: '529px 248px' }}>
                    <rect x="494" y="238" width="70" height="20" rx="10" fill="#161f24" stroke="#454e56" strokeWidth="2" />
                    <ellipse cx="529" cy="248" rx="30" ry="7" fill={`url(#${vocalGradId})`} />
                    <line x1="504" y1="248" x2="554" y2="248" stroke="#c8d0d6" strokeWidth="2.5" strokeLinecap="round" opacity="0.72" />
                  </g>
                )}
              </g>
            )}

            {/* Dynamic Vocal Jaw Overlay for Greet, Celebrate, & Proud when talking */}
            {talking && !hideHappySmile && (
              <g className="bot-talk-jaw" style={{ transformBox: 'view-box', transformOrigin: '528px 245px' }}>
                <ellipse cx="528" cy="251" rx="34" ry="11" fill="#182028" />
                <ellipse cx="528" cy="251" rx="28" ry="8" fill={`url(#${vocalGradId})`} />
                <path
                  d={
                    resolvedMood === 'celebrate'
                      ? 'M490 250 Q528 275 566 250 Q556 269 528 270 Q500 269 490 250 Z'
                      : 'M494 252 Q528 271 562 252 Q554 266 528 267 Q502 266 494 252 Z'
                  }
                  fill="#b8c0c8"
                  stroke="#444c54"
                  strokeWidth="2"
                />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};

/** Crisp Škoda wordmark */
export const SkodaWordmark: React.FC<{ color?: string; width?: number }> = ({
  color = '#06231b',
  width = 100,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 210 34"
    width={width}
    height={(width * 34) / 210}
    aria-label="ŠKODA"
    fill={color}
  >
    {/* Caron above S */}
    <polygon points="13,1 21,6 29,1 25,1 21,4 17,1" />
    <text
      x="2"
      y="29"
      fontFamily="var(--font-sans)"
      fontWeight="900"
      fontSize="29"
      letterSpacing="3.5"
    >
      SKODA
    </text>
  </svg>
);

/** Diagonal bright-mint wedge footer used on Onboarding, Join & Onepagers */
export const DiagonalSkodaFooter: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`pointer-events-none select-none w-full overflow-hidden ${className}`}
    style={{ position: 'relative', height: 68, flexShrink: 0 }}
  >
    <svg viewBox="0 0 1440 96" preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block' }}>
      <polygon points="0,96 1440,14 1440,96" fill="#78faae" />
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 12,
        bottom: 11,
        padding: '4px 10px',
        borderRadius: 999,
        backgroundColor: 'rgba(14, 58, 47, 0.9)',
        color: '#ffffff',
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: '0.02em',
        border: '1px solid rgba(120, 250, 174, 0.4)',
      }}
    >
      Created by <span style={{ color: '#78faae', fontWeight: 800 }}>Rajveer Khanvilkar</span> · PSI Dept
    </div>
    <div style={{ position: 'absolute', right: 14, bottom: 11 }}>
      <img
        src="/art/skoda-vw-emerald.png"
        alt="ŠKODA | VOLKSWAGEN"
        draggable={false}
        style={{ height: 19, maxWidth: '42vw', width: 'auto', display: 'block', objectFit: 'contain' }}
      />
    </div>
  </div>
);

/** Author & Department credit footer */
export const CreatedByFooter: React.FC<{ label: string }> = ({ label }) => (
  <footer
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 8,
      paddingTop: 22,
      paddingBottom: 16,
      color: '#5e7068',
    }}
  >
    <img
      src="/art/skoda-vw-emerald.png"
      alt="ŠKODA | VOLKSWAGEN"
      draggable={false}
      style={{ height: 26, maxWidth: '86vw', width: 'auto', display: 'block', objectFit: 'contain', opacity: 0.96 }}
    />
    <p
      style={{
        margin: 0,
        fontSize: 10,
        fontWeight: 800,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color: '#7c8b83',
      }}
    >
      {label}
    </p>
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 16px',
        borderRadius: 999,
        backgroundColor: '#0e3a2f',
        color: '#ffffff',
        fontSize: 12.5,
        fontWeight: 700,
        boxShadow: '0 6px 16px -10px rgba(14, 58, 47, 0.55)',
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '999px',
          backgroundColor: '#78faae',
          flexShrink: 0,
        }}
      />
      <span>Created by Rajveer Khanvilkar</span>
      <span style={{ opacity: 0.45 }}>|</span>
      <span style={{ color: '#78faae', fontWeight: 800 }}>PSI Dept</span>
    </div>
  </footer>
);

/** All 7 exact Škoda rounded-bl-none game icon SVGs */
export const GameCardIcon: React.FC<{
  slug: GameSlug;
  inverted?: boolean;
  className?: string;
}> = ({ slug, inverted = false, className = '' }) => {
  const bg = inverted ? '#ffffff' : '#0e3a2f';
  const fg = inverted ? '#0e3a2f' : '#ffffff';

  if (slug === 'udrzitelnost') {
    return (
      <svg viewBox="52 74.6 179.4 134.3" className={className}>
        <path
          fill={bg}
          d="M93.7,74.6h96c23,0,41.6,18.7,41.6,41.6v51c0,23-18.7,41.6-41.6,41.6H52.1v-92.6c0-23,18.7-41.6,41.6-41.6Z"
        />
        <g fill={fg}>
          <path d="M139.3,187.1h0c-2.7,0-5.4-.3-8-.9l-.9-.2-1.3-5.7c-.8-.3-1.7-.7-2.5-1.1l-4.9,3.1-.8-.5c-4.6-2.8-8.5-6.8-11.3-11.3l-.5-.8,3.1-4.9c-.4-.8-.7-1.7-1-2.5l-5.7-1.3-.2-.9c-.6-2.6-.9-5.3-.9-8,0-2.7.3-5.4.9-8l.2-.9,5.7-1.3c.3-.8.7-1.7,1.1-2.5l-3.1-4.9.5-.8c2.8-4.6,6.8-8.5,11.3-11.3l.8-.5,4.9,3.1c.8-.4,1.7-.7,2.5-1.1l1.3-5.7.9-.2c2.6-.6,5.2-.9,8-.9h0c2.7,0,5.4.3,8,.9l.9.2,1.3,5.7c.8.3,1.7.7,2.5,1.1l4.9-3.1.8.5c4.5,2.8,8.5,6.7,11.3,11.3l.5.8-3.1,4.9c.4.8.7,1.7,1,2.5l5.6,1.3.2.9c.6,2.6.9,5.3.9,8,0,2.7-.3,5.4-.9,8l-.2.9-5.6,1.3c-.3.8-.7,1.7-1.1,2.5l3.1,4.9-.5.8c-2.9,4.6-6.8,8.5-11.4,11.3l-.8.5-4.9-3.1c-.9.4-1.7.8-2.5,1.1l-1.3,5.7-.9.2c-2.6.6-5.2.9-8,.9ZM132.9,183.4c2.1.4,4.2.7,6.4.7h0c2.2,0,4.3-.2,6.4-.6l1.2-5.5.8-.3c1.2-.4,2.4-.9,3.5-1.5l.8-.4.8.4,4,2.5c3.6-2.3,6.7-5.4,9.1-9l-3-4.8.4-.8c.6-1.2,1.1-2.5,1.5-3.7l.3-.8,5.5-1.2c.4-2.1.7-4.2.7-6.4,0-2.2-.2-4.3-.6-6.4l-5.4-1.2-.3-.8c-.4-1.2-.9-2.5-1.5-3.7l-.4-.8,3-4.7c-2.4-3.6-5.5-6.7-9.1-9.1l-4.7,3-.8-.4c-1.2-.6-2.5-1.1-3.7-1.5l-.8-.3-1.2-5.5c-2.1-.4-4.2-.7-6.4-.7h0c-2.2,0-4.3.2-6.4.6l-1.2,5.5-1.2.4c-1.1.4-2.2.9-3.3,1.4l-.8.4-4.7-3c-3.6,2.4-6.7,5.5-9.1,9.1l3,4.7-.4.8c-.6,1.2-1.1,2.5-1.5,3.7l-.3.8-5.5,1.2c-.4,2.1-.7,4.3-.7,6.4,0,2.2.2,4.3.6,6.4l5.5,1.2.3.8c.4,1.2.9,2.5,1.5,3.7l.4.8-3,4.7c2.4,3.6,5.5,6.7,9.1,9.1l4.7-3,.8.4c1.2.6,2.5,1.1,3.7,1.5l.8.3,1.2,5.5ZM139.3,169.7h0c-9.8,0-17.7-8-17.7-17.7,0-8,5.4-15,13.1-17,1.5-.4,3.1-.6,4.7-.6,4.7,0,9.2,1.9,12.5,5.2s5.2,7.8,5.2,12.5c0,6.4-3.5,12.3-9.1,15.4h0c-2.6,1.5-5.6,2.2-8.6,2.2ZM139.3,137.4c-1.3,0-2.6.2-3.8.5-6.4,1.7-10.8,7.5-10.8,14.1,0,8.1,6.6,14.7,14.7,14.7h0c2.5,0,5-.6,7.2-1.9h0c4.6-2.6,7.5-7.5,7.5-12.8,0-3.9-1.5-7.6-4.3-10.4-2.8-2.8-6.5-4.3-10.4-4.3h0Z" />
          <rect x="137.8" y="97.9" width="3" height="21.4" />
          <path d="M163.2,96.4v3c6.5,0,12.6,2.3,17.6,6.6-5,4.3-11.1,6.6-17.6,6.6s-12.7-2.3-17.7-6.6c5-4.3,11.2-6.6,17.7-6.6v-3M163.2,96.4c-8,0-15.9,3.2-22,9.6,6.1,6.4,14.1,9.6,22,9.6s15.9-3.2,22-9.6c-6.1-6.4-14-9.6-22-9.6h0Z" />
        </g>
      </svg>
    );
  }

  if (slug === 'ergonomie') {
    return (
      <svg viewBox="52 74.6 179.4 134.3" className={className}>
        <path
          fill={bg}
          d="M93.7,74.6h96c23,0,41.6,18.7,41.6,41.6v51c0,23-18.7,41.7-41.7,41.7H52.1v-92.6c0-23,18.7-41.6,41.6-41.6Z"
        />
        <g fill={fg}>
          <rect x="137.8" y="128.4" width="8.4" height="19.4" />
          <rect x="138.3" y="118.6" width="7.3" height="7.3" rx="3.7" ry="3.7" />
          <rect x="148.5" y="123.2" width="15.9" height="2.9" transform="translate(-40.2 87.9) rotate(-28)" />
          <rect x="150" y="150" width="2.9" height="20.2" transform="translate(-56.2 86.1) rotate(-27)" />
          <rect x="125.6" y="116.7" width="2.9" height="15.9" transform="translate(-42.6 178.4) rotate(-62)" />
          <rect x="121.9" y="158.6" width="20.2" height="2.9" transform="translate(-70.6 205.1) rotate(-63)" />
          <path d="M141.7,107.6c18.8,0,34.1,15.3,34.1,34.1s-15.3,34.1-34.1,34.1-34.1-15.3-34.1-34.1,15.3-34.1,34.1-34.1M141.7,104.7c-20.5,0-37.1,16.6-37.1,37.1s16.6,37.1,37.1,37.1,37.1-16.6,37.1-37.1-16.6-37.1-37.1-37.1h0Z" />
          <path d="M141.7,196.8h0c-4.3,0-8.5-.5-12.6-1.5l-.9-.2-2-9c-1.6-.6-3.3-1.3-4.9-2.1l-7.8,4.9-.8-.5c-7.2-4.5-13.4-10.6-17.8-17.9l-.5-.8,4.9-7.8c-.8-1.6-1.5-3.2-2-4.9l-9-2-.2-.9c-1-4.1-1.5-8.4-1.5-12.6,0-4.3.5-8.5,1.5-12.6l.2-.9,9-2c.6-1.6,1.3-3.3,2-4.9l-4.9-7.8.5-.8c4.5-7.2,10.6-13.4,17.9-17.8l.8-.5,7.8,4.9c1.6-.8,3.3-1.5,4.9-2l2.1-9,.9-.2c4-1,8.3-1.5,12.5-1.5h0c4.3,0,8.5.5,12.6,1.5l.9.2,2,9c1.6.6,3.3,1.3,4.9,2.1l7.8-4.9.8.5c7.1,4.4,13.3,10.6,17.8,17.8l.5.8-5,7.8c.8,1.6,1.5,3.3,2,4.9l9,2.1.2.9c1,4.1,1.5,8.3,1.5,12.6,0,4.3-.5,8.5-1.5,12.6l-.2.9-9,2c-.6,1.6-1.3,3.3-2,4.9l5,7.8-.5.8c-4.5,7.3-10.7,13.4-17.9,17.8l-.8.5-7.8-4.9c-1.6.8-3.3,1.5-4.9,2l-2,9-.9.2c-4,1-8.3,1.5-12.5,1.5ZM130.7,192.7c3.6.8,7.3,1.2,11,1.2h0c3.7,0,7.4-.4,10.9-1.2l2-8.8.8-.3c1.9-.6,3.9-1.4,5.8-2.4l1-.5,7.6,4.8c6.2-3.9,11.6-9.3,15.7-15.6l-4.8-7.7.4-.7c1-2,1.9-4,2.5-6l.3-.8,8.8-2c.8-3.6,1.2-7.3,1.2-11,0-3.7-.4-7.4-1.2-11l-8.8-2-.3-.8c-.7-2-1.5-4-2.5-6l-.4-.7,4.9-7.7c-4.1-6.3-9.4-11.7-15.6-15.6l-7.6,4.8-.7-.4c-2-1-4-1.9-6-2.5l-.8-.3-2-8.8c-3.6-.8-7.3-1.2-11-1.2h0c-3.7,0-7.4.4-10.9,1.2l-2,8.8-1.4.5c-1.8.6-3.7,1.4-5.5,2.3l-.7.4-7.6-4.8c-6.2,4-11.6,9.4-15.6,15.6l4.8,7.6-.4.7c-1,2-1.9,4-2.5,6l-.3.8-8.8,2c-.8,3.6-1.2,7.3-1.2,11s.4,7.4,1.2,11.1l8.8,2,.3.8c.7,2,1.5,4,2.5,6l.4.7-4.8,7.6c4,6.2,9.4,11.6,15.6,15.6l7.6-4.8.7.4c2,1,4,1.9,6,2.5l.8.3,2,8.8Z" />
        </g>
      </svg>
    );
  }

  if (slug === 'standardizace') {
    return (
      <svg viewBox="52 74.6 179.4 134.3" className={className}>
        <path
          fill={bg}
          d="M189.75,208.86H52.06v-92.61c0-23,18.65-41.65,41.65-41.65h96.04c23,0,41.65,18.65,41.65,41.65v50.96c0,23-18.65,41.65-41.65,41.65Z"
        />
        <path
          fill={fg}
          d="M131.02,97.11l3.34,5.58c.02,2.34,0,9.9-.04,15.83-6.11,1.56-11.42,5.18-15.15,10.37-4.21,5.86-5.89,13-4.73,20.09.1.64.22,1.28.37,1.92-5.29,2.89-11.72,6.37-13.65,7.33l-6.79-.41c-1.02-3.62-1.61-7.31-1.77-11.03l6.75-2.55,1.8-.68.14-1.91c.23-3.12.84-6.25,1.81-9.28l.59-1.84-1.43-1.3-5.29-4.81c1.55-3.4,3.48-6.6,5.77-9.57l6.87,2.39,1.8.62,1.33-1.36c2.11-2.15,4.51-4.08,7.13-5.73l1.64-1.03-.26-1.92-.97-7.07c3.41-1.63,7.01-2.85,10.73-3.65M153.18,97.57c3.72.94,7.29,2.31,10.67,4.11l-1.16,7.14-.3,1.87,1.56,1.08c2.36,1.63,4.55,3.53,6.5,5.63l1.29,1.4,1.82-.58,6.89-2.19c1.11,1.52,2.15,3.14,3.11,4.85.96,1.7,1.8,3.44,2.51,5.17l-5.46,4.7-1.45,1.25.52,1.84c.78,2.73,1.25,5.59,1.41,8.49l.11,1.89,1.75.72,6.71,2.76c-.24,3.81-.93,7.58-2.07,11.23l-6.42.09c-1.99-1.08-8.69-4.9-13.88-7.87.88-3.52,1.04-7.23.44-10.86-1.65-10.09-8.72-18.23-18.29-21.32.11-5.98.26-13.66.33-16.02l3.4-5.39M122.3,164.05c5.02,4.87,11.73,7.63,18.76,7.63,1.46,0,2.93-.12,4.38-.36,5.37-.88,10.33-3.37,14.23-7.07l13.77,8.16,3,5.69c-2.6,2.76-5.52,5.18-8.71,7.23l-5.54-4.51-1.5-1.22-1.73.86c-2.77,1.38-5.67,2.43-8.6,3.11l-1.85.43-.4,1.86-1.54,7.12c-1.77.2-3.56.3-5.35.3-1.94,0-3.9-.12-5.84-.36l-1.34-7.02-.36-1.9-1.88-.45c-3.09-.74-6.07-1.85-8.84-3.29l-1.7-.88-1.52,1.17-5.71,4.42c-3.09-2.06-5.92-4.49-8.47-7.24l3.17-5.88c1.96-1.18,8.51-4.91,13.59-7.79M132.52,93.77c-5.28.9-10.51,2.62-15.49,5.27l1.25,9.19c-2.84,1.78-5.41,3.85-7.68,6.17l-8.87-3.08c-3.53,4.19-6.35,8.88-8.36,13.88l6.87,6.25c-1.04,3.24-1.71,6.59-1.95,9.99l-8.73,3.29c0,5.35.84,10.72,2.55,15.96l9.57.58s0,0,.01,0c.51,0,16.67-8.89,16.67-8.89-.43-1.24-.75-2.52-.95-3.85-2.14-13.07,6.73-25.42,19.81-27.55.04,0,.06-.01.1-.01,0,0,.09-19.13.03-19.13l-4.82-8.06h0ZM151.78,94.17l-4.96,7.86h0c-.07,0-.42,19.23-.42,19.23,9.25,2.09,16.75,9.61,18.37,19.53.68,4.11.26,8.16-1.04,11.79,0,0,16.49,9.47,16.75,9.47h0l9.27-.13c1.85-5.17,2.87-10.65,2.98-16.18l-8.65-3.55c-.17-3.06-.67-6.14-1.52-9.14l7.07-6.07c-.92-2.57-2.08-5.07-3.46-7.53s-2.92-4.75-4.63-6.88l-8.89,2.82c-2.13-2.31-4.48-4.33-7-6.07l1.49-9.21c-4.77-2.81-9.98-4.81-15.37-5.92h0ZM122.87,160.28s-16.53,9.35-16.44,9.46l-4.53,8.4c3.57,4.2,7.71,7.71,12.27,10.48l7.38-5.71c3.03,1.57,6.22,2.75,9.52,3.54l1.74,9.12c2.76.46,5.56.69,8.38.69,2.61,0,5.23-.2,7.84-.61l1.99-9.17c3.16-.73,6.27-1.85,9.27-3.34l7.19,5.86c4.88-2.84,9.08-6.39,12.59-10.45l-4.37-8.3-16.55-9.81c-3.54,4.07-8.47,6.96-14.2,7.91-1.31.21-2.61.32-3.9.32-7.12,0-13.73-3.19-18.19-8.4h0Z"
        />
      </svg>
    );
  }

  if (slug === 'tym') {
    return (
      <svg viewBox="52 74.6 179.4 134.3" className={className}>
        <path
          fill={bg}
          d="M189.8,208.9H52.1v-92.6c0-23,18.6-41.7,41.7-41.7h96c23,0,41.6,18.6,41.6,41.7v51c0,23-18.6,41.7-41.6,41.7Z"
        />
        <path
          fill={fg}
          d="M183.3,167.3c.3-2.1-.5-4.2-2-5.7l-2.2-2.1c2.4-5.4,3.8-11.4,3.6-17.7,0-3.7-.7-7.3-1.7-10.8l1.2-1.2c2.9-3.1,3.5-7.6,1.7-11.3l8-8.4-17.5-16.7-8.2,8.6c-2.1-.3-4.2.5-5.7,2l-1.6,1.7c-5.4-2.4-11.4-3.7-17.7-3.6-4,0-7.9.8-11.5,2l-1-.9c-3.1-2.9-7.6-3.5-11.3-1.7l-8.4-8-16.7,17.5,8.6,8.2c-.3,2.1.5,4.2,2,5.7l1.9,1.8c-2.3,5.2-3.4,11-3.3,17,0,4,.8,7.9,2,11.5h0l-1.4,1.5c-2.9,3.1-3.5,7.6-1.7,11.3l-8,8.4,17.5,16.7,8.2-8.6c2.1.3,4.2-.5,5.7-2l2.3-2.4c5.2,2.3,11,3.4,17,3.3,3.7,0,7.3-.7,10.7-1.7h0l1.7,1.6c3.1,2.9,7.6,3.5,11.3,1.7l8.4,8,16.7-17.5-8.6-8.2ZM176.9,157.3l-4.1-3.9h0c1.2-3.5,1.8-7.2,1.7-11.1,0-3.8-.8-7.5-2.2-10.8l4.1-4.3.9,1.9c1.5,4,2.4,8.2,2.5,12.7.1,5.5-.9,10.7-2.9,15.5ZM169.3,150.1c-.9-.9-2.2-1.4-3.5-1.3-1.3,0-2.5.6-3.4,1.5-.8.8-1.2,1.8-1.3,2.9-1,.2-2,.6-2.8,1.4-.8.8-1.2,1.8-1.3,2.9-1,.2-2,.6-2.8,1.4-.8.8-1.2,1.8-1.3,2.9-1,.2-2,.6-2.8,1.4-.9.9-1.4,2.2-1.3,3.5,0,1.3.6,2.5,1.5,3.4l1,1c-2.7.9-5.5,1.4-8.5,1.5-3,0-5.8-.3-8.6-1.1l.9-1c.9-1,1.4-2.2,1.3-3.5,0-1.2-.5-2.5-1.5-3.4-.8-.8-1.8-1.2-2.9-1.3-.2-1.1-.6-2-1.4-2.8-.8-.8-1.8-1.2-2.9-1.3-.1-1.1-.6-2-1.4-2.8-.8-.8-1.8-1.2-2.9-1.3-.2-1-.6-2-1.4-2.8-.9-.9-2.2-1.4-3.5-1.3-1.3,0-2.5.6-3.4,1.5l-1,1h0c-.9-2.7-1.4-5.6-1.5-8.6,0-2.9.3-5.8,1-8.5h0l1.1,1c.9.9,2.2,1.4,3.5,1.3,1.3,0,2.5-.6,3.4-1.5.8-.8,1.2-1.8,1.3-2.9,1-.2,2-.6,2.8-1.4.8-.8,1.2-1.8,1.3-2.9,1-.2,2-.6,2.8-1.4.8-.8,1.2-1.8,1.3-2.9,1.1-.2,2-.6,2.8-1.4.9-.9,1.4-2.2,1.3-3.5,0-1.3-.6-2.5-1.5-3.4l-1.2-1.1c2.7-.9,5.7-1.5,8.7-1.5,3,0,5.9.3,8.7,1.1h0l-1.1,1.2c-.9.9-1.4,2.2-1.3,3.5,0,1.3.6,2.5,1.5,3.4.8.8,1.8,1.2,2.9,1.3.1,1.1.6,2,1.4,2.8.8.8,1.8,1.2,2.9,1.3.2,1.1.6,2,1.4,2.8.8.8,1.8,1.2,2.9,1.3.2,1,.6,2,1.4,2.8.9.9,2.2,1.4,3.5,1.3,1.3,0,2.5-.6,3.4-1.5l1.1-1.2c.9,2.7,1.4,5.5,1.5,8.5,0,3-.3,6-1.1,8.7l-1.1-1.1ZM162.6,106c.9-1,2.3-1.4,3.7-1l.8.2,7.3-7.7,13.2,12.6-7.6,7.9.7,1.2c1.7,2.7,1.3,6.2-.8,8.5h-.1c-.7-1.6-1.4-3.2-2.3-4.8l-.4-.9h0c0,0-2.1,2.3-2.1,2.3l-4,4.2-2.2,2.3-2,2.1c-.7.7-2,.8-2.7,0-.5-.5-.7-1.2-.5-1.9l.8-2.7-2.6.9c-.7.2-1.4,0-1.9-.4-.5-.5-.7-1.2-.5-1.9l.8-2.7-2.6.9c-.7.2-1.4,0-1.9-.4-.5-.5-.7-1.2-.5-1.9l.8-2.7-2.6.9c-.7.2-1.4,0-1.9-.4-.4-.3-.6-.8-.6-1.3,0-.5.2-1,.5-1.3l2.1-2.2,2.2-2.3,5-5.2,1.3-1.3h0l1-1.1ZM141.2,105.1c5.5-.1,10.7.9,15.5,2.9l-4.3,4.5c-3.4-1.2-7.1-1.7-11-1.6-3.9,0-7.6.9-11,2.2l-4.3-4.1,4.5-2.1c3.3-1.1,6.9-1.7,10.6-1.8ZM105,122.7c-1-.9-1.4-2.3-1-3.7l.2-.8-7.7-7.3,12.6-13.2,7.9,7.6,1.1-.7c2.7-1.7,6.1-1.4,8.4.8,0,0,0,0,0,0h.1c0,.1-5.8,2.9-5.8,2.9l8.8,8.4,2.1,2c.4.4.6.8.6,1.3,0,.5-.2,1-.5,1.4-.5.5-1.2.7-1.9.5l-2.7-.8.9,2.6c.2.7,0,1.4-.4,1.9s-1.2.7-1.9.5l-2.7-.8.9,2.6c.2.7,0,1.4-.4,1.9s-1.2.7-1.9.5l-2.7-.8.9,2.6c.2.7,0,1.4-.4,1.9-.7.7-2,.8-2.7,0l-2.1-2-2.3-2.2-4.3-4.1-2.2-2.1h0l-1.2-1.2ZM107.1,128.9l4.4,4.2c-1.1,3.4-1.7,7-1.6,10.8,0,3.9.9,7.5,2.2,10.9l-4,4.2c-2.2-4.7-3.5-9.9-3.7-15.3-.1-5.2.8-10.2,2.6-14.8ZM121.7,180.4c-.9,1-2.3,1.4-3.7,1l-.8-.2-7.3,7.7-13.2-12.6,7.6-7.9-.7-1.2c-1.7-2.7-1.3-6.2.8-8.5h.1c0-.1,2.7,5.7,2.7,5.7l.4-.4h0l2-2.1,4-4.2h0s2.2-2.3,2.2-2.3l1.9-2c.7-.7,2-.8,2.7,0,.5.5.7,1.2.5,1.9l-.8,2.7,2.6-.9c.7-.2,1.4,0,1.9.4.5.5.7,1.2.5,1.9l-.8,2.7,2.6-.9c.7-.2,1.4,0,1.9.4.5.5.7,1.2.5,1.9l-.8,2.7,2.6-.9c.7-.2,1.4,0,1.9.4.8.7.8,1.9,0,2.7l-4,4.2-3.7,3.9-2.1,2.2-1.6,1.7ZM143.1,180.4c-5.2.1-10.2-.8-14.8-2.6l3.8-4c3.4,1.1,7.1,1.7,10.9,1.6,3.8,0,7.4-.8,10.8-2.1l4,3.8c-4.5,2-9.4,3.2-14.7,3.4ZM175.2,188.8l-7.9-7.6-1.1.7c-2.7,1.7-6.2,1.3-8.5-.9h-.1c0-.1,5.8-2.9,5.8-2.9l-.6-.5h0l-.8-.8-5.2-5-2.3-2.2-2-1.9c-.4-.3-.6-.8-.6-1.3,0-.5.2-1,.5-1.4.5-.5,1.2-.7,1.9-.5l2.7.8-.9-2.6c-.2-.7,0-1.4.4-1.9s1.2-.7,1.9-.5l2.7.8-.9-2.6c-.2-.7,0-1.4.4-1.9.5-.5,1.2-.7,1.9-.5l2.7.8-.9-2.6c-.2-.7,0-1.4.4-1.9.7-.7,2-.8,2.7,0l2.1,2,2.3,2.2,3.9,3.8,2.2,2.1,1.5,1.5c1,.9,1.4,2.3,1,3.7l-.2.8,7.7,7.3-12.6,13.2Z"
        />
      </svg>
    );
  }

  if (slug === 'vizualizace') {
    return (
      <svg viewBox="52 74.6 179.4 134.3" className={className}>
        <path
          fill={bg}
          d="M189.8,74.6h-96c-23,0-41.6,18.6-41.6,41.7v92.6h137.7c23,0,41.7-18.6,41.7-41.7v-51c0-23-18.6-41.7-41.7-41.7Z"
        />
        <g fill={fg}>
          <path d="M179.5,140.8c-4.8-6.2-11.5-11.4-18.9-14.7-22.1-10-45.3-.1-56.7,14.7l-.7.9.7.9c7.6,9.7,18.5,16.2,30.7,18.1,2.5.4,4.9.6,7.4.6,10.1,0,19.9-3.3,28.1-9.5,3.5-2.7,6.4-5.3,9.4-9.2l.7-.9-.7-.9ZM155.3,127.2c3.1,3.4,4.8,7.7,4.8,12.3,0,10.1-8.2,18.3-18.3,18.3s-18.3-8.2-18.3-18.3,1.7-8.8,4.7-12.2c8.4-2.8,17.8-3.3,27.2-.1ZM107,141.7c4.1-5,9.6-9.3,16-12.3-1.7,3.1-2.6,6.5-2.6,10.1,0,6.7,3.1,12.7,7.9,16.6-8.1-2.5-15.6-7.4-21.3-14.4ZM168.3,149.5c-4.1,3.1-8.7,5.4-13.4,6.8,5-3.9,8.2-10,8.2-16.7s-.9-7.1-2.6-10.2c6.2,3,11.8,7.3,16,12.4-2.5,3.1-5.1,5.4-8.1,7.7Z" />
          <circle cx="141.7" cy="139.1" r="9.7" />
          <path d="M156,180.6l-14.3,14.3-14.3-14.3h28.6M163.3,177.6h-43.1l21.5,21.5,21.5-21.5h0Z" />
          <path d="M141.7,88.6l14.3,14.3h-28.6l14.3-14.3M141.7,84.3l-21.5,21.5h43.1l-21.5-21.5h0Z" />
          <path d="M196,127.4l14.3,14.3-14.3,14.3v-28.6M193,120.2v43.1l21.5-21.5-21.5-21.5h0Z" />
          <path d="M87.4,127.4v28.6l-14.3-14.3,14.3-14.3M90.4,120.2l-21.5,21.5,21.5,21.5v-43.1h0Z" />
        </g>
      </svg>
    );
  }

  if (slug === 'plytvani') {
    return (
      <svg viewBox="52 74.6 179.4 134.3" className={className}>
        <path
          fill={bg}
          d="M189.7,208.8H52v-92.6c0-23,18.6-41.7,41.6-41.7h96c23,0,41.7,18.6,41.7,41.7v51c0,23-18.6,41.6-41.7,41.6Z"
        />
        <g fill={fg}>
          <path d="M170.9,195.3h-53.8l-6.2-81.1h66.1l-6.2,81.1ZM119.8,192.3h48.3l5.7-75.3h-59.8l5.7,75.3Z" />
          <path d="M130.4,187h-2.9c0,.1-1-20.5-1-20.5h0c.9,1.1,2,2.1,3.1,2.9l.8,17.6Z" />
          <path d="M161.7,161.9l-1.2,25.3h-2.9c0-.1,1-20.5,1-20.5,1.2-1.4,2.3-3,3.2-4.8Z" />
          <path d="M145.5,173.7v13.4h-2.9v-13.3h.1c1,0,1.9,0,2.8-.2Z" />
          <path d="M157.7,143.3c0,13.1-6,20-14.9,20s-7.9-1.7-10.5-4.7l2.4-2.4c2.1,2.3,4.7,3.5,8.2,3.5,5.1,0,10.7-4.2,10.8-15.7-2.2,3.3-5.9,5.3-9.8,5.3-8.1,0-12.4-5.9-12.4-12.3s3.9-12.3,12.7-12.3,13.5,5.8,13.5,18.5ZM153.6,139.9c-.6-7.6-4-11.7-9.5-11.7s-8.6,4.2-8.6,8.8,3.3,8.9,8.7,8.9,7.8-2.4,9.4-6Z" />
          <path d="M106.6,108l-.4-5.7c-.3-3.9,2.9-7.3,6.9-7.5l16.2-1.1c.5-2.9,3.1-5.2,6.3-5.4l9.4-.6c3.2-.2,6,1.7,6.9,4.5l15-1c4.1-.3,7.6,2.7,7.9,6.5l.4,5.7-68.6,4.6ZM145.5,90.6h-.3l-9.4.6c-2.1.1-3.7,1.8-3.6,3.8v1.5l-18.9,1.3c-2.5.2-4.4,2.1-4.2,4.4l.2,2.8,62.7-4.2-.2-2.8c-.2-2.3-2.3-4-4.7-3.8l-17.7,1.2v-1.5c-.2-1.9-1.9-3.3-3.9-3.3Z" />
        </g>
      </svg>
    );
  }

  // 5s
  return (
    <svg viewBox="52 74.6 179.4 134.3" className={className}>
      <path
        fill={bg}
        d="M189.7,208.8H52v-92.6c0-23,18.6-41.6,41.6-41.6h96c23,0,41.6,18.6,41.6,41.6v51c0,23-18.6,41.6-41.6,41.6Z"
      />
      <g fill={fg}>
        <path d="M143.7,170c3.1,0,5.7,2.5,5.8,5.6,0,1.5-.5,3-1.6,4.1s-2.5,1.8-4,1.8h-.1c-3.1,0-5.7-2.5-5.8-5.6,0-3.2,2.5-5.8,5.6-5.9h.1M143.7,164.1h-.3c-6.4.2-11.5,5.5-11.4,11.9.2,6.3,5.3,11.4,11.7,11.4h.3c6.4-.2,11.5-5.5,11.4-11.9-.2-6.3-5.3-11.4-11.7-11.4h0Z" />
        <path d="M112.5,148.4c2.5,0,4.6,1.6,5.5,3.9.5,1.5.4,3-.2,4.4-.7,1.4-1.8,2.4-3.3,3-.6.2-1.3.3-1.9.3-2.5,0-4.6-1.6-5.5-3.9-1.1-3,.5-6.3,3.5-7.4.6-.2,1.3-.3,1.9-.3M112.5,142.5c-1.3,0-2.6.2-3.9.7-6.1,2.1-9.3,8.8-7.1,14.9,1.7,4.8,6.2,7.8,11,7.8s2.6-.2,3.9-.7c6.1-2.1,9.3-8.8,7.1-14.9-1.7-4.8-6.2-7.8-11-7.8h0Z" />
        <path d="M123.4,112.1c1.8,0,3.5.8,4.6,2.3.9,1.2,1.3,2.7,1.1,4.3-.2,1.5-1,2.9-2.2,3.8-1,.8-2.2,1.2-3.5,1.2-1.8,0-3.5-.8-4.6-2.3-.9-1.2-1.3-2.7-1.1-4.3.2-1.5,1-2.9,2.2-3.8,1-.8,2.2-1.2,3.5-1.2M123.4,106.3c-2.5,0-5,.8-7.1,2.4-5.1,3.9-6.1,11.2-2.2,16.4,2.3,3,5.8,4.6,9.3,4.6s5-.8,7.1-2.4c5.1-3.9,6.1-11.2,2.2-16.4-2.3-3-5.8-4.6-9.3-4.6h0Z" />
        <path d="M161.3,111.3c1.2,0,2.3.4,3.3,1,1.3.9,2.1,2.2,2.4,3.7.3,1.5,0,3.1-.9,4.3-1.1,1.6-2.9,2.5-4.8,2.5s-2.3-.4-3.3-1c-2.6-1.8-3.3-5.4-1.5-8,1.1-1.6,2.9-2.5,4.8-2.5M161.3,105.4c-3.7,0-7.3,1.8-9.6,5-3.7,5.3-2.3,12.6,3,16.2,2,1.4,4.3,2.1,6.6,2.1,3.7,0,7.3-1.8,9.6-5,3.7-5.3,2.3-12.6-3-16.2-2-1.4-4.3-2.1-6.6-2.1h0Z" />
        <path d="M173.8,147c.6,0,1.1,0,1.7.2,1.5.4,2.7,1.4,3.4,2.8s.9,2.9.5,4.4c-.7,2.4-3,4.1-5.5,4.1s-1.1,0-1.7-.2c-3.1-.9-4.8-4.1-3.9-7.2.7-2.4,3-4.1,5.5-4.1M173.8,141.1c-5,0-9.7,3.3-11.2,8.3-1.8,6.2,1.7,12.7,7.8,14.5,1.1.3,2.2.5,3.3.5,5,0,9.7-3.3,11.2-8.3,1.8-6.2-1.7-12.7-7.8-14.5-1.1-.3-2.2-.5-3.3-.5h0Z" />
        <path d="M143.2,189.6c-3.1,0-6.1-.3-9.2-.9-12.2-2.4-22.7-9.5-29.5-19.8-6.9-10.3-9.3-22.7-6.9-34.9,2.4-12.2,9.5-22.7,19.8-29.5,21.3-14.2,50.2-8.4,64.4,12.9h0c14.2,21.3,8.4,50.2-12.9,64.4-7.7,5.1-16.6,7.8-25.7,7.8ZM143,99.6c-8.3,0-16.7,2.4-24.1,7.3-20,13.3-25.4,40.4-12.1,60.3,6.4,9.7,16.3,16.3,27.7,18.5,11.4,2.3,23,0,32.7-6.5,20-13.3,25.4-40.4,12.1-60.3h0c-8.4-12.6-22.2-19.4-36.3-19.4Z" />
        <path d="M94.7,181.1c-8.1-12.2-12-26.3-11.4-40.8v-4.3l-12.2,12.8,9.4.7c1,11.8,5,23.2,11.7,33.3l2.4-1.6Z" />
        <path d="M191.4,104.4c8.1,12.2,12,26.3,11.4,40.8v4.3l12.2-12.8-9.4-.7c-1-11.8-5-23.2-11.7-33.3l-2.4,1.6Z" />
        <path d="M143.2,164.1c-1.4,0-2.8-.1-4.1-.4-5.5-1.1-10.2-4.3-13.3-8.9-3.1-4.7-4.2-10.2-3.1-15.7,1.1-5.5,4.3-10.2,8.9-13.3,4.7-3.1,10.2-4.2,15.7-3.1,5.5,1.1,10.2,4.3,13.3,8.9h0c3.1,4.7,4.2,10.2,3.1,15.7s-4.3,10.2-8.9,13.3c-3.5,2.3-7.5,3.5-11.6,3.5ZM143.1,125.1c-3.5,0-7,1-9.9,3-4,2.7-6.7,6.7-7.7,11.4-.9,4.7,0,9.5,2.7,13.5,2.7,4,6.7,6.7,11.4,7.7,4.7.9,9.5,0,13.5-2.7,4-2.7,6.7-6.7,7.7-11.4.9-4.7,0-9.5-2.7-13.5h0c-2.7-4-6.7-6.7-11.4-7.7-1.2-.2-2.4-.4-3.6-.4Z" />
      </g>
    </svg>
  );
};

/** Left thumbs-up and Right peace robot arms for Desktop Game Stage flanking */
export const SideRobotArm: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    viewBox="0 0 280 220"
    style={{ width: 'min(100%, 340px)', height: 'auto' }}
    fill="none"
    stroke="#9fc4b2"
    strokeWidth="3.5"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    {side === 'left' ? (
      <g>
        {/* Shoulder & wheel */}
        <path d="M18 140 C38 112 78 104 102 126 C118 142 104 176 74 184 C44 192 14 166 18 140 Z" fill="rgba(159,196,178,0.16)" />
        <ellipse cx="144" cy="148" rx="46" ry="38" transform="rotate(-12 144 148)" fill="rgba(159,196,178,0.22)" />
        <ellipse cx="144" cy="156" rx="34" ry="18" transform="rotate(-12 144 156)" fill="rgba(159,196,178,0.18)" />
        {/* Thumbs up hand */}
        <path d="M174 114 L182 70 C184 56 198 54 202 68 L206 96 L228 96 C240 96 244 108 238 122 L232 142 C228 152 218 158 202 156 L176 146 Z" fill="rgba(159,196,178,0.22)" />
        <line x1="208" y1="112" x2="232" y2="112" />
        <line x1="206" y1="126" x2="230" y2="126" />
        <line x1="204" y1="140" x2="225" y2="140" />
      </g>
    ) : (
      <g>
        {/* Peace sign hand */}
        <path d="M64 134 L50 88 C46 74 60 66 68 82 L82 112 L94 74 C98 60 114 62 112 78 L104 116 L126 122 C136 126 136 142 124 148 L96 156 L70 150 Z" fill="rgba(159,196,178,0.22)" />
        <ellipse cx="152" cy="148" rx="44" ry="36" transform="rotate(14 152 148)" fill="rgba(159,196,178,0.22)" />
        <ellipse cx="152" cy="156" rx="32" ry="16" transform="rotate(14 152 156)" fill="rgba(159,196,178,0.18)" />
        <path d="M188 122 C214 104 248 112 260 140 C268 162 246 188 214 184 C192 182 178 148 188 122 Z" fill="rgba(159,196,178,0.16)" />
      </g>
    )}
  </svg>
);
