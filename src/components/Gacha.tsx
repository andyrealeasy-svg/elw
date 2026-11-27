import React, { useState } from 'react';
import { PlayerProfile } from '../types';
import {
  Sparkles,
  Gem,
  Star,
  SkipForward,
  Info,
  X,
  CheckCircle2,
  AlertCircle,
  Shield,
  Zap,
  Snowflake,
  Flower2,
  Hammer,
  Crosshair,
  Feather,
  Layers,
  User,
  Music2,
  Clock,
  ShoppingBag,
  Swords
} from 'lucide-react';
import { characterBlueprints, charRarity, getCharEmoji, getCharSplash } from '../data';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { CosmicComet } from './CosmicComet';
import { BANNER_TRIAL_CONFIG, getElementVisualMeta, useBannerCountdown } from '../lib/gachaUi';

const LIMITED_S = [
  'miriel',
  'alaric',
  'vairen',
  'iva',
  'nereus',
  'volta',
  'selina',
  'krona',
  'asher',
  'cyrus',
  'raven',
  'maestro',
  'ineffa',
  'zephyr',
  'aurum',
  'aelita',
  'aveline',
  'kairen',
  'liora'
];
const S_POOL = Object.keys(charRarity).filter(id => charRarity[id] === 'S');
const STANDARD_S_POOL = S_POOL.filter(id => !LIMITED_S.includes(id));
const STANDARD_BANNER_S = ['selva', 'moyan', 'neuron', 'fenris'];
const A_POOL = Object.keys(charRarity).filter(id => charRarity[id] === 'A');
const B_POOL = Object.keys(charRarity).filter(id => charRarity[id] === 'B');

interface Props {
  profile: PlayerProfile;
  updateProfile: (updater: (p: PlayerProfile) => PlayerProfile) => void;
  onBack: () => void;
  isEventGacha?: boolean;
  onShowEchoes?: () => void;
  onOpenShop?: () => void;
  onStartTrial?: (trial: { testId: string; title: string; team: string[] }) => void;
}

type PullResult = {
  charId: string;
  charName: string;
  rarity: 'G' | 'B' | 'A' | 'S';
  isNew: boolean;
  constellation: number;
  refunded: number;
  element: string;
  won5050?: boolean | null;
};

export default function Gacha({
  profile,
  updateProfile,
  onBack,
  isEventGacha = false,
  onShowEchoes,
  onOpenShop,
  onStartTrial
}: Props) {
  const [activeBanner, setActiveBanner] = useState<string>(isEventGacha ? 'HOFMANNITA' : 'ALARIC');
  const countdown = useBannerCountdown();

  const permanentBanners = ['ALARIC', 'MIRIEL', 'AVELINE', 'MAESTRO'];
  const allAvailableBanners = isEventGacha ? ['HOFMANNITA', 'CMH'] : permanentBanners;
  const bannerOrder = isEventGacha ? allAvailableBanners : ['STANDARD', ...allAvailableBanners];

  const bannerDisplayDetails: Record<
    string,
    {
      title: string;
      subtitle: string;
      sId: string;
      sName: string;
      sElement: string;
      sThemeColor: string;
      sBgAccent: string;
      desc: string;
      aRateUps: string[];
    }
  > = {
    MIRIEL: {
      title: 'ИСКАЖЁННОЕ ЗЕРКАЛО',
      subtitle: 'Отражение Зазеркалья',
      sId: 'miriel',
      sName: 'Мириэль',
      sElement: 'Cryo',
      sThemeColor: 'text-cyan-200 border-cyan-400/50 bg-cyan-950/45',
      sBgAccent: 'from-cyan-500/20 to-transparent',
      desc: 'Шанс на получение Мириэль [S] увеличен! Cryo Control / Sub-DPS: перенаправляет одиночные удары врагов через «Искажённое зеркало», снижает Cryo RES атакующих, копит Отпечатки и обрушивает «Зазеркалье безмолвия»!',
      aRateUps: ['kern', 'tide', 'aegis']
    },
    ALARIC: {
      title: 'КАМЕННЫЙ ОБЕТ',
      subtitle: 'Хранитель Алтаря Клятв',
      sId: 'alaric',
      sName: 'Аларик',
      sElement: 'Geo',
      sThemeColor: 'text-amber-300 border-amber-500/40 bg-amber-950/40',
      sBgAccent: 'from-amber-600/20 to-transparent',
      desc: 'Шанс на получение Аларика [S] увеличен! Geo Защитный саппорт / Nuke / Саб-ДД: принимает 35% урона союзников, копит «Долг веры» до 8 стаков, спасается «Последним обетом» и разворачивает поле +ATK / +DEF!',
      aRateUps: ['kern', 'tide', 'aegis']
    },
    AVELINE: {
      title: 'ЛАЗУРНЫЙ САД',
      subtitle: 'Шёпот Вечного Прилива',
      sId: 'aveline',
      sName: 'Авелин',
      sElement: 'Hydro',
      sThemeColor: 'text-sky-200 border-pink-400/45 bg-blue-950/45',
      sBgAccent: 'from-sky-500/20 to-pink-500/10',
      desc: 'Шанс на получение Авелин [S] увеличен! Hydro Саппорт / Целитель: раскрывает «Лазурный сад», исцеляет союзников от макс. HP и усиливает элементальный урон отряда ультимейтом «Вечное цветение»!',
      aRateUps: ['kern', 'tide', 'aegis']
    },
    MAESTRO: {
      title: 'ФИНАЛЬНЫЙ АККОРД',
      subtitle: 'Дирижёр Изоляции',
      sId: 'maestro',
      sName: 'Маэстро',
      sElement: 'Electro',
      sThemeColor: 'text-purple-200 border-purple-400/50 bg-purple-950/50',
      sBgAccent: 'from-purple-500/25 to-indigo-500/10',
      desc: 'Шанс на получение Маэстро [S] увеличен! Electro Контроль / Ускоритель: накладывает «Метку Изоляции» (+40% урона от одиночных атак), продвигает шкалу ATB отряда и дарит мгновенный ход сильнейшему союзнику!',
      aRateUps: ['kern', 'tide', 'aegis']
    },
    VAIREN: {
      title: 'ТЁМНЫЕ ЛОЗЫ',
      subtitle: 'Сердце Древнего Леса',
      sId: 'vairen',
      sName: 'Вайрен',
      sElement: 'Dendro',
      sThemeColor: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40',
      sBgAccent: 'from-emerald-600/20 to-transparent',
      desc: 'Шанс на получение Вайрена [S] увеличен! Dendro Саб-DPS/Аппликатор: поглощает Бутонизацию Семенами и Цветками мрака, усиливает урон отряда и запускает Великое цветение!',
      aRateUps: ['rix', 'gotka', 'echo']
    },
    ZEPHYR: {
      title: 'ЗЕРКАЛЬНЫЙ ШТОРМ',
      subtitle: 'Призма Иллюзий',
      sId: 'zephyr',
      sName: 'Зефир',
      sElement: 'Electro',
      sThemeColor: 'text-purple-400 border-purple-500/40 bg-purple-950/40',
      sBgAccent: 'from-purple-600/20 to-transparent',
      desc: 'Шанс на получение Зефира [S] увеличен! Electro DPS: превращает Перегрузку в Отражение, накладывает Грозовую призму и урезает защиту врагов!',
      aRateUps: ['rix', 'gotka', 'echo']
    },
    AURUM: {
      title: 'ЗОЛОТАЯ ЭГИДА',
      subtitle: 'Блеск Роскоши',
      sId: 'aurum',
      sName: 'Аурум',
      sElement: 'Geo',
      sThemeColor: 'text-amber-400 border-amber-500/40 bg-amber-950/40',
      sBgAccent: 'from-amber-600/20 to-transparent',
      desc: 'Шанс на получение Аурума [S] увеличен! Geo Support / Tank: создаёт мощные щиты от Защиты, баффает Крит. урон и передаёт Атаку отряду!',
      aRateUps: ['rix', 'gotka', 'echo']
    },
    KRONA: {
      title: 'ВЕКТОР ХОЛОДА',
      subtitle: 'Застой Времени',
      sId: 'krona',
      sName: 'Крона',
      sElement: 'Cryo',
      sThemeColor: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40',
      sBgAccent: 'from-cyan-600/20 to-transparent',
      desc: 'Шанс на получение Кроны [S] увеличен! Cryo Control / Sub-DPS: замораживает и отбрасывает шкалу ходов (ATB) врагов, замедляя их скорость!',
      aRateUps: ['rix', 'gotka', 'echo']
    },
    INEFFA: {
      title: 'ЗЕРКАЛО РАССВЕТНОГО УТРА',
      subtitle: 'Коллекционер отражений',
      sId: 'ineffa',
      sName: 'Инеффа',
      sElement: 'Pyro',
      sThemeColor: 'text-red-300 border-red-500/40 bg-red-950/40',
      sBgAccent: 'from-red-600/20 to-transparent',
      desc: 'Инеффа [S] возвращается! Пиро-боец, который вызывает «Отражение» на Электро-целях и накапливает фрагменты зеркала для усиления атак и ультимейта.',
      aRateUps: ['aegis', 'pulse', 'snezhana']
    },
    VOLTA: {
      title: 'БИОЭЛЕКТРИЧЕСКИЙ РЕЗОНАНС',
      subtitle: 'Проводящий контур',
      sId: 'volta',
      sName: 'Вольта',
      sElement: 'Electro',
      sThemeColor: 'text-violet-300 border-violet-500/40 bg-violet-950/40',
      sBgAccent: 'from-violet-600/20 to-transparent',
      desc: 'Вольта [S] возвращается! Универсальная поддержка с лечением, щитами, снижением входящего урона и ускорением ATB команды.',
      aRateUps: ['aegis', 'pulse', 'snezhana']
    },
    KAIREN: {
      title: 'ТРОН БЕЗМОЛВНОЙ ЗИМЫ',
      subtitle: 'Вечная зима',
      sId: 'kairen',
      sName: 'Кайрен',
      sElement: 'Cryo',
      sThemeColor: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/40',
      sBgAccent: 'from-cyan-600/20 to-transparent',
      desc: 'Кайрен [S] возвращается! Cryo-боец накапливает осколки инея, усиливает ими AoE-атаки и наносит дополнительные удары по противникам.',
      aRateUps: ['aegis', 'pulse', 'snezhana']
    },
    LIORA: {
      title: 'ПО ТУ СТОРОНУ ЗОНТА',
      subtitle: 'Тихий дождь',
      sId: 'liora',
      sName: 'Лиора',
      sElement: 'Hydro',
      sThemeColor: 'text-sky-300 border-sky-500/40 bg-sky-950/40',
      sBgAccent: 'from-sky-600/20 to-transparent',
      desc: 'Шанс на получение Лиоры [S] увеличен! Hydro-поддержка укрывает союзников и отражает часть нанесённого ими урона и лечения эхом.',
      aRateUps: ['echo', 'claymore', 'viper']
    },
    SELINA: {
      title: 'РОЗА В ПЛАМЕНИ',
      subtitle: 'Песнь алого сада',
      sId: 'selina',
      sName: 'Селина',
      sElement: 'Pyro',
      sThemeColor: 'text-rose-300 border-rose-500/40 bg-rose-950/40',
      sBgAccent: 'from-rose-600/25 to-red-500/10',
      desc: 'Шанс на получение Селины [S] увеличен! Среди A-ранговых персонажей повышен шанс на Эхо, Минёра и Гадюку.',
      aRateUps: ['echo', 'claymore', 'viper']
    },
    ASHER: {
      title: 'ЗЕЛЁНЫЙ ОТБЛЕСК',
      subtitle: 'Сердце живого леса',
      sId: 'asher',
      sName: 'Ашер',
      sElement: 'Dendro',
      sThemeColor: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/40',
      sBgAccent: 'from-emerald-600/25 to-lime-500/10',
      desc: 'Шанс на получение Ашера [S] увеличен! Среди A-ранговых персонажей повышен шанс на Эхо, Минёра и Гадюку.',
      aRateUps: ['echo', 'claymore', 'viper']
    },
    CYRUS: {
      title: 'ПОСЛЕДНИЙ РУБЕЖ',
      subtitle: 'Страж на краю мира',
      sId: 'cyrus',
      sName: 'Сайрус',
      sElement: 'Physical',
      sThemeColor: 'text-red-300 border-red-500/40 bg-red-950/40',
      sBgAccent: 'from-red-600/25 to-orange-500/10',
      desc: 'Шанс на получение Сайруса [S] увеличен! Среди A-ранговых персонажей повышен шанс на Эхо, Минёра и Гадюку.',
      aRateUps: ['echo', 'claymore', 'viper']
    },
    HOFMANNITA: {
      title: 'ХАЙП НА ПОЛНУЮ',
      subtitle: 'Коллаборация · G-Tier',
      sId: 'hofmannita',
      sName: 'Хофманнита',
      sElement: 'Electro',
      sThemeColor: 'text-fuchsia-300 border-fuchsia-400/50 bg-fuchsia-950/50',
      sBgAccent: 'from-fuchsia-600/30 to-transparent',
      desc: 'Коллаб-баннер Хофманниты [G]. В ивентовой молитве доступны только G- и A-ранги; G гарантирован не позднее 10 молитв.',
      aRateUps: []
    },
    CMH: {
      title: 'CRAZY MEGA HELL',
      subtitle: 'Коллаборация · G-Tier',
      sId: 'cmh',
      sName: 'CMH',
      sElement: 'Pyro',
      sThemeColor: 'text-orange-300 border-red-400/50 bg-red-950/50',
      sBgAccent: 'from-red-600/30 to-transparent',
      desc: 'Коллаб-баннер CMH [G]. В ивентовой молитве доступны только G- и A-ранги; G гарантирован не позднее 10 молитв.',
      aRateUps: []
    },
    STANDARD: {
      title: 'ЭХО ПРЕДКОВ',
      subtitle: 'Обычная молитва',
      sId: 'nova',
      sName: 'Стандарт',
      sElement: 'Physical',
      sThemeColor: 'text-gray-400 border-gray-500/40 bg-gray-950/40',
      sBgAccent: 'from-purple-600/20 to-transparent',
      desc: 'Обычная молитва. Базовые шансы на получение всех стандартных персонажей без правила 50/50.',
      aRateUps: [] as string[]
    }
  };

  const currentBannerData = bannerDisplayDetails[activeBanner];
  const isGBanner = activeBanner === 'HOFMANNITA' || activeBanner === 'CMH';
  const isStandardBanner = activeBanner === 'STANDARD';
  const currentGachaPityG = isEventGacha
    ? profile.events?.event15GachaPity?.[activeBanner] ?? 0
    : activeBanner === 'CMH'
      ? profile.gachaPityGCMH ?? 0
      : profile.gachaPityG ?? 0;
  const currentGachaPityS = profile.gachaPityS ?? 0;
  const currentGachaPityA = profile.gachaPityA ?? 0;
  const isGuaranteed5050 = Boolean(profile.gachaGuaranteed);

  const [pullStage, setPullStage] = useState<'IDLE' | 'ANIMATING' | 'REVEALING' | 'SUMMARY'>('IDLE');
  const [showRatesModal, setShowRatesModal] = useState(false);
  const [pulls, setPulls] = useState<PullResult[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);

  const PULL_COST = isEventGacha ? 10 : 160;
  const MAX_PITY_S = 80;
  const MAX_PITY_A = 10;
  const MAX_PITY_G = isEventGacha ? 10 : 120;
  const G_RATE = isEventGacha ? 0.08 : 0.008;

  const availableCurrency = isEventGacha ? profile.events?.event15Tickets ?? 0 : profile.gems;

  const performPull = (times: number) => {
    const totalCost = times * PULL_COST;
    const currencyNow = isEventGacha ? profile.events?.event15Tickets ?? 0 : profile.gems;
    if (currencyNow < totalCost) return;

    let nextP = {
      ...profile,
      gems: isEventGacha ? profile.gems : profile.gems - totalCost,
      dailies: { ...profile.dailies, gachaPulls: profile.dailies.gachaPulls + times },
      roster: { ...profile.roster },
      events: isEventGacha ? { ...profile.events, event15Tickets: currencyNow - totalCost } : profile.events
    };

    let currentPulls: PullResult[] = [];

    let currentPityS = nextP.gachaPityS ?? 0;
    let currentPityA = nextP.gachaPityA ?? 0;
    let currentPityG = isEventGacha
      ? nextP.events?.event15GachaPity?.[activeBanner] ?? 0
      : activeBanner === 'CMH'
        ? nextP.gachaPityGCMH ?? 0
        : nextP.gachaPityG ?? 0;
    let currentGuaranteed = nextP.gachaGuaranteed ?? false;

    for (let i = 0; i < times; i++) {
      if (!isEventGacha) currentPityS += 1;
      if (!isEventGacha) currentPityA += 1;

      let rarityTarget: 'G' | 'S' | 'A' | 'B' = 'B';
      const roll = Math.random();
      if (isEventGacha) {
        currentPityG += 1;
        if (roll < G_RATE || currentPityG >= MAX_PITY_G) {
          rarityTarget = 'G';
          currentPityG = 0;
        } else {
          rarityTarget = 'A';
        }
      } else if (isGBanner) {
        currentPityG += 1;
        if (roll < G_RATE || currentPityG >= MAX_PITY_G) {
          rarityTarget = 'G';
          currentPityG = 0;
        } else if (roll < G_RATE + 0.05 || currentPityS >= MAX_PITY_S) {
          rarityTarget = 'S';
        } else if (roll < G_RATE + 0.2 || currentPityA >= MAX_PITY_A) {
          rarityTarget = 'A';
        }
      } else if (roll < 0.05 || currentPityS >= MAX_PITY_S) {
        rarityTarget = 'S';
      } else if (roll < 0.2 || currentPityA >= MAX_PITY_A) {
        rarityTarget = 'A';
      }

      let charId = '';
      let won5050: boolean | null = null;

      if (rarityTarget === 'G') {
        charId = currentBannerData.sId;
      } else if (rarityTarget === 'S') {
        currentPityS = 0;

        if (activeBanner === 'STANDARD' || isGBanner) {
          charId = STANDARD_S_POOL[Math.floor(Math.random() * STANDARD_S_POOL.length)];
        } else {
          const featuredS = currentBannerData.sId;

          if (currentGuaranteed) {
            charId = featuredS;
            currentGuaranteed = false;
            won5050 = true;
          } else {
            const won = Math.random() < 0.5;
            if (won) {
              charId = featuredS;
              currentGuaranteed = false;
              won5050 = true;
            } else {
              charId = STANDARD_S_POOL[Math.floor(Math.random() * STANDARD_S_POOL.length)];
              currentGuaranteed = true;
              won5050 = false;
            }
          }
        }
      } else if (rarityTarget === 'A') {
        currentPityA = 0;
        const rateUps = currentBannerData.aRateUps;
        if (activeBanner === 'STANDARD') {
          charId = A_POOL[Math.floor(Math.random() * A_POOL.length)];
        } else {
          if (rateUps && rateUps.length > 0 && Math.random() < 0.5) {
            charId = rateUps[Math.floor(Math.random() * rateUps.length)];
          } else {
            const nonFeaturedA = A_POOL.filter(id => !rateUps.includes(id));
            if (nonFeaturedA.length > 0) {
              charId = nonFeaturedA[Math.floor(Math.random() * nonFeaturedA.length)];
            } else {
              charId = A_POOL[Math.floor(Math.random() * A_POOL.length)];
            }
          }
        }
      } else {
        charId = B_POOL[Math.floor(Math.random() * B_POOL.length)];
      }

      const bp = characterBlueprints[charId]('t', 1, 0);
      const charName = bp.name;
      const element = bp.element;

      let isNew = false;
      let constel = 0;
      let refunded = 0;

      if (nextP.roster[charId]) {
        if (nextP.roster[charId].constellation < 6) {
          nextP.roster[charId] = {
            ...nextP.roster[charId],
            constellation: nextP.roster[charId].constellation + 1
          };
          constel = nextP.roster[charId].constellation;
        } else {
          if (!isEventGacha) {
            nextP.gems += 80;
            refunded = 80;
          }
          constel = 6;
        }
      } else {
        nextP.roster[charId] = { level: 1, constellation: 0 };
        isNew = true;
      }

      currentPulls.push({
        charId,
        charName,
        rarity: rarityTarget,
        isNew,
        constellation: constel,
        refunded,
        element,
        won5050
      });
    }

    if (isEventGacha) {
      nextP.events = {
        ...nextP.events,
        event15GachaPity: { ...nextP.events?.event15GachaPity, [activeBanner]: currentPityG }
      };
    } else {
      nextP.gachaPityS = currentPityS;
      nextP.gachaPityA = currentPityA;
      if (activeBanner === 'CMH') nextP.gachaPityGCMH = currentPityG;
      else if (activeBanner === 'HOFMANNITA') nextP.gachaPityG = currentPityG;
      nextP.gachaGuaranteed = currentGuaranteed;
    }

    updateProfile(() => nextP);
    setPulls(currentPulls);
    setRevealIndex(0);
    setPullStage('ANIMATING');
  };

  const handleNextReveal = () => {
    if (revealIndex < pulls.length - 1) {
      setRevealIndex(r => r + 1);
    } else {
      setPullStage('SUMMARY');
    }
  };

  const skipToSummary = () => {
    setPullStage('SUMMARY');
  };

  const renderBannerTabIcon = (bKey: string) => {
    switch (bKey) {
      case 'MIRIEL':
        return <Snowflake className="h-4 w-4 text-cyan-300" />;
      case 'ALARIC':
        return <Shield className="h-4 w-4 text-amber-300" />;
      case 'HOFMANNITA':
        return <Sparkles className="h-4 w-4 text-fuchsia-300" />;
      case 'CMH':
        return <Zap className="h-4 w-4 text-orange-300" />;
      case 'VAIREN':
        return <Flower2 className="h-4 w-4 text-emerald-400" />;
      case 'ZEPHYR':
        return <Zap className="h-4 w-4 text-purple-400" />;
      case 'AURUM':
        return <Shield className="h-4 w-4 text-amber-400" />;
      case 'KRONA':
        return <Snowflake className="h-4 w-4 text-cyan-400" />;
      case 'AVELINE':
        return <Flower2 className="h-4 w-4 text-pink-400" />;
      case 'MAESTRO':
        return <Music2 className="h-4 w-4 text-purple-300" />;
      case 'KAIREN':
        return <Snowflake className="h-4 w-4 text-cyan-400" />;
      case 'LIORA':
        return <Flower2 className="h-4 w-4 text-sky-300" />;
      case 'VOLTA':
        return <Zap className="h-4 w-4 text-violet-400" />;
      case 'SELINA':
        return <Flower2 className="h-4 w-4 text-rose-400" />;
      case 'ASHER':
        return <Hammer className="h-4 w-4 text-emerald-400" />;
      case 'CYRUS':
        return <Crosshair className="h-4 w-4 text-red-400" />;
      case 'RAVEN':
        return <Feather className="h-4 w-4 text-indigo-400" />;
      case 'INEFFA':
        return <Layers className="h-4 w-4 text-red-400" />;
      default:
        return <Sparkles className="h-4 w-4 text-purple-300" />;
    }
  };

  const getBannerTabName = (bKey: string): string => {
    switch (bKey) {
      case 'STANDARD':
        return 'Стандарт';
      case 'MIRIEL':
        return 'Мириэль';
      case 'ALARIC':
        return 'Аларик';
      case 'VAIREN':
        return 'Вайрен';
      case 'ZEPHYR':
        return 'Зефир';
      case 'AURUM':
        return 'Аурум';
      case 'KRONA':
        return 'Крона';
      case 'HOFMANNITA':
        return 'Хофманнита';
      case 'CMH':
        return 'CMH';
      case 'AVELINE':
        return 'Авелин';
      case 'MAESTRO':
        return 'Маэстро';
      case 'KAIREN':
        return 'Кайрен';
      case 'LIORA':
        return 'Лиора';
      case 'VOLTA':
        return 'Вольта';
      case 'SELINA':
        return 'Селина';
      case 'ASHER':
        return 'Ашер';
      case 'CYRUS':
        return 'Сайрус';
      case 'RAVEN':
        return 'Рейвен';
      case 'INEFFA':
        return 'Инеффа';
      default:
        return bKey;
    }
  };

  const maxRarityInPulls = pulls.reduce(
    (max, p) =>
      p.rarity === 'G' || (p.rarity === 'S' && max !== 'G') || (p.rarity === 'A' && max !== 'G' && max !== 'S')
        ? p.rarity
        : max,
    'B' as PullResult['rarity']
  );

  const getStarCount = (rarity: PullResult['rarity']) =>
    rarity === 'G' ? 6 : rarity === 'S' ? 5 : rarity === 'A' ? 4 : 3;
  const getRarityTextColor = (rarity: PullResult['rarity']) =>
    rarity === 'G' ? 'text-[#D58AB9]' : rarity === 'S' ? 'text-[#D6B878]' : rarity === 'A' ? 'text-[#A77BBE]' : 'text-sky-300/85';

  const elementMeta = getElementVisualMeta(currentBannerData.sElement);
  const currentSplash = !isStandardBanner ? getCharSplash(currentBannerData.sId) : null;
  const trialConfig = !isEventGacha ? BANNER_TRIAL_CONFIG[activeBanner] : undefined;

  const renderArtworkStage = (isDesktop: boolean) => {
    if (isStandardBanner) {
      return (
        <div
          className={cn(
            'relative w-full aspect-video overflow-hidden bg-[#14101C] border border-white/[0.06]',
            isDesktop ? 'rounded-2xl shadow-[0_16px_42px_rgba(0,0,0,0.5)]' : 'rounded-xl shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
          )}
        >
          <div className="grid grid-cols-2 grid-rows-2 w-full h-full">
            {STANDARD_BANNER_S.map(id => {
              const bp = characterBlueprints[id]('temp', 1, 0);
              return (
                <div key={id} className="relative overflow-hidden border border-white/[0.04]">
                  <img
                    src={getCharSplash(id) || ''}
                    alt={bp.name}
                    className="h-full w-full object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#17141F]/90 via-[#17141F]/35 to-transparent px-2.5 py-1.5">
                    <span className="text-[11px] font-bold text-[#F1EDF4] drop-shadow">{bp.name}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {isDesktop && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#17141F]/92 via-[#17141F]/40 to-transparent px-5 pb-4 pt-10">
              <div>
                <div className="text-xs font-semibold text-[#A9A1B2]">Стандартный пул</div>
                <div className="text-xl font-extrabold tracking-tight text-[#F1EDF4]">Эхо Предков</div>
              </div>
              <div className="flex items-center gap-1 text-[#D6B878]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        className={cn(
          'relative w-full aspect-video overflow-hidden bg-[#14101C] border border-white/[0.06]',
          isDesktop ? 'rounded-2xl shadow-[0_16px_42px_rgba(0,0,0,0.5)]' : 'rounded-xl shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
        )}
      >
        <div className={cn('pointer-events-none absolute inset-0 bg-gradient-to-tr opacity-20', elementMeta.glowGradient)} />
        {currentSplash ? (
          <img
            src={currentSplash}
            alt={currentBannerData.sName}
            className="relative z-10 h-full w-full object-contain"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="relative z-10 flex h-full w-full items-center justify-center">
            <User className="h-16 w-16 text-[#A9A1B2]/30" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-[#17141F]/85 via-[#17141F]/25 to-transparent" />
        {isDesktop && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between px-5 pb-4 pt-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className={elementMeta.textColor}>{elementMeta.ruName}</span>
                <span className="text-[#A9A1B2]/45">·</span>
                <span className={isGBanner ? 'text-[#D58AB9]' : 'text-[#D6B878]'}>
                  {isGBanner ? 'G-ранг' : 'S-ранг'}
                </span>
              </div>
              <div className="text-2xl font-extrabold tracking-tight text-[#F1EDF4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                {currentBannerData.sName}
              </div>
            </div>
            <div className={cn('flex items-center gap-0.5', isGBanner ? 'text-[#D58AB9]' : 'text-[#D6B878]')}>
              {Array.from({ length: isGBanner ? 6 : 5 }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-current drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]" />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderRateUpBlock = (compact: boolean) => {
    if (currentBannerData.aRateUps.length === 0) {
      return (
        <div className="border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-[#A9A1B2]">
          {isGBanner
            ? isEventGacha
              ? `В ивентовой молитве доступны только G- и A-ранги. ${currentBannerData.sName} гарантируется не позднее 10 молитв.`
              : `Особый G-ранг (0,8%) с общим гарантом до 120 молитв. S- и A-ранги используют стандартные правила.`
            : 'Равные шансы среди всех доступных стандартных персонажей S- и A-рангов без правила 50/50.'}
        </div>
      );
    }

    return (
      <div className="border-t border-white/[0.06] pt-3">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[#A77BBE]">
          <span>Повышенный шанс · A-ранг</span>
          <span className="text-[#A9A1B2]/75 font-wishes-mono">50% при выпадении 4★</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {currentBannerData.aRateUps.map(aId => {
            const bp = characterBlueprints[aId]('temp', 1, 0);
            const aElMeta = getElementVisualMeta(bp.element);
            const aSplash = getCharSplash(aId);
            return (
              <div
                key={aId}
                className="group flex flex-col overflow-hidden rounded-lg border border-white/[0.06] bg-[#211B2B] lg:bg-[#30263C]/65"
              >
                <div className={cn('relative w-full overflow-hidden bg-[#17141F]', compact ? 'aspect-[16/10]' : 'h-16')}>
                  {aSplash ? (
                    <img
                      src={aSplash}
                      alt={bp.name}
                      className="h-full w-full object-cover object-top"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg">{getCharEmoji(aId)}</div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#17141F]/90 to-transparent" />
                </div>
                <div className="px-2 py-1.5">
                  <div className="truncate text-xs font-bold text-[#F1EDF4] leading-tight">{bp.name}</div>
                  <div className={cn('text-[10px] font-semibold leading-tight mt-0.5', aElMeta.textColor)}>
                    {aElMeta.ruName}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderPityBlock = (showDetailsButton: boolean) => {
    const remainS = MAX_PITY_S - currentGachaPityS;
    const remainA = MAX_PITY_A - currentGachaPityA;
    const remainG = MAX_PITY_G - currentGachaPityG;
    const pctS = Math.min(100, Math.round((currentGachaPityS / MAX_PITY_S) * 100));
    const pctA = Math.min(100, Math.round((currentGachaPityA / MAX_PITY_A) * 100));
    const pctG = Math.min(100, Math.round((currentGachaPityG / MAX_PITY_G) * 100));

    return (
      <div className="rounded-xl border border-white/[0.06] bg-[#211B2B]/90 lg:bg-[#30263C]/45 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
          <span className="text-xs font-bold tracking-wide text-[#F1EDF4]/90">Гаранты и статус</span>
          {showDetailsButton && (
            <button
              onClick={() => setShowRatesModal(true)}
              className="flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#D58AB9] transition hover:bg-[#30263C]/70 hover:text-[#F1EDF4]"
            >
              <Info className="h-3.5 w-3.5" />
              <span>Шансы и детали</span>
            </button>
          )}
        </div>

        {!isEventGacha && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A9A1B2]">До гаранта S-ранга</span>
              <span className="font-wishes-mono font-bold text-[#D6B878]">
                {remainS} / {MAX_PITY_S}
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div className="h-full rounded-full bg-[#D6B878] transition-all duration-300" style={{ width: `${pctS}%` }} />
            </div>
          </div>
        )}

        {!isEventGacha && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A9A1B2]">До гаранта A-ранга</span>
              <span className="font-wishes-mono font-bold text-[#A77BBE]">
                {remainA} / {MAX_PITY_A}
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div className="h-full rounded-full bg-[#A77BBE] transition-all duration-300" style={{ width: `${pctA}%` }} />
            </div>
          </div>
        )}

        {isGBanner && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A9A1B2]">До гаранта G-ранга</span>
              <span className="font-wishes-mono font-bold text-[#D58AB9]">
                {remainG} / {MAX_PITY_G}
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div className="h-full rounded-full bg-[#D58AB9] transition-all duration-300" style={{ width: `${pctG}%` }} />
            </div>
          </div>
        )}

        {!isStandardBanner && !isGBanner && (
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-xs">
            <span className="text-[#A9A1B2]">Статус 50/50</span>
            {isGuaranteed5050 ? (
              <span className="inline-flex items-center gap-1 font-bold text-emerald-300/90">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Гарантирован (100%)
              </span>
            ) : (
              <span className="font-bold text-[#D6B878]">Шанс 50/50</span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="font-wishes relative flex h-[100dvh] w-full max-w-[1320px] select-none flex-col overflow-hidden bg-[#17141F] text-[#F1EDF4] shadow-[0_24px_70px_rgba(0,0,0,0.75)] md:h-[min(92dvh,860px)] md:rounded-2xl md:border md:border-white/[0.07]">
      {/* Subtle dark-fantasy ambient depth */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(167,123,190,0.06),transparent_60%),radial-gradient(ellipse_at_bottom_left,rgba(213,138,185,0.04),transparent_60%)]" />
      <div className={cn('pointer-events-none absolute inset-0 bg-gradient-to-tr opacity-20 transition-opacity duration-300', elementMeta.glowGradient)} />

      {/* IDLE INTERFACE */}
      {pullStage === 'IDLE' && (
        <>
          {/* Sticky Top Bar (compact <= 56px) */}
          <header className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#17141F]/95 px-3 backdrop-blur-md sm:h-14 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-[#D6B878]" />
              <h1 className="truncate whitespace-nowrap text-sm font-extrabold tracking-wide text-[#F1EDF4] sm:text-base">
                {isEventGacha ? 'Разломный резонанс' : 'Молитвы'}
              </h1>
            </div>

            {!isEventGacha && onShowEchoes && (
              <div className="hidden items-center gap-1 rounded-xl border border-white/[0.06] bg-[#211B2B] p-1 md:flex">
                <button className="whitespace-nowrap rounded-lg bg-[#30263C] px-4 py-1 text-xs font-bold text-[#F1EDF4] border border-[#A77BBE]/25">
                  Герои
                </button>
                <button
                  onClick={onShowEchoes}
                  className="whitespace-nowrap rounded-lg px-4 py-1 text-xs font-bold text-[#A9A1B2] transition hover:bg-[#30263C]/50 hover:text-[#F1EDF4]"
                >
                  Отголоски
                </button>
              </div>
            )}

            <div className="flex shrink-0 items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-[#211B2B] px-2.5 py-1.5">
                {isEventGacha ? (
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D58AB9]" />
                ) : (
                  <Gem className="h-3.5 w-3.5 shrink-0 text-[#D58AB9]" />
                )}
                <span className="font-wishes-mono text-xs font-bold text-[#F1EDF4] sm:text-sm">
                  {availableCurrency.toLocaleString()}
                </span>
              </div>
              <button
                onClick={onBack}
                aria-label="Закрыть"
                className="-mr-1.5 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#A9A1B2] transition hover:bg-[#30263C]/70 hover:text-[#F1EDF4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </header>

          {/* MOBILE LAYOUT (< lg) */}
          <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overflow-x-hidden lg:hidden">
            {/* Mobile Hero / Echo switcher */}
            {!isEventGacha && onShowEchoes && (
              <div className="px-3 pt-2.5 md:hidden">
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.06] bg-[#211B2B] p-1">
                  <button className="min-h-[40px] whitespace-nowrap rounded-lg border border-[#A77BBE]/25 bg-[#30263C] text-xs font-bold text-[#F1EDF4]">
                    Герои
                  </button>
                  <button
                    onClick={onShowEchoes}
                    className="min-h-[40px] whitespace-nowrap rounded-lg text-xs font-bold text-[#A9A1B2] transition hover:bg-[#30263C]/50 hover:text-[#F1EDF4]"
                  >
                    Отголоски
                  </button>
                </div>
              </div>
            )}

            {/* Mobile Horizontal Banner Thumbnail Strip */}
            <div className="wishes-scrollbar flex w-full snap-x flex-nowrap items-center gap-2 overflow-x-auto px-3 py-2.5">
              {bannerOrder.map(bKey => {
                const data = bannerDisplayDetails[bKey];
                const splash = getCharSplash(data.sId);
                const isActive = activeBanner === bKey;
                return (
                  <button
                    key={bKey}
                    onClick={() => setActiveBanner(bKey)}
                    aria-pressed={isActive}
                    className={cn(
                      'group relative h-[54px] shrink-0 snap-start overflow-hidden rounded-lg border bg-[#211B2B] text-left transition-all duration-200',
                      isActive
                        ? 'w-36 border-[#D6B878]/55 shadow-[0_4px_14px_rgba(0,0,0,0.4)]'
                        : 'w-24 border-white/[0.06] opacity-65 hover:opacity-95'
                    )}
                  >
                    {bKey === 'STANDARD' ? (
                      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                        {STANDARD_BANNER_S.map(id => (
                          <img
                            key={id}
                            src={getCharSplash(id) || ''}
                            alt={characterBlueprints[id]('temp', 1, 0).name}
                            className="h-full w-full object-cover object-top"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                    ) : (
                      splash && (
                        <img
                          src={splash}
                          alt={data.sName}
                          className="absolute inset-0 h-full w-full object-cover object-top"
                          referrerPolicy="no-referrer"
                        />
                      )
                    )}
                    <div
                      className={cn(
                        'pointer-events-none absolute inset-0',
                        isActive
                          ? 'bg-gradient-to-r from-[#17141F]/92 via-[#17141F]/60 to-transparent'
                          : 'bg-[#17141F]/65'
                      )}
                    />
                    {isActive ? (
                      <div className="relative z-10 flex h-full flex-col justify-center px-2.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#D6B878]">
                          {isEventGacha ? 'Коллаб' : bKey === 'STANDARD' ? 'Базовый' : 'Событие'}
                        </span>
                        <span className="truncate text-xs font-extrabold text-[#F1EDF4]">
                          {getBannerTabName(bKey)}
                        </span>
                      </div>
                    ) : (
                      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-0.5 px-1.5">
                        {renderBannerTabIcon(bKey)}
                        <span className="w-full truncate text-center text-[10px] font-semibold text-[#F1EDF4]/85">
                          {getBannerTabName(bKey)}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mobile 16:9 Uncut Artwork Showcase */}
            <div className="px-3">
              <motion.div
                key={`mob-art-${activeBanner}`}
                initial={{ opacity: 0.55 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                {renderArtworkStage(false)}
              </motion.div>
            </div>

            {/* Mobile Banner Info Below 16:9 Art */}
            <motion.div
              key={`mob-info-${activeBanner}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-3.5 px-3.5 pb-6 pt-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                  <span className="font-bold text-[#D58AB9]">{currentBannerData.subtitle}</span>
                  <span className="text-[#A9A1B2]/45">·</span>
                  <span className="inline-flex items-center gap-1 font-wishes-mono text-[#A9A1B2]">
                    <Clock className="h-3 w-3 text-[#A77BBE]" />
                    {isStandardBanner ? 'Постоянный баннер' : countdown.fullLabel}
                  </span>
                </div>

                <h2 className="text-xl font-extrabold tracking-tight text-[#F1EDF4] sm:text-2xl">
                  {currentBannerData.title}
                </h2>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-bold text-[#F1EDF4]">{currentBannerData.sName}</span>
                    <span className="text-[#A9A1B2]/45">·</span>
                    <span className={cn('font-semibold', elementMeta.textColor)}>{elementMeta.ruName}</span>
                    <span className="text-[#A9A1B2]/45">·</span>
                    <span className={cn('inline-flex items-center gap-0.5', isGBanner ? 'text-[#D58AB9]' : 'text-[#D6B878]')}>
                      {Array.from({ length: isGBanner ? 6 : 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </span>
                  </div>

                  {trialConfig && onStartTrial && (
                    <button
                      onClick={() => onStartTrial(trialConfig)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#211B2B] px-2.5 py-1 text-xs font-bold text-[#F1EDF4] transition hover:bg-[#30263C]"
                    >
                      <Swords className="h-3.5 w-3.5 text-[#D6B878]" />
                      <span>Пробный забег</span>
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#A9A1B2]">{currentBannerData.desc}</p>

              {renderRateUpBlock(true)}

              {renderPityBlock(true)}
            </motion.div>
          </div>

          {/* DESKTOP HSR-INSPIRED LAYOUT (>= lg) */}
          <div className="relative z-10 hidden min-h-0 flex-1 lg:grid lg:grid-cols-[216px_1fr] lg:grid-rows-[minmax(0,1fr)]">
            {/* Left Vertical Banner Navigation */}
            <aside className="wishes-scrollbar flex min-h-0 flex-col gap-2 overflow-y-auto border-r border-white/[0.06] bg-[#17141F]/80 p-3">
              <div className="px-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#A9A1B2]/70">
                Баннеры
              </div>
              {bannerOrder.map(bKey => {
                const data = bannerDisplayDetails[bKey];
                const splash = getCharSplash(data.sId);
                const isActive = activeBanner === bKey;
                return (
                  <button
                    key={bKey}
                    onClick={() => setActiveBanner(bKey)}
                    aria-pressed={isActive}
                    className={cn(
                      'group relative h-16 shrink-0 overflow-hidden rounded-xl border bg-[#211B2B] text-left transition-all duration-200',
                      isActive
                        ? 'border-[#D6B878]/55 shadow-[0_4px_14px_rgba(0,0,0,0.4)]'
                        : 'border-white/[0.06] opacity-65 hover:border-white/[0.14] hover:opacity-95'
                    )}
                  >
                    {bKey === 'STANDARD' ? (
                      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                        {STANDARD_BANNER_S.map(id => (
                          <img
                            key={id}
                            src={getCharSplash(id) || ''}
                            alt={characterBlueprints[id]('temp', 1, 0).name}
                            className="h-full w-full object-cover object-top"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                    ) : (
                      splash && (
                        <img
                          src={splash}
                          alt={data.sName}
                          className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                      )
                    )}
                    <div
                      className={cn(
                        'pointer-events-none absolute inset-0',
                        isActive
                          ? 'bg-gradient-to-r from-[#17141F]/95 via-[#17141F]/65 to-transparent'
                          : 'bg-gradient-to-r from-[#17141F]/90 via-[#17141F]/60 to-[#17141F]/30'
                      )}
                    />
                    <div className="relative z-10 flex h-full items-center gap-2 px-3">
                      <span className="shrink-0">{renderBannerTabIcon(bKey)}</span>
                      <div className="min-w-0 flex-1">
                        <div className={cn('text-[10px] font-semibold', isActive ? 'text-[#D6B878]' : 'text-[#A9A1B2]')}>
                          {isEventGacha ? 'Коллаб' : bKey === 'STANDARD' ? 'Обычная' : 'Событие'}
                        </div>
                        <div className="truncate text-xs font-extrabold text-[#F1EDF4]">
                          {getBannerTabName(bKey)}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Desktop Main HSR Stage */}
            <main className="flex min-h-0 flex-col justify-center overflow-hidden p-5 xl:p-7">
              <motion.div
                key={`desk-stage-${activeBanner}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mx-auto grid h-full min-h-0 w-full max-w-[1040px] grid-cols-[340px_1fr] grid-rows-[minmax(0,1fr)] items-center gap-5 xl:grid-cols-[370px_1fr] xl:gap-7"
              >
                {/* Left HSR Info Panel */}
                <div className="wishes-scrollbar max-h-full min-h-0 space-y-3.5 overflow-y-auto rounded-2xl border border-white/[0.07] bg-[#211B2B]/92 p-5 shadow-[0_14px_38px_rgba(0,0,0,0.45)] backdrop-blur-md">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-[#D58AB9]">{currentBannerData.subtitle}</div>
                    <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-[#F1EDF4] xl:text-3xl">
                      {currentBannerData.title}
                    </h2>
                    <div className="flex items-center gap-1.5 font-wishes-mono text-[11px] text-[#A9A1B2]">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#A77BBE]" />
                      <span>{isStandardBanner ? 'Постоянный баннер' : countdown.fullLabel}</span>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#A9A1B2]">{currentBannerData.desc}</p>

                  {renderRateUpBlock(false)}

                  {renderPityBlock(false)}
                </div>

                {/* Right 16:9 Artwork Stage */}
                <div className="flex flex-col gap-3">
                  {renderArtworkStage(true)}
                  {isEventGacha && (
                    <div className="text-center text-xs font-semibold text-[#D58AB9]/85">
                      В ивентовой молитве доступны только G- и A-ранги · G гарантирован до {MAX_PITY_G}-й молитвы
                    </div>
                  )}
                </div>
              </motion.div>
            </main>
          </div>

          {/* Sticky Bottom Action Bar */}
          <footer className="relative z-30 shrink-0 border-t border-white/[0.06] bg-[#17141F]/95 backdrop-blur-md">
            {/* Mobile Compact Thumb Bar */}
            <div className="flex items-center gap-2 px-3 py-2 lg:hidden">
              {onOpenShop && (
                <button
                  onClick={onOpenShop}
                  className="flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/[0.08] bg-[#211B2B] px-3 text-xs font-bold text-[#F1EDF4] transition hover:bg-[#30263C] active:scale-[0.98]"
                >
                  <ShoppingBag className="h-4 w-4 text-[#D6B878]" />
                  <span>Обмен</span>
                </button>
              )}
              <button
                onClick={() => performPull(1)}
                disabled={availableCurrency < PULL_COST}
                className="flex min-h-[44px] flex-1 flex-col items-center justify-center rounded-xl border border-white/15 bg-[#EAE4F0] px-2 py-1 text-[#17141F] shadow-sm transition hover:bg-[#F1EDF4] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="whitespace-nowrap text-xs font-extrabold tracking-wide">Молитва ×1</span>
                <span className="font-wishes-mono flex items-center gap-1 text-[11px] font-bold text-[#30263C]">
                  {isEventGacha ? (
                    <Sparkles className="h-3 w-3 text-[#7D5793]" />
                  ) : (
                    <Gem className="h-3 w-3 text-[#7D5793]" />
                  )}
                  {PULL_COST}
                </span>
              </button>
              <button
                onClick={() => performPull(10)}
                disabled={availableCurrency < PULL_COST * 10}
                className="flex min-h-[44px] flex-[1.15] flex-col items-center justify-center rounded-xl border border-[#D58AB9]/25 bg-gradient-to-r from-[#7B5691] to-[#9E5F8A] px-2 py-1 text-[#F1EDF4] shadow-[0_4px_14px_rgba(0,0,0,0.35)] transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="whitespace-nowrap text-xs font-extrabold tracking-wide">Молитва ×10</span>
                <span className="font-wishes-mono flex items-center gap-1 text-[11px] font-bold text-[#F1EDF4]/90">
                  {isEventGacha ? <Sparkles className="h-3 w-3 text-[#D6B878]" /> : <Gem className="h-3 w-3 text-[#F1EDF4]/90" />}
                  {PULL_COST * 10}
                </span>
              </button>
            </div>

            {/* Desktop HSR Bottom Bar */}
            <div className="hidden items-center justify-between px-6 py-3 lg:flex">
              <div className="flex items-center gap-2.5">
                {onOpenShop && (
                  <button
                    onClick={onOpenShop}
                    className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/[0.08] bg-[#211B2B] px-4 text-xs font-bold text-[#F1EDF4] transition hover:bg-[#30263C]"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#D6B878]" />
                    <span>Обмен</span>
                  </button>
                )}
                <button
                  onClick={() => setShowRatesModal(true)}
                  className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/[0.08] bg-[#211B2B] px-4 text-xs font-bold text-[#F1EDF4] transition hover:bg-[#30263C]"
                >
                  <Info className="h-4 w-4 text-[#A77BBE]" />
                  <span>Шансы и детали</span>
                </button>
                {trialConfig && onStartTrial && (
                  <button
                    onClick={() => onStartTrial(trialConfig)}
                    className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/[0.08] bg-[#211B2B] px-4 text-xs font-bold text-[#F1EDF4] transition hover:bg-[#30263C]"
                  >
                    <Swords className="h-4 w-4 text-[#D6B878]" />
                    <span>Пробный забег</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => performPull(1)}
                  disabled={availableCurrency < PULL_COST}
                  className="flex min-h-[48px] min-w-[176px] flex-col items-center justify-center rounded-xl border border-white/15 bg-[#EAE4F0] px-5 py-1.5 text-[#17141F] shadow-sm transition hover:bg-[#F1EDF4] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span className="whitespace-nowrap text-xs font-extrabold uppercase tracking-wider">
                    Молитва ×1
                  </span>
                  <span className="font-wishes-mono flex items-center gap-1 text-xs font-bold text-[#30263C]">
                    {isEventGacha ? (
                      <Sparkles className="h-3 w-3 text-[#7D5793]" />
                    ) : (
                      <Gem className="h-3 w-3 text-[#7D5793]" />
                    )}
                    {PULL_COST}
                  </span>
                </button>
                <button
                  onClick={() => performPull(10)}
                  disabled={availableCurrency < PULL_COST * 10}
                  className="flex min-h-[48px] min-w-[196px] flex-col items-center justify-center rounded-xl border border-[#D58AB9]/25 bg-gradient-to-r from-[#7B5691] to-[#9E5F8A] px-6 py-1.5 text-[#F1EDF4] shadow-[0_6px_18px_rgba(0,0,0,0.38)] transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span className="whitespace-nowrap text-xs font-extrabold uppercase tracking-wider">
                    Молитва ×10
                  </span>
                  <span className="font-wishes-mono flex items-center gap-1 text-xs font-bold text-[#F1EDF4]/90">
                    {isEventGacha ? <Sparkles className="h-3 w-3 text-[#D6B878]" /> : <Gem className="h-3 w-3 text-[#F1EDF4]/90" />}
                    {PULL_COST * 10}
                  </span>
                </button>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* ANIMATING (Meteor) */}
      <AnimatePresence>
        {pullStage === 'ANIMATING' && (
          <CosmicComet
            theme={
              maxRarityInPulls === 'G'
                ? 'DISTORTION'
                : maxRarityInPulls === 'S'
                  ? 'GOLD'
                  : maxRarityInPulls === 'A'
                    ? 'PURPLE'
                    : 'BLUE'
            }
            isMulti={pulls.length > 1}
            eventGacha={isEventGacha}
            featuredHit={maxRarityInPulls === 'G'}
            subtitle={
              pulls.length > 1
                ? `Молитва × 10 • ${
                    maxRarityInPulls === 'G'
                      ? 'ИЗМЕРЕНИЕ ОТКЛИКНУЛОСЬ • G-РАНГ!'
                      : maxRarityInPulls === 'S'
                        ? 'ЗВЁЗДНЫЙ 5★ S-РАНГ!'
                        : maxRarityInPulls === 'A'
                          ? 'ЭПИЧЕСКИЙ 4★ A-РАНГ!'
                          : '3★ B-РАНГ'
                  }`
                : `Молитва • ${
                    maxRarityInPulls === 'G'
                      ? 'РАЗЛОМНЫЙ 6★ G-РАНГ!'
                      : maxRarityInPulls === 'S'
                        ? 'ЛЕГЕНДАРНЫЙ 5★ S-РАНГ!'
                        : maxRarityInPulls === 'A'
                          ? 'ЭПИЧЕСКИЙ 4★ A-РАНГ!'
                          : '3★ B-РАНГ'
                  }`
            }
            onImpact={() => setPullStage('REVEALING')}
            onSkip={() => setPullStage('REVEALING')}
          />
        )}
      </AnimatePresence>

      {/* REVEALING item by item */}
      <AnimatePresence mode="wait">
        {pullStage === 'REVEALING' && pulls[revealIndex] && (
          <motion.div
            key={`reveal-${revealIndex}`}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 z-40 flex cursor-pointer flex-col items-center justify-start overflow-y-auto bg-[#17141F] p-5 pb-12 pt-16 md:justify-center"
            onClick={handleNextReveal}
          >
            <button
              onClick={e => {
                e.stopPropagation();
                skipToSummary();
              }}
              className="absolute right-4 top-4 z-50 flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold uppercase text-[#A9A1B2] transition hover:bg-[#30263C]/70 hover:text-[#F1EDF4]"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Пропустить всё</span>
            </button>

            <div className="relative">
              {pulls[revealIndex].rarity === 'G' && (
                <div className="pointer-events-none absolute -inset-10 bg-[radial-gradient(circle,_rgba(213,138,185,0.18)_0%,_transparent_65%)]" />
              )}
              {pulls[revealIndex].rarity === 'S' && (
                <div className="pointer-events-none absolute -inset-10 bg-[radial-gradient(circle,_rgba(214,184,120,0.18)_0%,_transparent_65%)]" />
              )}
              {pulls[revealIndex].rarity === 'A' && (
                <div className="pointer-events-none absolute -inset-10 bg-[radial-gradient(circle,_rgba(167,123,190,0.16)_0%,_transparent_65%)]" />
              )}

              <h2 className="relative z-10 mb-2 text-center text-3xl font-extrabold uppercase tracking-tight text-[#F1EDF4] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-5xl">
                {pulls[revealIndex].charName}
              </h2>
              <div className="relative z-10 mb-6 flex justify-center gap-1">
                {Array.from({ length: getStarCount(pulls[revealIndex].rarity) }).map((_, i) => (
                  <Star key={i} className={`h-6 w-6 fill-current ${getRarityTextColor(pulls[revealIndex].rarity)}`} />
                ))}
              </div>
            </div>

            {getCharSplash(pulls[revealIndex].charId) ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="relative z-10 mb-6 flex aspect-video w-full max-w-xl items-center justify-center overflow-hidden rounded-2xl border border-white/[0.07] bg-[#14101C] shadow-[0_18px_48px_rgba(0,0,0,0.6)]"
              >
                <img
                  src={getCharSplash(pulls[revealIndex].charId) || ''}
                  className="pointer-events-none h-full w-full select-none object-contain"
                  alt={pulls[revealIndex].charName}
                  referrerPolicy="no-referrer"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#17141F]/80 to-transparent" />
              </motion.div>
            ) : (
              <div className="relative z-10 mb-6 flex h-36 w-36 select-none items-center justify-center rounded-full border border-white/[0.08] bg-[#211B2B]">
                <User className="h-16 w-16 text-[#A9A1B2]/50" />
              </div>
            )}

            {pulls[revealIndex].rarity === 'S' &&
              pulls[revealIndex].won5050 !== undefined &&
              pulls[revealIndex].won5050 !== null && (
                <div
                  className={`relative z-10 mb-4 flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-center text-xs font-bold uppercase tracking-wider sm:text-sm ${
                    pulls[revealIndex].won5050
                      ? 'border-emerald-500/35 bg-emerald-950/70 text-emerald-200'
                      : 'border-rose-400/35 bg-rose-950/70 text-rose-200'
                  }`}
                >
                  {pulls[revealIndex].won5050 ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                      <span>Выигран 50/50!</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-rose-300" />
                      <span>Проигран 50/50 (Гарант на след. S-героя)</span>
                    </>
                  )}
                </div>
              )}

            {pulls[revealIndex].isNew ? (
              <div className="relative z-10 mt-2 flex items-center gap-2 rounded-xl border border-[#D6B878]/35 bg-[#211B2B] px-5 py-2 text-sm font-bold uppercase tracking-wider text-[#D6B878] shadow-md">
                <Sparkles className="h-4 w-4 text-[#D6B878]" />
                <span>Новый персонаж открыт!</span>
              </div>
            ) : (
              <div className="relative z-10 mt-2 flex flex-col items-center gap-2">
                <div className="font-wishes-mono flex items-center gap-1.5 rounded-xl border border-white/[0.07] bg-[#211B2B] px-4 py-1.5 text-sm text-[#F1EDF4]">
                  <Zap className="h-3.5 w-3.5 text-[#A77BBE]" />
                  <span>
                    {pulls[revealIndex].refunded > 0
                      ? 'Макс. созвездие (C6) уже получено!'
                      : `Дубликат: Созвездие C${pulls[revealIndex].constellation}`}
                  </span>
                </div>
                {pulls[revealIndex].refunded > 0 && (
                  <div className="flex items-center gap-1.5 rounded-xl border border-[#D58AB9]/30 bg-[#30263C] px-4 py-1.5 text-sm font-bold text-[#F1EDF4]">
                    <span>Компенсация: +{pulls[revealIndex].refunded}</span>
                    <Gem className="h-3.5 w-3.5 text-[#D58AB9]" />
                  </div>
                )}
              </div>
            )}

            <div className="pointer-events-none mt-6 font-wishes-mono text-[11px] font-bold uppercase tracking-wider text-[#A9A1B2]/60">
              {revealIndex + 1} / {pulls.length} · Нажмите, чтобы продолжить
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SUMMARY */}
      <AnimatePresence>
        {pullStage === 'SUMMARY' && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-0 z-40 flex flex-col overflow-y-auto bg-[#17141F] p-4 sm:p-8"
          >
            <h2 className="mb-6 mt-2 text-center text-2xl font-extrabold uppercase tracking-wider text-[#F1EDF4] sm:text-3xl">
              Результат
            </h2>

            <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:justify-center sm:gap-4">
              {pulls.map((p, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className={`relative flex h-40 flex-col items-center justify-between overflow-hidden rounded-xl border bg-[#211B2B] p-2.5 sm:h-48 sm:w-32 ${
                    p.rarity === 'G'
                      ? 'border-[#D58AB9]/65'
                      : p.rarity === 'S'
                        ? 'border-[#D6B878]/65'
                        : p.rarity === 'A'
                          ? 'border-[#A77BBE]/45'
                          : 'border-white/[0.08]'
                  }`}
                >
                  <div
                    className={`absolute inset-0 opacity-15 ${
                      p.rarity === 'G'
                        ? 'bg-gradient-to-t from-[#D58AB9] to-transparent'
                        : p.rarity === 'S'
                          ? 'bg-gradient-to-t from-[#D6B878] to-transparent'
                          : p.rarity === 'A'
                            ? 'bg-gradient-to-t from-[#A77BBE] to-transparent'
                            : 'bg-gradient-to-t from-[#30263C] to-transparent'
                    }`}
                  />

                  {p.rarity === 'S' && p.won5050 !== undefined && p.won5050 !== null && (
                    <div
                      className={`absolute left-1.5 top-1.5 z-20 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        p.won5050
                          ? 'border-emerald-500/40 bg-emerald-950/85 text-emerald-200'
                          : 'border-rose-400/40 bg-rose-950/85 text-rose-200'
                      }`}
                    >
                      {p.won5050 ? 'Выигран' : '50/50'}
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center opacity-20">
                    {getCharSplash(p.charId) ? (
                      <img
                        src={getCharSplash(p.charId) || ''}
                        className="h-full w-full object-cover object-top"
                        alt=""
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <User className="h-14 w-14 text-[#A9A1B2]/40" />
                    )}
                  </div>

                  <div className="z-10 mt-1 flex gap-0.5">
                    {Array.from({ length: getStarCount(p.rarity) }).map((_, starIdx) => (
                      <Star key={starIdx} className={`h-3 w-3 fill-current ${getRarityTextColor(p.rarity)}`} />
                    ))}
                  </div>

                  <div className="z-10 flex flex-1 items-center text-center">
                    <span className="text-sm font-bold leading-tight text-[#F1EDF4] drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)]">
                      {p.charName}
                    </span>
                  </div>

                  {p.isNew ? (
                    <div className="z-10 w-full rounded-lg bg-[#D6B878] px-2 py-0.5 text-center text-[10px] font-extrabold uppercase text-[#17141F]">
                      Новый
                    </div>
                  ) : p.refunded > 0 ? (
                    <div className="z-10 flex w-full items-center justify-center gap-1 truncate rounded-lg bg-[#30263C] px-1 py-0.5 text-center text-[10px] font-bold text-[#D58AB9]">
                      +{p.refunded}
                      <Gem className="h-2.5 w-2.5" />
                    </div>
                  ) : (
                    <div className="z-10 w-full rounded-lg bg-[#30263C] px-2 py-0.5 text-center font-wishes-mono text-[10px] font-bold text-[#F1EDF4]/85">
                      C{p.constellation}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            <div className="mt-auto flex justify-center pb-4 pt-8">
              <button
                onClick={() => setPullStage('IDLE')}
                className="min-h-[48px] rounded-xl bg-[#EAE4F0] px-12 py-3 text-sm font-extrabold uppercase tracking-wider text-[#17141F] shadow-md transition hover:bg-[#F1EDF4] active:scale-95"
              >
                Завершить
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RATES MODAL */}
      <AnimatePresence>
        {showRatesModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
          >
            <div className="absolute inset-0 bg-[#17141F]/80 backdrop-blur-sm" onClick={() => setShowRatesModal(false)} />
            <motion.div
              initial={{ y: 30, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.96 }}
              className="relative flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#211B2B] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#17141F]/65 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <Info className="h-5 w-5 text-[#A77BBE]" />
                  <h2 className="text-lg font-extrabold tracking-wide text-[#F1EDF4]">Детали молитвы</h2>
                </div>
                <button
                  onClick={() => setShowRatesModal(false)}
                  aria-label="Закрыть"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#A9A1B2] transition hover:bg-[#30263C] hover:text-[#F1EDF4]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="wishes-scrollbar flex flex-col gap-6 overflow-y-auto p-5 text-sm text-[#F1EDF4]/85 sm:p-6">
                <section>
                  <h3 className="mb-3 flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[#F1EDF4]">
                    <Star className="h-4 w-4 fill-current text-[#D6B878]" />
                    Базовые шансы
                  </h3>
                  <div
                    className={`grid grid-cols-1 ${
                      isEventGacha ? 'sm:grid-cols-2' : isGBanner ? 'sm:grid-cols-2 xl:grid-cols-4' : 'sm:grid-cols-3'
                    } gap-3`}
                  >
                    {isGBanner && (
                      <div className="flex flex-col gap-1 rounded-xl border border-[#D58AB9]/25 bg-[#30263C]/70 p-4">
                        <span className="text-base font-extrabold text-[#D58AB9]">6★ (G-tier)</span>
                        <span className="font-wishes-mono text-xl text-[#F1EDF4]">{isEventGacha ? '8.0%' : '0.8%'}</span>
                        <span className="mt-1 text-xs text-[#A9A1B2]">
                          {currentBannerData.sName} гарантирован не позднее {MAX_PITY_G}-й молитвы на этом баннере
                        </span>
                      </div>
                    )}
                    {!isEventGacha && (
                      <div className="flex flex-col gap-1 rounded-xl border border-[#D6B878]/25 bg-[#30263C]/70 p-4">
                        <span className="text-base font-extrabold text-[#D6B878]">5★ (S-ранг)</span>
                        <span className="font-wishes-mono text-xl text-[#F1EDF4]">5.0%</span>
                        <span className="mt-1 text-xs text-[#A9A1B2]">Гарант на 80-й молитве</span>
                      </div>
                    )}
                    <div className="flex flex-col gap-1 rounded-xl border border-[#A77BBE]/25 bg-[#30263C]/70 p-4">
                      <span className="text-base font-extrabold text-[#A77BBE]">4★ (A-ранг)</span>
                      <span className="font-wishes-mono text-xl text-[#F1EDF4]">{isEventGacha ? '92.0%' : '15.0%'}</span>
                      <span className="mt-1 text-xs text-[#A9A1B2]">
                        {isEventGacha ? 'Выпадает, если не выпал G-ранг' : 'Гарант на 10-й молитве'}
                      </span>
                    </div>
                    {!isEventGacha && (
                      <div className="flex flex-col gap-1 rounded-xl border border-white/[0.08] bg-[#30263C]/70 p-4">
                        <span className="text-base font-extrabold text-sky-300/85">3★ (B-ранг)</span>
                        <span className="font-wishes-mono text-xl text-[#F1EDF4]">{isGBanner ? '79.2%' : '80.0%'}</span>
                        <span className="mt-1 text-xs text-[#A9A1B2]">Остальные исходы</span>
                      </div>
                    )}
                  </div>
                </section>

                <section className="rounded-xl border border-white/[0.06] bg-[#17141F]/65 p-4">
                  <h3 className="mb-2.5 text-sm font-bold uppercase tracking-wider text-[#F1EDF4]">
                    Правила баннера «{currentBannerData.title}»
                  </h3>
                  <ul className="list-inside list-disc space-y-2 text-xs leading-relaxed text-[#A9A1B2] sm:text-sm">
                    {isGBanner ? (
                      <>
                        <li>
                          Шанс получить {currentBannerData.sName} G-tier — {isEventGacha ? '8%' : '0,8%'}; если не
                          выпал раньше, гарантируется на {MAX_PITY_G}-й молитве.
                        </li>
                        <li>
                          {isEventGacha
                            ? 'Счётчик гаранта отдельный для каждого баннера события.'
                            : 'У каждого временного G-баннера свой счётчик гаранта; прогресс Хофманниты сохраняется отдельно.'}
                        </li>
                        <li>
                          {isEventGacha
                            ? 'В ивентовой гаче выпадают только G- и A-ранги: шанс A — 92%, а B- и S-ранги исключены. Молитва стоит 10 билетов Разлома.'
                            : 'Остальные молитвы используют обычные шансы и гарант S/A-рангов; поражения 50/50 на этом баннере нет.'}
                        </li>
                      </>
                    ) : activeBanner === 'STANDARD' ? (
                      <>
                        <li>Все доступные персонажи 5★ и 4★ имеют равный шанс выпадения.</li>
                        <li>В стандартной молитве не бывает проигрыша 50/50.</li>
                      </>
                    ) : (
                      <>
                        <li>
                          <span className="font-bold text-[#D6B878]">Правило 50/50:</span> при получении персонажа 5★
                          есть 50% шанс получить главного героя баннера — <strong className="text-[#F1EDF4]">{currentBannerData.sName}</strong>.
                        </li>
                        <li>
                          Если вы получили стандартного 5★ персонажа, следующий полученный 5★ будет гарантированно 100%
                          ивентовым.
                        </li>
                        <li>
                          При получении персонажа 4★ есть 50% шанс получить одного из персонажей с повышенным шансом:{' '}
                          {currentBannerData.aRateUps.map(id => characterBlueprints[id]('temp', 1, 0).name).join(', ')}.
                        </li>
                      </>
                    )}
                  </ul>
                </section>

                <section>
                  <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#F1EDF4]">
                    {isEventGacha
                      ? 'Доступные G- и A-ранги'
                      : isGBanner
                        ? 'Список G-tier и 5★ персонажей'
                        : 'Список 5★ персонажей'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {isGBanner && (
                      <div className="flex items-center gap-2 rounded-lg border border-[#D58AB9]/30 bg-[#30263C] px-3 py-1.5 text-[#F1EDF4]">
                        {getCharEmoji(currentBannerData.sId)} {currentBannerData.sName}{' '}
                        <span className="ml-1 rounded bg-[#D58AB9]/20 px-1.5 py-0.5 text-[10px] uppercase text-[#D58AB9]">
                          6★ · G-tier
                        </span>
                      </div>
                    )}
                    {activeBanner !== 'STANDARD' && !isGBanner && (
                      <div
                        key={currentBannerData.sId}
                        className="flex items-center gap-2 rounded-lg border border-[#D6B878]/35 bg-[#30263C] px-3 py-1.5 text-[#F1EDF4]"
                      >
                        {getCharEmoji(currentBannerData.sId)} {currentBannerData.sName}{' '}
                        <span className="ml-1 rounded bg-[#D6B878]/20 px-1.5 py-0.5 text-[10px] uppercase text-[#D6B878]">
                          Повышен шанс
                        </span>
                      </div>
                    )}
                    {!isEventGacha &&
                      STANDARD_S_POOL.map(id => {
                        const bp = characterBlueprints[id]('temp', 1, 0);
                        return (
                          <div
                            key={id}
                            className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-[#17141F]/70 px-3 py-1.5 text-[#A9A1B2]"
                          >
                            {getCharEmoji(id)} {bp.name}
                          </div>
                        );
                      })}
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#F1EDF4]">Список 4★ персонажей</h3>
                  <div className="flex flex-wrap gap-2">
                    {activeBanner !== 'STANDARD' &&
                      currentBannerData.aRateUps.map(id => {
                        const bp = characterBlueprints[id]('temp', 1, 0);
                        return (
                          <div
                            key={id}
                            className="flex items-center gap-2 rounded-lg border border-[#A77BBE]/35 bg-[#30263C] px-3 py-1.5 text-[#F1EDF4]"
                          >
                            {getCharEmoji(id)} {bp.name}{' '}
                            <span className="ml-1 rounded bg-[#A77BBE]/20 px-1.5 py-0.5 text-[10px] uppercase text-[#A77BBE]">
                              Повышен шанс
                            </span>
                          </div>
                        );
                      })}
                    {A_POOL.filter(id => activeBanner === 'STANDARD' || !currentBannerData.aRateUps.includes(id)).map(
                      id => {
                        const bp = characterBlueprints[id]('temp', 1, 0);
                        return (
                          <div
                            key={id}
                            className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-[#17141F]/70 px-3 py-1.5 text-[#A9A1B2]"
                          >
                            {getCharEmoji(id)} {bp.name}
                          </div>
                        );
                      }
                    )}
                  </div>
                </section>

                {!isEventGacha && (
                  <section>
                    <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#F1EDF4]">
                      Список 3★ персонажей (B-ранг)
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {B_POOL.map(id => {
                        const bp = characterBlueprints[id]?.('temp', 1, 0);
                        return (
                          <div
                            key={id}
                            className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-[#17141F]/70 px-3 py-1.5 text-[#A9A1B2]"
                          >
                            {getCharEmoji(id)} {bp ? bp.name : id}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}