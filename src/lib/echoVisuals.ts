import { EchoTemplate } from '../types';

export type EchoRarity = EchoTemplate['rarity'];

export type EchoMotifKind =
  | 'cathedral'
  | 'mirror'
  | 'ocean_flora'
  | 'symphony'
  | 'rain'
  | 'ember_rose'
  | 'forge'
  | 'duel'
  | 'protocol'
  | 'signal'
  | 'ink'
  | 'trail'
  | 'compass'
  | 'thread';

export interface EchoThematicVisual {
  motif: EchoMotifKind;
  subtitle: string;
  backdropTint: string;
  accentHex: string;
  secondaryHex: string;
}

export interface EchoRarityMaterial {
  label: string;
  frameBorderClass: string;
  innerRingClass: string;
  surfaceTintClass: string;
  ornamentColor: string;
  cornerOpacity: number;
  hasFiligree: boolean;
  hasSheen: boolean;
  hasPaperGrain: boolean;
  hasCrystalFacets: boolean;
  particleColor: string;
}

export const ECHO_RARITY_MATERIALS: Record<EchoRarity, EchoRarityMaterial> = {
  B: {
    label: 'B-Отголосок',
    frameBorderClass: 'border-white/15',
    innerRingClass: 'border-white/[0.08]',
    surfaceTintClass: 'from-[#211B2B]/10 via-transparent to-[#17141F]/35',
    ornamentColor: '#A9A1B2',
    cornerOpacity: 0.45,
    hasFiligree: false,
    hasSheen: false,
    hasPaperGrain: true,
    hasCrystalFacets: false,
    particleColor: 'rgba(169, 161, 178, 0.35)'
  },
  A: {
    label: 'A-Отголосок',
    frameBorderClass: 'border-[#A77BBE]/45',
    innerRingClass: 'border-[#F1EDF4]/20',
    surfaceTintClass: 'from-[#A77BBE]/[0.08] via-transparent to-[#17141F]/35',
    ornamentColor: '#C8BED6',
    cornerOpacity: 0.72,
    hasFiligree: false,
    hasSheen: true,
    hasPaperGrain: false,
    hasCrystalFacets: true,
    particleColor: 'rgba(167, 123, 190, 0.45)'
  },
  S: {
    label: 'S-Отголосок',
    frameBorderClass: 'border-[#D6B878]/65',
    innerRingClass: 'border-[#D6B878]/30',
    surfaceTintClass: 'from-[#D6B878]/[0.09] via-transparent to-[#17141F]/30',
    ornamentColor: '#D6B878',
    cornerOpacity: 0.92,
    hasFiligree: true,
    hasSheen: true,
    hasPaperGrain: false,
    hasCrystalFacets: false,
    particleColor: 'rgba(214, 184, 120, 0.55)'
  }
};

const ECHO_THEMATIC_MAP: Record<string, EchoThematicVisual> = {
  oath_that_outlived_eternity: {
    motif: 'cathedral',
    subtitle: 'Монумент несокрушимого обета',
    backdropTint: 'rgba(214, 184, 120, 0.08)',
    accentHex: '#D6B878',
    secondaryHex: '#A77BBE'
  },
  mirror_remembering_the_touch: {
    motif: 'mirror',
    subtitle: 'Осколки зазеркалья и звёздной пыли',
    backdropTint: 'rgba(167, 123, 190, 0.1)',
    accentHex: '#C5D8E8',
    secondaryHex: '#A77BBE'
  },
  where_flowers_remember_the_sea: {
    motif: 'ocean_flora',
    subtitle: 'Тихий прилив мраморного сада',
    backdropTint: 'rgba(213, 138, 185, 0.09)',
    accentHex: '#D58AB9',
    secondaryHex: '#9EC8DE'
  },
  applause_in_an_empty_hall: {
    motif: 'symphony',
    subtitle: 'Последний аккорд пустой сцены',
    backdropTint: 'rgba(167, 123, 190, 0.11)',
    accentHex: '#D6B878',
    secondaryHex: '#A77BBE'
  },
  streets_remember_rain: {
    motif: 'rain',
    subtitle: 'Мелодия капель над Эйдолией',
    backdropTint: 'rgba(158, 200, 222, 0.08)',
    accentHex: '#9EC8DE',
    secondaryHex: '#A77BBE'
  },
  when_the_last_rose_burns: {
    motif: 'ember_rose',
    subtitle: 'Лунная оранжерея и алый пепел',
    backdropTint: 'rgba(213, 138, 185, 0.09)',
    accentHex: '#D58AB9',
    secondaryHex: '#D6B878'
  },
  oath_of_the_last_ember: {
    motif: 'forge',
    subtitle: 'Неостывший жар забытой кузни',
    backdropTint: 'rgba(214, 184, 120, 0.09)',
    accentHex: '#D6B878',
    secondaryHex: '#D58AB9'
  },
  the_right_of_the_last_shot: {
    motif: 'duel',
    subtitle: 'Хрустальный отблеск последней дуэли',
    backdropTint: 'rgba(213, 138, 185, 0.09)',
    accentHex: '#D58AB9',
    secondaryHex: '#D6B878'
  },
  beyond_protocol: {
    motif: 'protocol',
    subtitle: 'Архитектура скрытого контура',
    backdropTint: 'rgba(167, 123, 190, 0.09)',
    accentHex: '#A77BBE',
    secondaryHex: '#D6B878'
  },
  echo_beyond_the_signal: {
    motif: 'signal',
    subtitle: 'Резонанс за границей импульса',
    backdropTint: 'rgba(167, 123, 190, 0.09)',
    accentHex: '#A77BBE',
    secondaryHex: '#D58AB9'
  },
  oath_left_in_ink: {
    motif: 'ink',
    subtitle: 'Печать нерушимого свитка',
    backdropTint: 'rgba(214, 184, 120, 0.08)',
    accentHex: '#D6B878',
    secondaryHex: '#A9A1B2'
  },
  two_tracks_on_one_path: {
    motif: 'trail',
    subtitle: 'Два силуэта у ночного костра',
    backdropTint: 'rgba(214, 184, 120, 0.08)',
    accentHex: '#D6B878',
    secondaryHex: '#9DC4A8'
  },
  copper_dawn_thread: {
    motif: 'thread',
    subtitle: 'Отблеск обсерватории на рассвете',
    backdropTint: 'rgba(214, 184, 120, 0.06)',
    accentHex: '#D6B878',
    secondaryHex: '#A9A1B2'
  },
  stillwater_compass: {
    motif: 'compass',
    subtitle: 'Стрелка замершей глади',
    backdropTint: 'rgba(169, 161, 178, 0.06)',
    accentHex: '#A9A1B2',
    secondaryHex: '#A77BBE'
  },
  silent_mirror_shard: {
    motif: 'mirror',
    subtitle: 'Холодная грань отражения',
    backdropTint: 'rgba(167, 123, 190, 0.08)',
    accentHex: '#A77BBE',
    secondaryHex: '#F1EDF4'
  },
  deepwater_pulse: {
    motif: 'ocean_flora',
    subtitle: 'Глубинный отклик старого колодца',
    backdropTint: 'rgba(167, 123, 190, 0.08)',
    accentHex: '#A77BBE',
    secondaryHex: '#9EC8DE'
  },
  amber_pocket_watch: {
    motif: 'compass',
    subtitle: 'Ровный ход золотого маятника',
    backdropTint: 'rgba(214, 184, 120, 0.07)',
    accentHex: '#D6B878',
    secondaryHex: '#A9A1B2'
  },
  obsidian_shield_crest: {
    motif: 'cathedral',
    subtitle: 'Каменный оплот старого гарнизона',
    backdropTint: 'rgba(169, 161, 178, 0.07)',
    accentHex: '#A9A1B2',
    secondaryHex: '#D6B878'
  },
  silver_duel_coin: {
    motif: 'duel',
    subtitle: 'Две грани перед первым выпадом',
    backdropTint: 'rgba(213, 138, 185, 0.07)',
    accentHex: '#C8BED6',
    secondaryHex: '#D58AB9'
  },
  lantern_of_quiet_paths: {
    motif: 'ember_rose',
    subtitle: 'Негасимый свет ночного странника',
    backdropTint: 'rgba(214, 184, 120, 0.07)',
    accentHex: '#D6B878',
    secondaryHex: '#9EC8DE'
  },
  chronometer_of_hollow_stars: {
    motif: 'mirror',
    subtitle: 'Орбиты давно угасших созвездий',
    backdropTint: 'rgba(167, 123, 190, 0.09)',
    accentHex: '#D6B878',
    secondaryHex: '#A77BBE'
  },
  pendulum_of_equilibrium: {
    motif: 'symphony',
    subtitle: 'Равновесие вдоха и шага',
    backdropTint: 'rgba(167, 123, 190, 0.09)',
    accentHex: '#C5D8E8',
    secondaryHex: '#A77BBE'
  },
  aegis_prism: {
    motif: 'mirror',
    subtitle: 'Преломлённый барьер кристалла',
    backdropTint: 'rgba(167, 123, 190, 0.09)',
    accentHex: '#C8BED6',
    secondaryHex: '#D6B878'
  },
  crimson_wax_seal: {
    motif: 'ink',
    subtitle: 'Свободная печать без герба дома',
    backdropTint: 'rgba(213, 138, 185, 0.09)',
    accentHex: '#D58AB9',
    secondaryHex: '#D6B878'
  }
};

const DEFAULT_ECHO_THEMATIC: EchoThematicVisual = {
  motif: 'cathedral',
  subtitle: 'Коллекционный отголосок памяти',
  backdropTint: 'rgba(167, 123, 190, 0.08)',
  accentHex: '#D6B878',
  secondaryHex: '#A77BBE'
};

export const getEchoThematicVisual = (echoId?: string): EchoThematicVisual =>
  (echoId && ECHO_THEMATIC_MAP[echoId]) || DEFAULT_ECHO_THEMATIC;

export const getEchoPassiveSummary = (template: EchoTemplate, resonance: number): string => {
  const val = template.passive.valuesByResonance[resonance - 1] ?? 0;
  const secondary = template.passive.secondaryValuesByResonance?.[resonance - 1] ?? 0;

  switch (template.id) {
    case 'oath_of_the_last_ember':
      return `Текущий эффект: +${val}% ATK и +${secondary}% крит. урона за заряд.`;
    case 'oath_that_outlived_eternity':
      return `Текущий эффект: +${val}% DEF за заряд и +${secondary}% урона ультимейта при 5 зарядах.`;
    case 'mirror_remembering_the_touch':
      return `Текущий эффект: +${val}% Крио урона за заряд (макс. +${val * 3}%).`;
    case 'where_flowers_remember_the_sea':
      return `Текущий эффект: +${val}% элементального урона отряду за заряд (макс. +${(val * 3).toFixed(1).replace(/\.0$/, '')}%).`;
    case 'applause_in_an_empty_hall':
      return `Текущий эффект: +${val}% урона одиночных атак и +6% по целям с отрицательным эффектом.`;
    case 'beyond_protocol':
      return `Текущий эффект: +${val}% урона под действием «Перехвата».`;
    case 'echo_beyond_the_signal':
      return `Текущий эффект: +${val}% урона за заряд (макс. +${val * 2}%).`;
    case 'oath_left_in_ink':
      return `Текущий эффект: «Защищённая запись» увеличивает ATK всех союзников на +${val}% (2 х.).`;
    case 'two_tracks_on_one_path':
      return `Текущий эффект: +${val}% ATK за заряд (макс. +${val * 3}%) и доп. удар ${secondary || 40}% ATK при 3 зарядах.`;
    case 'the_right_of_the_last_shot':
      return `Текущий эффект: +${val}% урона.`;
    default:
      return `Текущий эффект: +${val}%.`;
  }
};

