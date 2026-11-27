import React, { useState, useEffect } from 'react';
import { Joyride, Step, EventData, STATUS } from 'react-joyride';
import { PlayerProfile, GameRoute } from '../types';
import { Gem, Zap, Swords, Compass, Star, CheckCircle, Info, Users, Gift, Calendar, Map, Menu, X, Layers, Trophy, Book, Globe, Skull, HelpCircle, Sparkles, Cloud, Database, RefreshCw, Check, Ticket, Loader2, KeyRound, Copy, Download, Upload, Target } from 'lucide-react';
import { characterBlueprints, charRarity, getCharEmoji, getCharSplash } from '../data';
import EventsMenu from './EventsMenu';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { generateTransferCode, parseTransferCode } from '../lib/transferCode';

interface Props {
  profile: PlayerProfile;
  setRoute: (r: GameRoute | { type: 'DUNGEON', level: number, dungeonType: 'GOLD' | 'EXP' | 'ARTIFACT', runs?: number }) => void;
  updateProfile: (updater: (p: PlayerProfile) => PlayerProfile) => void;
  onLogout?: () => void;
  username?: string;
  userId?: string | null;
  onRestoreBackup?: () => Promise<{ success: boolean; message: string }>;
  onForceSyncCloud?: () => Promise<{ success: boolean; message: string }>;
  onForceLoadCloud?: () => Promise<{ success: boolean; message: string }>;
  onImportTransferCode?: (code: string) => Promise<{ success: boolean; message: string }>;
  initialTab?: 'OVERVIEW' | 'DAILIES' | 'DUNGEONS' | 'ACHIEVEMENTS' | 'SHOP' | 'EVENTS' | 'EXPEDITIONS' | null;
  onTabApplied?: () => void;
}

export default function HubMenu({ 
  profile, 
  setRoute, 
  updateProfile, 
  onLogout, 
  username, 
  userId,
  onRestoreBackup,
  onForceSyncCloud,
  onForceLoadCloud,
  onImportTransferCode,
  initialTab,
  onTabApplied
}: Props) {
  const [showTutorial, setShowTutorial] = useState(false);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);
  const [isCopiedCode, setIsCopiedCode] = useState(false);
  const [showImportInput, setShowImportInput] = useState(false);
  const [inputTransferCode, setInputTransferCode] = useState('');
  const [isImportingCode, setIsImportingCode] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('tutorial_completed_v4')) {
      setShowTutorial(true);
      if (window.innerWidth < 768) {
        setMenuOpen(true);
      }
    }
  }, []);

  const startTutorialManually = () => {
    setActiveTab('OVERVIEW');
    if (window.innerWidth < 768) {
      setMenuOpen(true);
    }
    setShowTutorial(true);
  };

  const navigateFromTutorial = (
    routeTarget: GameRoute | { type: 'DUNGEON', level: number, dungeonType: 'GOLD' | 'EXP' | 'ARTIFACT', runs?: number } | null, 
    tabTarget?: 'OVERVIEW' | 'DAILIES' | 'DUNGEONS' | 'ACHIEVEMENTS' | 'SHOP' | 'EVENTS' | 'EXPEDITIONS'
  ) => {
    localStorage.setItem('tutorial_completed_v4', 'true');
    setShowTutorial(false);
    setMenuOpen(false);
    updateProfile(p => ({ ...p, tutorialCompleted: true }));
    if (routeTarget) {
      setRoute(routeTarget);
    } else if (tabTarget) {
      setActiveTab(tabTarget);
    }
  };

  const prefix = isMobile ? '.mob-' : '.desk-';
    const tutorialSteps: Step[] = [
    {
      target: prefix + 'tutorial-story',
      title: '📖 Сюжетная линия',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Главная сюжетная кампания. Проходите главы и сражения, чтобы раскрыть тайны мира и получить ценные самоцветы и ресурсы.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-amber-300 font-medium">💡 Хотите начать прямо сейчас?</span>
            <button
              onClick={() => navigateFromTutorial('STORY')}
              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Сюжет →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-map',
      title: '🌍 Карта мира',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Интерактивная карта со свободным исследованием территорий, тайниками, сундуками и региональными боссами.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-indigo-300 font-medium">💡 Исследовать локации?</span>
            <button
              onClick={() => navigateFromTutorial('MAP')}
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              На Карту →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-dungeons',
      title: '⚔️ Подземелья фарма',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Специальные испытания за Смолу для быстрого накопления Золота Моры, Опыта Героев и редких Сетов Артефактов.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-blue-300 font-medium">💡 Перейти к фарму ресурсов?</span>
            <button
              onClick={() => navigateFromTutorial(null, 'DUNGEONS')}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Подземелья →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-meta',
      title: '📊 Мета-гайд',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Гайд по синергиям стихий, тир-лист персонажей и рекомендации по эффективным сборкам от топовых игроков.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-yellow-300 font-medium">💡 Изучить советы по героям?</span>
            <button
              onClick={() => navigateFromTutorial('META')}
              className="px-2.5 py-1 bg-yellow-500 hover:bg-yellow-400 text-black text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Мета-гайд →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-dailies',
      title: '📋 Поручения',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Выполняйте 4 ежедневных поручения каждый день. За полный список вы гарантированно забираете 60 Нефритов и ценный опыт!
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-green-300 font-medium">💡 Хотите выполнить поручения?</span>
            <button
              onClick={() => navigateFromTutorial(null, 'DAILIES')}
              className="px-2.5 py-1 bg-green-600 hover:bg-green-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              К Поручениям →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-expeditions',
      title: '🧭 Экспедиции',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Отправляйте свободных героев на авто-миссии. Они приносят пассивный доход золота и материалов, пока вы отдыхаете.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-orange-300 font-medium">💡 Отправить героев в поход?</span>
            <button
              onClick={() => navigateFromTutorial(null, 'EXPEDITIONS')}
              className="px-2.5 py-1 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Экспедиции →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-events',
      title: '🎉 Временные события',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Участвуйте во временных событиях, фестивалях и забирайте ежедневные бонусы за вход в игру. Раздел обновляется регулярно!
          </p>
          <div className="pt-1.5 text-[11px] text-purple-300/80 italic">
            ℹ️ События меняются циклически — переходить сейчас не обязательно, продолжаем обучение.
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-achievements',
      title: '⭐ Достижения',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Отслеживайте свои боевые и прогресс-триумфы. За каждое выполненное достижение начисляются дополнительные Камни Истока.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-yellow-300 font-medium">💡 Проверить свои награды?</span>
            <button
              onClick={() => navigateFromTutorial(null, 'ACHIEVEMENTS')}
              className="px-2.5 py-1 bg-yellow-500 hover:bg-yellow-400 text-black text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Достижения →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-shop',
      title: '🎁 Магазин обмена',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Обменивайте пыль судьбы, звёздный блеск и мору на молитвенные крутки, материалы возвышения и редкие предметы.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-pink-300 font-medium">💡 Заглянуть в витрину товаров?</span>
            <button
              onClick={() => navigateFromTutorial(null, 'SHOP')}
              className="px-2.5 py-1 bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Магазин →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    },
    {
      target: prefix + 'tutorial-roster',
      title: '👥 Отряд и персонажи',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Управляйте своими героями, прокачивайте уровни, возвышайте таланты и собирайте мощные сеты артефактов.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-indigo-300 font-medium">💡 Настроить отряд прямо сейчас?</span>
            <button
              onClick={() => navigateFromTutorial('ROSTER')}
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              Открыть Отряд →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'top' : 'right'
    },
    {
      target: prefix + 'tutorial-gacha',
      title: '✨ Молитвы (Гача)',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Испытайте удачу! Призывайте новых легендарных героев S-ранга и расширяйте свой боевой арсенал.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-yellow-300 font-medium">💡 Сделать призыв персонажей?</span>
            <button
              onClick={() => navigateFromTutorial('GACHA')}
              className="px-2.5 py-1 bg-yellow-500 hover:bg-yellow-400 text-black text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Молитвы →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'top' : 'right'
    },
    {
      target: prefix + 'tutorial-bp',
      title: '🏆 Бравл Пасс',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Сезонный боевой пропуск: прокачивайте боевой ранг за активность и забирайте крутки, золото и эксклюзивные сундуки.
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-emerald-300 font-medium">💡 Проверить награды пропуска?</span>
            <button
              onClick={() => navigateFromTutorial('BP')}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Бравл Пасс →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'top' : 'right'
    },
    {
      target: prefix + 'tutorial-abyss',
      title: '🌀 Витая Бездна',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Поэтажные волны сильнейших врагов. Проверьте силу своей команды на глубоких этажах и заберите редчайшие награды!
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-purple-300 font-medium">💡 Бросить вызов Бездне?</span>
            <button
              onClick={() => navigateFromTutorial('ABYSS')}
              className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              Войти в Бездну →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'top' : 'right'
    },
    {
      target: prefix + 'tutorial-bossrush',
      title: '💀 Теневой Натиск',
      content: (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            Эндгейм-режим повышенной сложности: соберите 3 уникальных отряда без повторения героев и одолейте 3 мега-боссов подряд!
          </p>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <span className="text-[11px] text-fuchsia-300 font-medium">💡 Сразиться с Мега-Боссами?</span>
            <button
              onClick={() => navigateFromTutorial('BOSS_RUSH_MENU')}
              className="px-2.5 py-1 bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold rounded-lg transition active:scale-95 whitespace-nowrap cursor-pointer shadow"
            >
              В Натиск →
            </button>
          </div>
        </div>
      ),
      skipBeacon: true,
      placement: isMobile ? 'bottom' : 'right'
    }
  ];


    const handleJoyrideCallback = (data: EventData) => {
    const { status } = data;
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      localStorage.setItem('tutorial_completed_v4', 'true');
      setShowTutorial(false);
      updateProfile(p => ({ ...p, tutorialCompleted: true }));
    }
  };

  
  
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'DAILIES' | 'DUNGEONS' | 'ACHIEVEMENTS' | 'SHOP' | 'EVENTS' | 'EXPEDITIONS'>(initialTab || 'OVERVIEW');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
      onTabApplied?.();
    }
  }, [initialTab, onTabApplied]);
  const [goldExpRuns, setGoldExpRuns] = useState<Record<string, number>>({ GOLD: 1, EXP: 1 });

  const [promoCode, setPromoCode] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoMessage, setPromoMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const handlePromoSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    setPromoMessage(null);

    const code = promoCode.trim().toUpperCase();

    if (profile.claimedPromos?.includes(code)) {
      setPromoMessage({ type: 'error', text: 'Промокод уже использован!' });
      setPromoLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .eq('code', code)
        .single();
      
      if (error || !data) {
        setPromoMessage({ type: 'error', text: 'Промокод не найден' });
        setPromoLoading(false);
        return;
      }

      if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) {
        setPromoMessage({ type: 'error', text: 'Срок действия истёк' });
        setPromoLoading(false);
        return;
      }

      // Claim success! Apply rewards
      updateProfile(p => {
        const next = { ...p };
        if (data.gems) next.gems += data.gems;
        if (data.gold) next.gold += data.gold;
        if (data.resin) next.resin += data.resin;
        if (data.heroExp) next.heroExp += data.heroExp;
        
        if (data.characters && Array.isArray(data.characters)) {
           const newRoster = { ...next.roster };
           data.characters.forEach((charId: string) => {
              if (characterBlueprints[charId]) {
                 if (!newRoster[charId]) {
                    newRoster[charId] = { level: 1, constellation: 0 };
                 } else {
                    newRoster[charId].constellation += 1;
                 }
              }
           });
           next.roster = newRoster;
        }

        // Apply any extra jsonb rewards if needed
        if (data.other_rewards) {
           const r = data.other_rewards;
           if (r.gems) next.gems += r.gems;
           if (r.gold) next.gold += r.gold;
        }
        
        next.claimedPromos = [...(p.claimedPromos || []), code];
        return next;
      });

      let rewardText = [];
      if (data.gems) rewardText.push(`${data.gems} Гемов`);
      if (data.gold) rewardText.push(`${data.gold} Золота`);
      if (data.resin) rewardText.push(`${data.resin} Смолы`);
      if (data.heroExp) rewardText.push(`${data.heroExp} Книг опыта`);
      if (data.characters && Array.isArray(data.characters)) rewardText.push(`Персонажей: ${data.characters.length}`);
      if (rewardText.length === 0) rewardText.push('Секретная награда');

      setPromoMessage({ type: 'success', text: `Успешно! Получено: ${rewardText.join(', ')}` });
      setPromoCode('');
    } catch (e) {
      console.error(e);
      setPromoMessage({ type: 'error', text: 'Ошибка сети.' });
    } finally {
      setPromoLoading(false);
    }
  };


  // Daily Tasks Data
  const DAILIES = [
    { id: 0, title: "Путь воина", desc: "Одержать 1 победу в подземелье", target: 1, current: profile.dailies.battlesWon, rewardGems: 40, rewardBp: 25000 },
    { id: 1, title: "Искусство боя", desc: "Использовать 5 навыков", target: 5, current: profile.dailies.skillsUsed, rewardGems: 20, rewardBp: 15000 },
    { id: 2, title: "Зов судьбы", desc: "Сделать 1 молитву (Гача)", target: 1, current: profile.dailies.gachaPulls, rewardGems: 20, rewardBp: 10000 },
    { id: 3, title: "Цена силы", desc: "Потратить 20 смолы", target: 20, current: profile.dailies.resinsSpent, rewardGems: 30, rewardBp: 30000 },
    { id: 4, title: "Покупки", desc: "Совершить покупку в магазине обмена", target: 1, current: profile.dailies.itemsBought, rewardGems: 10, rewardBp: 20000 },
  ];

  const claimDaily = (id: number, rewardGems: number, rewardBp: number) => {
    updateProfile(p => {
       if (p.dailies.claimed[id]) return p;
       let next = {...p, gems: p.gems + rewardGems, bpExp: p.bpExp + rewardBp, dailies: {...p.dailies}};
       next.dailies.claimed = [...p.dailies.claimed];
       next.dailies.claimed[id] = true;
       return next;
    });
  };

  const ACHIEVEMENTS = [
    { id: "first_steps", title: "Первые шаги", desc: "Одержать 5 побед", target: 5, current: profile.dailies.battlesWon, reward: 100 },
    { id: "veteran", title: "Ветеран", desc: "Одержать 50 побед", target: 50, current: profile.dailies.battlesWon, reward: 500 },
    { id: "collector", title: "Коллекционер", desc: "Сделать 50 молитв", target: 50, current: profile.dailies.gachaPulls, reward: 500 },
    { id: "rich", title: "Богач", desc: "Собрать 50,000 золота", target: 50000, current: profile.gold, reward: 250 },
    { id: "full_house", title: "Отряд в сборе", desc: "Получить 4 персонажей", target: 4, current: Object.keys(profile.roster).length, reward: 300 },
    { id: "master", title: "Мастер", desc: "Собрать 150,000 золота", target: 150000, current: profile.gold, reward: 500 },
    { id: "big_spender", title: "Транжира", desc: "Потратить 1000 смолы", target: 1000, current: profile.dailies.resinsSpent, reward: 600 },
    { id: "skill_master", title: "Мастер навыков", desc: "Использовать 1000 навыков", target: 1000, current: profile.dailies.skillsUsed, reward: 400 },
    { id: "gacha_addict", title: "Лудоман", desc: "Сделать 200 молитв", target: 200, current: profile.dailies.gachaPulls, reward: 1000 },
    { id: "roster_5", title: "Начинающий коллекционер", desc: "Собрать 5 персонажей", target: 5, current: Object.keys(profile.roster).length, reward: 150 },
    { id: "roster_10", title: "Зал славы", desc: "Собрать 10 персонажей", target: 10, current: Object.keys(profile.roster).length, reward: 300 },
    { id: "roster_20", title: "Легендарный призыватель", desc: "Собрать 20 персонажей", target: 20, current: Object.keys(profile.roster).length, reward: 600 },
    { id: "hero_level_20", title: "Первая закалка", desc: "Поднять любого персонажа до 20 уровня", target: 1, current: Object.values(profile.roster).filter(character => character.level >= 20).length, reward: 150 },
    { id: "hero_level_40", title: "Опытный наставник", desc: "Поднять любого персонажа до 40 уровня", target: 1, current: Object.values(profile.roster).filter(character => character.level >= 40).length, reward: 300 },
    { id: "story_5", title: "Первые тайны", desc: "Завершить 5 сюжетных этапов", target: 5, current: profile.storyProgress?.completedStages?.length ?? 0, reward: 150 },
    { id: "story_15", title: "Путь сквозь измерения", desc: "Завершить 15 сюжетных этапов", target: 15, current: profile.storyProgress?.completedStages?.length ?? 0, reward: 350 },
    { id: "story_30", title: "Хронист миров", desc: "Завершить 30 сюжетных этапов", target: 30, current: profile.storyProgress?.completedStages?.length ?? 0, reward: 700 },
    { id: "map_chests_5", title: "Искатель сокровищ", desc: "Открыть 5 сундуков на карте мира", target: 5, current: profile.mapState?.claimedChests?.length ?? 0, reward: 200 },
    { id: "map_chests_15", title: "Сокровища измерений", desc: "Открыть 15 сундуков на карте мира", target: 15, current: profile.mapState?.claimedChests?.length ?? 0, reward: 450 },
    { id: "anomalies_3", title: "На грани реальности", desc: "Завершить 3 аномалии", target: 3, current: profile.mapState?.completedAnomalies?.length ?? 0, reward: 200 },
    { id: "anomalies_10", title: "Укротитель аномалий", desc: "Завершить 10 аномалий", target: 10, current: profile.mapState?.completedAnomalies?.length ?? 0, reward: 500 },
    { id: "artifacts_5", title: "Собиратель реликвий", desc: "Получить 5 артефактов", target: 5, current: profile.artifacts.length, reward: 150 },
    { id: "artifacts_20", title: "Хранитель реликвий", desc: "Получить 20 артефактов", target: 20, current: profile.artifacts.length, reward: 400 },
    { id: "abyss_floor_4", title: "Шаг в Бездну", desc: "Продвинуться до 4-го этажа Витой Бездны", target: 4, current: profile.clearedAbyssFloor, reward: 200 },
    { id: "abyss_floor_8", title: "Покоритель глубин", desc: "Продвинуться до 8-го этажа Витой Бездны", target: 8, current: profile.clearedAbyssFloor, reward: 400 },
    { id: "abyss_floor_12", title: "Владыка Бездны", desc: "Завершить 12-й этаж Витой Бездны", target: 12, current: profile.clearedAbyssFloor, reward: 800 },
    { id: "constellation_6", title: "Созвездие героя", desc: "Открыть 6-е созвездие любого персонажа", target: 1, current: Object.values(profile.roster).filter(character => character.constellation >= 6).length, reward: 500 },
    { id: "gold_250k", title: "Казна искателя", desc: "Накопить 250,000 золота", target: 250000, current: profile.gold, reward: 500 },
  ];

  const claimAchievement = (id: string, reward: number) => {
    updateProfile(p => {
       if (p.achievements[id]) return p;
       let next = {...p, gems: p.gems + reward, achievements: {...p.achievements}};
       next.achievements[id] = true;
       return next;
    });
  };

  return (
    
      <div className="w-full max-w-5xl h-[100dvh] md:h-[80vh] md:min-h-[600px] flex flex-col md:flex-row bg-[#0a0a0a] md:rounded-3xl border md:border-white/10 shadow-2xl font-sans text-white/90 overflow-hidden relative">
      <Joyride
        steps={tutorialSteps}
        run={showTutorial && activeTab === 'OVERVIEW'}
        continuous
        locale={{ last: 'Завершить', next: 'Далее', back: 'Назад', skip: 'Пропустить' }}
        options={{
          buttons: ['back', 'close', 'primary', 'skip'],
          showProgress: true,
          primaryColor: '#6366f1',
          backgroundColor: '#18181b',
          textColor: '#ffffff',
          arrowColor: '#18181b',
          overlayColor: 'rgba(0, 0, 0, 0.85)',
          zIndex: 10000,
        }}
        styles={{
          tooltip: {
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            backgroundColor: '#18181b',
            padding: '16px',
            maxWidth: isMobile ? '310px' : '380px',
            boxShadow: '0 20px 35px -10px rgba(0, 0, 0, 0.9), 0 0 25px rgba(99, 102, 241, 0.15)',
          },
          tooltipContainer: {
            textAlign: 'left',
          },
          tooltipTitle: {
            fontSize: '15px',
            fontWeight: 800,
            marginBottom: '8px',
            color: '#ffffff',
          },
          buttonPrimary: {
            borderRadius: '8px',
            fontWeight: 'bold',
            fontSize: '12px',
            padding: '7px 14px',
            backgroundColor: '#6366f1',
          },
          buttonBack: {
            color: 'rgba(255, 255, 255, 0.6)',
            fontSize: '12px',
            marginRight: '8px',
          },
          buttonSkip: {
            color: 'rgba(255, 255, 255, 0.4)',
            fontSize: '12px',
          }
        }}
        onEvent={handleJoyrideCallback}
      />

      
      {/* Sidebar Navigation - Desktop/Tablet Only */}
      <div className="hidden md:flex md:w-1/4 bg-[#111111] border-r border-white/5 flex-col shrink-0 overflow-y-auto">
         <div className="p-4 md:p-6 flex items-center justify-between">
            <div>
               <h1 className="text-xl font-black italic tracking-tight text-white uppercase leading-none">
                  DIFFERENT DIMENSION
               </h1>
               <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">Иное Измерение</p>
            </div>
            <button
               onClick={startTutorialManually}
               title="Пройти обучение заново"
               className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer active:scale-95"
            >
               <HelpCircle className="w-3.5 h-3.5" />
               <span>Гайд</span>
            </button>
         </div>
         
         <nav className="flex-1 flex flex-col gap-1.5 p-4 pb-20">
            {/* Быстрый доступ (4 кнопки) */}
            <div className="grid grid-cols-2 gap-2 mb-2">
               <button onClick={() => setActiveTab('OVERVIEW')} className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl font-medium transition-colors ${activeTab === 'OVERVIEW' ? 'bg-[#1a1a1a] text-white' : 'hover:bg-[#1a1a1a]/50 text-white/50 bg-[#111111] border border-white/5'}`}>
                  <Compass className="w-5 h-5" /> <span className="text-[10px] uppercase">Главная</span>
               </button>
               <button onClick={() => setRoute('ROSTER')} className="desk-tutorial-roster flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-white/50 bg-[#111111] border border-white/5 transition-colors">
                  <Users className="w-5 h-5" /> <span className="text-[10px] uppercase">Отряд</span>
               </button>
               <button onClick={() => setActiveTab('DAILIES')} className={`desk-tutorial-dailies flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl font-medium transition-colors ${activeTab === 'DAILIES' ? 'bg-[#1a1a1a] text-green-400' : 'hover:bg-[#1a1a1a]/50 text-white/50 bg-[#111111] border border-white/5'}`}>
                  <CheckCircle className="w-5 h-5" /> <span className="text-[10px] uppercase">Поручения</span>
               </button>
               <button onClick={() => setActiveTab('DUNGEONS')} className={`desk-tutorial-dungeons flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl font-medium transition-colors ${activeTab === 'DUNGEONS' ? 'bg-[#1a1a1a] text-blue-400' : 'hover:bg-[#1a1a1a]/50 text-white/50 bg-[#111111] border border-white/5'}`}>
                  <Swords className="w-5 h-5" /> <span className="text-[10px] uppercase">Данжи</span>
               </button>
            </div>

            <button onClick={() => setRoute('GACHA')} className="desk-tutorial-gacha mb-4 w-full flex items-center justify-center gap-2 p-2.5 rounded-xl font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 transition-colors">
               <Star className="w-4 h-4" /> <span className="text-sm">Молитвы</span>
            </button>

            {/* Путешествие */}
            <div className="mt-1">
               <h3 className="text-[10px] font-medium text-white/40 uppercase tracking-wider mb-1.5 px-2">Путешествие</h3>
               <button onClick={() => setRoute('STORY')} className="desk-tutorial-story w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-amber-500 transition-colors">
                  <Book className="w-4 h-4" /> <span className="text-sm">Сюжет</span>
               </button>
               <button onClick={() => setRoute('MAP')} className="desk-tutorial-map w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-indigo-400 transition-colors">
                  <Globe className="w-4 h-4 animate-spin-slow" /> <span className="text-sm">Карта мира</span>
               </button>
            </div>

            {/* Бой */}
            <div className="mt-3">
               <h3 className="text-[10px] font-medium text-white/40 uppercase tracking-wider mb-1.5 px-2">Бой</h3>
               <button onClick={() => setRoute('ROSTER')} className="desk-tutorial-roster w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-white/70 transition-colors">
                  <Users className="w-4 h-4" /> <span className="text-sm">Отряд ({Object.keys(profile.roster).length})</span>
               </button>
               <button onClick={() => setRoute('TRAINING_SETUP')} className="w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-white/70 transition-colors">
                  <Target className="w-4 h-4" /> <span className="text-sm">Тест отряда</span>
               </button>
               <button onClick={() => setRoute('DISTORTION')} className="w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-purple-300 border border-purple-500/20 bg-purple-500/10 transition-colors">
                  <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" /> <span className="text-sm font-bold">Искажение</span>
                  <span className="ml-auto text-[8px] bg-purple-500/30 text-purple-200 px-1.5 py-0.5 rounded font-black uppercase">NEW</span>
               </button>
               <button onClick={() => setActiveTab('DUNGEONS')} className={`desk-tutorial-dungeons w-full flex items-center gap-3 p-2.5 rounded-xl font-medium transition-colors ${activeTab === 'DUNGEONS' ? 'bg-[#1a1a1a] text-blue-400' : 'hover:bg-[#1a1a1a]/50 text-white/70'}`}>
                  <Swords className="w-4 h-4" /> <span className="text-sm">Подземелья</span>
               </button>
               <button onClick={() => setRoute('ABYSS')} className="desk-tutorial-abyss w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-purple-400 transition-colors">
                  <Layers className="w-4 h-4" /> <span className="text-sm">Бездна</span>
               </button>
               <button onClick={() => setRoute('BOSS_RUSH_MENU')} className="desk-tutorial-bossrush w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-white/70 transition-colors">
                  <Skull className="w-4 h-4" /> <span className="text-sm">Теневой Натиск</span>
               </button>
            </div>

            {/* Активности */}
            <div className="mt-3">
               <h3 className="text-[10px] font-medium text-white/40 uppercase tracking-wider mb-1.5 px-2">Активности</h3>
               <button onClick={() => setActiveTab('DAILIES')} className={`desk-tutorial-dailies w-full flex items-center gap-3 p-2.5 rounded-xl font-medium transition-colors ${activeTab === 'DAILIES' ? 'bg-[#1a1a1a] text-green-400' : 'hover:bg-[#1a1a1a]/50 text-white/70'}`}>
                  <CheckCircle className="w-4 h-4" /> <span className="text-sm">Поручения</span>
               </button>
               <button onClick={() => setActiveTab('EXPEDITIONS')} className={`desk-tutorial-expeditions w-full flex items-center gap-3 p-2.5 rounded-xl font-medium transition-colors ${activeTab === 'EXPEDITIONS' ? 'bg-[#1a1a1a] text-orange-400' : 'hover:bg-[#1a1a1a]/50 text-white/70'}`}>
                  <Map className="w-4 h-4" /> <span className="text-sm">Экспедиции</span>
               </button>
               <button onClick={() => setActiveTab('EVENTS')} className={`desk-tutorial-events w-full flex items-center gap-3 p-2.5 rounded-xl font-medium transition-colors ${activeTab === 'EVENTS' ? 'bg-[#1a1a1a] text-purple-400' : 'hover:bg-[#1a1a1a]/50 text-white/70'}`}>
                  <Calendar className="w-4 h-4" /> <span className="text-sm">События</span>
               </button>
            </div>

            {/* Прогресс */}
            <div className="mt-3">
               <h3 className="text-[10px] font-medium text-white/40 uppercase tracking-wider mb-1.5 px-2">Прогресс</h3>
               <button onClick={() => setActiveTab('SHOP')} className={`desk-tutorial-shop w-full flex items-center gap-3 p-2.5 rounded-xl font-medium transition-colors ${activeTab === 'SHOP' ? 'bg-[#1a1a1a] text-pink-400' : 'hover:bg-[#1a1a1a]/50 text-white/70'}`}>
                  <Gift className="w-4 h-4" /> <span className="text-sm">Магазин обмена</span>
               </button>
               <button onClick={() => setActiveTab('ACHIEVEMENTS')} className={`desk-tutorial-achievements w-full flex items-center gap-3 p-2.5 rounded-xl font-medium transition-colors ${activeTab === 'ACHIEVEMENTS' ? 'bg-[#1a1a1a] text-yellow-400' : 'hover:bg-[#1a1a1a]/50 text-white/70'}`}>
                  <Star className="w-4 h-4" /> <span className="text-sm">Достижения</span>
               </button>
               <button onClick={() => setRoute('BP')} className="desk-tutorial-bp w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-white/70 transition-colors">
                  <Gift className="w-4 h-4" /> <span className="text-sm">Бравл Пасс</span>
               </button>
               <button onClick={() => setRoute('META')} className="desk-tutorial-meta w-full flex items-center gap-3 p-2.5 rounded-xl font-medium hover:bg-[#1a1a1a]/50 text-white/70 group transition-colors">
                  <Trophy className="w-4 h-4 group-hover:rotate-12 transition-transform" /> <span className="text-sm">Мета-гайд</span>
               </button>
            </div>
         </nav>
         {onLogout && (
           <div className="p-4 border-t border-white/5 flex flex-col gap-2.5">
              <div 
                onClick={() => { setShowAccountModal(true); setSyncFeedback(null); }}
                className="flex items-center gap-3 p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 cursor-pointer transition-all"
                title="Настройки аккаунта и облачной синхронизации"
              >
                 <div className="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold uppercase text-lg shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                    {username?.charAt(0) || 'И'}
                 </div>
                 <div className="flex-1 truncate">
                    <div className="flex items-center gap-1 text-[10px] font-mono">
                      {userId && userId !== 'local_user' ? (
                        <span className="text-emerald-400 font-bold">☁️ Supabase</span>
                      ) : (
                        <span className="text-amber-400 font-bold">💾 Локально</span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-white truncate">{username || 'Игрок'}</div>
                 </div>
                 <div className="text-[10px] text-indigo-300/60 font-mono underline">Инфо</div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => { setShowAccountModal(true); setSyncFeedback(null); }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold text-xs bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 transition-colors border border-indigo-500/20"
                >
                   <Cloud className="w-3.5 h-3.5" /> Облако
                </button>
                <button 
                  onClick={onLogout} 
                  className="px-3 py-2.5 rounded-xl font-bold text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors border border-red-500/20"
                  title="Выйти"
                >
                   <X className="w-4 h-4" />
                </button>
              </div>
           </div>
         )}
      </div>

      {/* Interactive Navigation Drawer Overlay for Mobile / Tablet */}
      {menuOpen && (
         <div className="fixed inset-0 z-50 bg-[#0a0a0a]/98 backdrop-blur-xl flex flex-col p-6 animate-in fade-in zoom-in-95 duration-205">
            {/* Top Close Row */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
               <div>
                  <h2 className="text-lg font-black italic tracking-tight text-white uppercase leading-none">
                     DIFFERENT DIMENSION
                  </h2>
                  <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">Иное Измерение</p>
               </div>
               <div className="flex items-center gap-2">
                  <button 
                     onClick={() => { startTutorialManually(); }}
                     className="px-2.5 py-1.5 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 rounded-xl text-xs font-bold flex items-center gap-1 active:scale-95 transition"
                  >
                     <HelpCircle className="w-3.5 h-3.5" />
                     <span>Обучение</span>
                  </button>
                  <button 
                     onClick={() => { setMenuOpen(false); if (showTutorial) setShowTutorial(false); }}
                     className="p-2.5 bg-[#111111] border border-white/5 hover:bg-[#1a1a1a] rounded-2xl text-white/50 active:scale-95 transition"
                  >
                     <X className="w-5 h-5" />
                  </button>
               </div>
            </div>

            {/* Unified Scrollable Drawer Container */}
            <div className="flex-1 overflow-y-auto pr-1 pb-6 space-y-6">
               
               {/* Быстрый доступ (4 кнопки) */}
               <div className="grid grid-cols-4 gap-2">
                  <button 
                     onClick={() => { setActiveTab('OVERVIEW'); setMenuOpen(false); }}
                     className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all gap-1.5 text-center ${
                        activeTab === 'OVERVIEW' 
                           ? 'border-blue-500/50 bg-blue-500/10 text-white' 
                           : 'border-white/5 bg-[#111111]/40 text-white/50 hover:bg-[#111111]'
                     }`}
                  >
                     <Compass className="w-5 h-5 text-blue-400" />
                     <span className="text-[9px] font-medium tracking-wide">Главная</span>
                  </button>
                  <button 
                     onClick={() => { setRoute('ROSTER'); setMenuOpen(false); }}
                     className="mob-tutorial-roster flex flex-col items-center justify-center p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 text-white/50 hover:bg-[#111111] transition-all gap-1.5 text-center"
                  >
                     <Users className="w-5 h-5" />
                     <span className="text-[9px] font-medium tracking-wide">Отряд</span>
                  </button>
                  <button 
                     onClick={() => { setActiveTab('DAILIES'); setMenuOpen(false); }}
                     className={`mob-tutorial-dailies flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all gap-1.5 text-center ${
                        activeTab === 'DAILIES' 
                           ? 'border-green-500/50 bg-green-500/10 text-white' 
                           : 'border-white/5 bg-[#111111]/40 text-white/50 hover:bg-[#111111]'
                     }`}
                  >
                     <CheckCircle className="w-5 h-5 text-green-400" />
                     <span className="text-[9px] font-medium tracking-wide">Поручения</span>
                  </button>
                  <button 
                     onClick={() => { setActiveTab('DUNGEONS'); setMenuOpen(false); }}
                     className={`mob-tutorial-dungeons flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all gap-1.5 text-center ${
                        activeTab === 'DUNGEONS' 
                           ? 'border-blue-500/50 bg-blue-500/10 text-white' 
                           : 'border-white/5 bg-[#111111]/40 text-white/50 hover:bg-[#111111]'
                     }`}
                  >
                     <Swords className="w-5 h-5 text-blue-400" />
                     <span className="text-[9px] font-medium tracking-wide">Данжи</span>
                  </button>
               </div>

               {/* Молитвы (сразу под доступом) */}
               <div>
                  <button 
                     onClick={() => { setRoute('GACHA'); setMenuOpen(false); }}
                     className="mob-tutorial-gacha flex items-center justify-center p-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 transition-all gap-2 text-center w-full text-amber-400 active:scale-95"
                  >
                     <Star className="w-5 h-5" />
                     <span className="text-sm font-medium uppercase tracking-widest">Молитвы</span>
                  </button>
               </div>

               {/* Путешествие */}
               <div>
                  <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-3 px-1">Путешествие</h3>
                  <div className="grid grid-cols-2 gap-3">
                     <button 
                        onClick={() => { setRoute('STORY'); setMenuOpen(false); }}
                        className="mob-tutorial-story flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left"
                     >
                        <Book className="w-5 h-5 text-amber-500" />
                        <span className="text-xs font-medium tracking-wide text-amber-400">Сюжет</span>
                     </button>
                     <button 
                        onClick={() => { setRoute('MAP'); setMenuOpen(false); }}
                        className="mob-tutorial-map flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left"
                     >
                        <Globe className="w-5 h-5 text-indigo-400 animate-spin-slow" />
                        <span className="text-xs font-medium tracking-wide text-indigo-400">Карта мира</span>
                     </button>
                  </div>
               </div>

               {/* Бой */}
               <div>
                  <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-3 px-1">Бой</h3>
                  <div className="grid grid-cols-2 gap-3">
                     <button 
                        onClick={() => { setRoute('ROSTER'); setMenuOpen(false); }}
                        className="mob-tutorial-roster flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left text-white/70"
                     >
                        <Users className="w-5 h-5" />
                        <span className="text-xs font-medium tracking-wide">Отряд</span>
                     </button>
                     <button
                        onClick={() => { setRoute('TRAINING_SETUP'); setMenuOpen(false); }}
                        className="flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left text-white/70"
                     >
                        <Target className="w-5 h-5 text-white/50" />
                        <span className="text-xs font-medium tracking-wide">Тест отряда</span>
                     </button>
                     <button 
                        onClick={() => { setActiveTab('DUNGEONS'); setMenuOpen(false); }}
                        className={`mob-tutorial-dungeons flex items-center justify-start p-3 rounded-2xl border-2 transition-all gap-3 text-left ${
                           activeTab === 'DUNGEONS' 
                              ? 'border-blue-500/50 bg-blue-500/10 text-white' 
                              : 'border-white/5 bg-[#111111]/40 text-white/70 hover:bg-[#111111]'
                        }`}
                     >
                        <Swords className="w-5 h-5 text-blue-400" />
                        <span className="text-xs font-medium tracking-wide">Подземелья</span>
                     </button>
                     <button 
                        onClick={() => { setRoute('ABYSS'); setMenuOpen(false); }}
                        className="mob-tutorial-abyss flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left text-purple-400"
                     >
                        <Layers className="w-5 h-5" />
                        <span className="text-xs font-medium tracking-wide">Бездна</span>
                     </button>
                     <button 
                        onClick={() => { setRoute('BOSS_RUSH_MENU'); setMenuOpen(false); }}
                        className="mob-tutorial-bossrush flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left text-white/70"
                     >
                        <Skull className="w-5 h-5 text-fuchsia-400" />
                        <span className="text-xs font-medium tracking-wide truncate">Натиск</span>
                     </button>
                     <button 
                        onClick={() => { setRoute('DISTORTION'); setMenuOpen(false); }}
                        className="flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left text-white/70"
                     >
                        <Sparkles className="w-5 h-5 text-purple-400" />
                        <span className="text-xs font-medium tracking-wide">Искажение</span>
                        <span className="ml-auto text-[8px] bg-white/10 text-white/50 px-1.5 py-0.5 rounded font-bold uppercase">NEW</span>
                     </button>
                  </div>
               </div>

               {/* Активности */}
               <div>
                  <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-3 px-1">Активности</h3>
                  <div className="grid grid-cols-2 gap-3">
                     <button 
                        onClick={() => { setActiveTab('DAILIES'); setMenuOpen(false); }}
                        className={`mob-tutorial-dailies flex items-center justify-start p-3 rounded-2xl border-2 transition-all gap-3 text-left ${
                           activeTab === 'DAILIES' 
                              ? 'border-green-500/50 bg-green-500/10 text-white' 
                              : 'border-white/5 bg-[#111111]/40 text-white/70 hover:bg-[#111111]'
                        }`}
                     >
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span className="text-xs font-medium tracking-wide">Поручения</span>
                     </button>
                     <button 
                        onClick={() => { setActiveTab('EXPEDITIONS'); setMenuOpen(false); }}
                        className={`mob-tutorial-expeditions flex items-center justify-start p-3 rounded-2xl border-2 transition-all gap-3 text-left ${
                           activeTab === 'EXPEDITIONS' 
                              ? 'border-orange-500/50 bg-orange-500/10 text-white' 
                              : 'border-white/5 bg-[#111111]/40 text-white/70 hover:bg-[#111111]'
                        }`}
                     >
                        <Map className="w-5 h-5 text-orange-400" />
                        <span className="text-xs font-medium tracking-wide">Экспедиции</span>
                     </button>
                     <button 
                        onClick={() => { setActiveTab('EVENTS'); setMenuOpen(false); }}
                        className={`mob-tutorial-events flex items-center justify-start p-3 rounded-2xl border-2 transition-all gap-3 text-left col-span-2 ${
                           activeTab === 'EVENTS' 
                              ? 'border-purple-500/50 bg-purple-500/10 text-white' 
                              : 'border-white/5 bg-[#111111]/40 text-white/70 hover:bg-[#111111]'
                        }`}
                     >
                        <Calendar className="w-5 h-5 text-purple-400" />
                        <span className="text-xs font-medium tracking-wide">События</span>
                     </button>
                  </div>
               </div>

               {/* Прогресс */}
               <div>
                  <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-3 px-1">Прогресс</h3>
                  <div className="grid grid-cols-2 gap-3">
                     <button 
                        onClick={() => { setActiveTab('SHOP'); setMenuOpen(false); }}
                        className={`mob-tutorial-shop flex items-center justify-start p-3 rounded-2xl border-2 transition-all gap-3 text-left ${
                           activeTab === 'SHOP' 
                              ? 'border-pink-500/50 bg-pink-500/10 text-white' 
                              : 'border-white/5 bg-[#111111]/40 text-white/70 hover:bg-[#111111]'
                        }`}
                     >
                        <Gift className="w-5 h-5 text-pink-400" />
                        <span className="text-xs font-medium tracking-wide">Магазин</span>
                     </button>
                     <button 
                        onClick={() => { setActiveTab('ACHIEVEMENTS'); setMenuOpen(false); }}
                        className={`mob-tutorial-achievements flex items-center justify-start p-3 rounded-2xl border-2 transition-all gap-3 text-left ${
                           activeTab === 'ACHIEVEMENTS' 
                              ? 'border-yellow-500/50 bg-yellow-500/10 text-white' 
                              : 'border-white/5 bg-[#111111]/40 text-white/70 hover:bg-[#111111]'
                        }`}
                     >
                        <Star className="w-5 h-5 text-yellow-400" />
                        <span className="text-xs font-medium tracking-wide">Достижения</span>
                     </button>
                     <button 
                        onClick={() => { setRoute('BP'); setMenuOpen(false); }}
                        className="mob-tutorial-bp flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left text-white/70"
                     >
                        <Gift className="w-5 h-5" />
                        <span className="text-xs font-medium tracking-wide">Бравл Пасс</span>
                     </button>
                     <button 
                        onClick={() => { setRoute('META'); setMenuOpen(false); }}
                        className="mob-tutorial-meta flex items-center justify-start p-3 rounded-2xl border-2 border-white/5 bg-[#111111]/40 hover:bg-[#111111] transition-all gap-3 text-left text-white/70 group"
                     >
                        <Trophy className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        <span className="text-xs font-medium tracking-wide">Мета-гайд</span>
                     </button>
                  </div>
               </div>
               {onLogout && (
                  <div className="pt-4 border-t border-white/5 mt-auto flex flex-col gap-2.5">
                     <div 
                       onClick={() => { setShowAccountModal(true); setMenuOpen(false); setSyncFeedback(null); }}
                       className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 cursor-pointer transition-all active:scale-98"
                     >
                        <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold uppercase text-xl shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                           {username?.charAt(0) || 'И'}
                        </div>
                        <div className="flex-1 truncate">
                           <div className="flex items-center gap-1.5 text-[10px] font-mono">
                             {userId && userId !== 'local_user' ? (
                               <span className="text-emerald-400 font-bold">☁️ Supabase</span>
                             ) : (
                               <span className="text-amber-400 font-bold">💾 Локально</span>
                             )}
                           </div>
                           <div className="text-sm font-bold text-white truncate">{username || 'Игрок'}</div>
                        </div>
                        <div className="text-xs text-indigo-300 font-mono underline">Инфо</div>
                     </div>
                     <div className="flex gap-2">
                       <button 
                         onClick={() => { setShowAccountModal(true); setMenuOpen(false); setSyncFeedback(null); }}
                         className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 transition-colors border border-indigo-500/20"
                       >
                          <Cloud className="w-4 h-4" /> Облако / Бэкап
                       </button>
                       <button 
                         onClick={onLogout} 
                         className="px-4 py-3 rounded-2xl font-bold text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors border border-red-500/20"
                         title="Выйти"
                       >
                          <X className="w-4 h-4" />
                       </button>
                     </div>
                  </div>
               )}
            </div>
         </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-[#0a0a0a] overflow-y-auto">
         {/* Top Bar / Currency & Navigation Toggle */}
         <div className="h-14 sm:h-16 border-b border-white/5 flex items-center justify-between px-3 sm:px-6 bg-[#111111] shrink-0 font-mono text-sm sm:text-base">
            
            {/* Mobile Header elements on the left */}
            <div className="md:hidden flex items-center gap-1.5">
               <button 
                  onClick={() => setMenuOpen(true)}
                  className="flex items-center gap-1.5 bg-[#1a1a1a] hover:bg-white/10 active:scale-95 transition border border-white/10 px-2.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap"
               >
                  <Menu className="w-4 h-4 text-blue-400" />
                  <span>МЕНЮ</span>
               </button>
            </div>

             {/* Desktop Center Header / Quick Actions */}
            <div className="hidden md:flex items-center gap-2">
               <button 
                  onClick={startTutorialManually}
                  className="flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
                  title="Запустить интерактивное обучение"
               >
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                  <span>Обучение</span>
               </button>
               <button 
                  onClick={() => setRoute('DISTORTION')}
                  className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600/60 text-slate-100 rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
               >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Искажение</span>
                  <span className="bg-cyan-500/20 text-cyan-300 text-[9px] px-1.5 py-0.5 rounded uppercase font-bold border border-cyan-500/30">10 ЭТАПОВ</span>
               </button>
            </div>

            {/* Currency trackers */}
            <div className="flex items-center gap-3 sm:gap-6">
               <div className="flex items-center gap-1.5" title="Смола (Используется для подземелий)">
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
                  <span className="font-bold text-xs sm:text-base">{profile.resin}</span><span className="text-[10px] sm:text-sm text-white/40">/160</span>
               </div>
               <div className="flex items-center gap-1.5" title="Гемы (Используются для молитв)">
                  <Gem className="w-4 h-4 sm:w-5 sm:h-5 text-pink-400" />
                  <span className="font-bold text-xs sm:text-base">{profile.gems}</span>
               </div>
            </div>
         </div>

         {/* Dynamic Body */}
         <div className="p-4 sm:p-8 flex-1 overflow-x-hidden overflow-y-auto">
            {activeTab === 'OVERVIEW' && (
               <div className="flex flex-col space-y-6 animate-in fade-in">
                  <div className="bg-[#111111] rounded-3xl p-5 sm:p-8 border border-white/10 relative overflow-hidden group">
                     <div className="relative z-10 flex flex-col items-start max-w-xl">
                        <div className="flex items-center gap-2 mb-4">
                           <span className="bg-indigo-500/10 text-indigo-400 font-black tracking-widest text-[9px] uppercase px-2.5 py-1 rounded-full border border-indigo-500/20">Профиль Путешественника</span>
                           <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        </div>
                        <h2 className="text-3xl sm:text-5xl font-black mb-3 tracking-tight text-white leading-none">
                           {profile.team.length > 0 ? (profile.roster[profile.team[0]] ? characterBlueprints[profile.team[0]]("m", 1, 0).name : "Авантюрист") : "Авантюрист"}
                        </h2>
                        <p className="text-white/50 font-medium text-xs sm:text-sm leading-relaxed mb-6 max-w-md">
                           Ваш отряд готов к покорению кодовых пространств. Используйте экспедиции и поручения для накопления ресурсов.
                        </p>
                        <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
                           <div className="bg-[#1a1a1a] px-4 py-3 rounded-3xl border border-white/5 flex flex-col items-start min-w-[120px] transition-colors">
                              <span className="text-[9px] text-white/40 font-black uppercase tracking-widest mb-1">Золото Моры</span>
                              <div className="flex items-center gap-2">
                                <span className="font-black text-white text-lg tabular-nums">{(profile.gold || 0).toLocaleString()}</span>
                                <div className="w-1 h-1 rounded-full bg-yellow-500/50" />
                              </div>
                           </div>
                           <div className="bg-[#1a1a1a] px-4 py-3 rounded-3xl border border-white/5 flex flex-col items-start min-w-[120px] transition-colors">
                              <span className="text-[9px] text-white/40 font-black uppercase tracking-widest mb-1">Опыт Героя</span>
                              <div className="flex items-center gap-2">
                                <span className="font-black text-white text-lg tabular-nums">{(profile.heroExp || 0).toLocaleString()}</span>
                                <div className="w-1 h-1 rounded-full bg-green-500/50" />
                              </div>
                           </div>
                        </div>
                     </div>
                     
                     <Compass className="absolute -right-12 -bottom-12 w-48 h-48 sm:w-64 sm:h-64 text-white/5 transform rotate-12 transition-transform group-hover:rotate-45 duration-1000" />
                  </div>

                  {/* Mode: Distortion Card */}
                  <div className="bg-[#12151e] border border-slate-700/60 rounded-3xl p-5 sm:p-6 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
                     <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-2">
                           <span className="bg-cyan-500/10 text-cyan-300 font-black tracking-widest text-[9px] uppercase px-2.5 py-1 rounded-full border border-cyan-500/20 flex items-center gap-1.5">
                              <Sparkles className="w-3 h-3 text-cyan-400" /> Режим Испытаний
                           </span>
                           <span className="text-[10px] text-slate-400 font-mono font-bold">10 Этапов • 32 Искажения • Бессмертие</span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">ИСКАЖЕНИЕ</h3>
                        <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                           Соберите отряд из любых персонажей игры (90 ур., C0 либо своя сборка). Выбирайте искажения перед каждым боем, сокрушите боссов 5 и 10 этапа и воскресайте с 50% HP при смертельном ударе!
                        </p>
                        <div className="flex items-center gap-3 mt-3 text-xs font-mono">
                           <span className="text-cyan-300 font-bold flex items-center gap-1">💎 1,500 Гемов</span>
                           <span className="text-amber-400 font-bold flex items-center gap-1">✨ 150,000 Моры</span>
                           <span className="text-emerald-300 font-bold flex items-center gap-1">👑 Титул «Покоритель Искажения»</span>
                        </div>
                     </div>
                     <button
                        onClick={() => setRoute('DISTORTION')}
                        className="relative z-10 w-full md:w-auto px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-black text-xs uppercase tracking-widest rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-2 shrink-0 border border-slate-600/70 shadow-lg"
                     >
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                        <span>Войти в Искажение</span>
                     </button>
                  </div>
                  
                  <div className="pb-10">
                     <div className="flex items-center justify-between mb-4">
                        <h3 className="font-black text-xs sm:text-sm uppercase tracking-widest text-white/40 flex items-center gap-2">
                           <Users className="w-4 h-4 text-indigo-500" /> Активный отряд
                        </h3>
                        <div className="h-px flex-1 bg-white/5 ml-4" />
                     </div>
                     
                     <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                        {profile.team.map(id => {
                           const charInfo = profile.roster[id];
                           if (!charInfo) return null;
                           const char = characterBlueprints[id]("mock", charInfo.level, charInfo.constellation);
                           const rarity = charRarity[id];
                           const rColor = rarity === 'G' ? 'text-fuchsia-300 drop-shadow-[0_0_8px_rgba(232,121,249,0.5)]' : rarity === 'S' ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.4)]' : rarity === 'A' ? 'text-purple-400' : 'text-blue-400';
                           
                           return (
                              <div key={id} className="group bg-[#111111] border border-white/5 p-4 rounded-3xl flex items-center gap-4 hover:bg-[#1a1a1a] transition-all cursor-pointer relative overflow-hidden">
                                 <div className={cn("w-14 h-14 rounded-2xl border border-white/10 font-bold text-xl flex items-center justify-center relative transition-transform group-hover:scale-105 overflow-hidden shrink-0", char.color)}>
                                    {getCharSplash(id) ? (
                                          <img src={getCharSplash(id) || ""} className="w-full h-full object-cover grayscale-[0.1] transition-all" referrerPolicy="no-referrer" />
                                       ) : (
                                          <span className="drop-shadow-md">{getCharEmoji(id)}</span>
                                       )}
                                    <div className="absolute top-0 right-0 p-1 bg-black/60 rounded-bl-lg">
                                       <div className={cn("text-[8px] font-black leading-none", rColor)}>{rarity}</div>
                                    </div>
                                    <div className="absolute bottom-0 w-full bg-black/60 pt-1 pb-0.5 text-center">
                                       <span className="text-[8px] font-black text-white/70 tracking-widest leading-none">LVL {char.level}</span>
                                    </div>
                                 </div>
                                 <div className="min-w-0 pr-4">
                                    <div className="font-black text-sm uppercase tracking-tight text-white transition-colors truncate">{char.name}</div>
                                    <div className="text-[9px] font-black font-mono text-white/40 uppercase tracking-widest mt-0.5">Constellation {char.constellation}</div>
                                 </div>
                                 
                                 <div className={cn("absolute right-0 top-0 bottom-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity", rarity === 'G' ? 'bg-fuchsia-400' : rarity === 'S' ? 'bg-yellow-500' : 'bg-indigo-500')} />
                              </div>
                           );
                        })}
                        {profile.team.length < 4 && (
                           <button 
                              className="bg-[#0a0a0a]/40 border-2 border-dashed border-white/5 p-4 rounded-3xl flex items-center justify-center cursor-pointer hover:bg-[#111111]/80 hover:border-white/10 transition-all h-[84px] group w-full"
                              onClick={() => setRoute('ROSTER')}
                           >
                              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
                                 <Users className="w-4 h-4 text-white/20 group-hover:text-indigo-400" />
                              </div>
                              <span className="ml-3 text-white/30 font-black text-[10px] uppercase tracking-widest group-hover:text-white/60 transition-colors uppercase">
                                Добавить
                              </span>
                           </button>
                        )}
                     </div>
                  </div>
               </div>
            )}

            {activeTab === 'DAILIES' && (
               <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4">
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><CheckCircle className="text-green-500"/> Ежедневные Поручения</h2>
                  <div className="space-y-4">
                     {DAILIES.map(d => {
                        const isDone = d.current >= d.target;
                        const isClaimed = profile.dailies.claimed[d.id];
                        return (
                           <div key={d.id} className="bg-[#111111] border border-white/5 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                              <div className="flex-1">
                                 <h3 className="font-bold text-white/90">{d.title}</h3>
                                 <p className="text-sm text-white/50 font-mono mt-1">{d.desc}</p>
                                 <div className="mt-3 flex items-center gap-3">
                                    <div className="flex-1 h-2 bg-[#0a0a0a] rounded-full overflow-hidden border border-white/5">
                                       <div className="h-full bg-green-500 transition-all" style={{ width: `${Math.min(100, (d.current/d.target)*100)}%` }} />
                                    </div>
                                    <span className="text-xs font-mono font-bold text-white/40 w-12 text-right">{Math.min(d.current, d.target)}/{d.target}</span>
                                 </div>
                              </div>
                              <div className="flex flex-col gap-2 shrink-0 items-end">
                                 <button 
                                    disabled={!isDone || isClaimed}
                                    onClick={() => claimDaily(d.id, d.rewardGems, d.rewardBp)}
                                    className={`px-4 py-2 rounded font-bold uppercase text-xs tracking-wider transition-all min-w-[120px] w-full ${
                                       isClaimed ? 'bg-[#0a0a0a] text-white/40 border border-white/5' : 
                                       isDone ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-500/20' : 
                                       'bg-[#1a1a1a] text-white/40 cursor-not-allowed'
                                    }`}
                                 >
                                    {isClaimed ? 'Получено' : 'Забрать'}
                                 </button>
                                 <div className="flex gap-2 text-[10px] font-mono text-white/50 justify-center w-full">
                                    <span className="flex items-center gap-0.5 text-pink-400"><Gem className="w-3 h-3"/> +{d.rewardGems}</span>
                                    <span className="flex items-center gap-0.5 text-blue-300">BP +{d.rewardBp}</span>
                                 </div>
                              </div>
                           </div>
                        )
                     })}
                  </div>
               </div>
            )}

            {activeTab === 'ACHIEVEMENTS' && (
               <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4">
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Star className="text-yellow-400"/> Достижения</h2>
                  <div className="space-y-4">
                     {ACHIEVEMENTS.map(d => {
                        const isDone = d.current >= d.target;
                        const isClaimed = profile.achievements[d.id];
                        return (
                           <div key={d.id} className="bg-[#111111] border border-white/5 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                              <div className="flex-1">
                                 <h3 className="font-bold text-white/90">{d.title}</h3>
                                 <p className="text-sm text-white/50 font-mono mt-1">{d.desc}</p>
                                 <div className="mt-3 flex items-center gap-3">
                                    <div className="flex-1 h-2 bg-[#0a0a0a] rounded-full overflow-hidden border border-white/5">
                                       <div className="h-full bg-yellow-500 transition-all" style={{ width: `${Math.min(100, (d.current/d.target)*100)}%` }} />
                                    </div>
                                    <span className="text-xs font-mono font-bold text-white/40 w-16 text-right">{Math.min(d.current, d.target).toLocaleString()}/{d.target.toLocaleString()}</span>
                                 </div>
                              </div>
                              <div className="flex flex-col items-end gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                                <div className="text-pink-400 font-bold text-sm tracking-wider flex items-center gap-1">
                                   <Gem className="w-3 h-3" /> {d.reward}
                                </div>
                                <button 
                                   disabled={!isDone || isClaimed}
                                   onClick={() => claimAchievement(d.id, d.reward)}
                                   className={`px-4 py-2 rounded font-bold uppercase text-xs tracking-wider transition-all min-w-[120px] w-full sm:w-auto ${
                                      isClaimed ? 'bg-[#0a0a0a] text-white/40 border border-white/5' : 
                                      isDone ? 'bg-yellow-600 hover:bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' : 
                                      'bg-[#1a1a1a] text-white/40 cursor-not-allowed'
                                   }`}
                                >
                                   {isClaimed ? 'Получено' : 'Забрать'}
                                </button>
                              </div>
                           </div>
                        )
                     })}
                  </div>
               </div>
            )}

            {activeTab === 'SHOP' && (
               <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4">
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Gift className="text-pink-400"/> Магазин Обмена</h2>
                  <p className="text-white/50 font-mono mb-8">Лишнее золото или ресурсы можно обменять на гемы!</p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                     <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                        <Gem className="w-12 h-12 text-pink-400 mb-4 drop-shadow-[0_0_15px_rgba(244,114,182,0.6)]" />
                        <h3 className="font-bold text-xl mb-2 text-white/90">Горсть Гемов</h3>
                        <p className="text-pink-400 font-mono font-bold text-lg mb-6">+160 Гемов</p>
                        <button 
                           onClick={() => {
                              if (profile.gold >= 25000) updateProfile(p => ({...p, gold: p.gold - 25000, gems: p.gems + 160, dailies: { ...p.dailies, itemsBought: (p.dailies.itemsBought || 0) + 1}}));
                              else alert("Недостаточно золота!");
                           }}
                           className="w-full py-3 bg-yellow-600/20 hover:bg-yellow-600/40 border border-yellow-600 text-yellow-500 font-bold rounded-xl uppercase tracking-wider transition-all"
                        >
                           Купить за 25k G
                        </button>
                     </div>

                     <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                        <Zap className="w-12 h-12 text-blue-400 mb-4 drop-shadow-[0_0_15px_rgba(59,130,246,0.6)]" />
                        <h3 className="font-bold text-xl mb-2 text-white/90">Фляга Смолы</h3>
                        <p className="text-blue-400 font-mono font-bold text-lg mb-6">+60 Смолы</p>
                        <button 
                           onClick={() => {
                              if (profile.gems >= 50) updateProfile(p => ({...p, gems: p.gems - 50, resin: p.resin + 60, dailies: { ...p.dailies, itemsBought: (p.dailies.itemsBought || 0) + 1}}));
                              else alert("Недостаточно гемов!");
                           }}
                           className="w-full py-3 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-600 text-blue-400 font-bold rounded-xl uppercase tracking-wider transition-all"
                        >
                           Купить за 50 💎
                        </button>
                     </div>

                     <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl"></div>
                        <div className="relative mb-4">
                           <Gem className="w-14 h-14 text-pink-400 drop-shadow-[0_0_20px_rgba(244,114,182,0.8)]" />
                           <Gem className="w-8 h-8 text-pink-300 absolute -bottom-2 -right-4" />
                        </div>
                        <h3 className="font-bold text-xl mb-2 text-white/90">Мешок Гемов</h3>
                        <p className="text-pink-400 font-mono font-bold text-lg mb-6">+1600 Гемов</p>
                        <button 
                           onClick={() => {
                              if (profile.gold >= 250000) updateProfile(p => ({...p, gold: p.gold - 250000, gems: p.gems + 1600, dailies: { ...p.dailies, itemsBought: (p.dailies.itemsBought || 0) + 1}}));
                              else alert("Недостаточно золота!");
                           }}
                           className="w-full py-3 bg-yellow-600 hover:bg-yellow-500 text-black font-bold rounded-xl uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(202,138,4,0.3)]"
                        >
                           Купить за 250k G
                        </button>
                     </div>
                  </div>

                  <div className="mt-8 bg-[#111111] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
                     <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>
                     <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex-1">
                           <h3 className="font-bold text-xl mb-2 text-white/90 flex items-center gap-2">
                              <Ticket className="w-5 h-5 text-purple-400" /> Ввод промокода
                           </h3>
                           <p className="text-white/50 text-sm font-mono mb-4 md:mb-0">
                              Активируйте секретные коды от разработчиков для получения уникальных наград.
                           </p>
                        </div>
                        <form onSubmit={handlePromoSubmit} className="flex-1 w-full flex flex-col items-end gap-3">
                           <div className="w-full flex gap-2">
                              <input 
                                 type="text" 
                                 value={promoCode}
                                 onChange={(e) => setPromoCode(e.target.value)}
                                 placeholder="Введите код..."
                                 className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-purple-500/50 uppercase font-mono tracking-widest"
                              />
                              <button 
                                 type="submit"
                                 disabled={promoLoading || !promoCode.trim()}
                                 className="px-6 py-3 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-900/50 disabled:text-white/40 text-white font-black uppercase tracking-widest rounded-xl text-xs transition-all flex items-center justify-center min-w-[120px]"
                              >
                                 {promoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Активировать'}
                              </button>
                           </div>
                           {promoMessage && (
                              <div className={`text-xs font-mono font-bold w-full ${promoMessage.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                                 {promoMessage.text}
                              </div>
                           )}
                        </form>
                     </div>
                  </div>
               </div>
            )}

            {activeTab === 'EVENTS' && (
               <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 pt-2 pb-10">
                  <h2 className="text-2xl font-bold mb-5 flex items-center gap-2"><Calendar className="text-purple-400"/> Временные События</h2>
                  <EventsMenu profile={profile} updateProfile={updateProfile} setRoute={setRoute} />
               </div>
            )}

            {activeTab === 'EXPEDITIONS' && (
               <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4">
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Map className="text-orange-400"/> Экспедиции</h2>
                  <p className="text-white/50 font-mono mb-8">Отправляйте свободных персонажей на добычу ресурсов.</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {[...Array(4)].map((_, i) => {
                        const exp = profile.expeditions[i];
                        if (exp) {
                           const isDone = Date.now() >= exp.startTime + exp.durationHours * 3600000;
                           const char = characterBlueprints[exp.charId]("t", 1, 0);
                           return (
                              <div key={i} className="bg-[#111111] border border-white/5 p-4 rounded-2xl flex items-center justify-between">
                                 <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-[#1a1a1a] rounded-full border-2 border-white/10 flex items-center justify-center overflow-hidden">
                                       <div className={`w-full h-full text-xs font-black flex items-center justify-center text-white ${char.color}`}>
                                          {char.name.substring(0,2).toUpperCase()}
                                       </div>
                                    </div>
                                    <div>
                                       <h4 className="font-bold text-white/90">{char.name}</h4>
                                       <p className="text-xs font-mono text-white/50">
                                          {isDone ? 'Сбор завершен!' : 'В экспедиции...'}
                                       </p>
                                    </div>
                                 </div>
                                 <button 
                                    onClick={() => {
                                       if (isDone) {
                                          const isGold = i % 2 === 0;
                                          updateProfile(p => {
                                             let nextExp = [...p.expeditions];
                                             nextExp.splice(i, 1);
                                             return {
                                                ...p,
                                                gold: p.gold + (isGold ? 5000 * exp.durationHours : 0),
                                                heroExp: p.heroExp + (!isGold ? 2000 * exp.durationHours : 0),
                                                expeditions: nextExp
                                             }
                                          });
                                       }
                                    }}
                                    disabled={!isDone}
                                    className={`px-4 py-2 rounded font-bold uppercase text-xs tracking-wider transition ${isDone ? 'bg-orange-600 hover:bg-orange-500 text-white' : 'bg-[#1a1a1a] text-white/40 cursor-not-allowed'}`}
                                 >
                                    {isDone ? 'Забрать' : 'В пути'}
                                 </button>
                              </div>
                           );
                        } else {
                           return (
                              <div key={i} className="bg-[#111111]/50 border border-dashed border-white/10 p-4 rounded-2xl flex items-center justify-center min-h-[80px]">
                                 <button 
                                    onClick={() => {
                                       const availableChars = Object.keys(profile.roster).filter(id => !profile.expeditions.find(e => e.charId === id));
                                       if (availableChars.length === 0) { alert("Нет свободных персонажей!"); return; }
                                       
                                       updateProfile(p => ({
                                          ...p,
                                          expeditions: [...p.expeditions, {
                                             id: Math.random().toString(),
                                             charId: availableChars[0],
                                             startTime: Date.now(),
                                             durationHours: 4,
                                             completed: false,
                                             claimed: false
                                          }]
                                       }));
                                    }}
                                    className="text-white/50 hover:text-orange-400 font-bold text-sm tracking-widest uppercase flex items-center gap-2 transition"
                                 >
                                    + Отправить
                                 </button>
                              </div>
                           );
                        }
                     })}
                  </div>
               </div>
            )}

            {activeTab === 'DUNGEONS' && (
               <div className="animate-in fade-in pt-4 pb-8 max-w-4xl mx-auto">
                  <div className="flex items-center justify-between mb-6">
                     <h2 className="text-2xl font-bold flex items-center gap-2"><Swords className="text-blue-500"/> Выбор Подземелья</h2>
                     <button
                        onClick={() => setRoute('BOSS_RUSH_MENU')}
                        className="flex items-center gap-2 px-3 py-1.5 bg-fuchsia-950/60 hover:bg-fuchsia-900 border border-fuchsia-500/50 text-fuchsia-300 rounded-2xl text-xs font-bold transition shadow-lg"
                     >
                        <Skull className="w-4 h-4 text-fuchsia-400" />
                        <span>Теневой Натиск</span>
                     </button>
                  </div>

                  {/* Boss Rush Quick Access */}
                  <div className="mb-6 bg-gradient-to-r from-fuchsia-950/50 via-purple-950/30 to-[#111111] border border-fuchsia-500/40 p-4 rounded-2xl flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-fuchsia-600/20 border border-fuchsia-500/40 flex items-center justify-center text-fuchsia-400">
                           <Skull className="w-6 h-6" />
                        </div>
                        <div>
                           <h3 className="text-sm font-black text-white uppercase tracking-tight">Эндгейм испытание: Теневой Натиск</h3>
                           <p className="text-xs text-white/50 font-mono">3 отряда против 3 уникальных боссов</p>
                        </div>
                     </div>
                     <button
                        onClick={() => setRoute('BOSS_RUSH_MENU')}
                        className="px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition"
                     >
                        Открыть
                     </button>
                  </div>
                  
                  <div className="space-y-6">
                     {(['GOLD', 'EXP', 'ARTIFACT'] as const).map(dType => {
                         const title = dType === 'GOLD' ? 'Подземелье Богатства' : dType === 'EXP' ? 'Подземелье Мудрости' : 'Подземелье Реликвий';
                         const desc = dType === 'GOLD' ? 'Много золота, мало опыта.' : dType === 'EXP' ? 'Много опыта, мало золота.' : 'Гарантированный шанс артефакта на высоких уровнях.';
                         const icon = dType === 'GOLD' ? '💎' : dType === 'EXP' ? '✨' : '📦';
                         const color = dType === 'GOLD' ? 'text-yellow-400 border-yellow-500/30 bg-yellow-900/10' : dType === 'EXP' ? 'text-green-400 border-green-500/30 bg-green-900/10' : 'text-purple-400 border-purple-500/30 bg-purple-900/10';
                         const btnColor = dType === 'GOLD' ? 'bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-500 border border-yellow-600/50' : dType === 'EXP' ? 'bg-green-600/20 hover:bg-green-600/40 text-green-500 border border-green-600/50' : 'bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 border border-purple-600/50';

                         return (
                           <div key={dType} className={`border p-5 rounded-2xl ${color}`}>
                             <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
                                <div className="flex items-center gap-3">
                                   <span className="text-2xl">{icon}</span>
                                   <div>
                                      <h3 className={`font-black text-xl tracking-tight uppercase ${color.split(' ')[0]}`}>{title}</h3>
                                      <p className="text-sm font-mono text-white/50">{desc}</p>
                                   </div>
                                </div>
                                {dType !== 'ARTIFACT' && (
                                   <div className="flex items-center gap-1.5 bg-[#0a0a0a]/60 p-1.5 rounded-2xl border border-white/5">
                                      <span className="text-[10px] font-black uppercase text-white/50 px-1">Заходов:</span>
                                      {[1, 2, 3, 4, 5].map(n => {
                                         const isSelected = (goldExpRuns[dType] || 1) === n;
                                         const cost = 20 * n;
                                         const hasResin = profile.resin >= cost;
                                         return (
                                            <button
                                               key={n}
                                               disabled={!hasResin && n > 1}
                                               onClick={() => setGoldExpRuns(prev => ({ ...prev, [dType]: n }))}
                                               className={`px-2 py-1 rounded-xl text-xs font-bold transition-all ${
                                                  isSelected
                                                     ? 'bg-indigo-600 text-white'
                                                     : !hasResin
                                                        ? 'text-white/30 cursor-not-allowed opacity-40'
                                                        : 'text-white/50 hover:bg-[#111111] hover:text-white'
                                               }`}
                                            >
                                               {n}x
                                            </button>
                                         );
                                      })}
                                   </div>
                                )}
                             </div>
                             
                             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mt-5">
                                {[1, 2, 3, 4, 5, 6].map(lvl => {
                                   const currentRuns = goldExpRuns[dType] || 1;
                                   const totalCost = 20 * currentRuns;
                                   return (
                                      <div key={lvl} className="bg-[#0a0a0a]/80 border border-white/5 p-3 rounded-xl flex flex-col justify-between group">
                                         <div className="mb-3 flex justify-between items-center bg-[#111111]/40 p-1 rounded-md">
                                            <h4 className="font-bold text-white/70 text-xs">Ур. {lvl}</h4>
                                            <div className="flex items-center gap-0.5 text-[9px] font-bold text-blue-300 bg-blue-900/30 px-1 py-0.5 rounded border border-blue-800/50 uppercase">
                                               <Zap className="w-2.5 h-2.5 text-blue-400" /> {dType === 'ARTIFACT' ? 20 : totalCost}
                                            </div>
                                         </div>
                                         <button 
                                            onClick={() => {
                                               if (dType === 'ARTIFACT') {
                                                  setRoute('ARTIFACT_DUNGEON_SELECTOR');
                                               } else if (profile.resin >= totalCost) {
                                                  updateProfile(p => ({...p, resin: p.resin - totalCost, dailies: { ...p.dailies, resinsSpent: (p.dailies.resinsSpent || 0) + totalCost }}));
                                                  setRoute({ type: 'DUNGEON', level: lvl, dungeonType: dType, runs: currentRuns });
                                               } else {
                                                  alert("Недостаточно смолы!");
                                               }
                                            }}
                                            className={`w-full py-2 font-bold rounded text-xs uppercase tracking-widest transition-all ${btnColor}`}
                                         >
                                            {dType === 'ARTIFACT' ? 'Выбор' : 'Начать'}
                                         </button>
                                      </div>
                                   );
                                })}
                             </div>
                           </div>
                         );
                     })}
                  </div>
               </div>
            )}
         </div>
      </div>

      {/* Account & Cloud Sync Modal */}
      {showAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-indigo-500/30 rounded-3xl w-full max-w-md p-6 shadow-2xl relative font-sans text-white">
            <button 
              onClick={() => setShowAccountModal(false)}
              className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold uppercase text-2xl shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                {username?.charAt(0) || 'И'}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{username || 'Игрок'}</h3>
                <div className="text-xs font-mono flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-400">Облако Supabase по никнейму</span>
                </div>
              </div>
            </div>

            {/* Stats summary */}
            <div className="grid grid-cols-2 gap-2 bg-white/5 border border-white/5 rounded-2xl p-3.5 mb-5 text-xs font-mono">
              <div>
                <div className="text-white/40">Персонажи:</div>
                <div className="font-bold text-white text-sm">{Object.keys(profile.roster || {}).length} открыто</div>
              </div>
              <div>
                <div className="text-white/40">Кристаллы:</div>
                <div className="font-bold text-indigo-300 text-sm">{profile.gems} 💎</div>
              </div>
              <div>
                <div className="text-white/40">Золото:</div>
                <div className="font-bold text-amber-300 text-sm">{profile.gold.toLocaleString()} 🪙</div>
              </div>
              <div>
                <div className="text-white/40">Пройдено сюжета:</div>
                <div className="font-bold text-white text-sm">{profile.storyProgress?.completedStages?.length || 0} этапов</div>
              </div>
            </div>

            {syncFeedback && (
              <div className={cn(
                "mb-4 text-xs font-mono p-3 rounded-xl border flex items-start gap-2",
                syncFeedback.type === 'success' 
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-red-500/10 border-red-500/30 text-red-300"
              )}>
                {syncFeedback.type === 'success' ? <Check className="w-4 h-4 shrink-0 mt-0.5" /> : <Info className="w-4 h-4 shrink-0 mt-0.5" />}
                <div>{syncFeedback.text}</div>
              </div>
            )}

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {/* Transfer Code Section */}
              <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300 font-mono">
                    <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Перенос на другое устройство</span>
                  </div>
                  <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-mono">
                    Безопасно
                  </span>
                </div>

                <p className="text-[11px] text-white/60 font-mono leading-relaxed">
                  Скопируйте код, чтобы перенести прогресс (персонажи, камни, бездна) на любое другое устройство или браузер.
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const code = generateTransferCode(profile);
                      navigator.clipboard.writeText(code);
                      setIsCopiedCode(true);
                      setTimeout(() => setIsCopiedCode(false), 2500);
                      setSyncFeedback({ type: 'success', text: 'Код переноса успешно скопирован в буфер обмена!' });
                    }}
                    className="flex-1 py-2.5 px-3 bg-indigo-600/30 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-200 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer font-mono"
                  >
                    {isCopiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopiedCode ? 'Скопировано!' : 'Скопировать код'}</span>
                  </button>

                  <button
                    onClick={() => setShowImportInput(v => !v)}
                    className="py-2.5 px-3 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer font-mono"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ввести код</span>
                  </button>
                </div>

                {showImportInput && (
                  <div className="pt-2 border-t border-indigo-500/10 space-y-2">
                    <textarea
                      value={inputTransferCode}
                      onChange={(e) => setInputTransferCode(e.target.value)}
                      placeholder="Вставьте код (DD-...)"
                      rows={2}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      className="w-full bg-black/40 border border-indigo-500/30 rounded-xl p-2 text-[10px] text-white font-mono placeholder-white/20 resize-none focus:outline-none focus:border-indigo-400"
                    />
                    <button
                      disabled={!inputTransferCode.trim() || isImportingCode}
                      onClick={async () => {
                        if (!onImportTransferCode || !inputTransferCode.trim()) return;
                        setIsImportingCode(true);
                        setSyncFeedback(null);
                        const res = await onImportTransferCode(inputTransferCode.trim());
                        setIsImportingCode(false);
                        if (res.success) {
                          setInputTransferCode('');
                          setShowImportInput(false);
                        }
                        setSyncFeedback({ type: res.success ? 'success' : 'error', text: res.message });
                      }}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl transition active:scale-95 cursor-pointer font-mono flex items-center justify-center gap-1.5"
                    >
                      {isImportingCode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      <span>Применить код и восстановить прогресс</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Cloud Actions */}
              <div className="space-y-2">
                {onForceSyncCloud && (
                  <button
                    disabled={isSyncingCloud}
                    onClick={async () => {
                      setIsSyncingCloud(true);
                      setSyncFeedback(null);
                      const res = await onForceSyncCloud();
                      setIsSyncingCloud(false);
                      setSyncFeedback({ type: res.success ? 'success' : 'error', text: res.message });
                    }}
                    className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 shadow-lg shadow-indigo-600/20 cursor-pointer font-mono"
                  >
                    {isSyncingCloud ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Cloud className="w-3.5 h-3.5" />
                    )}
                    <span>Синхронизировать с Облаком сейчас</span>
                  </button>
                )}

                {onForceLoadCloud && (
                  <button
                    disabled={isLoadingCloud}
                    onClick={async () => {
                      setIsLoadingCloud(true);
                      setSyncFeedback(null);
                      const res = await onForceLoadCloud();
                      setIsLoadingCloud(false);
                      setSyncFeedback({ type: res.success ? 'success' : 'error', text: res.message });
                    }}
                    className="w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 text-emerald-300 border border-emerald-500/20 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer font-mono"
                  >
                    {isLoadingCloud ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>Загрузить сохранения из Облака</span>
                  </button>
                )}
              </div>

              {onRestoreBackup && (
                <button
                  onClick={async () => {
                    setSyncFeedback(null);
                    const res = await onRestoreBackup();
                    setSyncFeedback({ type: res.success ? 'success' : 'error', text: res.message });
                  }}
                  className="w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 text-indigo-300 border border-indigo-500/20 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer font-mono"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Восстановить из локальной резервной копии</span>
                </button>
              )}

              {onLogout && (
                <button
                  onClick={() => {
                    setShowAccountModal(false);
                    onLogout();
                  }}
                  className="w-full py-2.5 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer font-mono"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Выйти из аккаунта</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
