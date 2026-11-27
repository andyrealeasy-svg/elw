import { EchoTemplate } from '../types';

const createPatternArt = (colors: [string, string, string], symbol: string): string => {
  const [background, primary, accent] = colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${background}"/><stop offset="1" stop-color="#090b18"/></linearGradient><radialGradient id="glow"><stop stop-color="${accent}" stop-opacity=".48"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient><pattern id="grid" width="72" height="72" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M36 0 72 36 36 72 0 36Z" fill="none" stroke="${primary}" stroke-opacity=".24" stroke-width="2"/><circle cx="36" cy="36" r="4" fill="${accent}" fill-opacity=".72"/></pattern></defs><rect width="600" height="800" fill="url(#bg)"/><circle cx="300" cy="360" r="300" fill="url(#glow)"/><rect width="600" height="800" fill="url(#grid)"/><path d="M300 120 480 400 300 680 120 400Z" fill="none" stroke="${accent}" stroke-opacity=".72" stroke-width="5"/><path d="M300 190 420 400 300 610 180 400Z" fill="none" stroke="${primary}" stroke-opacity=".7" stroke-width="3"/><circle cx="300" cy="400" r="94" fill="#080a14" fill-opacity=".72" stroke="${accent}" stroke-width="4"/><text x="300" y="426" text-anchor="middle" fill="${accent}" font-family="serif" font-size="76" font-weight="700">${symbol}</text><path d="M0 700Q150 620 300 700T600 700V800H0Z" fill="${background}" fill-opacity=".7"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

type CustomEchoMotif = 'watch' | 'shield' | 'coin' | 'lantern' | 'chronometer' | 'pendulum' | 'prism' | 'seal';

const createCustomEchoArt = (colors: [string, string, string, string], motif: CustomEchoMotif): string => {
  const [bgTop, bgBottom, primary, accent] = colors;

  const patternDefs: Record<CustomEchoMotif, string> = {
    watch: `<pattern id="pat" width="84" height="84" patternUnits="userSpaceOnUse"><circle cx="42" cy="42" r="28" fill="none" stroke="${primary}" stroke-opacity=".22" stroke-width="1.5" stroke-dasharray="4 6"/><circle cx="42" cy="42" r="3" fill="${accent}" fill-opacity=".42"/><path d="M42 0v14M42 70v14M0 42h14M70 42h14" stroke="${primary}" stroke-opacity=".2" stroke-width="1.5"/></pattern>`,
    shield: `<pattern id="pat" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M0 32 32 0 64 32 32 64Z" fill="none" stroke="${primary}" stroke-opacity=".22" stroke-width="1.6"/><path d="M16 32 32 16 48 32" fill="none" stroke="${accent}" stroke-opacity=".24" stroke-width="1.4"/></pattern>`,
    coin: `<pattern id="pat" width="80" height="80" patternUnits="userSpaceOnUse"><circle cx="0" cy="40" r="34" fill="none" stroke="${primary}" stroke-opacity=".22" stroke-width="1.5"/><circle cx="80" cy="40" r="34" fill="none" stroke="${primary}" stroke-opacity=".22" stroke-width="1.5"/><circle cx="40" cy="40" r="4" fill="${accent}" fill-opacity=".35"/></pattern>`,
    lantern: `<pattern id="pat" width="68" height="92" patternUnits="userSpaceOnUse"><path d="M34 4 64 46 34 88 4 46Z" fill="none" stroke="${primary}" stroke-opacity=".2" stroke-width="1.5"/><circle cx="34" cy="46" r="6" fill="${accent}" fill-opacity=".25"/></pattern>`,
    chronometer: `<pattern id="pat" width="90" height="90" patternUnits="userSpaceOnUse"><circle cx="45" cy="45" r="36" fill="none" stroke="${primary}" stroke-opacity=".2" stroke-width="1.4"/><path d="M45 9v72M9 45h72" stroke="${primary}" stroke-opacity=".14" stroke-width="1"/><circle cx="45" cy="9" r="2.5" fill="${accent}" fill-opacity=".6"/><circle cx="81" cy="45" r="2.5" fill="${accent}" fill-opacity=".6"/></pattern>`,
    pendulum: `<pattern id="pat" width="76" height="76" patternUnits="userSpaceOnUse"><path d="M0 38Q19 16 38 38T76 38" fill="none" stroke="${primary}" stroke-opacity=".24" stroke-width="1.5"/><path d="M38 0v76" stroke="${accent}" stroke-opacity=".14" stroke-width="1.2" stroke-dasharray="3 6"/></pattern>`,
    prism: `<pattern id="pat" width="72" height="62" patternUnits="userSpaceOnUse"><polygon points="36,4 68,58 4,58" fill="none" stroke="${primary}" stroke-opacity=".24" stroke-width="1.5"/><polygon points="36,58 68,4 4,4" fill="none" stroke="${accent}" stroke-opacity=".14" stroke-width="1"/></pattern>`,
    seal: `<pattern id="pat" width="84" height="84" patternUnits="userSpaceOnUse"><circle cx="42" cy="42" r="24" fill="none" stroke="${primary}" stroke-opacity=".22" stroke-width="1.5"/><rect x="28" y="28" width="28" height="28" transform="rotate(45 42 42)" fill="none" stroke="${accent}" stroke-opacity=".18" stroke-width="1.2"/></pattern>`
  };

  const centerArt: Record<CustomEchoMotif, string> = {
    watch: `
      <rect x="282" y="138" width="36" height="32" rx="6" fill="none" stroke="${accent}" stroke-width="4"/>
      <circle cx="300" cy="126" r="18" fill="none" stroke="${primary}" stroke-width="3.5"/>
      <circle cx="300" cy="390" r="172" fill="#0d0b14" fill-opacity=".68" stroke="${accent}" stroke-width="4.5"/>
      <circle cx="300" cy="390" r="144" fill="none" stroke="${primary}" stroke-opacity=".8" stroke-width="2.5" stroke-dasharray="6 10"/>
      <circle cx="300" cy="390" r="108" fill="none" stroke="${accent}" stroke-opacity=".55" stroke-width="2"/>
      <path d="M300 242v24M300 514v24M152 390h24M424 390h24M196 286l17 17M387 477l17 17M404 286l-17 17M213 477l-17 17" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="300" cy="390" r="56" fill="none" stroke="${primary}" stroke-width="2.5"/>
      <path d="M300 390V296M300 390l66 38" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="300" cy="390" r="11" fill="${accent}"/>`,
    shield: `
      <path d="M300 165 452 228v152c0 120-68 206-152 256-84-50-152-136-152-256V228Z" fill="#0c0b14" fill-opacity=".74" stroke="${accent}" stroke-width="5"/>
      <path d="M300 200 422 250v126c0 98-54 170-122 214-68-44-122-116-122-214V250Z" fill="none" stroke="${primary}" stroke-opacity=".82" stroke-width="3"/>
      <path d="M300 200v390M178 338h244" stroke="${accent}" stroke-opacity=".45" stroke-width="2.5"/>
      <polygon points="300,268 352,338 300,472 248,338" fill="${primary}" fill-opacity=".2" stroke="${accent}" stroke-width="3.5"/>
      <circle cx="300" cy="338" r="18" fill="${accent}" fill-opacity=".85"/>`,
    coin: `
      <circle cx="300" cy="390" r="168" fill="#0b0c16" fill-opacity=".74" stroke="${accent}" stroke-width="5"/>
      <circle cx="300" cy="390" r="142" fill="none" stroke="${primary}" stroke-opacity=".85" stroke-width="2.5" stroke-dasharray="10 8"/>
      <circle cx="300" cy="390" r="112" fill="none" stroke="${accent}" stroke-opacity=".6" stroke-width="2.5"/>
      <path d="M210 480 390 300M210 300 390 480" stroke="${accent}" stroke-width="4.5" stroke-linecap="round"/>
      <polygon points="300,256 328,390 300,524 272,390" fill="${primary}" fill-opacity=".26" stroke="${primary}" stroke-width="3"/>
      <circle cx="300" cy="390" r="24" fill="#0b0c16" stroke="${accent}" stroke-width="3.5"/>`,
    lantern: `
      <path d="M300 105v70" stroke="${accent}" stroke-width="4"/>
      <circle cx="300" cy="186" r="16" fill="none" stroke="${accent}" stroke-width="3.5"/>
      <path d="M236 226h128l24 38H212Z" fill="#0e1218" stroke="${accent}" stroke-width="4"/>
      <path d="M212 264h176l-24 252H236Z" fill="#0b1016" fill-opacity=".74" stroke="${primary}" stroke-width="4"/>
      <path d="M216 516h168l-28 40H244Z" fill="#0e1218" stroke="${accent}" stroke-width="4"/>
      <path d="M300 264v252M256 264l10 252M344 264l-10 252" stroke="${primary}" stroke-opacity=".55" stroke-width="2.5"/>
      <path d="M300 318c28 38 40 72 0 118c-40-46-28-80 0-118Z" fill="${accent}" fill-opacity=".85"/>
      <circle cx="300" cy="388" r="96" fill="none" stroke="${accent}" stroke-opacity=".32" stroke-width="2" stroke-dasharray="5 9"/>`,
    chronometer: `
      <circle cx="300" cy="390" r="188" fill="none" stroke="${primary}" stroke-opacity=".5" stroke-width="2.5"/>
      <ellipse cx="300" cy="390" rx="188" ry="74" transform="rotate(-28 300 390)" fill="none" stroke="${accent}" stroke-opacity=".75" stroke-width="3"/>
      <ellipse cx="300" cy="390" rx="188" ry="74" transform="rotate(28 300 390)" fill="none" stroke="${primary}" stroke-opacity=".75" stroke-width="3"/>
      <circle cx="300" cy="390" r="118" fill="#0a0915" fill-opacity=".76" stroke="${accent}" stroke-width="4"/>
      <polygon points="300,256 324,366 434,390 324,414 300,524 276,414 166,390 276,366" fill="${primary}" fill-opacity=".24" stroke="${accent}" stroke-width="3.5"/>
      <circle cx="300" cy="390" r="32" fill="#0a0915" stroke="${accent}" stroke-width="4"/>`,
    pendulum: `
      <path d="M160 222h280M300 130v290" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="300" cy="222" r="22" fill="#0d0b17" stroke="${accent}" stroke-width="3.5"/>
      <path d="M180 222v115M420 222v115" stroke="${primary}" stroke-width="2.5"/>
      <path d="M142 337h76l-38 56Z M382 337h76l-38 56Z" fill="${primary}" fill-opacity=".22" stroke="${primary}" stroke-width="3"/>
      <polygon points="300,418 358,504 300,618 242,504" fill="#0d0b17" fill-opacity=".8" stroke="${accent}" stroke-width="4.5"/>
      <polygon points="300,452 330,504 300,578 270,504" fill="${primary}" fill-opacity=".35" stroke="${primary}" stroke-width="2.5"/>`,
    prism: `
      <polygon points="300,152 464,392 300,632 136,392" fill="#0a0d18" fill-opacity=".76" stroke="${accent}" stroke-width="4.5"/>
      <polygon points="300,152 390,392 300,632 210,392" fill="${primary}" fill-opacity=".22" stroke="${primary}" stroke-width="3"/>
      <path d="M136 392h328M210 392l90-144 90 144-90 144Z" fill="none" stroke="${accent}" stroke-opacity=".8" stroke-width="2.8"/>
      <path d="M60 278 245 362M355 422 540 506M95 512 245 418M355 362 505 268" stroke="${accent}" stroke-opacity=".42" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="300" cy="392" r="18" fill="${accent}" fill-opacity=".9"/>`,
    seal: `
      <path d="M254 480 218 656l44-28 38 36V490M346 480l36 176-44-28-38 36V490" fill="${primary}" fill-opacity=".28" stroke="${accent}" stroke-width="3"/>
      <circle cx="300" cy="374" r="154" fill="#130914" fill-opacity=".8" stroke="${accent}" stroke-width="5"/>
      <circle cx="300" cy="374" r="126" fill="none" stroke="${primary}" stroke-width="3" stroke-dasharray="14 8"/>
      <circle cx="300" cy="374" r="96" fill="none" stroke="${accent}" stroke-opacity=".65" stroke-width="2.5"/>
      <polygon points="300,264 322,352 410,374 322,396 300,484 278,396 190,374 278,352" fill="${accent}" fill-opacity=".22" stroke="${accent}" stroke-width="3.5"/>
      <circle cx="300" cy="374" r="24" fill="${primary}" fill-opacity=".65" stroke="${accent}" stroke-width="3"/>`
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bgTop}"/><stop offset="1" stop-color="${bgBottom}"/></linearGradient><radialGradient id="glow" cx="50%" cy="48%" r="52%"><stop stop-color="${accent}" stop-opacity=".42"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>${patternDefs[motif]}</defs><rect width="600" height="800" fill="url(#bg)"/><circle cx="300" cy="390" r="320" fill="url(#glow)"/><rect width="600" height="800" fill="url(#pat)"/><rect x="36" y="36" width="528" height="728" rx="18" fill="none" stroke="${accent}" stroke-opacity=".35" stroke-width="2"/>${centerArt[motif]}<path d="M0 715Q150 655 300 715T600 715V800H0Z" fill="${bgBottom}" fill-opacity=".75"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

export const ECHO_TEMPLATES: Record<string, EchoTemplate> = {
  copper_dawn_thread: {
    id: 'copper_dawn_thread',
    name: 'Медная нить рассвета',
    bannerLabel: 'Обычный Отголосок',
    rarity: 'B',
    image: createPatternArt(['#3a2342', '#d2a27d', '#ffd69a'], '✦'),
    stats: {
      first: { type: 'hpPercent', maxValue: 15 },
      second: { type: 'defPercent', maxValue: 8, ascensionValues: [2, 4, 6, 8] }
    },
    passive: {
      name: 'Тёплый отблеск',
      description: 'Увеличивает наносимый урон.',
      valuesByResonance: [4, 5, 6, 7, 8],
      damageCondition: 'always'
    },
    history: 'Тонкая медная нить была найдена среди обломков старой обсерватории. На рассвете она ловит свет и на мгновение кажется золотой.',
    maxLevel: 80
  },
  stillwater_compass: {
    id: 'stillwater_compass',
    name: 'Компас тихой воды',
    bannerLabel: 'Обычный Отголосок',
    rarity: 'B',
    image: createPatternArt(['#12384b', '#68b7c9', '#b9f4ed'], '◇'),
    stats: {
      first: { type: 'atkPercent', maxValue: 8 },
      second: { type: 'hpPercent', maxValue: 10, ascensionValues: [2.5, 5, 7.5, 10] }
    },
    passive: {
      name: 'Верное течение',
      description: 'Увеличивает наносимый урон по противникам с элементальной аурой.',
      valuesByResonance: [5, 6, 7, 8, 9],
      damageCondition: 'aura'
    },
    history: 'Стрелка компаса не указывает на север. Она медленно вращается и замирает лишь тогда, когда рядом становится тихо.',
    maxLevel: 80
  },
  silent_mirror_shard: {
    id: 'silent_mirror_shard',
    name: 'Осколок безмолвного зеркала',
    bannerLabel: 'Редкий Отголосок',
    rarity: 'A',
    image: createPatternArt(['#34264f', '#bba7e8', '#f0d7ff'], '✧'),
    stats: {
      first: { type: 'atkPercent', maxValue: 12 },
      second: { type: 'critDamage', maxValue: 18, ascensionValues: [4.5, 9, 13.5, 18] }
    },
    passive: {
      name: 'Отражённая слабость',
      description: 'Увеличивает наносимый урон по противникам с дебаффом или меткой.',
      valuesByResonance: [8, 9, 10, 11, 12],
      damageCondition: 'debuff'
    },
    history: 'В зеркале не отражаются лица — только следы пережитых битв. Каждый осколок хранит чужую слабость и не произносит ни слова.',
    maxLevel: 80
  },
  deepwater_pulse: {
    id: 'deepwater_pulse',
    name: 'Пульс глубин',
    bannerLabel: 'Редкий Отголосок',
    rarity: 'A',
    image: createPatternArt(['#102f47', '#5bc3dd', '#c4f6ff'], '≈'),
    stats: {
      first: { type: 'hpPercent', maxValue: 18 },
      second: { type: 'atkPercent', maxValue: 10, ascensionValues: [2.5, 5, 7.5, 10] }
    },
    passive: {
      name: 'Ответная волна',
      description: 'Увеличивает наносимый урон по противникам с элементальной аурой.',
      valuesByResonance: [7, 8, 9, 10, 11],
      damageCondition: 'aura'
    },
    elementalResonance: {
      element: 'Hydro',
      description: 'Персонаж Гидро получает дополнительно +6% HP.',
      hpPercent: 6
    },
    history: 'В глубине старого колодца иногда слышен ровный гул. Он становится громче, когда кто-то решается сделать шаг навстречу неизвестности.',
    maxLevel: 80
  },
  amber_pocket_watch: {
    id: 'amber_pocket_watch',
    name: 'Янтарные карманные часы',
    bannerLabel: 'Обычный Отголосок',
    rarity: 'B',
    image: createCustomEchoArt(['#2d1f26', '#100c15', '#b78962', '#e8c488'], 'watch'),
    stats: {
      first: { type: 'atk', maxValue: 95 },
      second: { type: 'spdPercent', maxValue: 6, ascensionValues: [1.5, 3, 4.5, 6] }
    },
    passive: {
      name: 'Ровный ход',
      description: 'Увеличивает скорость (SPD) владельца.',
      valuesByResonance: [3, 3.5, 4, 4.5, 5],
      statType: 'spdPercent'
    },
    history: 'Маленькие латунные часы давно потеряли заводной ключ, но их стрелки всё ещё отсчитывают ровный ритм для каждого, кто держит их в ладони.',
    maxLevel: 80
  },
  obsidian_shield_crest: {
    id: 'obsidian_shield_crest',
    name: 'Обсидиановый герб стража',
    bannerLabel: 'Обычный Отголосок',
    rarity: 'B',
    image: createCustomEchoArt(['#212233', '#0b0c14', '#8e98ad', '#d6b878'], 'shield'),
    stats: {
      first: { type: 'defPercent', maxValue: 14 },
      second: { type: 'hpPercent', maxValue: 10, ascensionValues: [2.5, 5, 7.5, 10] }
    },
    passive: {
      name: 'Каменная выдержка',
      description: 'Увеличивает DEF владельца.',
      valuesByResonance: [6, 7.5, 9, 10.5, 12],
      statType: 'defPercent'
    },
    history: 'На грубом тёмном камне высечен знак старого гарнизона. Сквозь десятилетия поверхность осталась гладкой и холодной, словно всё ещё отражает чужие удары.',
    maxLevel: 80
  },
  silver_duel_coin: {
    id: 'silver_duel_coin',
    name: 'Серебряная монета дуэлянта',
    bannerLabel: 'Обычный Отголосок',
    rarity: 'B',
    image: createCustomEchoArt(['#28223d', '#0d0b17', '#b5accf', '#e7c6d8'], 'coin'),
    stats: {
      first: { type: 'atkPercent', maxValue: 9 },
      second: { type: 'critRate', maxValue: 6, ascensionValues: [1.5, 3, 4.5, 6] }
    },
    passive: {
      name: 'Решающий бросок',
      description: 'Увеличивает наносимый урон по противникам с дебаффом или меткой.',
      valuesByResonance: [5, 6, 7, 8, 9],
      damageCondition: 'debuff'
    },
    history: 'Монета с двумя разными сторонами — орлом и расколотым щитом. Её подбрасывали перед поединками, чтобы судьба выбрала того, кто нанесёт первый удар.',
    maxLevel: 80
  },
  lantern_of_quiet_paths: {
    id: 'lantern_of_quiet_paths',
    name: 'Фонарь тихих троп',
    bannerLabel: 'Обычный Отголосок',
    rarity: 'B',
    image: createCustomEchoArt(['#192d34', '#090f15', '#76a89c', '#f0cf8c'], 'lantern'),
    stats: {
      first: { type: 'hpPercent', maxValue: 14 },
      second: { type: 'spdPercent', maxValue: 5, ascensionValues: [1.25, 2.5, 3.75, 5] }
    },
    passive: {
      name: 'Негасимый фитиль',
      description: 'Увеличивает максимальное HP владельца.',
      valuesByResonance: [6, 7.5, 9, 10.5, 12],
      statType: 'hpPercent'
    },
    history: 'Тусклый дорожный фонарь не освещает весь горизонт, но его ровный огонёк никогда не гаснет под ветром, позволяя не сбиться с пути в темноте.',
    maxLevel: 80
  },
  chronometer_of_hollow_stars: {
    id: 'chronometer_of_hollow_stars',
    name: 'Хронометр полых звёзд',
    bannerLabel: 'Редкий Отголосок',
    rarity: 'A',
    image: createCustomEchoArt(['#271d3f', '#0a0814', '#a77bbe', '#edd39a'], 'chronometer'),
    stats: {
      first: { type: 'atk', maxValue: 135 },
      second: { type: 'critRate', maxValue: 9, ascensionValues: [2.25, 4.5, 6.75, 9] }
    },
    passive: {
      name: 'Безупречный отсчёт',
      description: 'Увеличивает наносимый урон.',
      valuesByResonance: [7, 8.5, 10, 11.5, 13],
      damageCondition: 'always'
    },
    history: 'Астрономический хронометр, отсчитывающий орбиты давно погасших созвездий. Его маятник находит мгновение покоя перед самым точным ударом.',
    maxLevel: 80
  },
  pendulum_of_equilibrium: {
    id: 'pendulum_of_equilibrium',
    name: 'Маятник равновесия',
    bannerLabel: 'Редкий Отголосок',
    rarity: 'A',
    image: createCustomEchoArt(['#22263f', '#0b0c18', '#9eb8db', '#d9bce8'], 'pendulum'),
    stats: {
      first: { type: 'hpPercent', maxValue: 16 },
      second: { type: 'spdPercent', maxValue: 8, ascensionValues: [2, 4, 6, 8] }
    },
    passive: {
      name: 'Инерция такта',
      description: 'Увеличивает скорость (SPD) владельца.',
      valuesByResonance: [4, 5, 6, 7, 8],
      statType: 'spdPercent'
    },
    history: 'Подвешенный на тонкой серебряной нити груз качается строго в такт дыханию владельца, не позволяя спешке или сомнениям нарушить порядок действий.',
    maxLevel: 80
  },
  aegis_prism: {
    id: 'aegis_prism',
    name: 'Эгида гранёной призмы',
    bannerLabel: 'Редкий Отголосок',
    rarity: 'A',
    image: createCustomEchoArt(['#1d273b', '#090c16', '#92b2cf', '#dfd0b8'], 'prism'),
    stats: {
      first: { type: 'def', maxValue: 130 },
      second: { type: 'defPercent', maxValue: 14, ascensionValues: [3.5, 7, 10.5, 14] }
    },
    passive: {
      name: 'Преломлённый натиск',
      description: 'Увеличивает наносимый урон.',
      valuesByResonance: [6, 7.5, 9, 10.5, 12],
      damageCondition: 'always'
    },
    history: 'Многогранный кристалл расщепляет силу входящего удара на десятки безвредных лучей, превращая саму стойкость владельца в грозное оружие.',
    maxLevel: 80
  },
  crimson_wax_seal: {
    id: 'crimson_wax_seal',
    name: 'Сургучная печать странника',
    bannerLabel: 'Редкий Отголосок',
    rarity: 'A',
    image: createCustomEchoArt(['#381c2e', '#110812', '#c87e9e', '#e4c287'], 'seal'),
    stats: {
      first: { type: 'atkPercent', maxValue: 13 },
      second: { type: 'critDamage', maxValue: 16, ascensionValues: [4, 8, 12, 16] }
    },
    passive: {
      name: 'Воля пути',
      description: 'Увеличивает ATK владельца.',
      valuesByResonance: [6, 7.5, 9, 10.5, 12],
      statType: 'atkPercent'
    },
    history: 'Старинная печать без имени и герба дома. Её оставляли на письмах те, кто давно отказался от покровителей и полагался лишь на собственную силу.',
    maxLevel: 80
  },
  streets_remember_rain: {
    id: 'streets_remember_rain',
    name: 'Улицы помнят дождь',
    bannerLabel: 'Отголосок Лиоры',
    rarity: 'S',
    image: 'https://i.postimg.cc/sxrv4cnX/Liora-pod-dozdem-v-nebesnom-gorode.png',
    stats: {
      first: { type: 'hpPercent', maxValue: 24 },
      second: { type: 'defPercent', maxValue: 12, ascensionValues: [2, 4.5, 7.5, 12] }
    },
    passive: {
      name: 'Всё повторяется',
      description: 'Увеличивает эффективность создаваемого владельцем Эха.',
      valuesByResonance: [8, 10, 12, 14, 16]
    },
    elementalResonance: {
      element: 'Hydro',
      description: 'Hydro-персонаж получает дополнительно +8% HP.',
      hpPercent: 8
    },
    personalResonance: {
      characterIds: ['liora'],
      description: 'Когда Эхо Лиоры воспроизводит лечение, оно дополнительно восстанавливает HP союзнику в размере 1,5% от макс. HP Лиоры.',
      echoHealingHpPercent: 1.5
    },
    history: 'Говорят, в Эйдолии дождь никогда не идёт дважды одинаково.\n\nЛиора однажды остановилась посреди незнакомой улицы, чтобы переждать небольшой дождь. Она раскрыла зонт и заметила, что капли, падающие на его поверхность, звучат как тихая мелодия.\n\nКогда дождь закончился, улицы вокруг неё изменились. Но девушка не стала искать дорогу обратно. Она лишь улыбнулась и продолжила прогулку.\n\nВедь если место исчезло, это ещё не значит, что оно перестало существовать.',
    maxLevel: 80
  },
  when_the_last_rose_burns: {
    id: 'when_the_last_rose_burns',
    name: 'Когда догорит последняя роза',
    bannerLabel: 'Персональное Созвучие: Селина',
    rarity: 'S',
    image: 'https://i.postimg.cc/43NXQ0bN/Lunnaa-oranzerea-i-siausaa-roza.png',
    stats: {
      first: { type: 'atkPercent', maxValue: 12 },
      second: { type: 'hpPercent', maxValue: 12, ascensionValues: [3, 6, 9, 12] }
    },
    passive: {
      name: 'Пламя под лепестками',
      description: 'Когда владелец лечит союзника или накладывает щит, его ATK увеличивается на 8% на 2 хода. Каждый вид активации срабатывает не более одного раза за ход. При одновременном лечении и наложении щита бонус дополнительно увеличивается на 4%. Эффект складывается до 2 раз; повторное срабатывание обновляет длительность.',
      valuesByResonance: [8, 9, 10, 11, 12]
    },
    elementalResonance: {
      element: 'Pyro',
      description: 'Пиро-персонаж получает дополнительно +8% Пиро урона.',
      pyroDamagePercent: 8
    },
    personalResonance: {
      characterIds: ['selina'],
      description: 'Когда Селина использует «Пламенный Вальс Роз», союзники под действием её щита «Алая Роза» получают +10% ATK на 2 хода.',
      atkPercent: 10,
      durationTurns: 2,
      skillName: 'Пламенный Вальс Роз'
    },
    history: 'Говорят, в одном старом саду росли розы, которые никогда не увядали.\n\nИх лепестки сохраняли тепло даже посреди зимы, а в темноте между шипами можно было увидеть крошечные огоньки. Садовники утверждали, что цветы питаются не солнечным светом, а воспоминаниями людей, которые когда-то приходили сюда.\n\nОднажды девушка в чёрном платье остановилась возле самой большой розы. Она долго смотрела на неё, прежде чем осторожно коснуться лепестка.\n\nЦветок вспыхнул.\n\nНо девушка не испугалась. Она лишь улыбнулась и протянула руку, позволяя маленьким языкам пламени обвиться вокруг пальцев.\n\nС тех пор в саду больше никто не видел увядающих цветов.\n\nА по ночам среди роз иногда можно услышать тихую мелодию. Будто кто-то танцует в одиночестве, стараясь не разбудить весь мир.',
    maxLevel: 80
  },
  oath_of_the_last_ember: {
    id: 'oath_of_the_last_ember',
    name: 'Клятва последнего угля',
    bannerLabel: 'Персональное Созвучие: Ашер',
    rarity: 'S',
    image: "https://i.postimg.cc/BbWyybyz/Tihij-ogon'-v-zabrosennoj-kuznice.png",
    stats: {
      first: { type: 'atk', maxValue: 160 },
      second: { type: 'critDamage', maxValue: 21, ascensionValues: [5.25, 10.5, 15.75, 21] }
    },
    passive: {
      name: 'Закалка пламенем',
      description: 'Когда владелец наносит Дендро-урон или накладывает Дендро-ауру, он получает заряд «Угольной закалки» на 2 хода (до 2 зарядов). Каждый заряд увеличивает ATK на указанное значение; против Горящих врагов каждый заряд также увеличивает крит. урон на указанное значение. При максимуме повторный заряд обновляет длительность.',
      valuesByResonance: [8, 9, 10, 11, 12],
      secondaryValuesByResonance: [6, 7, 8, 9, 10]
    },
    elementalResonance: {
      element: 'Dendro',
      description: 'Дендро-урон владельца увеличен на 10%.',
      dendroDamagePercent: 10
    },
    personalResonance: {
      characterIds: ['asher'],
      description: 'Когда Ашер связывает союзника навыком «Цепи Тлеющего Угля», связанный персонаж получает половину бонуса ATK от «Угольной закалки» Ашера и полный бонус крит. урона против Горящих противников.',
      linkSkillId: 'sm_e'
    },
    history: '«Говорят, хороший кузнец способен заставить металл запомнить форму, которую тот никогда не принимал. Но Ашер никогда не верил в подобные истории.\n\nДля него кузнечное дело — не магия. Это терпение, сила и готовность снова и снова поднимать молот, даже когда руки уже не слушаются.\n\nОднажды в его мастерской погас последний горн. Угли давно превратились в пепел, а раскалённый металл застыл, не успев принять нужную форму.\n\nАшер не стал разжигать огонь заново. Он просто положил ладонь на холодную наковальню и произнёс клятву.\n\nС тех пор говорят, что в его мастерской никогда не бывает по-настоящему холодно.\nДаже если огонь погас, уголь продолжает помнить тепло».',
    maxLevel: 80
  },
  the_right_of_the_last_shot: {
    id: 'the_right_of_the_last_shot',
    name: 'Право последнего выстрела',
    bannerLabel: 'Персональное Созвучие: Сайрус',
    rarity: 'S',
    image: 'https://i.postimg.cc/0jB6PgY3/Alaa-duelantka-u-razbitogo-zerkala.png',
    stats: {
      first: { type: 'atk', maxValue: 160 },
      second: { type: 'critDamage', maxValue: 21, ascensionValues: [5.25, 10.5, 15.75, 21] }
    },
    passive: {
      name: 'Последнее предупреждение',
      description: 'Увеличивает урон владельца по противникам с дебаффом или меткой на указанный процент.',
      valuesByResonance: [18, 21, 24, 27, 30]
    },
    personalResonance: {
      characterIds: ['cyrus'],
      description: 'Пока на противнике присутствует метка «Дуэль», Сайрус получает +10% ATK.'
    },
    history: '«В этом особняке никогда не любили незваных гостей. Особенно тех, кто приходил с оружием в руках».\n\nКогда-то здесь устраивали пышные приёмы. Хрустальные люстры освещали мраморные залы, за закрытыми дверями заключались сделки, а за длинными столами решались судьбы людей.\n\nТеперь от прежней роскоши остались лишь разбитые бокалы, следы на полу и запах пороха.\n\nГоворят, последняя гостья покинула особняк только после того, как закончила свою дуэль.\nОна не оставила ни свидетелей, ни объяснений.\nТолько одну фразу, написанную на зеркале:\n«Я предупреждала, что второго выстрела не будет».',
    maxLevel: 80
  },
  oath_that_outlived_eternity: {
    id: 'oath_that_outlived_eternity',
    name: 'Клятва, пережившая вечность',
    bannerLabel: 'Персональное Созвучие: Аларик',
    rarity: 'S',
    image: 'https://i.postimg.cc/15cfMjY8/Melancholijny-straznik-w-ruinach-katedry.png',
    stats: {
      first: { type: 'def', maxValue: 160 },
      second: { type: 'critDamage', maxValue: 21, ascensionValues: [5.25, 10.5, 15.75, 21] }
    },
    passive: {
      name: 'Нести то, что не вынести другим',
      description: 'Когда владелец получает урон (включая урон по щиту), его DEF увеличивается на указанное значение на 2 хода (до 5 зарядов; повторное получение обновляет длительность). При достижении 5 зарядов следующий ультимейт наносит дополнительный урон в размере указанного процента от основной характеристики владельца, после чего все заряды расходуются.',
      valuesByResonance: [4, 5, 6, 7, 8],
      secondaryValuesByResonance: [20, 25, 30, 35, 40]
    },
    elementalResonance: {
      element: 'Geo',
      description: 'Гео-персонаж получает дополнительно +8% DEF.',
      defPercent: 8
    },
    personalResonance: {
      characterIds: ['alaric'],
      description: 'При получении перенаправленного урона от союзников под «Священным обетом» Аларик получает 1 дополнительный заряд эффекта Отголоска (не чаще 1 раза за ход). При использовании «Завет непоколебимой веры» дополнительно наносит 10% Гео-урона от своей DEF за каждый активный заряд «Долга веры».',
      faithDmgPerStackPercent: 10
    },
    history: '«Он не просил разделить с ним эту ношу. Не просил благодарности и не ждал, что кто-нибудь запомнит его имя. Он просто продолжал стоять перед алтарём, пока остальные могли идти дальше. И когда даже камень начал трескаться под тяжестью принесённых клятв, он не отступил».',
    maxLevel: 80
  },
  mirror_remembering_the_touch: {
    id: 'mirror_remembering_the_touch',
    name: 'Зеркало, помнящее прикосновение',
    bannerLabel: 'Персональное Созвучие: Мириэль',
    rarity: 'S',
    image: "https://i.postimg.cc/rp6VNQ7S/Mirie-l'-sredi-zerkal-i-zvezd.png",
    stats: {
      first: { type: 'atkPercent', maxValue: 12 },
      second: { type: 'critDamage', maxValue: 21, ascensionValues: [5.25, 10.5, 15.75, 21] }
    },
    passive: {
      name: 'След на холодном стекле',
      description: 'Когда экипированный персонаж перенаправляет одиночную атаку противника, его Крио урон увеличивается на указанное значение на 2 хода (до 3 зарядов). Повторное срабатывание обновляет длительность эффекта.',
      valuesByResonance: [6, 7, 8, 9, 10]
    },
    elementalResonance: {
      element: 'Cryo',
      description: 'Крио-персонаж получает дополнительно +8% CRIT DMG.',
      critDamagePercent: 8
    },
    personalResonance: {
      characterIds: ['miriel'],
      description: 'Когда Мириэль накапливает 3 Отпечатка и разрушает зеркало, длительность усиления Крио урона от пассивного эффекта Отголоска обновляется.'
    },
    history: 'Отголосок, сохранивший воспоминание о девушке, которая никогда не могла прикоснуться к настоящему миру.\n\nГоворят, что если долго смотреть в его поверхность, можно заметить силуэт, стоящий по другую сторону стекла. Он не повторяет движений смотрящего. Он лишь ждёт, когда тот отвернётся.\n\nИ даже после того, как зеркало разобьётся, отражение продолжает помнить каждого, кто к нему прикасался.',
    maxLevel: 80
  },
  where_flowers_remember_the_sea: {
    id: 'where_flowers_remember_the_sea',
    name: 'Там, где цветы помнят море',
    bannerLabel: 'Персональное Созвучие: Авелин',
    rarity: 'S',
    image: 'https://i.postimg.cc/d0dnTNmY/Rozovyj-sad-u-mramornogo-fontana.png',
    stats: {
      first: { type: 'hpPercent', maxValue: 18 },
      second: { type: 'spdPercent', maxValue: 10, ascensionValues: [2.5, 5, 7.5, 10] }
    },
    passive: {
      name: 'Сад вечного прилива',
      description: 'Когда владелец использует ультимейт, весь отряд увеличивает наносимый элементальный урон на указанный процент за каждый заряд на 2 хода. Складывается до 3 раз; при получении нового заряда длительность всех зарядов обновляется у каждого союзника.',
      valuesByResonance: [3, 3.5, 4, 4.5, 5]
    },
    elementalResonance: {
      element: 'Hydro',
      description: 'Гидро-персонажи дополнительно получают +8% HP.',
      hpPercent: 8
    },
    personalResonance: {
      characterIds: ['aveline'],
      description: 'Каждый заряд «Сада вечного прилива» дополнительно увеличивает бонус элементального урона на +1%.'
    },
    history: 'В саду, которого не существовало ни на одной карте, всегда шумело море.\n\nЕго волны никогда не достигали берега, а лепестки никогда не опускались на землю. Они кружились в воздухе, словно кто-то однажды попросил время остановиться.\n\nДевушка приходила туда каждый вечер. Она поливала цветы морской водой, разговаривала с ними и оставляла на берегу маленькие ракушки.\n\nОднажды её спросили, почему она продолжает ухаживать за садом, если тот никогда не увянет.\n\nОна лишь улыбнулась.\n«Даже вечная красота заслуживает заботы».',
    maxLevel: 80
  },
  applause_in_an_empty_hall: {
    id: 'applause_in_an_empty_hall',
    name: 'Аплодисменты в пустом зале',
    bannerLabel: 'Персональное Созвучие: Маэстро',
    rarity: 'S',
    image: 'https://i.postimg.cc/rszr5KXq/Melanholicnyj-maestro-v-goticeskom-teatre.png',
    stats: {
      first: { type: 'atk', maxValue: 160 },
      second: { type: 'critDamage', maxValue: 21, ascensionValues: [5.25, 10.5, 15.75, 21] }
    },
    passive: {
      name: 'Дирижёр последнего аккорда',
      description: 'Когда экипированный персонаж умением продвигает ход союзников, все затронутые союзники получают эффект «Сольная партия» на 1 ход: урон одиночных атак увеличивается на указанный процент, а по противникам с отрицательным эффектом или меткой наносимый урон дополнительно увеличивается на 6%.',
      valuesByResonance: [10, 12, 14, 16, 18]
    },
    elementalResonance: {
      element: 'Electro',
      description: 'Электро-персонаж получает дополнительно 12% Электро урона.',
      electroDamagePercent: 12
    },
    personalResonance: {
      characterIds: ['maestro'],
      description: 'Когда Маэстро атакует противника с Меткой Изоляции, его CRIT Rate увеличивается на 12%.'
    },
    history: 'Когда-то в этом зале собирались сотни людей. Они приходили услышать музыку, которая, по слухам, могла заставить остановиться даже время.\n\nМаэстро никогда не смотрел на публику. Его внимание всегда было приковано к инструменту, движению смычка и каждой ноте, которую он выпускал в пространство.\n\nОднажды зал опустел.\nСначала исчезли зрители. Затем музыканты. Потом даже воспоминания о концертах перестали существовать.\n\nНо каждую ночь из здания всё ещё доносилась скрипка.\nИ если прислушаться, можно было услышать, как в конце каждой композиции кто-то начинает аплодировать.',
    maxLevel: 80
  },
  beyond_protocol: {
    id: 'beyond_protocol',
    name: 'За пределами протокола',
    bannerLabel: 'Персональное Созвучие: Сельва',
    rarity: 'S',
    image: 'https://i.postimg.cc/6pr8YVTd/Hakersa-v-neonovom-servernom-mire.png',
    stats: {
      first: { type: 'atk', maxValue: 160 },
      second: { type: 'critDamage', maxValue: 21, ascensionValues: [5.25, 10.5, 15.75, 21] }
    },
    passive: {
      name: 'Полный контроль',
      description: 'После использования элементального навыка персонаж получает эффект «Перехват» на 2 хода. Пока действует «Перехват», урон персонажа увеличивается на указанный процент.',
      valuesByResonance: [12, 15, 18, 21, 24]
    },
    elementalResonance: {
      element: 'Electro',
      description: 'Электро-персонаж дополнительно получает +8% Электро урона.',
      electroDamagePercent: 8
    },
    personalResonance: {
      characterIds: ['selva'],
      description: 'Мега-атаки Сельвы дополнительно наносят +8% Электро урона, пока действует «Перехват».'
    },
    history: 'В мире, где информация стала ценнее золота, существуют двери, которые невозможно открыть ключом.\n\nЗа ними хранятся чужие секреты, забытые воспоминания и данные, которые никогда не должны были попасть в чужие руки.\n\nБольшинство людей даже не пытаются искать вход.\n\nНекоторые тратят годы на изучение защитных систем.\n\nИ лишь единицы понимают, что любая защита имеет свою слабость.\n\nНа одном из мониторов медленно меняются строки неизвестного кода. За ними появляется новое окно. Затем ещё одно. И ещё.\n\nСистема сообщает об обнаружении постороннего подключения.\n\nЧерез несколько секунд предупреждение исчезает.\n\nНикакого взлома не было.\n\nПо крайней мере, именно так теперь утверждает сама система.',
    maxLevel: 80
  },
  echo_beyond_the_signal: {
    id: 'echo_beyond_the_signal',
    name: 'Эхо за пределами сигнала',
    bannerLabel: 'Персональное Созвучие: Нейрон',
    rarity: 'S',
    image: 'https://i.postimg.cc/pXwmxG36/Neonovyj-nejronnyj-strannik.png',
    stats: {
      first: { type: 'atk', maxValue: 180 },
      second: { type: 'critDamage', maxValue: 20, ascensionValues: [5, 10, 15, 20] }
    },
    passive: {
      name: 'Непрерывная передача',
      description: 'Когда владелец наносит урон противнику, на котором присутствует хотя бы один элементальный статус или дебафф, его урон увеличивается на указанный процент на 2 хода. Эффект складывается до 2 раз. Повторное срабатывание обновляет длительность.',
      valuesByResonance: [6, 7, 8, 9, 10]
    },
    elementalResonance: {
      element: 'Electro',
      description: 'Электро-персонаж дополнительно получает +8% урона против противников, находящихся под действием статуса или дебаффа.',
      conditionalDebuffDamagePercent: 8
    },
    personalResonance: {
      characterIds: ['neuron'],
      description: 'Когда Нейрон наносит урон противнику со статусом или дебаффом, получает 1 заряд «Синапса» (не чаще 1 раза за действие). Каждый заряд увеличивает его ATK на 5% на 2 хода. Максимум 3 заряда.'
    },
    history: 'В глубине пространства, где не существует ни времени, ни расстояния, продолжает работать неизвестная система.\n\nЕё импульсы не имеют источника. Каждый сигнал порождает следующий, каждая мысль становится частью бесконечной цепочки. Иногда среди тысяч одинаковых вспышек появляется одна особенная — будто кто-то пытается передать сообщение из-за пределов доступной сети.\n\nНо получатель давно перестал ждать сообщения. Теперь он сам является частью сигнала.',
    maxLevel: 80
  },
  oath_left_in_ink: {
    id: 'oath_left_in_ink',
    name: 'Клятва, оставленная чернилами',
    bannerLabel: 'Персональное Созвучие: Мо Янь',
    rarity: 'S',
    image: "https://i.postimg.cc/BvpKp5bV/Mo-An-i-cernil'nyj-drakon-hrama.png",
    stats: {
      first: { type: 'hpPercent', maxValue: 18 },
      second: { type: 'atkPercent', maxValue: 12, ascensionValues: [3, 6, 9, 12] }
    },
    passive: {
      name: 'Пока чернила не высохнут',
      description: 'Когда экипированный персонаж накладывает щит или восстанавливает HP союзнику, все члены отряда получают эффект «Защищённая запись» на 2 хода. «Защищённая запись» увеличивает ATK всех союзников на указанный процент. Эффект не складывается. Повторная активация обновляет его длительность.',
      valuesByResonance: [10, 12, 14, 16, 18]
    },
    elementalResonance: {
      element: 'Geo',
      description: 'Гео-персонаж дополнительно получает 10% Гео урона, пока действует «Защищённая запись».',
      conditionalGeoDamagePercent: 10
    },
    personalResonance: {
      characterIds: ['moyan'],
      description: 'Когда Мо Янь активирует «Оживление рукописи»: лечение всех союзников увеличивается на 15%, а все союзники получают 8% снижения получаемого урона на 2 хода.'
    },
    history: 'На столе лежит раскрытая рукопись. Рядом стоит небольшая каменная чернильница, а возле неё — кисть с тёмными ворсинками. Несколько листов уже заполнены изящными иероглифами.\n\nМолодой человек медленно проводит последнюю черту. Золотистая печать появляется в нижнем углу страницы.\n\n«Слова имеют удивительное свойство. Они способны пережить того, кто их произнёс, и сохранить обещание даже тогда, когда сам человек о нём забудет.\n\nНо обещание, которое ничего не стоит, не заслуживает того, чтобы его записывали.\n\nПоэтому я оставлю здесь свою подпись.\n\nПока эта рукопись существует, моё слово не будет нарушено».\n\nОн закрывает книгу. Чернила на последней странице ещё не успели высохнуть.',
    maxLevel: 80
  },
  two_tracks_on_one_path: {
    id: 'two_tracks_on_one_path',
    name: 'Два следа на одной тропе',
    bannerLabel: 'Персональное Созвучие: Фенрис',
    rarity: 'S',
    image: 'https://i.postimg.cc/bNfBSbDW/Fenris-i-volk-u-vecernego-kostra.png',
    stats: {
      first: { type: 'atk', maxValue: 160 },
      second: { type: 'critRate', maxValue: 12, ascensionValues: [3, 6, 9, 12] }
    },
    passive: {
      name: 'Инстинкт совместной охоты',
      description: 'Когда экипированный персонаж наносит урон, он получает 1 заряд «Охотничьего инстинкта» (до 3 зарядов, не чаще 1 раза за атаку; длительность не ограничена). Каждый заряд увеличивает ATK персонажа на указанный процент. При достижении 3 зарядов следующая атака дополнительно наносит указанный процент ATK в виде дополнительного урона, после чего все заряды поглощаются.',
      valuesByResonance: [5, 6, 7, 8, 9],
      secondaryValuesByResonance: [40, 45, 50, 55, 60]
    },
    elementalResonance: {
      element: 'Dendro',
      description: 'Дендро-персонаж получает дополнительно 8% ATK.',
      atkPercent: 8
    },
    personalResonance: {
      characterIds: ['fenris'],
      description: 'Атаки Охотника (Дендро) и Зверя (Физ.) считаются отдельными источниками для накопления «Охотничьего инстинкта». Когда Охотник наносит урон, следующий удар Зверя получает дополнительно 12% урона (не чаще 1 раза за ход). Активация «Команды: Зверь» в режиме Защиты даёт 1 заряд «Охотничьего инстинкта».'
    },
    history: 'Когда-то охотник отправился в лес, из которого никто не возвращался.\n\nОн не искал славы, богатства или признания. Его единственной целью было найти того, кто однажды спас ему жизнь.\n\nГоды прошли, но лес так и не отпустил их обоих.\n\nТеперь они идут по одной тропе. Один держит оружие, другой обнажает клыки. Они не нуждаются в приказах и не ждут благодарности.\n\nОни знают лишь одно: пока один из них способен идти, другой никогда не останется позади.\n\n«Я слышу твои шаги. Даже когда вокруг совершенно тихо».',
    maxLevel: 80
  }
};

export const STANDARD_ECHO_POOL = [
  'beyond_protocol',
  'echo_beyond_the_signal',
  'oath_left_in_ink',
  'two_tracks_on_one_path'
];

export const LIMITED_ECHO_BANNER_IDS = [
  'oath_that_outlived_eternity',
  'mirror_remembering_the_touch',
  'where_flowers_remember_the_sea',
  'applause_in_an_empty_hall'
];

export const getEchoStatValue = (
  template: EchoTemplate,
  stat: 'first' | 'second',
  level: number
): number => {
  const clampedLevel = Math.max(1, Math.min(template.maxLevel, level));
  if (stat === 'first') {
    return template.stats.first.maxValue * clampedLevel / template.maxLevel;
  }

  const milestones = template.stats.second.ascensionValues;
  const tier = Math.min(milestones.length - 1, Math.floor((clampedLevel - 1) / 20));
  const tierStartLevel = tier * 20;
  const tierStartValue = tier === 0 ? 0 : milestones[tier - 1];
  const progress = (clampedLevel - tierStartLevel) / 20;
  return tierStartValue + (milestones[tier] - tierStartValue) * progress;
};

export const getEchoLevelCap = (ascension: number): number =>
  Math.min(80, 20 * (Math.max(0, Math.min(3, ascension)) + 1));
