import React, { useState, useEffect } from 'react';
import { PlayerProfile } from '../types';
import { 
  ArrowLeft, 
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
  Award,
  User
} from 'lucide-react';
import { baseCharacterPool, characterBlueprints, charRarity, getCharEmoji, getCharSplash } from '../data';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { CosmicComet, CometTheme } from './CosmicComet';

const LIMITED_S = ["vairen", "iva", "nereus", "volta", "selina", "krona", "asher", "cyrus", "raven", "maestro", "ineffa", "zephyr", "aurum", "aelita", "aveline", "kairen", "liora"];
const S_POOL = Object.keys(charRarity).filter(id => charRarity[id] === "S");
const STANDARD_S_POOL = S_POOL.filter(id => !LIMITED_S.includes(id));
const STANDARD_BANNER_S = ["selva", "moyan", "neuron", "fenris"];
const A_POOL = Object.keys(charRarity).filter(id => charRarity[id] === "A");
const B_POOL = Object.keys(charRarity).filter(id => charRarity[id] === "B");

interface Props {
  profile: PlayerProfile;
  updateProfile: (updater: (p: PlayerProfile) => PlayerProfile) => void;
  onBack: () => void;
  isEventGacha?: boolean;
  onShowEchoes?: () => void;
}

type PullResult = {
  charId: string;
  charName: string;
  rarity: "G" | "B" | "A" | "S";
  isNew: boolean;
  constellation: number;
  refunded: number;
  element: string;
  won5050?: boolean | null;
};

export default function Gacha({ profile, updateProfile, onBack, isEventGacha = false, onShowEchoes }: Props) {
  const [activeBanner, setActiveBanner] = useState<string>(isEventGacha ? 'HOFMANNITA' : 'LIORA');
  
  const permanentBanners = ['LIORA', 'SELINA', 'ASHER', 'CYRUS'];
  const allAvailableBanners = isEventGacha ? ['HOFMANNITA', 'CMH'] : permanentBanners;

  const bannerDisplayDetails: Record<string, {
    title: string;
    subtitle: string;
    sId: string;
    sName: string;
    sElement: string;
    sThemeColor: string;
    sBgAccent: string;
    desc: string;
    aRateUps: string[];
  }> = {
    VAIREN: {
      title: "ТЁМНЫЕ ЛОЗЫ",
      subtitle: "Сердце Древнего Леса",
      sId: "vairen",
      sName: "Вайрен",
      sElement: "Dendro",
      sThemeColor: "text-emerald-400 border-emerald-500/40 bg-emerald-950/40",
      sBgAccent: "from-emerald-600/20 to-transparent",
      desc: "Шанс на получение Вайрена [S] увеличен! Dendro Саб-DPS/Аппликатор: поглощает Бутонизацию Семенами и Цветками мрака, усиливает урон отряда и запускает Великое цветение!",
      aRateUps: ["rix", "gotka", "echo"]
    },
    ZEPHYR: {
      title: "ЗЕРКАЛЬНЫЙ ШТОРМ",
      subtitle: "Призма Иллюзий",
      sId: "zephyr",
      sName: "Зефир",
      sElement: "Electro",
      sThemeColor: "text-purple-400 border-purple-500/40 bg-purple-950/40",
      sBgAccent: "from-purple-600/20 to-transparent",
      desc: "Шанс на получение Зефира [S] увеличен! Electro DPS: превращает Перегрузку в Отражение, накладывает Грозовую призму и урезает защиту врагов!",
      aRateUps: ["rix", "gotka", "echo"]
    },
    AURUM: {
      title: "ЗОЛОТАЯ ЭГИДА",
      subtitle: "Блеск Роскоши",
      sId: "aurum",
      sName: "Аурум",
      sElement: "Geo",
      sThemeColor: "text-amber-400 border-amber-500/40 bg-amber-950/40",
      sBgAccent: "from-amber-600/20 to-transparent",
      desc: "Шанс на получение Аурума [S] увеличен! Geo Support / Tank: создаёт мощные щиты от Защиты, баффает Крит. урон и передаёт Атаку отряду!",
      aRateUps: ["rix", "gotka", "echo"]
    },
    KRONA: {
      title: "ВЕКТОР ХОЛОДА",
      subtitle: "Застой Времени",
      sId: "krona",
      sName: "Крона",
      sElement: "Cryo",
      sThemeColor: "text-cyan-400 border-cyan-500/40 bg-cyan-950/40",
      sBgAccent: "from-cyan-600/20 to-transparent",
      desc: "Шанс на получение Кроны [S] увеличен! Cryo Control / Sub-DPS: замораживает и отбрасывает шкалу ходов (ATB) врагов, замедляя их скорость!",
      aRateUps: ["rix", "gotka", "echo"]
    },
    INEFFA: {
      title: "ЗЕРКАЛО РАССВЕТНОГО УТРА",
      subtitle: "Коллекционер отражений",
      sId: "ineffa",
      sName: "Инеффа",
      sElement: "Pyro",
      sThemeColor: "text-red-300 border-red-500/40 bg-red-950/40",
      sBgAccent: "from-red-600/20 to-transparent",
      desc: "Инеффа [S] возвращается! Пиро-боец, который вызывает «Отражение» на Электро-целях и накапливает фрагменты зеркала для усиления атак и ультимейта.",
      aRateUps: ["aegis", "pulse", "snezhana"]
    },
    VOLTA: {
      title: "БИОЭЛЕКТРИЧЕСКИЙ РЕЗОНАНС",
      subtitle: "Проводящий контур",
      sId: "volta",
      sName: "Вольта",
      sElement: "Electro",
      sThemeColor: "text-violet-300 border-violet-500/40 bg-violet-950/40",
      sBgAccent: "from-violet-600/20 to-transparent",
      desc: "Вольта [S] возвращается! Универсальная поддержка с лечением, щитами, снижением входящего урона и ускорением ATB команды.",
      aRateUps: ["aegis", "pulse", "snezhana"]
    },
    KAIREN: {
      title: "ТРОН БЕЗМОЛВНОЙ ЗИМЫ",
      subtitle: "Вечная зима",
      sId: "kairen",
      sName: "Кайрен",
      sElement: "Cryo",
      sThemeColor: "text-cyan-300 border-cyan-500/40 bg-cyan-950/40",
      sBgAccent: "from-cyan-600/20 to-transparent",
      desc: "Кайрен [S] возвращается! Cryo-боец накапливает осколки инея, усиливает ими AoE-атаки и наносит дополнительные удары по противникам.",
      aRateUps: ["aegis", "pulse", "snezhana"]
    },
    LIORA: {
      title: "ПО ТУ СТОРОНУ ЗОНТА",
      subtitle: "Тихий дождь",
      sId: "liora",
      sName: "Лиора",
      sElement: "Hydro",
      sThemeColor: "text-sky-300 border-sky-500/40 bg-sky-950/40",
      sBgAccent: "from-sky-600/20 to-transparent",
      desc: "Шанс на получение Лиоры [S] увеличен! Hydro-поддержка укрывает союзников и отражает часть нанесённого ими урона и лечения эхом.",
      aRateUps: ["echo", "claymore", "viper"]
    },
    SELINA: {
      title: "РОЗА В ПЛАМЕНИ",
      subtitle: "Песнь алого сада",
      sId: "selina",
      sName: "Селина",
      sElement: "Pyro",
      sThemeColor: "text-rose-300 border-rose-500/40 bg-rose-950/40",
      sBgAccent: "from-rose-600/25 to-red-500/10",
      desc: "Шанс на получение Селины [S] увеличен! Среди A-ранговых персонажей повышен шанс на Эхо, Минёра и Гадюку.",
      aRateUps: ["echo", "claymore", "viper"]
    },
    ASHER: {
      title: "ЗЕЛЁНЫЙ ОТБЛЕСК",
      subtitle: "Сердце живого леса",
      sId: "asher",
      sName: "Ашер",
      sElement: "Dendro",
      sThemeColor: "text-emerald-300 border-emerald-500/40 bg-emerald-950/40",
      sBgAccent: "from-emerald-600/25 to-lime-500/10",
      desc: "Шанс на получение Ашера [S] увеличен! Среди A-ранговых персонажей повышен шанс на Эхо, Минёра и Гадюку.",
      aRateUps: ["echo", "claymore", "viper"]
    },
    CYRUS: {
      title: "ПОСЛЕДНИЙ РУБЕЖ",
      subtitle: "Страж на краю мира",
      sId: "cyrus",
      sName: "Сайрус",
      sElement: "Physical",
      sThemeColor: "text-red-300 border-red-500/40 bg-red-950/40",
      sBgAccent: "from-red-600/25 to-orange-500/10",
      desc: "Шанс на получение Сайруса [S] увеличен! Среди A-ранговых персонажей повышен шанс на Эхо, Минёра и Гадюку.",
      aRateUps: ["echo", "claymore", "viper"]
    },
    HOFMANNITA: {
      title: "ХАЙП НА ПОЛНУЮ",
      subtitle: "Коллаборация • G-Tier",
      sId: "hofmannita",
      sName: "Хофманнита",
      sElement: "Electro",
      sThemeColor: "text-fuchsia-300 border-fuchsia-400/50 bg-fuchsia-950/50",
      sBgAccent: "from-fuchsia-600/30 to-transparent",
      desc: "Коллаб-баннер Хофманниты [G]. В ивентовой молитве доступны только G- и A-ранги; G гарантирован не позднее 10 молитв.",
      aRateUps: []
    },
    CMH: {
      title: "CRAZY MEGA HELL",
      subtitle: "Коллаборация • G-Tier",
      sId: "cmh",
      sName: "CMH",
      sElement: "Pyro",
      sThemeColor: "text-orange-300 border-red-400/50 bg-red-950/50",
      sBgAccent: "from-red-600/30 to-transparent",
      desc: "Коллаб-баннер CMH [G]. В ивентовой молитве доступны только G- и A-ранги; G гарантирован не позднее 10 молитв.",
      aRateUps: []
    },
    STANDARD: {
      title: "ЭХО ПРЕДКОВ",
      subtitle: "Обычная молитва",
      sId: "nova", // doesn't matter much, it's just for display
      sName: "Стандарт",
      sElement: "Physical",
      sThemeColor: "text-gray-400 border-gray-500/40 bg-gray-950/40",
      sBgAccent: "from-gray-600/20 to-transparent",
      desc: "Обычная молитва. Базовые шансы на получение всех стандартных персонажей.",
      aRateUps: [] as string[]
    }
  };

  const currentBannerData = bannerDisplayDetails[activeBanner];
  const isGBanner = activeBanner === "HOFMANNITA" || activeBanner === "CMH";
  const currentGachaPityG = isEventGacha
    ? profile.events?.event15GachaPity?.[activeBanner] ?? 0
    : activeBanner === "CMH"
      ? profile.gachaPityGCMH ?? 0
      : profile.gachaPityG ?? 0;
  const currentGachaPityA = profile.gachaPityA ?? 0;

  const [pullStage, setPullStage] = useState<'IDLE' | 'ANIMATING' | 'REVEALING' | 'SUMMARY'>('IDLE');
  const [showRatesModal, setShowRatesModal] = useState(false);
  const [pulls, setPulls] = useState<PullResult[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  
  const PULL_COST = isEventGacha ? 10 : 160;
  const MAX_PITY_S = 80;
  const MAX_PITY_A = 10;
  const MAX_PITY_G = isEventGacha ? 10 : 120;
  const G_RATE = isEventGacha ? 0.08 : 0.008;
  
  const performPull = (times: number) => {
    const totalCost = times * PULL_COST;
    const availableCurrency = isEventGacha ? profile.events?.event15Tickets ?? 0 : profile.gems;
    if (availableCurrency < totalCost) return;

    let nextP = { 
      ...profile, 
      gems: isEventGacha ? profile.gems : profile.gems - totalCost,
      dailies: { ...profile.dailies, gachaPulls: profile.dailies.gachaPulls + times },
      roster: { ...profile.roster },
      events: isEventGacha
        ? { ...profile.events, event15Tickets: availableCurrency - totalCost }
        : profile.events
    };
    
    let currentPulls: PullResult[] = [];
    
    let currentPityS = nextP.gachaPityS ?? 0;
    let currentPityA = nextP.gachaPityA ?? 0;
    let currentPityG = isEventGacha
      ? nextP.events?.event15GachaPity?.[activeBanner] ?? 0
      : activeBanner === "CMH"
        ? nextP.gachaPityGCMH ?? 0
        : nextP.gachaPityG ?? 0;
    let currentGuaranteed = nextP.gachaGuaranteed ?? false;

    for(let i=0; i<times; i++) {
      if (!isEventGacha) currentPityS += 1;
      if (!isEventGacha) currentPityA += 1;

      let rarityTarget: "G" | "S" | "A" | "B" = "B";
      const roll = Math.random();
      if (isEventGacha) {
        currentPityG += 1;
        if (roll < G_RATE || currentPityG >= MAX_PITY_G) {
          rarityTarget = "G";
          currentPityG = 0;
        } else {
          rarityTarget = "A";
        }
      } else if (isGBanner) {
        currentPityG += 1;
        if (roll < G_RATE || currentPityG >= MAX_PITY_G) {
          rarityTarget = "G";
          currentPityG = 0;
        } else if (roll < G_RATE + 0.05 || currentPityS >= MAX_PITY_S) {
          rarityTarget = "S";
        } else if (roll < G_RATE + 0.20 || currentPityA >= MAX_PITY_A) {
          rarityTarget = "A";
        }
      } else if (roll < 0.05 || currentPityS >= MAX_PITY_S) {
        rarityTarget = "S";
      } else if (roll < 0.20 || currentPityA >= MAX_PITY_A) {
        rarityTarget = "A";
      }
      
      let charId = "";
      let won5050: boolean | null = null;
      
      if (rarityTarget === "G") {
        charId = currentBannerData.sId;
      } else if (rarityTarget === "S") {
        currentPityS = 0; // reset S-pity
        
        if (activeBanner === 'STANDARD' || isGBanner) {
           charId = STANDARD_S_POOL[Math.floor(Math.random() * STANDARD_S_POOL.length)];
        } else {
           const featuredS = currentBannerData.sId;

           if (currentGuaranteed) {
              charId = featuredS;
              currentGuaranteed = false;
              won5050 = true; // guarantee counts as positive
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
      } else if (rarityTarget === "A") {
         currentPityA = 0; // reset A-pity
         const rateUps = currentBannerData.aRateUps;
         if (activeBanner === 'STANDARD') {
            charId = A_POOL[Math.floor(Math.random() * A_POOL.length)];
         } else {
            if (rateUps && rateUps.length > 0 && Math.random() < 0.50) {
               charId = rateUps[Math.floor(Math.random() * rateUps.length)];
            } else {
               // Exclude the featured characters to make it exactly 50% featured and 50% non-featured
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
      
      const bp = characterBlueprints[charId]("t",1,0);
      const charName = bp.name;
      const element = bp.element;
      
      let isNew = false;
      let constel = 0;
      let refunded = 0;

      if (nextP.roster[charId]) {
         if(nextP.roster[charId].constellation < 6) {
           nextP.roster[charId] = { ...nextP.roster[charId], constellation: nextP.roster[charId].constellation + 1 };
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
         charId, charName, rarity: rarityTarget, isNew, constellation: constel, refunded, element, won5050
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
      if (activeBanner === "CMH") nextP.gachaPityGCMH = currentPityG;
      else if (activeBanner === "HOFMANNITA") nextP.gachaPityG = currentPityG;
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
      case 'HOFMANNITA': return <Sparkles className="w-4 h-4 text-fuchsia-300" />;
      case 'CMH': return <Zap className="w-4 h-4 text-orange-300" />;
      case 'VAIREN': return <Flower2 className="w-4 h-4 text-emerald-400" />;
      case 'ZEPHYR': return <Zap className="w-4 h-4 text-purple-400" />;
      case 'AURUM': return <Shield className="w-4 h-4 text-amber-400" />;
      case 'KRONA': return <Snowflake className="w-4 h-4 text-cyan-400" />;
      case 'AVELINE': return <Flower2 className="w-4 h-4 text-pink-400" />;
      case 'KAIREN': return <Snowflake className="w-4 h-4 text-cyan-400" />;
      case 'LIORA': return <Flower2 className="w-4 h-4 text-sky-300" />;
      case 'VOLTA': return <Zap className="w-4 h-4 text-violet-400" />;
      case 'SELINA': return <Flower2 className="w-4 h-4 text-rose-400" />;
      case 'ASHER': return <Hammer className="w-4 h-4 text-emerald-400" />;
      case 'CYRUS': return <Crosshair className="w-4 h-4 text-red-400" />;
      case 'RAVEN': return <Feather className="w-4 h-4 text-indigo-400" />;
      case 'INEFFA': return <Layers className="w-4 h-4 text-red-400" />;
      default: return <Sparkles className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getBannerTabColor = (bKey: string, isActive: boolean): string => {
    if (!isActive) return 'text-white/50 hover:text-white border-transparent';
    if (bKey === 'VAIREN') return 'bg-emerald-800 text-white border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]';
    if (bKey === 'ZEPHYR') return 'bg-purple-800 text-white border-purple-600 shadow-[0_0_12px_rgba(168,85,247,0.4)]';
    if (bKey === 'AURUM') return 'bg-amber-600 text-white border-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.4)]';
    if (bKey === 'KRONA') return 'bg-cyan-600 text-white border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.4)]';
    if (bKey === 'HOFMANNITA') return 'bg-fuchsia-800 text-white border-fuchsia-400 shadow-[0_0_12px_rgba(232,121,249,0.45)]';
    if (bKey === 'CMH') return 'bg-red-800 text-white border-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.45)]';
    switch (bKey) {
      case 'AVELINE': return 'bg-blue-600 text-white border-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.4)]';
      case 'KAIREN': return 'bg-cyan-600 text-white border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.4)]';
      case 'LIORA': return 'bg-sky-600 text-white border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.4)]';
      case 'VOLTA': return 'bg-violet-600 text-white border-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.4)]';
      case 'SELINA': return 'bg-rose-600 text-white border-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]';
      case 'ASHER': return 'bg-emerald-600 text-white border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]';
      case 'CYRUS': return 'bg-red-600 text-white border-red-500 shadow-[0_0_12px_rgba(239,68,68,0.4)]';
      case 'RAVEN': return 'bg-indigo-600 text-white border-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.4)]';
      case 'INEFFA': return 'bg-red-700 text-white border-red-600 shadow-[0_0_12px_rgba(220,38,38,0.4)]';
      default: return 'bg-indigo-600 text-white border-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.4)]';
    }
  };

  const getBannerTabName = (bKey: string): string => {
    if (bKey === 'VAIREN') return 'Вайрен';
    if (bKey === 'ZEPHYR') return 'Зефир';
    if (bKey === 'AURUM') return 'Аурум';
    if (bKey === 'KRONA') return 'Крона';
    switch (bKey) {
      case 'HOFMANNITA': return 'Хофманнита';
      case 'CMH': return 'CMH';
      case 'AVELINE': return 'Авелин';
      case 'KAIREN': return 'Кайрен';
      case 'LIORA': return 'Лиора';
      case 'VOLTA': return 'Вольта';
      case 'SELINA': return 'Селина';
      case 'ASHER': return 'Ашер';
      case 'CYRUS': return 'Сайрус';
      case 'RAVEN': return 'Рейвен';
      case 'INEFFA': return 'Инеффа';
      default: return bKey;
    }
  };

  const maxRarityInPulls = pulls.reduce((max, p) =>
    p.rarity === 'G' || (p.rarity === 'S' && max !== 'G') || (p.rarity === 'A' && max !== 'G' && max !== 'S')
      ? p.rarity
      : max, 'B' as PullResult['rarity']);
  const meteorColor = maxRarityInPulls === 'G' ? 'from-fuchsia-300 to-violet-500 shadow-fuchsia-400' : maxRarityInPulls === 'S' ? 'from-yellow-400 to-yellow-600 shadow-yellow-500' : maxRarityInPulls === 'A' ? 'from-purple-400 to-purple-600 shadow-purple-500' : 'from-blue-400 to-blue-600 shadow-blue-500';
  const getStarCount = (rarity: PullResult['rarity']) =>
    rarity === 'G' ? 6 : rarity === 'S' ? 5 : rarity === 'A' ? 4 : 3;
  const getRarityTextColor = (rarity: PullResult['rarity']) =>
    rarity === 'G' ? 'text-fuchsia-300' : rarity === 'S' ? 'text-yellow-400' : rarity === 'A' ? 'text-purple-400' : 'text-blue-400';

  return (
    <div className="w-full max-w-5xl h-[100dvh] md:h-[80vh] md:min-h-[600px] bg-gradient-to-br from-indigo-950 via-purple-900 to-black md:rounded-2xl border-4 border-white/5 shadow-2xl flex flex-col font-sans text-white/90 overflow-hidden relative">
      
      {/* Top Bar for IDLE only */}
      {pullStage === 'IDLE' && (
        <div className="flex items-center justify-between p-4 bg-[#080910]/95 shrink-0 absolute top-0 left-0 right-0 z-50 border-b border-white/5">
          <div className="flex items-center gap-4">
             <button onClick={onBack} className="p-2 hover:bg-white/10 rounded transition">
                <ArrowLeft className="w-6 h-6" />
             </button>
             <h1 className="text-xl font-bold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-purple-400">
             {isEventGacha ? 'Разломный резонанс' : 'Молитвы'}
             </h1>
          </div>
          <div className="flex items-center gap-2 bg-[#111111] px-4 py-1.5 rounded-full border border-white/10">
              {isEventGacha ? <Sparkles className="w-4 h-4 text-fuchsia-300" /> : <Gem className="w-4 h-4 text-pink-400" />}
              <span className="font-mono font-bold">{isEventGacha ? profile.events?.event15Tickets ?? 0 : profile.gems}</span>
          </div>
        </div>
      )}

      {/* IDLE state */}
      {pullStage === 'IDLE' && (
        <div className="flex-1 flex flex-col items-center justify-start p-4 sm:p-8 relative overflow-y-auto mt-16 w-full pb-12">
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(168,85,247,0.12)_0%,_transparent_70%)] pointer-events-none"></div>

           <div className="z-10 w-full flex flex-col items-center">
              {!isEventGacha && onShowEchoes && (
                <div className="mb-5 flex w-full max-w-md gap-2 rounded-2xl border border-white/10 bg-black/30 p-1.5">
                  <button className="flex-1 rounded-xl bg-white/10 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white">Герои</button>
                  <button onClick={onShowEchoes} className="flex-1 rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white/45 transition hover:bg-sky-500/10 hover:text-sky-200">Отголоски</button>
                </div>
              )}
              <div className="flex flex-nowrap justify-start md:justify-center overflow-x-auto max-w-full gap-3 mb-8 w-full px-4 custom-scrollbar pb-2">
                {(isEventGacha ? allAvailableBanners : ['STANDARD', ...allAvailableBanners]).map((bKey) => {
                  const data = bannerDisplayDetails[bKey as keyof typeof bannerDisplayDetails];
                  const splash = getCharSplash(data.sId);
                  const isActive = activeBanner === bKey;

                  return (
                    <button
                      key={bKey}
                      onClick={() => setActiveBanner(bKey as any)}
                      className={cn(
                        "group relative h-16 sm:h-20 shrink-0 rounded-2xl overflow-hidden transition-all duration-300 border bg-[#0a0a0a]",
                        isActive 
                          ? "w-48 sm:w-56 border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.1)]" 
                          : "w-20 sm:w-24 border-white/5 opacity-60 hover:opacity-100 hover:border-white/20"
                      )}
                    >
                      {bKey === 'STANDARD' ? (
                         <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                           {STANDARD_BANNER_S.map(id => (
                             <img
                               key={id}
                               src={getCharSplash(id) || ""}
                               alt={characterBlueprints[id]("temp", 1, 0).name}
                               className={cn(
                                 "h-full w-full object-cover object-top transition-all duration-500",
                                 isActive ? "opacity-90" : "opacity-35 grayscale group-hover:grayscale-0 group-hover:opacity-70"
                               )}
                               referrerPolicy="no-referrer"
                             />
                           ))}
                         </div>
                      ) : splash && (
                         <img 
                           src={splash} 
                           alt={data.title} 
                           className={cn(
                             "absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500",
                             isActive ? "opacity-90 scale-100" : "opacity-35 grayscale group-hover:grayscale-0 group-hover:opacity-70 scale-105"
                           )} 
                           referrerPolicy="no-referrer" 
                         />
                      )}
                      
                      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent pointer-events-none"></div>
                      
                      <div className="absolute inset-0 flex flex-col justify-center items-start px-3 sm:px-4 z-10">
                        {isActive ? (
                          <div className="flex flex-col items-start gap-1">
                             <span className="text-[9px] font-black text-white/50 tracking-widest uppercase">
                               {isEventGacha ? 'Коллаборация' : bKey === 'STANDARD' ? 'Базовый' : 'Событие'}
                             </span>
                             <span className="text-xs sm:text-sm font-black uppercase text-white truncate tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,1)]">
                               {bKey === 'STANDARD' ? 'Стандарт' : getBannerTabName(bKey as any)}
                             </span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center w-full gap-1">
                             <span className="opacity-80 group-hover:opacity-100 transition-opacity">
                               {bKey === 'STANDARD' ? <Sparkles className="w-4 h-4 text-purple-400" /> : renderBannerTabIcon(bKey as any)}
                             </span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
               {/* Genshin-styled Banner Card with S-star splash art background and A-star rate-ups */}
               <div className="relative w-full max-w-2xl px-1">
                  <div className="relative w-full h-[250px] sm:h-[280px] md:h-[320px] rounded-3xl overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex bg-[#0a0a0a] mb-6 group">
                     {/* Ambient glow matching banner element */}
                     <div className={`absolute inset-0 opacity-25 pointer-events-none transition-opacity duration-500 bg-gradient-to-tr ${
                        activeBanner === 'VOLTA' ? 'from-violet-500/30 to-cyan-500/20' :
                        activeBanner === 'LIORA' ? 'from-sky-400/30 to-blue-500/20' :
                        activeBanner === 'SELINA' ? 'from-rose-500/30 to-red-500/20' :
                        activeBanner === 'ASHER' ? 'from-emerald-500/30 to-lime-500/20' :
                        activeBanner === 'CYRUS' ? 'from-red-500/30 to-orange-500/20' :
                        'from-indigo-500/30 to-purple-500/20'
                     }`}></div>
                     
                     {/* Character artwork for the selected banner */}
                     {activeBanner === 'STANDARD' ? (
                        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 pointer-events-none select-none z-0">
                           {STANDARD_BANNER_S.map(id => (
                              <img
                                 key={id}
                                 src={getCharSplash(id) || ""}
                                 alt={characterBlueprints[id]("temp", 1, 0).name}
                                 className="h-full w-full object-cover object-top"
                                 referrerPolicy="no-referrer"
                              />
                           ))}
                           <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/55 to-[#0a0a0a]/15"></div>
                           <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/70 via-transparent to-transparent"></div>
                        </div>
                     ) : getCharSplash(currentBannerData.sId) && (
                        <div className="absolute inset-0 pointer-events-none select-none z-0">
                           <img 
                              src={getCharSplash(currentBannerData.sId) || ""} 
                              className="w-full h-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.03]" 
                              alt={currentBannerData.sName}
                              referrerPolicy="no-referrer"
                           />
                           {/* Beautiful darkening gradients to maintain supreme legibility */}
                           <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent"></div>
                           <div className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent font-sans"></div>
                        </div>
                     )}

                     {/* Main Content inside Banner Card */}
                     <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6 z-10 select-none">
                        {/* Top Side: Banner Title context */}
                        <div>
                           <div className="flex items-center gap-2">
                              <span className={`text-[9px] sm:text-[10px] font-sans font-extrabold tracking-widest uppercase bg-black/60 px-2.5 py-0.5 rounded border ${currentBannerData.sThemeColor}`}>
                                 {currentBannerData.subtitle}
                              </span>
                           </div>
                           <h2 className="text-2xl sm:text-4xl md:text-5xl font-black italic tracking-tighter text-white mt-1 drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]">
                              {currentBannerData.title}
                           </h2>
                        </div>

                        {/* Bottom Side: Featured S Character + A Characters Rateup */}
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-auto">
                           {/* Featured 5-Star S-rank characters */}
                           <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                 <span className={`text-[10px] font-black tracking-wider px-2 py-0.5 rounded uppercase ${
                                    isGBanner
                                      ? 'text-fuchsia-300 bg-fuchsia-500/10 border border-fuchsia-400/30'
                                      : 'text-yellow-500 bg-yellow-500/10 border border-yellow-500/30'
                                 }`}>
                                       {isGBanner ? 'Рекомендуемый G-Ранг' : 'Рекомендуемый S-Ранг'}
                                 </span>
                                 <span className="text-xs text-white/70 font-mono font-bold">[{currentBannerData.sElement}]</span>
                              </div>
                              <h3 className="mt-1 flex items-center gap-1.5 text-xl font-black tracking-wide text-white drop-shadow-[0_2px_4px_rgba(0,0,0,1)] sm:text-2xl">
                                 {currentBannerData.sName}
                              </h3>
                              <div className="mt-1 flex gap-0.5">
                                 {Array.from({length: isGBanner ? 6 : 5}).map((_, idx) => (
                                    <Star key={idx} className={`w-4 h-4 fill-current ${isGBanner ? 'text-fuchsia-300' : 'text-yellow-400'} drop-shadow-[0_2px_3px_rgba(0,0,0,0.8)] animate-pulse`} style={{ animationDelay: `${idx * 150}ms` }} />
                                 ))}
                              </div>
                           </div>

                           {/* Right side: Rate Up/Featured Characters (the lower-rarity representation) */}
                           {currentBannerData.aRateUps.length > 0 && (
                              <div className="flex flex-col bg-[#0a0a0a]/85 border border-white/5 p-2 sm:p-2.5 rounded-2xl backdrop-blur-md max-w-[280px]">
                                 <span className="text-[9px] uppercase font-black tracking-widest text-purple-400 mb-1.5 flex items-center gap-1">
                                    <Sparkles className="w-2.5 h-2.5 text-purple-400 animate-pulse" />
                                    {activeBanner === 'STANDARD' ? 'Содержимое баннера (4★/3★):' : 'Вероятность Повышена (4★):'}
                                 </span>
                                 <div className="flex gap-4">
                                    {currentBannerData.aRateUps.map(aId => {
                                       const bp = characterBlueprints[aId]("temp", 1, 0);
                                       const rarity = charRarity[aId];
                                       const starText = rarity === 'S' ? '5★' : rarity === 'A' ? '4★' : '3★';
                                       
                                       const isS = rarity === 'S';
                                       const isA = rarity === 'A';
                                       
                                       const ringColor = isS 
                                          ? 'border-yellow-500/60 shadow-[0_0_8px_rgba(234,179,8,0.3)]' 
                                          : isA 
                                             ? 'border-purple-500/60 shadow-[0_0_8px_rgba(168,85,247,0.3)]' 
                                             : 'border-blue-500/60 shadow-[0_0_8px_rgba(59,130,246,0.3)]';
                                       
                                       const badgeBg = isS 
                                          ? 'bg-yellow-600' 
                                          : isA 
                                             ? 'bg-purple-600' 
                                             : 'bg-blue-600';

                                       const textSub = isS
                                          ? 'text-yellow-300'
                                          : isA
                                             ? 'text-purple-300'
                                             : 'text-blue-300';
                                       
                                       return (
                                          <div key={aId} className="flex items-center gap-1.5">
                                             <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden border bg-[#111111] ${ringColor} flex items-center justify-center relative shrink-0`}>
                                                {getCharSplash(aId) ? (
                                                   <img src={getCharSplash(aId) || ""} className="w-full h-full object-cover" alt={bp.name} referrerPolicy="no-referrer" />
                                                ) : (
                                                   <span className="text-xl">{getCharEmoji(aId)}</span>
                                                )}
                                                <div className={`absolute top-0 right-0 ${badgeBg} text-[6px] px-0.5 font-bold text-white rounded-bl leading-none`}>{starText}</div>
                                             </div>
                                             <div className="flex flex-col justify-center">
                                                <span className="text-[10px] sm:text-[11px] font-black text-white drop-shadow leading-none">{bp.name}</span>
                                                <span className={`text-[8px] sm:text-[9px] ${textSub} font-bold tracking-tight font-mono`}>{bp.element}</span>
                                             </div>
                                          </div>
                                       );
                                    })}
                                 </div>
                              </div>
                           )}

                           {/* Standard fallback message */}
                           {currentBannerData.aRateUps.length === 0 && (
                              <div className="text-right text-[10px] text-white/50 max-w-[180px] leading-snug font-mono hidden sm:block">
                                 {isGBanner
                                    ? isEventGacha
                                      ? `G-tier: шанс 8%; ${currentBannerData.sName} гарантирован не позднее 10 молитв на этом баннере.`
                                      : `G-tier: шанс 0,8% с общим гарантом не позднее 120 молитв. Активный персонаж: ${currentBannerData.sName}.`
                                    : 'Содержит всех стандартных 4★ и 5★ персонажей в равной пропорции.'}
                              </div>
                           )}
                        </div>
                     </div>
                  </div>
               </div>

              {/* PITY counters and 50/50 status */}
              <div className="z-10 w-full max-w-lg mb-8 bg-[#0c0d16]/90 border border-white/5 rounded-2xl p-4 text-xs sm:text-sm flex flex-col gap-2.5 shadow-xl">
                 <div className="flex justify-between items-center mb-1 pb-2 border-b border-white/5">
                    <span className="font-bold uppercase tracking-widest text-white/50 text-[10px]">Статистика Молитв</span>
                    <button onClick={() => setShowRatesModal(true)} className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-[10px] uppercase font-bold tracking-widest bg-white/5 px-2 py-1 rounded-full">
                       <Info className="w-3 h-3" />
                       Шансы и Детали
                    </button>
                 </div>
                 {!isEventGacha && (
                   <div className="flex justify-between items-center px-1 font-mono">
                      <span className="text-white/50 flex items-center gap-1.5">
                         <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block animate-pulse"></span>
                         До гаранта <span className="text-yellow-400 font-bold">★ S-ранга</span>:
                      </span>
                      <span className="text-yellow-400 font-black">{MAX_PITY_S - (profile.gachaPityS ?? 0)} / {MAX_PITY_S}</span>
                   </div>
                 )}
                 {!isEventGacha && <div className="flex justify-between items-center px-1 font-mono">
                    <span className="text-white/50 flex items-center gap-1.5">
                       <span className="w-2 h-2 rounded-full bg-purple-400 inline-block"></span>
                       До гаранта <span className="text-purple-400 font-bold">★ A-ранга</span>:
                    </span>
                    <span className="text-purple-400 font-black">{MAX_PITY_A - currentGachaPityA} / {MAX_PITY_A}</span>
                 </div>}
                 {isGBanner && (
                    <div className="border-t border-white/5 pt-2.5 flex justify-between items-center px-1 font-mono">
                       <span className="text-white/50">До гаранта G-tier:</span>
                       <span className="text-fuchsia-300 font-black">{MAX_PITY_G - currentGachaPityG} / {MAX_PITY_G}</span>
                    </div>
                 )}
                 {activeBanner !== 'STANDARD' && !isGBanner && (
                    <div className="border-t border-white/5 pt-2.5 flex justify-between items-center px-1">
                       <span className="text-white/50">Текущий статус 50/50:</span>
                       <span className={`font-bold uppercase tracking-wider text-xs px-2 py-0.5 rounded ${(profile.gachaGuaranteed ?? false) ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-orange-950 text-orange-400 border border-orange-500/30'}`}>
                          {(profile.gachaGuaranteed ?? false) ? 'Гарантирован (100%)' : 'Шанс 50/50'}
                       </span>
                    </div>
                 )}
              </div>

              {isEventGacha && (
                <p className="mb-3 text-center text-[11px] font-bold text-fuchsia-200/80">
               Только G- и A-ранги • S- и B-ранги не выпадают • G гарантирован до {MAX_PITY_G}-й молитвы
                </p>
              )}
              <div className="flex w-full max-w-lg flex-col justify-center gap-6 sm:flex-row">
                <button
                  onClick={() => performPull(1)}
                  disabled={(isEventGacha ? profile.events?.event15Tickets ?? 0 : profile.gems) < PULL_COST}
                  className="flex-1 bg-slate-100 hover:bg-white text-black disabled:opacity-50 disabled:cursor-not-allowed font-bold py-4 rounded-2xl shadow-xl flex flex-col items-center transition hover:scale-105 active:scale-95"
                >
                    <span className="uppercase tracking-widest mb-1">1 Молитва</span>
                    <div className="flex items-center gap-1 text-sm font-mono opacity-80">
                       {isEventGacha ? <Sparkles className="w-3 h-3 text-fuchsia-500" /> : <Gem className="w-3 h-3 text-pink-600" />} {PULL_COST}
                    </div>
                </button>
                <button
                   onClick={() => performPull(10)}
                   disabled={(isEventGacha ? profile.events?.event15Tickets ?? 0 : profile.gems) < PULL_COST * 10}
                   className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white disabled:opacity-50 disabled:cursor-not-allowed font-bold py-4 rounded-2xl shadow-[0_0_20px_rgba(217,70,239,0.5)] flex flex-col items-center transition hover:scale-105 active:scale-95"
                 >
                    <span className="uppercase tracking-widest mb-1">10 Молитв</span>
                    <div className="flex items-center gap-1 text-sm font-mono opacity-90">
                       {isEventGacha ? <Sparkles className="w-3 h-3 text-fuchsia-200" /> : <Gem className="w-3 h-3" />} {PULL_COST * 10}
                    </div>
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* ANIMATING (Meteor) */}
      <AnimatePresence>
         {pullStage === 'ANIMATING' && (
            <CosmicComet
               theme={maxRarityInPulls === 'G' ? 'DISTORTION' : maxRarityInPulls === 'S' ? 'GOLD' : maxRarityInPulls === 'A' ? 'PURPLE' : 'BLUE'}
               isMulti={pulls.length > 1}
               eventGacha={isEventGacha}
               featuredHit={maxRarityInPulls === 'G'}
               subtitle={
                 pulls.length > 1
                   ? `Молитва × 10 • ${maxRarityInPulls === 'G' ? 'ИЗМЕРЕНИЕ ОТКЛИКНУЛОСЬ • G-РАНГ!' : maxRarityInPulls === 'S' ? 'ЗВЁЗДНЫЙ 5★ S-РАНГ!' : maxRarityInPulls === 'A' ? 'ЭПИЧЕСКИЙ 4★ A-РАНГ!' : '3★ B-РАНГ'}`
                   : `Молитва • ${maxRarityInPulls === 'G' ? 'РАЗЛОМНЫЙ 6★ G-РАНГ!' : maxRarityInPulls === 'S' ? 'ЛЕГЕНДАРНЫЙ 5★ S-РАНГ!' : maxRarityInPulls === 'A' ? 'ЭПИЧЕСКИЙ 4★ A-РАНГ!' : '3★ B-РАНГ'}`
               }
               onImpact={() => {
                  setPullStage('REVEALING');
               }}
               onSkip={() => {
                  setPullStage('REVEALING');
               }}
            />
         )}
      </AnimatePresence>

      {/* REVEALING item by item */}
      <AnimatePresence mode="wait">
        {pullStage === 'REVEALING' && (
           <motion.div 
              key={`reveal-${revealIndex}`}
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2 }} transition={{duration: 0.3}}
              className="absolute inset-0 bg-[#0a0a0a] flex flex-col justify-start md:justify-center items-center z-40 cursor-pointer p-6 overflow-y-auto pt-16 pb-12"
              onClick={handleNextReveal}
           >
              <div className="absolute top-4 right-4 text-white/50 text-xs font-bold uppercase flex items-center gap-1 z-50 hover:text-white" onClick={(e) => { e.stopPropagation(); skipToSummary(); }}>
                 <SkipForward className="w-3.5 h-3.5"/> 
                 <span>Пропустить всё</span>
              </div>
              
              <div className="relative">
                 {pulls[revealIndex].rarity === 'G' && <div className="absolute -inset-10 bg-[radial-gradient(circle,_rgba(232,121,249,0.4)_0%,_transparent_65%)] pointer-events-none"></div>}
                 {pulls[revealIndex].rarity === 'S' && <div className="absolute -inset-10 bg-[radial-gradient(circle,_rgba(234,179,8,0.3)_0%,_transparent_65%)] pointer-events-none"></div>}
                 {pulls[revealIndex].rarity === 'A' && <div className="absolute -inset-10 bg-[radial-gradient(circle,_rgba(168,85,247,0.3)_0%,_transparent_65%)] pointer-events-none"></div>}
                 
                 <h2 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter text-white mb-2 relative z-10 text-center drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                    {pulls[revealIndex].charName}
                 </h2>
                 <div className="flex justify-center gap-1 mb-8 relative z-10">
                    {Array.from({length: getStarCount(pulls[revealIndex].rarity)}).map((_, i) => (
                       <Star key={i} className={`w-6 h-6 fill-current ${getRarityTextColor(pulls[revealIndex].rarity)}`} />
                    ))}
                 </div>
              </div>

              {/* Gorgeous Splash Art render */}
              {getCharSplash(pulls[revealIndex].charId) ? (
                 <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="relative w-full max-w-lg aspect-video rounded-3xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.8)] border border-white/5 mb-6 group bg-[#111111]/10 flex items-center justify-center z-10"
                 >
                    <img 
                       src={getCharSplash(pulls[revealIndex].charId) || ""} 
                       className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 pointer-events-none select-none" 
                       alt={pulls[revealIndex].charName}
                       referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-60 pointer-events-none"></div>
                 </motion.div>
              ) : (
                 <div className="w-40 h-40 bg-[#111111] border-2 border-white/5 rounded-full flex items-center justify-center select-none mb-6 relative z-10 shadow-[inner_0_4px_12px_rgba(0,0,0,0.6)]">
                    <User className="w-20 h-20 text-white/40" />
                 </div>
              )}

              {pulls[revealIndex].rarity === 'S' && pulls[revealIndex].won5050 !== undefined && pulls[revealIndex].won5050 !== null && (
                 <div className={`px-4 py-2 rounded-2xl border-2 font-black text-xs sm:text-sm uppercase tracking-wider mb-6 animate-pulse relative z-10 text-center flex items-center justify-center gap-1.5 ${
                    pulls[revealIndex].won5050 
                       ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                       : 'bg-rose-950/90 border-rose-500/50 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                 }`}>
                    {pulls[revealIndex].won5050 ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Выигран 50/50!</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-400" />
                        <span>Проигран 50/50 (Гарант на след. S-героя)</span>
                      </>
                    )}
                 </div>
              )}

              {pulls[revealIndex].isNew ? (
                 <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 text-yellow-300 font-bold px-6 py-2 rounded-full mt-4 flex items-center gap-2 uppercase tracking-widest text-sm animate-bounce shadow-lg">
                    <Sparkles className="w-4 h-4 text-yellow-300" />
                    <span>Новый персонаж открыт!</span>
                 </div>
              ) : (
                 <div className="flex flex-col items-center gap-2 mt-4">
                   <div className="bg-[#1a1a1a] border border-white/10 text-white/80 font-mono text-sm px-4 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md">
                      <Zap className="w-3.5 h-3.5 text-purple-400" />
                      <span>{pulls[revealIndex].refunded > 0 ? 'Макс. созвездие (C6) уже получено!' : `Дубликат: Созвездие C${pulls[revealIndex].constellation}`}</span>
                   </div>
                   {pulls[revealIndex].refunded > 0 && (
                      <div className="bg-pink-900/50 border border-pink-500/50 text-pink-300 font-bold text-sm px-4 py-1.5 rounded-xl flex items-center gap-1.5 shadow-lg">
                         <span>Компенсация: +{pulls[revealIndex].refunded}</span> <Gem className="w-3.5 h-3.5 text-pink-400" />
                      </div>
                   )}
                 </div>
              )}
           </motion.div>
        )}
      </AnimatePresence>

      {/* SUMMARY */}
      <AnimatePresence>
         {pullStage === 'SUMMARY' && (
            <motion.div 
               initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
               className="absolute inset-0 bg-[#0a0a0a] flex flex-col z-40 p-4 sm:p-8 overflow-y-auto"
            >
               <h2 className="text-2xl sm:text-4xl font-black uppercase text-center mt-4 mb-8 text-white tracking-widest">
                 Результат
               </h2>
               
               <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto w-full">
                  {pulls.map((p, i) => (
                     <motion.div 
                        key={i} 
                        initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                        className={`w-28 sm:w-32 h-40 sm:h-48 border rounded-2xl flex flex-col items-center justify-between p-2 relative overflow-hidden bg-[#111111] ${
                           p.rarity === 'G' ? 'border-fuchsia-400 shadow-[0_0_18px_rgba(232,121,249,0.4)]' :
                           p.rarity === 'S' ? 'border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.3)]' :
                           p.rarity === 'A' ? 'border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.2)]' :
                           'border-blue-900'
                        }`}
                     >
                        <div className={`absolute inset-0 opacity-20 ${
                           p.rarity === 'G' ? 'bg-gradient-to-t from-fuchsia-600 to-transparent' :
                           p.rarity === 'S' ? 'bg-gradient-to-t from-yellow-600 to-transparent' :
                           p.rarity === 'A' ? 'bg-gradient-to-t from-purple-600 to-transparent' :
                           'bg-gradient-to-t from-blue-600 to-transparent'
                        }`}></div>

                        {p.rarity === 'S' && p.won5050 !== undefined && p.won5050 !== null && (
                           <div className={`absolute top-1 left-1 text-[8px] font-black uppercase px-1 py-0.5 rounded tracking-tight z-20 shadow border ${
                              p.won5050 
                                 ? 'border-emerald-500/50 text-emerald-400 bg-emerald-950/90' 
                                 : 'border-rose-500/50 text-rose-400 bg-rose-950/90'
                           }`}>
                              {p.won5050 ? 'Выигран' : '50/50'}
                           </div>
                        )}

                        <div className="absolute inset-0 flex items-center justify-center opacity-[0.14] pointer-events-none select-none">
                           {getCharSplash(p.charId) ? (
                              <img src={getCharSplash(p.charId) || ""} className="w-full h-full object-cover rounded-2xl" referrerPolicy="no-referrer" />
                           ) : (
                              <User className="w-16 h-16 text-white/40" />
                           )}
                        </div>

                        <div className="flex gap-0.5 mt-1 z-10">
                           {Array.from({length: getStarCount(p.rarity)}).map((_, starIdx) => (
                              <Star key={starIdx} className={`w-3 h-3 fill-current ${getRarityTextColor(p.rarity)}`} />
                           ))}
                        </div>

                        <div className="z-10 flex-1 flex items-center text-center">
                           <span className="font-bold text-sm sm:text-base leading-tight drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">{p.charName}</span>
                        </div>

                        {p.isNew ? (
                           <div className="z-10 bg-yellow-500 text-black font-black text-[10px] px-2 py-0.5 rounded-full uppercase w-full text-center">Новый</div>
                        ) : p.refunded > 0 ? (
                           <div className="z-10 bg-pink-600 text-white font-bold text-[10px] px-1 py-0.5 rounded-full flex items-center justify-center gap-1 w-full text-center truncate">+{p.refunded}<Gem className="w-2 h-2"/></div>
                        ) : (
                           <div className="z-10 bg-white/10 text-white/70 font-bold text-[10px] px-2 py-0.5 rounded-full w-full text-center">C{p.constellation}</div>
                        )}
                     </motion.div>
                  ))}
               </div>

               <div className="mt-auto pt-8 flex justify-center pb-4">
                  <button 
                     onClick={() => setPullStage('IDLE')} 
                     className="px-12 py-4 bg-white hover:bg-gray-200 text-black rounded-2xl font-black uppercase tracking-widest transition-transform active:scale-95 shadow-xl"
                  >
                     Завершить
                  </button>
               </div>
            </motion.div>
         )}
      </AnimatePresence>
      <AnimatePresence>
         {showRatesModal && (
            <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               className="absolute inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
            >
               <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowRatesModal(false)}></div>
               <motion.div 
                  initial={{ y: 50, scale: 0.95 }}
                  animate={{ y: 0, scale: 1 }}
                  exit={{ y: 20, scale: 0.95 }}
                  className="relative w-full max-w-2xl max-h-[85vh] bg-[#0f0f13] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
               >
                  <div className="flex items-center justify-between p-5 border-b border-white/10 bg-black/40">
                     <div className="flex items-center gap-3">
                        <Info className="w-5 h-5 text-purple-400" />
                        <h2 className="text-xl font-bold uppercase tracking-widest text-white">Детали Молитвы</h2>
                     </div>
                     <button onClick={() => setShowRatesModal(false)} className="p-2 hover:bg-white/10 rounded-xl transition">
                        <X className="w-5 h-5" />
                     </button>
                  </div>
                  <div className="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-8 text-sm text-white/80">
                     <section>
                        <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-wider flex items-center gap-2"><Star className="w-4 h-4 text-yellow-400 fill-current" /> Базовые Шансы</h3>
                        <div className={`grid grid-cols-1 ${isEventGacha ? 'sm:grid-cols-2' : isGBanner ? 'sm:grid-cols-2 xl:grid-cols-4' : 'sm:grid-cols-3'} gap-4`}>
                           {isGBanner && (
                              <div className="bg-[#1a1a24] border border-fuchsia-400/40 rounded-2xl p-4 flex flex-col gap-1">
                                 <span className="text-fuchsia-300 font-black text-lg">6★ (G-tier)</span>
                                 <span className="text-white/90 font-mono text-xl">{isEventGacha ? '8.0%' : '0.8%'}</span>
                                 <span className="text-white/50 text-xs mt-1">{currentBannerData.sName} гарантирован не позднее {MAX_PITY_G}-й молитвы на этом баннере</span>
                              </div>
                           )}
                           {!isEventGacha && (
                             <div className="bg-[#1a1a24] border border-yellow-500/30 rounded-2xl p-4 flex flex-col gap-1">
                                <span className="text-yellow-400 font-black text-lg">5★ (S-ранг)</span>
                                <span className="text-white/90 font-mono text-xl">5.0%</span>
                                <span className="text-white/50 text-xs mt-1">Гарант на 80-й молитве</span>
                             </div>
                           )}
                           <div className="bg-[#1a1a24] border border-purple-500/30 rounded-2xl p-4 flex flex-col gap-1">
                              <span className="text-purple-400 font-black text-lg">4★ (A-ранг)</span>
                              <span className="text-white/90 font-mono text-xl">{isEventGacha ? '92.0%' : '15.0%'}</span>
                              <span className="text-white/50 text-xs mt-1">{isEventGacha ? 'Выпадает, если не выпал G-ранг' : 'Гарант на 10-й молитве'}</span>
                           </div>
                           {!isEventGacha && <div className="bg-[#1a1a24] border border-blue-500/30 rounded-2xl p-4 flex flex-col gap-1">
                              <span className="text-blue-400 font-black text-lg">3★ (B-ранг)</span>
                              <span className="text-white/90 font-mono text-xl">{isGBanner ? '79.2%' : '80.0%'}</span>
                              <span className="text-white/50 text-xs mt-1">Остальные исходы</span>
                           </div>}
                        </div>
                     </section>
                     
                     <section className="bg-white/5 border border-white/10 rounded-2xl p-5">
                        <h3 className="text-md font-bold text-white mb-3 uppercase tracking-wider">Правила Баннера "{currentBannerData.title}"</h3>
                        <ul className="list-disc list-inside space-y-2 text-white/70">
                           {isGBanner ? (
                              <>
                                <li>Шанс получить {currentBannerData.sName} G-tier — {isEventGacha ? '8%' : '0,8%'}; если она не выпала раньше, она гарантируется на {MAX_PITY_G}-й молитве.</li>
                                <li>{isEventGacha ? 'Счётчик гаранта отдельный для каждого баннера события.' : 'У каждого временного G-баннера свой счётчик гаранта; прогресс Хофманниты сохраняется отдельно.'}</li>
                                <li>{isEventGacha ? 'В ивентовой гаче выпадают только G- и A-ранги: шанс A — 92%, а B- и S-ранги исключены. Молитва стоит 10 билетов Разлома.' : 'Остальные молитвы используют обычные шансы и гарант S/A-рангов; поражения 50/50 на этом баннере нет.'}</li>
                              </>
                           ) : activeBanner === 'STANDARD' ? (
                              <>
                                 <li>Все доступные персонажи 5★ и 4★ имеют равный шанс выпадения.</li>
                                 <li>В стандартной молитве не бывает проигрыша 50/50.</li>
                              </>
                           ) : (
                              <>
                                 <li><span className="text-yellow-400 font-bold">Правило 50/50:</span> При получении персонажа 5★ есть 50% шанс получить главного героя баннера — <strong>{currentBannerData.sName}</strong>.</li>
                                 <li>Если вы получили стандартного 5★ персонажа, следующий полученный 5★ будет гарантированно 100% ивентовым.</li>
                                 <li>При получении персонажа 4★, есть 50% шанс получить одного из персонажей с повышенным шансом: {currentBannerData.aRateUps.map(id => characterBlueprints[id]("temp",1,0).name).join(', ')}.</li>
                              </>
                           )}
                        </ul>
                     </section>

                     <section>
                        <h3 className="text-md font-bold text-white mb-4 uppercase tracking-wider">
                           {isEventGacha ? 'Доступные G- и A-ранги' : isGBanner ? 'Список G-tier и 5★ персонажей' : 'Список 5★ Персонажей'}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                           {isGBanner && (
                              <div className="bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 px-3 py-1.5 rounded-lg flex items-center gap-2">
                                 {getCharEmoji(currentBannerData.sId)} {currentBannerData.sName} <span className="text-[10px] uppercase bg-fuchsia-500/30 px-1.5 py-0.5 rounded ml-1">6★ • G-tier</span>
                              </div>
                           )}
                           {activeBanner !== 'STANDARD' && !isGBanner && (
                              <div key={currentBannerData.sId} className="bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 px-3 py-1.5 rounded-lg flex items-center gap-2">
                                 {getCharEmoji(currentBannerData.sId)} {currentBannerData.sName} <span className="text-[10px] uppercase bg-yellow-500/30 px-1.5 py-0.5 rounded ml-1">Повышен шанс</span>
                              </div>
                           )}
                           {!isEventGacha && STANDARD_S_POOL.map(id => {
                              const bp = characterBlueprints[id]("temp",1,0);
                              return (
                                 <div key={id} className="bg-white/5 border border-white/10 text-white/80 px-3 py-1.5 rounded-lg flex items-center gap-2">
                                    {getCharEmoji(id)} {bp.name}
                                 </div>
                              );
                           })}
                        </div>
                     </section>

                     <section>
                        <h3 className="text-md font-bold text-white mb-4 uppercase tracking-wider">Список 4★ Персонажей</h3>
                        <div className="flex flex-wrap gap-2">
                           {activeBanner !== 'STANDARD' && currentBannerData.aRateUps.map(id => {
                              const bp = characterBlueprints[id]("temp",1,0);
                              return (
                                 <div key={id} className="bg-purple-500/20 border border-purple-500/40 text-purple-300 px-3 py-1.5 rounded-lg flex items-center gap-2">
                                    {getCharEmoji(id)} {bp.name} <span className="text-[10px] uppercase bg-purple-500/30 px-1.5 py-0.5 rounded ml-1">Повышен шанс</span>
                                 </div>
                              );
                           })}
                           {A_POOL.filter(id => activeBanner === 'STANDARD' || !currentBannerData.aRateUps.includes(id)).map(id => {
                              const bp = characterBlueprints[id]("temp",1,0);
                              return (
                                 <div key={id} className="bg-white/5 border border-white/10 text-white/80 px-3 py-1.5 rounded-lg flex items-center gap-2">
                                    {getCharEmoji(id)} {bp.name}
                                 </div>
                              );
                           })}
                        </div>
                     </section>

                     {!isEventGacha && (
                        <section>
                           <h3 className="text-md font-bold text-white mb-4 uppercase tracking-wider">Список 3★ Персонажей (B-ранг)</h3>
                           <div className="flex flex-wrap gap-2">
                              {B_POOL.map(id => {
                                 const bp = characterBlueprints[id]?.("temp", 1, 0);
                                 return (
                                    <div key={id} className="bg-blue-500/10 border border-blue-500/20 text-blue-300 px-3 py-1.5 rounded-lg flex items-center gap-2">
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