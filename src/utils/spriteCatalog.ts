export type SpriteId =
  // Sustainability Waste Items (27) + bins/stars
  | 'baterka' | 'klavesnice' | 'mys' | 'nabijecka' | 'radio' | 'tablet' | 'zarovka'
  | 'caj_sacek' | 'jablko' | 'kukurice' | 'kvetiny' | 'mrkev' | 'rohlik' | 'skorapky'
  | 'lahev_cira' | 'sklenice_marmelada' | 'laboratorni_sklo' | 'strep'
  | 'pet_modra' | 'jogurt_velky' | 'taska_barevna' | 'domestos'
  | 'krabice' | 'noviny' | 'obalka' | 'sesit' | 'diar'
  | 'eco_leaf' | 'star_3d' | 'star_gold_3d'
  // 5S Tools (10) & Clutter (20) & Dock
  | 'pocitac' | 'prilba' | 'ec_utahovacka' | 'sparova_merka' | 'sroub'
  | 'kleste_na_spony' | 'stipaci_kleste' | 'zalestovacka' | 'stranovy_klic' | 'aku_utahovacka'
  | 'salam' | 'raminko' | 'hreben' | 'klice' | 'cinka' | 'tenisova_raketa'
  | 'kachnicka' | 'bota' | 'mic' | 'lahev_s_vodou' | 'deodorant' | 'vidlicka'
  | 'kartacek' | 'budik' | 'penezenka' | 'slun_bryle' | 'hrnek' | 'kelimek_s_vodou' | 'cepice'
  | 'robot_hand' | 'trash_bin' | 'wrench_shine'
  // Ergonomics & Hazards
  | 'hazard_light' | 'hazard_noise' | 'hazard_temp' | 'chair_3d' | 'ruler_square'
  | 'stretch_pose' | 'paperclip_3d' | 'hammer_3d' | 'gear_3d'
  // Team Evolution
  | 'screwdriver_3d' | 'toolbox_3d' | 'bolt_3d' | 'satellite_3d'
  | 'horse_cart' | 'log_pile' | 'bus_3d' | 'scooter_3d' | 'cone_3d' | 'ufo_drone' | 'role_worker'
  | 'rocket_3d' | 'planet_saturn' | 'moon_3d' | 'earth_3d' | 'yuliya_3d'
  // 9 Wastes detailed miniature scenes
  | 'waste_inventory' | 'waste_overproduction' | 'waste_transport'
  | 'waste_waiting' | 'waste_motion' | 'waste_ergonomics'
  | 'waste_overprocessing' | 'waste_communication' | 'waste_defects';

/** Shared 3D Pixar-style gradient & shadow studio palette inside every standalone SVG */
const STUDIO_DEFS = `<defs>
  <radialGradient id="sShadow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#041913" stop-opacity="0.45"/>
    <stop offset="100%" stop-color="#041913" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="gMetal" cx="32%" cy="28%" r="72%">
    <stop offset="0%" stop-color="#ffffff"/>
    <stop offset="35%" stop-color="#cfd8df"/>
    <stop offset="78%" stop-color="#7c8e9c"/>
    <stop offset="100%" stop-color="#455866"/>
  </radialGradient>
  <linearGradient id="gSteelCyl" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#5a6c7a"/>
    <stop offset="28%" stop-color="#eef5f9"/>
    <stop offset="62%" stop-color="#a7b7c4"/>
    <stop offset="100%" stop-color="#3e4f5c"/>
  </linearGradient>
  <radialGradient id="gRed" cx="32%" cy="26%" r="72%">
    <stop offset="0%" stop-color="#ff998f"/>
    <stop offset="38%" stop-color="#ef443b"/>
    <stop offset="85%" stop-color="#b31d19"/>
    <stop offset="100%" stop-color="#75100d"/>
  </radialGradient>
  <radialGradient id="gMint" cx="32%" cy="26%" r="72%">
    <stop offset="0%" stop-color="#d2ffea"/>
    <stop offset="38%" stop-color="#4de290"/>
    <stop offset="85%" stop-color="#158f50"/>
    <stop offset="100%" stop-color="#0a542f"/>
  </radialGradient>
  <radialGradient id="gGold" cx="32%" cy="26%" r="72%">
    <stop offset="0%" stop-color="#fff9cc"/>
    <stop offset="38%" stop-color="#ffd24c"/>
    <stop offset="85%" stop-color="#cf8813"/>
    <stop offset="100%" stop-color="#7c4b06"/>
  </radialGradient>
  <radialGradient id="gBlue" cx="32%" cy="26%" r="72%">
    <stop offset="0%" stop-color="#bceaff"/>
    <stop offset="38%" stop-color="#3b9be8"/>
    <stop offset="85%" stop-color="#185d99"/>
    <stop offset="100%" stop-color="#0d355b"/>
  </radialGradient>
  <radialGradient id="gGlass" cx="30%" cy="25%" r="75%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
    <stop offset="45%" stop-color="#8de3c4" stop-opacity="0.65"/>
    <stop offset="88%" stop-color="#2c8f6e" stop-opacity="0.88"/>
    <stop offset="100%" stop-color="#155741"/>
  </radialGradient>
  <linearGradient id="gWood" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#eec488"/>
    <stop offset="50%" stop-color="#c68f4c"/>
    <stop offset="100%" stop-color="#7a4e21"/>
  </linearGradient>
  <radialGradient id="gOrange" cx="32%" cy="26%" r="72%">
    <stop offset="0%" stop-color="#ffcf9e"/>
    <stop offset="42%" stop-color="#f77f28"/>
    <stop offset="88%" stop-color="#b9480b"/>
    <stop offset="100%" stop-color="#6e2704"/>
  </radialGradient>
  <radialGradient id="gDarkSlate" cx="30%" cy="25%" r="72%">
    <stop offset="0%" stop-color="#5a768a"/>
    <stop offset="45%" stop-color="#254255"/>
    <stop offset="100%" stop-color="#0f202c"/>
  </radialGradient>
</defs>`;

function wrapSvg(body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${STUDIO_DEFS}${body}</svg>`;
}

const SHADOW = `<ellipse cx="32" cy="56" rx="18" ry="4.5" fill="url(#sShadow)"/>`;

const RAW_BODIES: Record<SpriteId, string> = {
  // === SUSTAINABILITY ===
  baterka: `${SHADOW}
    <rect x="20" y="13" width="24" height="42" rx="5" fill="url(#gDarkSlate)" stroke="#09151d" stroke-width="1.6"/>
    <rect x="20" y="13" width="24" height="14" rx="4" fill="url(#gGold)"/>
    <rect x="27" y="8" width="10" height="6" rx="2" fill="url(#gSteelCyl)"/>
    <ellipse cx="25" cy="34" rx="2.5" ry="15" fill="#ffffff" opacity="0.24"/>
    <path d="M34 26 L27 37 H32 L30 47 L38 35 H33 Z" fill="#78faae" stroke="#06231b" stroke-width="1"/>`,

  klavesnice: `${SHADOW}
    <g transform="skewX(-8) translate(4,0)">
      <rect x="7" y="21" width="50" height="27" rx="5" fill="#465e6e" stroke="#10212b" stroke-width="1.6"/>
      <rect x="8" y="18" width="50" height="26" rx="5" fill="url(#gMetal)" stroke="#1a2f3d" stroke-width="1.5"/>
      ${[0,1,2,3,4,5].map((i) => `<rect x="${12 + i*7.5}" y="22" width="5.8" height="4.8" rx="1.2" fill="#1e3646"/>`).join('')}
      ${[0,1,2,3,4,5].map((i) => `<rect x="${12 + i*7.5}" y="29" width="5.8" height="4.8" rx="1.2" fill="#1e3646"/>`).join('')}
      <rect x="18" y="36" width="28" height="4.8" rx="1.5" fill="#27c06d"/>
    </g>`,

  mys: `${SHADOW}
    <path d="M21 26 C21 13 43 13 43 26 L44 43 C44 52 20 52 20 43 Z" fill="url(#gMetal)" stroke="#1b313e" stroke-width="1.6"/>
    <path d="M21 28 H43" stroke="#5b7382" stroke-width="1.4"/>
    <line x1="32" y1="15" x2="32" y2="28" stroke="#5b7382" stroke-width="1.4"/>
    <rect x="30" y="19" width="4" height="7" rx="2" fill="url(#gMint)"/>
    <ellipse cx="27" cy="24" rx="4" ry="8" fill="#ffffff" opacity="0.5"/>`,

  nabijecka: `${SHADOW}
    <rect x="19" y="23" width="26" height="22" rx="6" fill="url(#gMetal)" stroke="#1b313e" stroke-width="1.6"/>
    <rect x="24" y="11" width="5" height="12" rx="2" fill="url(#gSteelCyl)"/>
    <rect x="35" y="11" width="5" height="12" rx="2" fill="url(#gSteelCyl)"/>
    <path d="M32 45 C32 53 46 53 46 46" fill="none" stroke="#27c06d" stroke-width="4" stroke-linecap="round"/>
    <circle cx="32" cy="34" r="4" fill="#78faae"/>`,

  radio: `${SHADOW}
    <line x1="44" y1="22" x2="54" y2="7" stroke="url(#gSteelCyl)" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="54" cy="7" r="2.5" fill="url(#gRed)"/>
    <rect x="10" y="21" width="44" height="30" rx="6" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.6"/>
    <rect x="14" y="26" width="20" height="20" rx="3" fill="#193342"/>
    <circle cx="24" cy="36" r="7" fill="url(#gDarkSlate)" stroke="#78faae" stroke-width="1.2"/>
    <circle cx="44" cy="32" r="4.5" fill="url(#gMetal)"/>
    <circle cx="44" cy="42" r="3.5" fill="url(#gGold)"/>
    <path d="M14 23 H48" stroke="#ffffff" stroke-width="2" opacity="0.45" stroke-linecap="round"/>`,

  tablet: `${SHADOW}
    <rect x="17" y="10" width="30" height="44" rx="5" fill="url(#gDarkSlate)" stroke="#081218" stroke-width="1.6"/>
    <rect x="20" y="14" width="24" height="34" rx="2.5" fill="url(#gBlue)"/>
    <polygon points="21,15 36,15 21,36" fill="#ffffff" opacity="0.28"/>
    <circle cx="32" cy="51" r="2" fill="#78faae"/>`,

  zarovka: `${SHADOW}
    <circle cx="32" cy="25" r="15" fill="url(#gGold)" stroke="#8c5a09" stroke-width="1.5"/>
    <path d="M25 36 H39 L37 46 H27 Z" fill="url(#gGold)"/>
    <rect x="26" y="45" width="12" height="8" rx="3" fill="url(#gSteelCyl)" stroke="#3e4f5c" stroke-width="1.2"/>
    <path d="M28 25 C28 19 36 19 36 25 M32 25 V34" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="25" cy="18" rx="4" ry="6" transform="rotate(-25 25 18)" fill="#ffffff" opacity="0.6"/>`,

  caj_sacek: `${SHADOW}
    <path d="M18 32 H46 C46 47 39 53 32 53 C25 53 18 47 18 32 Z" fill="url(#gMetal)" stroke="#1e3646" stroke-width="1.5"/>
    <path d="M45 35 C53 35 53 45 45 45" fill="none" stroke="#a7b7c4" stroke-width="3.5"/>
    <ellipse cx="32" cy="32" rx="14" ry="4" fill="#9c612d"/>
    <rect x="24" y="16" width="11" height="12" rx="2" fill="#f6e7c8" stroke="#8a6c40" stroke-width="1.2"/>
    <path d="M29 16 C32 10 38 14 36 32" fill="none" stroke="#ffffff" stroke-width="1.3"/>`,

  jablko: `${SHADOW}
    <path d="M32 16 C29 9 35 7 37 12" fill="none" stroke="#5a3818" stroke-width="3" stroke-linecap="round"/>
    <path d="M34 14 C40 8 48 11 44 17 C40 19 35 17 34 14 Z" fill="url(#gMint)"/>
    <path d="M32 18 C20 15 13 26 16 39 C19 49 26 53 32 50 C38 53 45 49 48 39 C51 26 44 15 32 18 Z" fill="url(#gRed)" stroke="#680e0c" stroke-width="1.5"/>
    <ellipse cx="23" cy="27" rx="4" ry="8" transform="rotate(-18 23 27)" fill="#ffffff" opacity="0.5"/>`,

  kukurice: `${SHADOW}
    <g transform="rotate(-24 32 32)">
      <ellipse cx="32" cy="28" rx="9" ry="18" fill="url(#gGold)" stroke="#8c5a09" stroke-width="1.4"/>
      <path d="M26 16 H38 M24 23 H40 M24 30 H40 M26 37 H38" stroke="#b3730e" stroke-width="1.2" stroke-dasharray="3 2"/>
      <path d="M21 28 C18 44 26 51 32 51 C28 43 26 35 24 26 Z" fill="url(#gMint)" stroke="#0c542e" stroke-width="1.3"/>
      <path d="M43 28 C46 44 38 51 32 51 C36 43 38 35 40 26 Z" fill="url(#gMint)" stroke="#0c542e" stroke-width="1.3"/>
    </g>`,

  kvetiny: `${SHADOW}
    <rect x="30" y="34" width="4" height="20" rx="2" fill="url(#gMint)"/>
    <path d="M32 45 C24 40 20 44 26 48 Z" fill="url(#gMint)"/>
    ${[0,30,60,90,120,150,180,210,240,270,300,330].map((a) => `<ellipse cx="32" cy="14" rx="4" ry="9" fill="url(#gGold)" transform="rotate(${a} 32 25)"/>`).join('')}
    <circle cx="32" cy="25" r="8" fill="#5e3717" stroke="#2d1706" stroke-width="1.5"/>
    <circle cx="29" cy="22" r="2" fill="#ffe66d" opacity="0.5"/>`,

  mrkev: `${SHADOW}
    <g transform="rotate(32 32 32)">
      <path d="M27 16 L24 7 M32 15 V5 M37 16 L40 7" stroke="#27c06d" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M23 18 C23 14 41 14 41 18 L34 52 C33 55 31 55 30 52 Z" fill="url(#gOrange)" stroke="#702b06" stroke-width="1.5"/>
      <path d="M26 25 H33 M30 34 H36 M27 42 H33" stroke="#7c3208" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="27" y1="21" x2="30" y2="44" stroke="#ffffff" stroke-width="2" opacity="0.4" stroke-linecap="round"/>
    </g>`,

  rohlik: `${SHADOW}
    <path d="M12 37 C14 21 28 17 36 21 C44 24 52 30 51 39 C49 44 41 44 37 40 C30 43 17 45 12 37 Z" fill="url(#gOrange)" stroke="#682f06" stroke-width="1.6"/>
    <path d="M24 22 C24 30 23 36 23 41 M36 22 C37 30 38 36 37 41" fill="none" stroke="#ffe09e" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="29" cy="25" rx="7" ry="3" fill="#ffffff" opacity="0.45"/>`,

  skorapky: `${SHADOW}
    <ellipse cx="32" cy="34" rx="14" ry="18" fill="url(#gGold)" stroke="#8c6419" stroke-width="1.4"/>
    <ellipse cx="32" cy="34" rx="13" ry="17" fill="#fff6df" opacity="0.72"/>
    <ellipse cx="26" cy="25" rx="3.5" ry="6" transform="rotate(-18 26 25)" fill="#ffffff" opacity="0.85"/>`,

  lahev_cira: `${SHADOW}
    <rect x="27" y="8" width="10" height="6" rx="2" fill="url(#gRed)"/>
    <path d="M27 14 H37 L38 22 C43 26 44 31 44 36 V50 C44 54 40 55 32 55 C24 55 20 54 20 50 V36 C20 31 21 26 26 22 Z" fill="url(#gGlass)" stroke="#114d38" stroke-width="1.5"/>
    <rect x="22" y="34" width="20" height="11" rx="2" fill="#ffffff" opacity="0.75"/>
    <line x1="25" y1="27" x2="25" y2="50" stroke="#ffffff" stroke-width="2.5" opacity="0.65" stroke-linecap="round"/>`,

  sklenice_marmelada: `${SHADOW}
    <rect x="18" y="19" width="28" height="35" rx="6" fill="url(#gGlass)" stroke="#185440" stroke-width="1.5"/>
    <rect x="20" y="29" width="24" height="22" rx="4" fill="url(#gRed)" opacity="0.85"/>
    <rect x="19" y="12" width="26" height="8" rx="3" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.4"/>
    <line x1="24" y1="23" x2="24" y2="48" stroke="#ffffff" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>`,

  laboratorni_sklo: `${SHADOW}
    <g transform="rotate(28 32 32)">
      <rect x="25" y="10" width="14" height="40" rx="7" fill="url(#gGlass)" stroke="#155741" stroke-width="1.5"/>
      <path d="M26 30 H38 V43 C38 47 35 49 32 49 C29 49 26 47 26 43 Z" fill="url(#gMint)"/>
      <rect x="23" y="8" width="18" height="4" rx="2" fill="#d8f6e4"/>
      <circle cx="31" cy="36" r="2" fill="#ffffff" opacity="0.8"/>
    </g>`,

  strep: `${SHADOW}
    <path d="M20 14 H44 L42 29 C41 36 37 39 32 39 C27 39 23 36 22 29 Z" fill="url(#gGlass)" stroke="#174c6b" stroke-width="1.5"/>
    <rect x="30" y="39" width="4" height="12" fill="url(#gMetal)"/>
    <ellipse cx="32" cy="52" rx="11" ry="3.5" fill="url(#gMetal)" stroke="#455866" stroke-width="1.2"/>
    <ellipse cx="26" cy="22" rx="2" ry="6" fill="#ffffff" opacity="0.75"/>`,

  pet_modra: `${SHADOW}
    <rect x="27" y="8" width="10" height="5" rx="1.5" fill="url(#gBlue)"/>
    <path d="M27 13 H37 L42 24 V50 C42 54 38 55 32 55 C26 55 22 54 22 50 V24 Z" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.5"/>
    <path d="M23 31 H41 M23 38 H41 M23 45 H41" stroke="#ffffff" stroke-width="1.6" opacity="0.4"/>
    <line x1="26" y1="22" x2="26" y2="49" stroke="#ffffff" stroke-width="2.5" opacity="0.55" stroke-linecap="round"/>`,

  jogurt_velky: `${SHADOW}
    <line x1="36" y1="8" x2="32" y2="21" stroke="#ef443b" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M19 23 H45 L41 53 H23 Z" fill="url(#gMetal)" stroke="#3e4f5c" stroke-width="1.5"/>
    <path d="M21 31 H43 L42 42 H22 Z" fill="url(#gRed)"/>
    <path d="M18 22 C18 14 46 14 46 22 Z" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.4"/>`,

  taska_barevna: `${SHADOW}
    <path d="M24 22 C24 12 40 12 40 22" fill="none" stroke="url(#gGold)" stroke-width="4" stroke-linecap="round"/>
    <path d="M15 22 H49 L52 52 H12 Z" fill="url(#gGold)" stroke="#8c5a09" stroke-width="1.6"/>
    <rect x="20" y="30" width="24" height="14" rx="4" fill="url(#gMint)"/>
    <ellipse cx="20" cy="34" rx="2.5" ry="9" fill="#ffffff" opacity="0.35"/>`,

  domestos: `${SHADOW}
    <g transform="rotate(-14 32 34)">
      <rect x="13" y="25" width="38" height="20" rx="6" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.5"/>
      <rect x="13" y="21" width="38" height="8" rx="4" fill="url(#gMint)"/>
      <circle cx="23" cy="35" r="2.2" fill="#9a640b"/><circle cx="33" cy="38" r="1.8" fill="#9a640b"/><circle cx="42" cy="33" r="2" fill="#9a640b"/>
      <circle cx="20" cy="18" r="4" fill="#ffffff" opacity="0.75"/><circle cx="28" cy="14" r="3" fill="#ffffff" opacity="0.65"/>
    </g>`,

  krabice: `${SHADOW}
    <polygon points="32,12 52,22 32,32 12,22" fill="#f0c78d" stroke="#6c451c" stroke-width="1.5"/>
    <polygon points="12,22 32,32 32,53 12,43" fill="url(#gWood)" stroke="#6c451c" stroke-width="1.5"/>
    <polygon points="52,22 32,32 32,53 52,43" fill="#9f6c35" stroke="#6c451c" stroke-width="1.5"/>
    <polygon points="27,15 37,20 27,25 17,20" fill="#efe4d2" opacity="0.85"/>
    <polygon points="21,26 27,29 27,36 21,33" fill="#efe4d2" opacity="0.8"/>`,

  noviny: `${SHADOW}
    <g transform="rotate(-10 32 32)">
      <rect x="13" y="15" width="38" height="36" rx="4" fill="url(#gMetal)" stroke="#2c3e4c" stroke-width="1.5"/>
      <rect x="17" y="19" width="30" height="7" rx="1.5" fill="#194057"/>
      <rect x="17" y="29" width="13" height="12" rx="1.5" fill="#3b9be8"/>
      <path d="M33 30 H46 M33 35 H46 M33 40 H46 M17 45 H46" stroke="#455866" stroke-width="2" stroke-linecap="round"/>
    </g>`,

  obalka: `${SHADOW}
    <rect x="10" y="18" width="44" height="30" rx="5" fill="#fff7e2" stroke="#856b3d" stroke-width="1.6"/>
    <polygon points="11,19 32,36 53,19" fill="#f3e1b9" stroke="#856b3d" stroke-width="1.5"/>
    <circle cx="43" cy="36" r="5" fill="url(#gRed)"/>`,

  sesit: `${SHADOW}
    <rect x="16" y="12" width="34" height="42" rx="4" fill="url(#gDarkSlate)" stroke="#09151d" stroke-width="1.6"/>
    <rect x="21" y="12" width="29" height="42" rx="3" fill="url(#gBlue)"/>
    <rect x="26" y="20" width="18" height="8" rx="2" fill="#ffffff"/>
    ${[17,24,31,38,45].map((y) => `<rect x="12" y="${y}" width="8" height="3" rx="1.5" fill="url(#gSteelCyl)"/>`).join('')}`,

  diar: `${SHADOW}
    <rect x="16" y="12" width="33" height="42" rx="5" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.6"/>
    <rect x="41" y="12" width="4" height="42" fill="#194057"/>
    <rect x="21" y="21" width="15" height="9" rx="2" fill="url(#gGold)"/>
    <path d="M23 54 V58 L26 55 L29 58 V54" fill="#78faae"/>`,

  eco_leaf: `${SHADOW}
    <path d="M16 48 C14 26 30 14 50 12 C48 34 38 48 16 48 Z" fill="url(#gMint)" stroke="#0b4f2b" stroke-width="1.6"/>
    <path d="M14 50 C25 38 35 27 46 16" stroke="#d2ffea" stroke-width="2.5" stroke-linecap="round"/>`,

  star_3d: `<polygon points="32,7 39,23 56,25 43,36 47,53 32,44 17,53 21,36 8,25 25,23" fill="url(#gMint)" stroke="#0b4f2b" stroke-width="1.8"/>
    <polygon points="32,12 37,24 50,26 40,34 42,46 32,40" fill="#ffffff" opacity="0.22"/>`,

  star_gold_3d: `<polygon points="32,7 39,23 56,25 43,36 47,53 32,44 17,53 21,36 8,25 25,23" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.8"/>
    <polygon points="32,12 37,24 50,26 40,34 42,46 32,40" fill="#ffffff" opacity="0.32"/>`,

  // === 5S TOOLS ===
  pocitac: `${SHADOW}
    <rect x="27" y="42" width="10" height="9" fill="url(#gSteelCyl)"/>
    <rect x="19" y="50" width="26" height="5" rx="2.5" fill="url(#gSteelCyl)"/>
    <rect x="10" y="13" width="44" height="31" rx="4" fill="url(#gDarkSlate)" stroke="#081218" stroke-width="1.6"/>
    <rect x="14" y="17" width="36" height="23" rx="2" fill="url(#gBlue)"/>
    <polygon points="15,18 33,18 15,35" fill="#ffffff" opacity="0.25"/>`,

  prilba: `${SHADOW}
    <path d="M12 40 C12 20 21 13 32 13 C43 13 52 20 52 40 Z" fill="url(#gRed)" stroke="#680e0c" stroke-width="1.6"/>
    <rect x="29" y="12" width="6" height="24" rx="3" fill="url(#gGold)"/>
    <path d="M9 39 H55 C56 44 51 46 32 46 C13 46 8 44 9 39 Z" fill="url(#gRed)" stroke="#680e0c" stroke-width="1.5"/>
    <ellipse cx="22" cy="24" rx="4" ry="7" transform="rotate(24 22 24)" fill="#ffffff" opacity="0.45"/>`,

  ec_utahovacka: `${SHADOW}
    <g transform="rotate(-38 32 32)">
      <rect x="27" y="18" width="10" height="30" rx="3" fill="url(#gSteelCyl)" stroke="#354652" stroke-width="1.4"/>
      <rect x="24" y="34" width="16" height="17" rx="4" fill="url(#gRed)" stroke="#680e0c" stroke-width="1.4"/>
      <path d="M23 11 C20 18 23 23 32 23 C41 23 44 18 41 11 H36 V16 H28 V11 Z" fill="url(#gMetal)" stroke="#354652" stroke-width="1.4"/>
    </g>`,

  sparova_merka: `${SHADOW}
    <circle cx="32" cy="32" r="21" fill="url(#gSteelCyl)" stroke="#2c3e4c" stroke-width="1.6" stroke-dasharray="9 3.6"/>
    <circle cx="32" cy="32" r="15" fill="url(#gMetal)" stroke="#354652" stroke-width="1.5"/>
    <circle cx="32" cy="32" r="6" fill="#0e3a2f"/>
    <ellipse cx="26" cy="24" rx="4" ry="6" fill="#ffffff" opacity="0.5"/>`,

  sroub: `${SHADOW}
    <g transform="rotate(25 32 32)">
      <rect x="26" y="21" width="12" height="30" rx="3" fill="url(#gSteelCyl)" stroke="#354652" stroke-width="1.4"/>
      <path d="M26 27 L38 25 M26 34 L38 32 M26 41 L38 39 M26 48 L38 46" stroke="#455866" stroke-width="1.8"/>
      <polygon points="18,15 32,11 46,15 46,23 32,26 18,23" fill="url(#gMetal)" stroke="#354652" stroke-width="1.5"/>
    </g>`,

  kleste_na_spony: `${SHADOW}
    <path d="M18 14 H42 C46 14 48 18 48 22 V38 C48 44 43 47 34 47 H22" fill="none" stroke="url(#gDarkSlate)" stroke-width="8" stroke-linecap="round"/>
    <line x1="25" y1="14" x2="25" y2="52" stroke="url(#gSteelCyl)" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="19" y="48" width="12" height="5" rx="2" fill="url(#gRed)"/>`,

  stipaci_kleste: `${SHADOW}
    <g transform="rotate(-15 32 32)">
      <path d="M27 25 L23 11 C23 8 30 9 32 23 Z" fill="url(#gMetal)" stroke="#354652" stroke-width="1.4"/>
      <path d="M37 25 L41 11 C41 8 34 9 32 23 Z" fill="url(#gMetal)" stroke="#354652" stroke-width="1.4"/>
      <circle cx="32" cy="25" r="4.5" fill="url(#gGold)" stroke="#354652" stroke-width="1.2"/>
      <path d="M29 28 L19 52" stroke="url(#gRed)" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M35 28 L45 52" stroke="url(#gRed)" stroke-width="6.5" stroke-linecap="round"/>
    </g>`,

  zalestovacka: `${SHADOW}
    <g transform="rotate(-35 32 32)">
      <rect x="26" y="21" width="12" height="30" rx="4" fill="url(#gDarkSlate)" stroke="#09151d" stroke-width="1.5"/>
      <path d="M21 12 H43 L38 22 H26 Z" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.5"/>
      <ellipse cx="32" cy="12" rx="11" ry="3.5" fill="#d2ffea"/>
      <rect x="29" y="27" width="6" height="8" rx="2" fill="#e2231a"/>
    </g>`,

  stranovy_klic: `${SHADOW}
    <g transform="rotate(42 32 32)">
      <rect x="27" y="18" width="10" height="28" rx="3" fill="url(#gMetal)" stroke="#354652" stroke-width="1.5"/>
      <path d="M21 10 C19 17 22 22 32 22 C42 22 45 17 43 10 H37 V16 H27 V10 Z" fill="url(#gSteelCyl)" stroke="#354652" stroke-width="1.4"/>
      <path d="M22 54 C20 47 23 42 32 42 C41 42 44 47 42 54 H36 V48 H28 V54 Z" fill="url(#gSteelCyl)" stroke="#354652" stroke-width="1.4"/>
    </g>`,

  aku_utahovacka: `${SHADOW}
    <path d="M14 21 H42 C45 21 47 24 47 28 V33 C47 36 45 38 42 38 H28 L24 51 H16 L20 38 H14 Z" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.6"/>
    <rect x="46" y="24" width="9" height="10" rx="2" fill="url(#gDarkSlate)"/>
    <rect x="55" y="27" width="6" height="4" rx="1" fill="url(#gSteelCyl)"/>
    <rect x="13" y="47" width="16" height="7" rx="2.5" fill="url(#gDarkSlate)"/>`,

  // === 5S CLUTTER ===
  salam: `${SHADOW}
    <path d="M12 31 L32 18 L52 31 L32 45 Z" fill="#f2cf94" stroke="#7a4e21" stroke-width="1.5"/>
    <path d="M13 35 Q22 42 32 37 Q42 43 51 35" fill="none" stroke="#4fd98c" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M13 40 L32 49 L51 40" fill="none" stroke="#ef443b" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M12 43 L32 54 L52 43" fill="none" stroke="#c68f4c" stroke-width="5" stroke-linecap="round"/>`,

  raminko: `${SHADOW}
    <path d="M22 15 L11 26 L16 33 L21 29 V50 H43 V29 L48 33 L53 26 L42 15 C38 19 26 19 22 15 Z" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.6"/>
    <line x1="32" y1="18" x2="32" y2="50" stroke="#bceaff" stroke-width="2.2"/>`,

  hreben: `${SHADOW}
    <g transform="rotate(24 32 32)">
      <rect x="18" y="16" width="28" height="14" rx="4" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.5"/>
      ${[20,24,28,32,36,40,44].map((x) => `<line x1="${x}" y1="30" x2="${x}" y2="47" stroke="url(#gMetal)" stroke-width="2.2" stroke-linecap="round"/>`).join('')}
    </g>`,

  klice: `${SHADOW}
    <circle cx="23" cy="24" r="9" fill="none" stroke="url(#gGold)" stroke-width="4"/>
    <path d="M29 30 L48 49 L52 45 L47 40 L44 43 L40 39 L37 42" fill="none" stroke="url(#gGold)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,

  cinka: `${SHADOW}
    <g transform="rotate(-18 32 32)">
      <rect x="20" y="29" width="24" height="6" rx="2" fill="url(#gSteelCyl)"/>
      <rect x="11" y="20" width="11" height="24" rx="4" fill="url(#gDarkSlate)" stroke="#081218" stroke-width="1.5"/>
      <rect x="42" y="20" width="11" height="24" rx="4" fill="url(#gDarkSlate)" stroke="#081218" stroke-width="1.5"/>
    </g>`,

  tenisova_raketa: `${SHADOW}
    <circle cx="32" cy="32" r="18" fill="url(#gMint)" stroke="#1e7a45" stroke-width="1.6"/>
    <circle cx="32" cy="32" r="16" fill="#d9ff52" opacity="0.72"/>
    <path d="M20 20 C27 28 27 36 20 44 M44 20 C37 28 37 36 44 44" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>`,

  kachnicka: `${SHADOW}
    <ellipse cx="33" cy="40" rx="16" ry="11" fill="url(#gGold)" stroke="#8c5a09" stroke-width="1.5"/>
    <circle cx="25" cy="24" r="10" fill="url(#gGold)" stroke="#8c5a09" stroke-width="1.5"/>
    <polygon points="15,24 8,27 16,30" fill="url(#gOrange)"/>
    <circle cx="22" cy="22" r="2.2" fill="#0c201b"/>
    <ellipse cx="35" cy="38" rx="6" ry="4" fill="#ffe66d"/>`,

  bota: `${SHADOW}
    <path d="M12 40 L20 24 L30 29 C35 33 44 33 52 38 C54 43 51 47 45 47 H15 C11 47 10 43 12 40 Z" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.6"/>
    <rect x="11" y="44" width="42" height="5" rx="2.5" fill="#ffffff"/>
    <path d="M25 27 L31 25 M29 31 L35 29" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`,

  mic: `${SHADOW}
    <circle cx="32" cy="32" r="19" fill="url(#gMetal)" stroke="#1b313e" stroke-width="1.6"/>
    <polygon points="32,23 39,29 36,37 28,37 25,29" fill="#193342"/>
    <path d="M32 23 V13 M39 29 L50 24 M36 37 L44 47 M28 37 L20 47 M25 29 L14 24" stroke="#193342" stroke-width="2"/>`,

  lahev_s_vodou: `${SHADOW}
    <rect x="27" y="9" width="10" height="6" rx="2" fill="url(#gDarkSlate)"/>
    <rect x="21" y="15" width="22" height="39" rx="7" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.5"/>
    <rect x="24" y="25" width="16" height="12" rx="2" fill="#78faae"/>
    <line x1="25" y1="19" x2="25" y2="48" stroke="#ffffff" stroke-width="2.5" opacity="0.55" stroke-linecap="round"/>`,

  deodorant: `${SHADOW}
    <rect x="24" y="20" width="16" height="34" rx="5" fill="url(#gDarkSlate)" stroke="#081218" stroke-width="1.5"/>
    <rect x="27" y="12" width="10" height="8" rx="2" fill="url(#gRed)"/>
    <path d="M24 31 H40" stroke="#78faae" stroke-width="3"/>
    <circle cx="44" cy="14" r="2" fill="#bceaff"/><circle cx="49" cy="11" r="2.5" fill="#bceaff"/><circle cx="49" cy="17" r="1.5" fill="#bceaff"/>`,

  vidlicka: `${SHADOW}
    <g transform="rotate(28 32 32)">
      <path d="M25 11 V23 C25 27 32 27 32 23 V11 M28.5 11 V23 M28.5 26 V52" fill="none" stroke="url(#gSteelCyl)" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M39 11 C43 16 43 26 39 29 V52" fill="none" stroke="url(#gSteelCyl)" stroke-width="4" stroke-linecap="round"/>
    </g>`,

  kartacek: `${SHADOW}
    <g transform="rotate(-35 32 32)">
      <rect x="29" y="15" width="6" height="40" rx="3" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.4"/>
      <rect x="21" y="13" width="10" height="12" rx="2" fill="#ffffff" stroke="#a7b7c4" stroke-width="1.2"/>
    </g>`,

  budik: `${SHADOW}
    <circle cx="19" cy="16" r="6" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.4"/>
    <circle cx="45" cy="16" r="6" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.4"/>
    <circle cx="32" cy="34" r="18" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.6"/>
    <circle cx="32" cy="34" r="13" fill="#ffffff"/>
    <path d="M32 25 V34 L38 38" fill="none" stroke="#193342" stroke-width="2.6" stroke-linecap="round"/>`,

  penezenka: `${SHADOW}
    <rect x="13" y="20" width="38" height="29" rx="6" fill="url(#gWood)" stroke="#6c451c" stroke-width="1.6"/>
    <rect x="33" y="29" width="20" height="10" rx="4" fill="#eec488" stroke="#6c451c" stroke-width="1.4"/>
    <circle cx="40" cy="34" r="2.5" fill="url(#gGold)"/>`,

  slun_bryle: `${SHADOW}
    <path d="M8 29 H56" stroke="#10212b" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M11 27 H29 L26 42 C24 45 14 45 12 41 Z" fill="url(#gDarkSlate)" stroke="#78faae" stroke-width="1.5"/>
    <path d="M35 27 H53 L52 41 C50 45 40 45 38 42 Z" fill="url(#gDarkSlate)" stroke="#78faae" stroke-width="1.5"/>
    <line x1="15" y1="31" x2="21" y2="39" stroke="#ffffff" stroke-width="2" opacity="0.6" stroke-linecap="round"/>
    <line x1="39" y1="31" x2="45" y2="39" stroke="#ffffff" stroke-width="2" opacity="0.6" stroke-linecap="round"/>`,

  hrnek: `${SHADOW}
    <path d="M44 27 C53 27 53 42 44 42" fill="none" stroke="url(#gMint)" stroke-width="4.5"/>
    <rect x="15" y="22" width="30" height="29" rx="6" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.6"/>
    <ellipse cx="30" cy="23" rx="13" ry="3.5" fill="#5a3418"/>
    <path d="M23 15 Q26 11 23 8 M33 16 Q36 12 33 8" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.7" stroke-linecap="round"/>`,

  kelimek_s_vodou: `${SHADOW}
    <path d="M19 20 H45 L40 53 H24 Z" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.5"/>
    <path d="M17 19 H47" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="26" cy="36" rx="2.5" ry="11" fill="#ffffff" opacity="0.45"/>`,

  cepice: `${SHADOW}
    <path d="M14 38 C14 21 24 16 34 16 C44 16 50 23 50 38 Z" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.6"/>
    <path d="M12 38 H56 C55 44 44 46 32 45 C19 45 11 43 12 38 Z" fill="url(#gDarkSlate)" stroke="#081218" stroke-width="1.5"/>
    <circle cx="34" cy="15" r="3" fill="#ffffff"/>`,

  robot_hand: `<rect x="25" y="34" width="14" height="22" rx="4" fill="url(#gGold)" stroke="#6c4306" stroke-width="1.6"/>
    <path d="M18 35 L15 20 L23 16 L27 29" fill="url(#gSteelCyl)" stroke="#193342" stroke-width="1.5"/>
    <path d="M46 35 L49 20 L41 16 L37 29" fill="url(#gSteelCyl)" stroke="#193342" stroke-width="1.5"/>
    <circle cx="32" cy="38" r="5" fill="#78faae" stroke="#06231b" stroke-width="1.5"/>`,

  trash_bin: `${SHADOW}
    <path d="M17 20 H47 L43 52 H21 Z" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.6"/>
    <rect x="14" y="13" width="36" height="7" rx="3" fill="url(#gDarkSlate)"/>
    <rect x="27" y="9" width="10" height="4" rx="2" fill="url(#gGold)"/>
    <path d="M25 26 V46 M32 26 V46 M39 26 V46" stroke="#d2ffea" stroke-width="2.5" stroke-linecap="round"/>`,

  wrench_shine: `${SHADOW}
    <g transform="rotate(-24 32 32)">
      <rect x="27" y="16" width="10" height="34" rx="4" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.5"/>
      <circle cx="32" cy="14" r="9" fill="url(#gSteelCyl)" stroke="#354652" stroke-width="1.5"/>
      <circle cx="32" cy="14" r="4" fill="#0e3a2f"/>
    </g>`,

  // === ERGONOMICS ===
  hazard_light: `<circle cx="32" cy="26" r="16" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.6"/>
    <rect x="26" y="42" width="12" height="9" rx="3" fill="url(#gSteelCyl)"/>
    <path d="M10 25 H6 M58 25 H54 M32 4 V8 M14 11 L17 14 M50 11 L47 14" stroke="#ffe66d" stroke-width="3" stroke-linecap="round"/>`,

  hazard_noise: `<path d="M15 36 C15 17 49 17 49 36" fill="none" stroke="url(#gDarkSlate)" stroke-width="6" stroke-linecap="round"/>
    <rect x="10" y="31" width="11" height="20" rx="5" fill="url(#gOrange)" stroke="#682704" stroke-width="1.5"/>
    <rect x="43" y="31" width="11" height="20" rx="5" fill="url(#gOrange)" stroke="#682704" stroke-width="1.5"/>`,

  hazard_temp: `${SHADOW}
    <rect x="26" y="10" width="12" height="33" rx="6" fill="url(#gMetal)" stroke="#2c3e4c" stroke-width="1.5"/>
    <circle cx="32" cy="46" r="10" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.5"/>
    <rect x="29" y="19" width="6" height="24" rx="3" fill="#ef443b"/>
    <circle cx="29" cy="44" r="3" fill="#ffffff" opacity="0.55"/>`,

  chair_3d: `${SHADOW}
    <rect x="21" y="11" width="22" height="23" rx="5" fill="url(#gDarkSlate)" stroke="#78faae" stroke-width="1.4"/>
    <rect x="17" y="34" width="30" height="7" rx="3" fill="url(#gDarkSlate)"/>
    <rect x="30" y="41" width="4" height="10" fill="url(#gSteelCyl)"/>
    <path d="M17 53 H47" stroke="url(#gSteelCyl)" stroke-width="4" stroke-linecap="round"/>`,

  ruler_square: `${SHADOW}
    <polygon points="14,50 14,13 51,50" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.6"/>
    <polygon points="21,43 21,28 36,43" fill="#0e3a2f"/>`,

  stretch_pose: `${SHADOW}
    <circle cx="32" cy="17" r="7" fill="#fbd2a6" stroke="#7a4e21" stroke-width="1.4"/>
    <path d="M23 26 H41 L39 42 H25 Z" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.4"/>
    <path d="M14 14 L23 27 M50 14 L41 27" stroke="#fbd2a6" stroke-width="5" stroke-linecap="round"/>
    <path d="M27 42 L25 54 M37 42 L39 54" stroke="#194057" stroke-width="5.5" stroke-linecap="round"/>`,

  paperclip_3d: `${SHADOW}
    <path d="M24 22 V43 C24 49 38 49 38 43 V19 C38 14 27 14 27 19 V39 C27 42 33 42 33 39 V23" fill="none" stroke="url(#gSteelCyl)" stroke-width="3.6" stroke-linecap="round"/>`,

  hammer_3d: `${SHADOW}
    <g transform="rotate(-38 32 32)">
      <rect x="29" y="21" width="6" height="34" rx="2.5" fill="url(#gWood)" stroke="#5c3915" stroke-width="1.4"/>
      <path d="M17 14 H45 L49 23 H36 V26 H28 V23 H17 Z" fill="url(#gMetal)" stroke="#2c3e4c" stroke-width="1.5"/>
    </g>`,

  gear_3d: `${SHADOW}
    <circle cx="32" cy="32" r="20" fill="url(#gSteelCyl)" stroke="#2c3e4c" stroke-width="1.5" stroke-dasharray="8 4"/>
    <circle cx="32" cy="32" r="14" fill="url(#gMetal)"/>
    <circle cx="32" cy="32" r="6" fill="#0e3a2f"/>`,

  // === TEAM EVOLUTION ===
  screwdriver_3d: `${SHADOW}
    <g transform="rotate(-35 32 32)">
      <rect x="29" y="9" width="6" height="22" rx="1.5" fill="url(#gSteelCyl)"/>
      <rect x="25" y="30" width="14" height="24" rx="5" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.5"/>
    </g>`,

  toolbox_3d: `${SHADOW}
    <path d="M24 21 V15 C24 13 40 13 40 15 V21" fill="none" stroke="url(#gSteelCyl)" stroke-width="4"/>
    <rect x="10" y="21" width="44" height="30" rx="5" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.6"/>
    <rect x="10" y="31" width="44" height="4" fill="#194057"/>
    <rect x="28" y="29" width="8" height="8" rx="2" fill="url(#gGold)"/>`,

  bolt_3d: `<polygon points="36,8 17,35 31,35 27,56 47,28 33,28" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.6"/>`,

  satellite_3d: `<rect x="7" y="23" width="16" height="18" rx="2" fill="url(#gBlue)" stroke="#bceaff" stroke-width="1.4"/>
    <rect x="41" y="23" width="16" height="18" rx="2" fill="url(#gBlue)" stroke="#bceaff" stroke-width="1.4"/>
    <circle cx="32" cy="32" r="10" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.5"/>`,

  horse_cart: `${SHADOW}
    <rect x="15" y="19" width="34" height="22" rx="6" fill="url(#gWood)" stroke="#5c3915" stroke-width="1.6"/>
    <path d="M15 26 H49 M15 34 H49" stroke="#4a2b0d" stroke-width="2.2"/>
    <circle cx="22" cy="46" r="7" fill="url(#gDarkSlate)" stroke="#c68f4c" stroke-width="2.5"/>
    <circle cx="42" cy="46" r="7" fill="url(#gDarkSlate)" stroke="#c68f4c" stroke-width="2.5"/>`,

  log_pile: `${SHADOW}
    <ellipse cx="22" cy="40" rx="11" ry="9" fill="url(#gWood)" stroke="#5c3915" stroke-width="1.6"/>
    <ellipse cx="42" cy="40" rx="11" ry="9" fill="url(#gWood)" stroke="#5c3915" stroke-width="1.6"/>
    <ellipse cx="32" cy="25" rx="11" ry="9" fill="url(#gWood)" stroke="#5c3915" stroke-width="1.6"/>
    <ellipse cx="32" cy="25" rx="6" ry="5" fill="#f0c78d"/>`,

  bus_3d: `${SHADOW}
    <rect x="13" y="14" width="38" height="34" rx="8" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.6"/>
    <rect x="17" y="19" width="30" height="14" rx="3" fill="url(#gDarkSlate)"/>
    <circle cx="20" cy="40" r="3" fill="#ffe66d"/><circle cx="44" cy="40" r="3" fill="#ffe66d"/>
    <rect x="17" y="47" width="7" height="5" rx="2" fill="#193342"/><rect x="40" y="47" width="7" height="5" rx="2" fill="#193342"/>`,

  scooter_3d: `${SHADOW}
    <path d="M16 44 H44 L40 16 H32" fill="none" stroke="url(#gMint)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="17" cy="46" r="6" fill="url(#gDarkSlate)" stroke="#78faae" stroke-width="2"/>
    <circle cx="45" cy="46" r="6" fill="url(#gDarkSlate)" stroke="#78faae" stroke-width="2"/>`,

  cone_3d: `${SHADOW}
    <polygon points="27,13 37,13 46,48 18,48" fill="url(#gOrange)" stroke="#702b06" stroke-width="1.5"/>
    <polygon points="23,28 41,28 43,35 21,35" fill="#ffffff"/>
    <rect x="14" y="47" width="36" height="6" rx="3" fill="url(#gOrange)" stroke="#702b06" stroke-width="1.5"/>`,

  ufo_drone: `${SHADOW}
    <ellipse cx="32" cy="28" rx="12" ry="9" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.4"/>
    <ellipse cx="32" cy="36" rx="24" ry="8" fill="url(#gMetal)" stroke="#2c3e4c" stroke-width="1.6"/>
    <circle cx="20" cy="36" r="2.5" fill="#78faae"/><circle cx="32" cy="38" r="2.5" fill="#ffe66d"/><circle cx="44" cy="36" r="2.5" fill="#78faae"/>`,

  role_worker: `<circle cx="32" cy="32" r="22" fill="#194057"/>
    <circle cx="32" cy="29" r="9" fill="#fbd2a6"/>
    <path d="M21 25 C21 15 43 15 43 25 Z" fill="url(#gGold)"/>
    <path d="M16 51 C18 40 46 40 48 51 Z" fill="url(#gMint)"/>`,

  rocket_3d: `<path d="M26 45 L32 59 L38 45 Z" fill="url(#gOrange)"/>
    <path d="M21 38 L14 48 L24 44 Z M43 38 L50 48 L40 44 Z" fill="url(#gRed)"/>
    <path d="M32 7 C42 18 43 34 39 45 H25 C21 34 22 18 32 7 Z" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.5"/>
    <circle cx="32" cy="25" r="5.5" fill="url(#gBlue)" stroke="#ffffff" stroke-width="2"/>`,

  planet_saturn: `<circle cx="32" cy="32" r="15" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.4"/>
    <ellipse cx="32" cy="33" rx="27" ry="7" transform="rotate(-18 32 33)" fill="none" stroke="url(#gOrange)" stroke-width="5"/>`,

  moon_3d: `<circle cx="32" cy="32" r="18" fill="url(#gGold)" stroke="#8c5a09" stroke-width="1.4"/>
    <circle cx="25" cy="26" r="4" fill="#d99a1e" opacity="0.5"/><circle cx="38" cy="36" r="3" fill="#d99a1e" opacity="0.5"/>`,

  earth_3d: `<circle cx="32" cy="32" r="19" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.5"/>
    <path d="M22 20 C29 20 31 28 26 35 C23 39 18 33 20 26 Z M37 25 C44 26 45 39 39 43 C34 40 34 31 37 25 Z" fill="url(#gMint)"/>`,

  yuliya_3d: `<rect x="0" y="0" width="64" height="64" fill="#eaf1ec"/>
    <path d="M43 22 C54 22 57 38 48 44" fill="none" stroke="url(#gGold)" stroke-width="8" stroke-linecap="round"/>
    <path d="M12 64 C15 47 49 47 52 64 Z" fill="url(#gMint)" stroke="#0e3a2f" stroke-width="1.5"/>
    <path d="M26 48 L32 54 L38 48" fill="none" stroke="#f6b143" stroke-width="2.5"/>
    <circle cx="32" cy="29" r="14" fill="#ffe0bd" stroke="#b97b4c" stroke-width="1.2"/>
    <path d="M18 27 C18 13 46 13 46 27 C42 20 24 20 18 27 Z" fill="url(#gGold)"/>
    <circle cx="27" cy="29" r="1.8" fill="#193342"/><circle cx="37" cy="29" r="1.8" fill="#193342"/>
    <path d="M27 35 Q32 39 37 35" fill="none" stroke="#b31d19" stroke-width="2" stroke-linecap="round"/>`,

  // === 9 WASTES SCENES ===
  waste_inventory: `${SHADOW}
    <polygon points="10,27 26,19 42,27 26,35" fill="#f0c78d" stroke="#6c451c" stroke-width="1.3"/>
    <rect x="10" y="27" width="32" height="22" fill="url(#gWood)" stroke="#6c451c" stroke-width="1.3"/>
    <polygon points="24,14 40,6 56,14 40,22" fill="#f0c78d" stroke="#6c451c" stroke-width="1.3"/>
    <rect x="24" y="14" width="32" height="22" fill="#b3783b" stroke="#6c451c" stroke-width="1.3"/>`,

  waste_overproduction: `${SHADOW}
    <rect x="10" y="28" width="26" height="16" rx="5" fill="url(#gRed)"/>
    <rect x="20" y="20" width="26" height="16" rx="5" fill="url(#gGold)"/>
    <rect x="30" y="34" width="26" height="16" rx="5" fill="url(#gMint)" stroke="#0a542f" stroke-width="1.4"/>`,

  waste_transport: `${SHADOW}
    <rect x="9" y="21" width="31" height="23" rx="4" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.4"/>
    <path d="M40 27 H51 L55 34 V44 H40 Z" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.4"/>
    <circle cx="19" cy="46" r="5.5" fill="url(#gDarkSlate)"/><circle cx="46" cy="46" r="5.5" fill="url(#gDarkSlate)"/>`,

  waste_waiting: `${SHADOW}
    <circle cx="24" cy="28" r="14" fill="url(#gMetal)" stroke="#194057" stroke-width="1.6"/>
    <path d="M24 20 V28 L30 31" fill="none" stroke="#ef443b" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="36" y="26" width="18" height="20" rx="5" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.4"/>
    <circle cx="45" cy="34" r="3" fill="#0e3a2f"/>`,

  waste_motion: `${SHADOW}
    <circle cx="34" cy="16" r="6" fill="#fbd2a6"/>
    <path d="M24 26 L36 24 L42 36 L26 39 Z" fill="url(#gMint)"/>
    <path d="M12 48 H28 M29 39 L44 50" stroke="url(#gOrange)" stroke-width="4" stroke-linecap="round"/>`,

  waste_ergonomics: `${SHADOW}
    <rect x="13" y="33" width="24" height="19" rx="3" fill="url(#gWood)" stroke="#6c451c" stroke-width="1.5"/>
    <circle cx="43" cy="17" r="6" fill="#fbd2a6"/>
    <path d="M35 24 L47 30 L34 39" fill="none" stroke="url(#gRed)" stroke-width="5.5" stroke-linecap="round"/>`,

  waste_overprocessing: `${SHADOW}
    <rect x="14" y="13" width="28" height="36" rx="4" fill="#ffffff" stroke="#354652" stroke-width="1.5"/>
    <path d="M20 22 H36 M20 29 H36 M20 36 H30" stroke="#3b9be8" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="44" cy="39" r="10" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.5"/>
    <path d="M40 39 L43 42 L48 36" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`,

  waste_communication: `${SHADOW}
    <path d="M11 16 H36 V34 H21 L14 41 V34 H11 Z" fill="url(#gBlue)" stroke="#0d355b" stroke-width="1.4"/>
    <path d="M28 24 H53 V42 H47 V49 L40 42 H28 Z" fill="url(#gOrange)" stroke="#702b06" stroke-width="1.4"/>
    <text x="40" y="38" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="900">?</text>`,

  waste_defects: `${SHADOW}
    <rect x="12" y="14" width="28" height="38" rx="4" fill="url(#gRed)" stroke="#5c0d0b" stroke-width="1.6"/>
    <rect x="17" y="19" width="18" height="12" rx="2" fill="#bceaff"/>
    <polygon points="44,24 56,48 32,48" fill="url(#gGold)" stroke="#7c4b06" stroke-width="1.5"/>
    <rect x="42.5" y="31" width="3" height="8" rx="1.5" fill="#0c201b"/><circle cx="44" cy="43" r="1.8" fill="#0c201b"/>`,
};

const dataUriCache = new Map<SpriteId, string>();
const imgCache = new Map<SpriteId, HTMLImageElement>();

export function getSpriteDataUri(id: SpriteId): string {
  const hit = dataUriCache.get(id);
  if (hit) return hit;
  const svg = wrapSvg(RAW_BODIES[id] || RAW_BODIES.star_3d);
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  dataUriCache.set(id, uri);
  return uri;
}

export function getSpriteImage(id: SpriteId): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  const cached = imgCache.get(id);
  if (cached) return cached.complete ? cached : null;
  const img = new Image();
  img.src = getSpriteDataUri(id);
  imgCache.set(id, img);
  return img.complete ? img : null;
}

export function preloadSpriteImages(ids: SpriteId[]) {
  ids.forEach((id) => {
    getSpriteImage(id);
  });
}

export function drawCanvasSprite3D(
  ctx: CanvasRenderingContext2D,
  id: SpriteId,
  x: number,
  y: number,
  size: number,
): void {
  const img = getSpriteImage(id);
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
  } else {
    // Soft glossy fallback circle until decoded on first tick (~2ms)
    const g = ctx.createRadialGradient(x - size * 0.15, y - size * 0.15, 2, x, y, size * 0.42);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#78faae');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }
}
