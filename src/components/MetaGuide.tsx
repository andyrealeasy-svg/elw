import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Users, 
  ChevronRight, 
  Flame, 
  Zap, 
  Droplets, 
  Leaf, 
  Snowflake, 
  Mountain, 
  Sparkles,
  Info,
  Shield,
  Sword,
  Search,
  Eye
} from 'lucide-react';
import { cn } from '../lib/utils';
import { charRarity, getCharEmoji, getCharSplash, characterBlueprints } from '../data';
import { Rarity } from '../types';

interface TeamComposition {
  name: string;
  description: string;
  members: string[]; // Blueprint IDs
  tags: string[];
}

interface MetaGuideProps {
  onBack: () => void;
}

export const MetaGuide: React.FC<MetaGuideProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'TIER_LIST' | 'TEAMS' | 'REACTIONS'>('TIER_LIST');

  const reactions = [
    { 
      name: "Пар", 
      elements: ["Hydro", "Pyro"], 
      desc: "Увеличивает урон атаки в 1.5 раза. Мощная атакующая реакция.", 
      color: "from-blue-500 to-red-500",
      icon: <Droplets className="w-5 h-5 text-blue-400" />
    },
    { 
      name: "Таяние", 
      elements: ["Cryo", "Pyro"], 
      desc: "Увеличивает урон атаки в 1.5 раза. Классика для высоких цифр урона.", 
      color: "from-cyan-400 to-red-500",
      icon: <Snowflake className="w-5 h-5 text-cyan-300" />
    },
    { 
      name: "Стимуляция", 
      elements: ["Dendro", "Electro"], 
      desc: "Увеличивает урон в 1.5 раза. База для Дендро-ДД персонажей.", 
      color: "from-emerald-500 to-purple-500",
      icon: <Leaf className="w-5 h-5 text-emerald-400" />
    },
    { 
      name: "Горение", 
      elements: ["Dendro", "Pyro"], 
      desc: "Наносит постепенный урон огнем. Множитель 1.4x.", 
      color: "from-emerald-500 to-red-600",
      icon: <Flame className="w-5 h-5 text-orange-500" />
    },
    { 
      name: "Бутонизация", 
      elements: ["Dendro", "Hydro"], 
      desc: "Создает взрыв семян, наносящий AoE урон. Множитель 1.4x.", 
      color: "from-emerald-500 to-blue-600",
      icon: <Sparkles className="w-5 h-5 text-emerald-300" />
    },
    { 
      name: "Перегрузка", 
      elements: ["Electro", "Pyro"], 
      desc: "Вызывает взрыв, наносящий урон по площади. Множитель 1.3x.", 
      color: "from-purple-600 to-red-600",
      icon: <Zap className="w-5 h-5 text-purple-400" />
    },
    { 
      name: "Сверхпроводник", 
      elements: ["Cryo", "Electro"], 
      desc: "Снижает физическую защиту врага на 15 единиц. Урон 1.3x.", 
      color: "from-cyan-300 to-purple-600",
      icon: <Shield className="w-5 h-5 text-indigo-400" />
    },
    { 
      name: "Заряжен", 
      elements: ["Electro", "Hydro"], 
      desc: "Наносит цепочку Электро-ударов. Множитель 1.2x. Статус сохраняется.", 
      color: "from-purple-500 to-blue-500",
      icon: <Zap className="w-5 h-5 text-blue-300" />
    },
    { 
      name: "Заморозка", 
      elements: ["Cryo", "Hydro"], 
      desc: "Сковывает врагов, снижая их скорость (SPD) на 10. Множитель 1.1x.", 
      color: "from-cyan-200 to-blue-400",
      icon: <Snowflake className="w-5 h-5 text-white" />
    },
    { 
      name: "Кристаллизация", 
      elements: ["Geo", "All"], 
      desc: "При взаимодействии Гео с любым элементом создается щит (100 HP).", 
      color: "from-amber-600 to-slate-400",
      icon: <Mountain className="w-5 h-5 text-amber-500" />
    },
    { 
      name: "Отражение", 
      elements: ["Pyro", "Electro"], 
      desc: "Создает зеркальный импульс (только для Инеффы). Сохраняет часть урона и возвращает его усиленным.", 
      color: "from-red-600 to-rose-400",
      icon: <Sparkles className="w-5 h-5 text-rose-300" />
    },
  ];

  const getElementIcon = (el: string) => {
    switch(el) {
      case 'Pyro': return <Flame className="w-4 h-4 text-red-500" />;
      case 'Hydro': return <Droplets className="w-4 h-4 text-blue-500" />;
      case 'Electro': return <Zap className="w-4 h-4 text-purple-500" />;
      case 'Dendro': return <Leaf className="w-4 h-4 text-emerald-500" />;
      case 'Cryo': return <Snowflake className="w-4 h-4 text-cyan-400" />;
      case 'Geo': return <Mountain className="w-4 h-4 text-amber-600" />;
      default: return <Sparkles className="w-4 h-4 text-white" />;
    }
  };

  type TierRole = 'mainDps' | 'subDps' | 'support';
  type TierTrend = 'up' | 'down' | 'new' | 'watch_down' | 'watch_up';
  interface TierEntry {
    id: string;
    note?: string;
    noteType?: 'expert' | 'partner' | 'green';
    trend?: TierTrend;
    secondaryTrend?: TierTrend;
  }

  const tierRoles: { id: TierRole; label: string; color: string; icon: React.ReactNode }[] = [
    { id: 'mainDps', label: 'Дамагеры', color: 'text-rose-300', icon: <Sword className="w-4 h-4" /> },
    { id: 'subDps', label: 'Саб-дамагеры', color: 'text-violet-300', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'support', label: 'Саппорты', color: 'text-amber-300', icon: <Shield className="w-4 h-4" /> },
  ];

  const tierList: Record<string, Record<TierRole, TierEntry[]>> = {
    T0: {
      mainDps: [
        { id: 'kairen' },
        { id: 'viper' },
        { id: 'kamikaze' },
      ],
      subDps: [
        { id: 'snezhana', note: 'Высокая апп.', noteType: 'green' },
        { id: 'liora', note: 'Эксперт (-1)', noteType: 'expert' },
        { id: 'zephyr', trend: 'watch_down' },
        { id: 'nereus', note: 'Флекс', noteType: 'green' },
        { id: 'miriel', note: 'CC', noteType: 'green', trend: 'new' },
      ],
      support: [
        { id: 'aveline', note: 'Флекс • Комфорт', noteType: 'green' },
        { id: 'alaric', trend: 'new' },
        { id: 'aurum', note: 'Комфорт', noteType: 'green', trend: 'watch_down' },
      ],
    },
    'T0.5': {
      mainDps: [
        { id: 'cyrus', note: 'Партнер (Маэстро)', noteType: 'partner', trend: 'up', secondaryTrend: 'watch_up' },
        { id: 'blaze', trend: 'up' },
        { id: 'gotka' },
        { id: 'ineffa', note: 'Партнер (Зефир)', noteType: 'partner', trend: 'down' },
        { id: 'kern', trend: 'watch_down' },
        { id: 'nereus', note: 'Флекс', noteType: 'green', trend: 'new' },
        { id: 'neuron' },
        { id: 'cmh', note: 'Партнер (Хофманнита)', noteType: 'partner', trend: 'up' },
      ],
      subDps: [
        { id: 'neuron' },
        { id: 'vairen' },
        { id: 'echo' },
        { id: 'hofmannita', trend: 'up' },
      ],
      support: [
        { id: 'volta', note: 'Комфорт', noteType: 'green' },
        { id: 'maestro', trend: 'watch_up' },
        { id: 'rix', trend: 'watch_down' },
      ],
    },
    T1: {
      mainDps: [
        { id: 'claymore', trend: 'down' },
        { id: 'fenris', trend: 'down' },
        { id: 'vairen', note: 'Партнер (Нереус)', noteType: 'partner' },
        { id: 'aelita', note: 'Партнер (Ива)', noteType: 'partner', trend: 'down' },
      ],
      subDps: [
        { id: 'krona', note: 'CC', noteType: 'green' },
        { id: 'farina', trend: 'watch_down' },
        { id: 'raven', trend: 'watch_down' },
      ],
      support: [
        { id: 'pulse', trend: 'watch_down' },
        { id: 'tide', note: 'Комфорт', noteType: 'green' },
        { id: 'farina', trend: 'watch_down' },
        { id: 'iva', trend: 'down' },
      ],
    },
    T2: {
      mainDps: [
        { id: 'renn', trend: 'down' },
        { id: 'selina', note: 'Партнер (Ашер)', noteType: 'partner', trend: 'down' },
        { id: 'selva', trend: 'down' },
      ],
      subDps: [{ id: 'glacier' }],
      support: [
        { id: 'gaia', note: 'Комфорт', noteType: 'green' },
        { id: 'aegis', note: 'Комфорт', noteType: 'green' },
        { id: 'moyan', note: 'Комфорт', noteType: 'green' },
        { id: 'asher', trend: 'down' },
      ],
    },
    T3: {
      mainDps: [
        { id: 'kopro', trend: 'down' },
        { id: 'spark', trend: 'down' },
        { id: 'nova', trend: 'down' },
      ],
      subDps: [{ id: 'volosatinya' }],
      support: [{ id: 'patch', note: 'Комфорт', noteType: 'green' }],
    },
  };

  const getTierInfo = (tier: string) => {
    switch(tier) {
      case 'T0': return { label: 'Вершина меты', desc: 'Исключительно сильны в своей роли.', color: 'bg-rose-600 text-white shadow-[0_0_25px_rgba(225,29,72,0.4)]' };
      case 'T0.5': return { label: 'Элитный уровень', desc: 'Очень сильные персонажи с высокой ценностью для отряда.', color: 'bg-orange-500 text-black' };
      case 'T1': return { label: 'Надёжный выбор', desc: 'Сильны в подходящих командах и ситуациях.', color: 'bg-indigo-500 text-white' };
      case 'T2': return { label: 'Ситуативные', desc: 'Раскрываются в отдельных командах и нишах.', color: 'bg-white/10 text-white/70' };
      case 'T3': return { label: 'Нишевые', desc: 'Требуют особых условий для эффективной игры.', color: 'bg-[#1a1a1a] text-white/40' };
      default: return { label: 'Неизвестно', desc: '', color: 'bg-[#1a1a1a] text-white' };
    }
  };

  const recommendedTeams: TeamComposition[] = [
    {
      name: "Экспресс-заморозка",
      description: "Ренн наносит основной урон, а Крона и Снежана поддерживают заморозку и ослабление противников. Авелин усиливает отряд и обеспечивает лечение.",
      members: ['renn', 'krona', 'snezhana', 'aveline'],
      tags: ["FREEZE", "CRYO", "BURST"]
    },
    {
      name: "Зеркальный разгон",
      description: "Инеффа ведёт отряд через реакцию Отражения. Хоффманнита и Зефир поддерживают синергию, а Лиора добавляет команде усиление и дополнительный урон.",
      members: ['ineffa', 'hofmannita', 'zephyr', 'liora'],
      tags: ["ELECTRO", "REFLECTION", "SYNERGY"]
    },
    {
      name: "Безмолвная метель",
      description: "Готка и Крона контролируют противников, Снежана усиливает ослабления, а Лиора поддерживает команду и добавляет дополнительный урон.",
      members: ['gotka', 'krona', 'snezhana', 'liora'],
      tags: ["CONTROL", "CRYO", "BURST"]
    },
    {
      name: "Прилив вечной зимы",
      description: "Кайрен и Нереус наносят основной урон, Снежана помогает ослаблять противников, а Лиора усиливает отряд.",
      members: ['kairen', 'nereus', 'snezhana', 'liora'],
      tags: ["HYDRO", "CRYO", "SYNERGY"]
    },
    {
      name: "Гадюка и прилив",
      description: "Гадюка и Вайрен формируют основу атакующего состава, а Лиора и Авелин обеспечивают усиление и поддержку команды.",
      members: ['viper', 'vairen', 'liora', 'aveline'],
      tags: ["DENDRO", "HYDRO", "SYNERGY"]
    },
    {
      name: "Цветение вечного моря",
      description: "Вайрен и Нереус сочетают Дендро и Гидро для атакующего ядра отряда. Лиора и Авелин дополняют команду усилением и поддержкой.",
      members: ['vairen', 'nereus', 'liora', 'aveline'],
      tags: ["BLOOM", "DENDRO", "HYDRO"]
    },
    {
      name: "ХАЙПовый БИТ в каноне",
      description: "Одна из самых простых команд в сборке в Перегрузку. Способна выдавать большой урон.",
      members: ['hofmannita', 'cmh', 'gotka', 'volta'],
      tags: ["ELECTRO", "PYRO", "OVERLOAD", "T0"]
    },
    {
      name: "ХАЙПовый БИТ в Отражении",
      description: "Певучее дуо Хофманниты и CMH, но уже при поддержке Зефира и Аурума, чтобы вызывать реакцию Отражения. В определенных условиях команда способа выдавать большой урон.",
      members: ['hofmannita', 'cmh', 'zephyr', 'aurum'],
      tags: ["ELECTRO", "PYRO", "REFLECTION", "T0"]
    },
    {
      name: "Дикая Охота и Цветущий Мрак",
      description: "Ультимативный Бутонизационный отряд. Вайрен генерирует и раскрывает Цветы мрака от реакций с Гидро, Фенрис обрушивает серии совместных звериных атак, Нереус активирует «Сад вечного моря» для непрерывных спавнов Морских цветов, а Авелин баффает урон и исцеляет отряд.",
      members: ['fenris', 'vairen', 'nereus', 'aveline'],
      tags: ["BLOOM", "DENDRO", "HYDRO", "T0", "BEAST"]
    },
    {
      name: "Великое Цветение Прилива",
      description: "Высокоскоростная Бутонизационная синергия. Вайрен поглощает Бутонизацию в Цветы мрака для запуска «Великого цветения», Нереус и Авелин создают непрерывный океанский прилив, а Эхо фантомно копирует атаки союзников и ускоряет отряд.",
      members: ['vairen', 'nereus', 'aveline', 'echo'],
      tags: ["BLOOM", "DENDRO", "HYDRO", "SPEED", "T0"]
    },
    {
      name: "Ледяной Прилив",
      description: "Ультимативный Freeze-отряд с двойным Крио и Гидро резонансом. Кайрен и Фарина сковывают врагов «Белым полем» и Снежной пылью, Авелин усиливает элементальный урон и заливает Лепестки, а Нереус раскрывает «Сад вечного моря», нанося непрерывный урон Морскими цветами от каждой атаки союзников.",
      members: ['kairen', 'aveline', 'nereus', 'farina'],
      tags: ["FREEZE", "HYDRO", "CRYO", "T0", "SYNERGY"]
    },
    {
      name: "Шёпот Морозной Флоры",
      description: "Синергия Дендро, Крио и Гидро. Ива активирует «Связь с флорой», срезая Дендро и Крио сопротивления врагов на 20-25% и генерируя Шипы, Аэлита разгоняет урон терниями, Фарина даёт постоянные Крио-срабатывания «Снежной пылью», а Авелин обеспечивает идеальный отхил и бафф команды.",
      members: ['aelita', 'iva', 'farina', 'aveline'],
      tags: ["BLOOM", "FREEZE", "DENDRO", "T0", "THORNS"]
    },
    {
      name: "Тектонический Прилив",
      description: "Мощнейший двойной Гео и Гидро резонанс. Мо Янь и Аурум дают колоссальную защиту и щиты, нивелируя самоурон Керна, Авелин и Нереус разгоняют максимальное HP отряда, а Керн под Перенапряжением обрушивает серии атак на 460% ЗАЩ, пока Нереус заливает поле непрерывным уроном от ХП.",
      members: ['kern', 'nereus', 'aveline', 'moyan'],
      tags: ["GEO", "HYDRO", "DEFENSE", "HP-SCALING", "T0"]
    },
    {
      name: "Абсолютный Холод",
      description: "Сильнейшая Freeze-команда. Кайрен наносит разрушительный АоЕ-урон и генерирует осколки за каждого замороженного врага, пока Авелин баффает команду и мгновенно активирует лепестки прилива.",
      members: ['kairen', 'aveline', 'glacier', 'snezhana'],
      tags: ["FREEZE", "CRYO", "AOE", "T0"]
    },
    {
      name: "Снежный Покров",
      description: "Смертоносная синергия Заморозки и Переохлаждения. Снежана снижает защиту противников на 50% и накладывает «Переохлаждение», Фарина баффает реакции «Белым полем» и наносит постоянный урон «Снежной пылью», а Кайрен и Авелин непрерывно замораживают врагов и активируют лепестки прилива.",
      members: ['kairen', 'aveline', 'farina', 'snezhana'],
      tags: ["FREEZE", "CRYO", "OVERCOOL", "SYNERGY", "T0"]
    },

    {
      name: "Танец Океана",
      description: "Команда, играющая от непрерывных реакций с Гидро. Авелин выступает идеальным саппортом, создавая Лепестки Прилива при любой элементальной атаке союзников.",
      members: ['ineffa', 'aveline', 'nova', 'blaze'],
      tags: ["VAPE", "HYDRO", "REACTION", "T0"]
    },
    {
      name: "Биоэлектрическая Цепь",
      description: "Ультимативный энергосустейн от Вольты. Вольта закрывает команду «Проводящим контуром», преобразуя любой урон в исцеление и щиты, пока Зефир и Маэстро разгоняют шкалу ходов и сокрушают врагов.",
      members: ['volta', 'zephyr', 'maestro', 'pulse'],
      tags: ["SUSTAIN", "ELECTRO", "VOLTAGE", "T0"]
    },
    {
      name: "Идеальное Отражение",
      description: "Ультимативная сборка для максимизации Отражения. Зефир и Аурум разгоняют урон реакции и дают колоссальный бафф, Рикс лечит и ускоряет, а Инеффа стирает врагов с лица земли.",
      members: ['ineffa', 'zephyr', 'aurum', 'rix'],
      tags: ["REFLECTION", "META", "SYNERGY"]
    },
    {
      name: "Симфония Грома",
      description: "Маэстро управляет полем боя, стягивая врагов и накладывая контроль, пока Зефир и Рейвен наносят сокрушительный АоЕ-урон.",
      members: ['maestro', 'zephyr', 'raven', 'pulse'],
      tags: ["AOE", "ELECTRO", "CONTROL"]
    },
    {
      name: "Разбитое Зеркало",
      description: "Сборка вокруг Инеффы и реакции Отражения. Нейрон или Сельва дают Электро статус, а Инеффа разносит всё своими зеркалами, стакая колоссальный урон.",
      members: ['ineffa', 'neuron', 'selva', 'moyan'],
      tags: ["REFLECTION", "PYRO", "BURST"]
    },
    {
      name: "Пламя Погибели",
      description: "Синергия Селины и Ашера. Ашер заливает стаки и контролирует HP, позволяя Селине наносить запредельный урон.",
      members: ['selina', 'asher', 'moyan', 'neuron'],
      tags: ["SYNERGY", "PYRO", "POWER-CREEP"]
    },
    {
      name: "Электро-Резонанс",
      description: "Команда сфокусирована на Электро реакциях и баффах от Нейрона. Идеально для быстрой зачистки.",
      members: ['selva', 'neuron', 'echo', 'moyan'],
      tags: ["META", "BURST", "ELECTRO"]
    },
    {
      name: "Дендро-Бутонизация",
      description: "Аэлита накладывает метки, Сельва триггерит реакции. Команда с огромным AoE уроном.",
      members: ['aelita', 'echo', 'selva', 'moyan'],
      tags: ["REACTIONS", "AOE", "DENDRO"]
    },
    {
      name: "Пиро-Синхронизация",
      description: "Селина обеспечивает выживаемость и урон, в то время как другие персонажи помогают накладывать статусы.",
      members: ['selina', 'neuron', 'blaze', 'moyan'],
      tags: ["STABLE", "PYRO", "SHIELD"]
    },
    {
       name: "Морозная Тюрьма",
       description: "Манипуляция шкалой ходов (ATB) и заморозка врагов. Противник просто не успевает ходить.",
       members: ['krona', 'tide', 'glacier', 'moyan'],
       tags: ["CONTROL", "CRYO", "ATB"]
    },
    {
       name: "Криогенное Переохлаждение",
       description: "Ультимативный контроль и снижение защиты. Снежана накладывает стаки «Переохлаждения», урезая DEF врагов на 50% и увеличивая входящий урон на 60%. Крона и Глетчер замораживают противников под действием «Критического переохлаждения», а Моян обеспечивает непрерывное исцеление.",
       members: ['snezhana', 'krona', 'glacier', 'moyan'],
       tags: ["CRYO", "OVERCOOL", "FREEZE", "T1"]
    },
    {
      name: "Дуэльный Клуб",
      description: "Команда полностью посвящена усилению Сайруса. Моян дает защиту, Эгида баффает выживаемость, Нова помогает пробивать мелких врагов.",
      members: ['cyrus', 'nova', 'moyan', 'aegis'],
      tags: ["SINGLE-TARGET", "PHYSICAL", "EXECUTE"]
    },
    {
      name: "Идеальная Изоляция",
      description: "Синергия Рейвена и Сайруса. Сайрус вешает метку дуэли на главного босса, благодаря чему АоЕ Рейвена гарантированно не бьёт босса, но наносит умноженный урон по всей мелюзге, моментально расчищая поле.",
      members: ['cyrus', 'raven', 'tide', 'pulse'],
      tags: ["SMART-AOE", "ELECTRO", "SINGLE-TARGET"]
    },
    {
      name: "Стеклянная Пушка",
      description: "Максимальный физический урон. Требует аккуратной игры и постоянного подхилла/щитов.",
      members: ['kamikaze', 'patch', 'moyan', 'krona'],
      tags: ["HIGH-RISK", "PHYSICAL", "BOSS-KILLER"]
    },
    {
      name: "Ярость Новы",
      description: "Сборка вокруг Новы. Моян лечит последствия ее навыков, а Эгида дает щиты, чтобы она не погибла при низком HP.",
      members: ['nova', 'moyan', 'aegis', 'patch'],
      tags: ["BERSERK", "PHYSICAL", "SURVIVAL"]
    },
    {
      name: "Дикий Дуэт",
      description: "Фенрис и его зверь доминируют на поле, продлевая статусы. Идеально сочетается с Пиро/Электро саппортами.",
      members: ['fenris', 'selva', 'blaze', 'moyan'],
      tags: ["COMPANION", "DENDRO", "EXTEND"]
    },
    {
      name: "Таяние Белого Поля",
      description: "Отряд на реакции Таяние (Melt). «Снежная пыль» Фарины срабатывает на каждый удар союзника, стабильно подготавливая врагов к мощнейшим Пиро-атакам Селины и Блейза под бонусом реакций от «Белого поля».",
      members: ['selina', 'farina', 'blaze', 'moyan'],
      tags: ["MELT", "CRYO", "PYRO", "BURST"]
    },
    {
      name: "Минный Перехват",
      description: "Команда абсолютного контроля через ловушки Минёра. Минёр полностью отменяет смертоносные ультимейты боссов ловушками, пока Вольта и Зефир защищают и ускоряют команду.",
      members: ['claymore', 'volta', 'zephyr', 'moyan'],
      tags: ["INTERCEPT", "TRAP", "BOSS-COUNTER", "T1"]
    },
    {
      name: "Театр Безмолвия",
      description: "Контроль и колоссальный Пиро взрыв. Готка глушит навыки противников марионетками, Ашер снижает сопротивление и баффает, а Селина добивает уцелевших.",
      members: ['gotka', 'asher', 'selina', 'moyan'],
      tags: ["MUTE", "PYRO", "BURST", "CONTROL"]
    }
  ];

  const getElementColor = (charId: string) => {
    // This is a bit redundant but helps with custom styling inside the component
    const char = charId.toLowerCase();
    if (char === 'renn') return 'text-amber-300 border-amber-400/40 bg-amber-500/10';
    if (['selva', 'neuron', 'spark', 'pulse', 'raven', 'volta', 'zephyr', 'maestro', 'rix'].includes(char)) return 'text-purple-400 border-purple-500/20 bg-purple-500/5';
    if (['moyan', 'claymore', 'aegis', 'aurum', 'kern', 'alaric'].includes(char)) return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    if (['gotka', 'selina', 'blaze', 'ineffa', 'kamikaze', 'cmh'].includes(char)) return 'text-red-400 border-red-500/20 bg-red-500/5';
    if (['krona', 'glacier', 'snezhana', 'farina', 'kairen', 'miriel'].includes(char)) return 'text-cyan-300 border-cyan-500/20 bg-cyan-500/5';
    if (['aveline', 'tide', 'volosatinya', 'nereus', 'liora'].includes(char)) return 'text-blue-400 border-blue-500/20 bg-blue-500/5';
    if (['aelita', 'kopro', 'fenris', 'iva', 'vairen', 'gaia'].includes(char)) return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
    return 'text-white border-white/10 bg-white/5';
  };

  return (
    <div 
      className="fixed inset-0 z-[100] bg-[#0a0a0a] flex flex-col font-sans text-white overflow-hidden"
    >
      {/* Background decor */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.15)_0%,transparent_70%)]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] scale-150 rotate-90" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-6 border-b border-white/5 bg-[#111111]/50 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter italic">Гайд по Мете</h1>
            <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest leading-none">Meta Strategy & Team Building</p>
          </div>
        </div>

        <div className="flex bg-[#1a1a1a]/50 rounded-3xl p-1 gap-1">
          {(['TIER_LIST', 'TEAMS', 'REACTIONS'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 sm:px-6 py-2 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all",
                activeTab === tab ? "bg-indigo-500 text-white shadow-lg" : "text-white/50 hover:text-white"
              )}
            >
              {tab === 'TIER_LIST' ? 'Тир-лист' : tab === 'TEAMS' ? 'Отряды' : 'Элементы'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 relative z-10 scrollbar-hide">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <AnimatePresence mode="wait">
            {activeTab === 'TIER_LIST' ? (
              <motion.div 
                key="tier"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12 pb-20"
              >
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-white/10 bg-[#11131a]/75 px-4 py-3 text-[9px] font-black uppercase tracking-wider">
                  <span className="text-white/40">Пометки:</span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <span className="rounded bg-emerald-500 px-1 py-0.5 text-[8px] leading-none text-slate-950">▲</span>
                    Поднялся
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-300">
                    <span className="rounded bg-rose-500 px-1 py-0.5 text-[8px] leading-none text-white">▼</span>
                    Опустился
                  </span>
                  <span className="inline-flex items-center gap-1 text-cyan-300">
                    <span className="rounded bg-cyan-400 px-1 py-0.5 text-[8px] leading-none text-slate-950">NEW</span>
                    Новый
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-300">
                    <span className="inline-flex items-center justify-center rounded bg-rose-500 px-1 py-0.5 text-[8px] leading-none text-white">
                      <Eye className="w-2.5 h-2.5" strokeWidth={2.5} />
                    </span>
                    Под присмотром (упадет)
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <span className="inline-flex items-center justify-center rounded bg-emerald-500 px-1 py-0.5 text-[8px] leading-none text-slate-950">
                      <Eye className="w-2.5 h-2.5" strokeWidth={2.5} />
                    </span>
                    Под присмотром (поднимется)
                  </span>
                  <span className="text-white/20">•</span>
                  <span className="text-orange-300">Эксперт — требовательный стиль игры</span>
                  <span className="text-rose-300">Партнёр — важная синергия</span>
                  <span className="text-emerald-300">Флекс • комфорт • контроль • аппликация</span>
                </div>
                {Object.keys(tierList).map((tier) => {
                  const info = getTierInfo(tier);
                  return (
                    <div key={tier} className="space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-l-4 border-indigo-500 pl-4">
                        <div className={cn(
                          "w-16 h-10 sm:w-20 sm:h-12 rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-black italic shrink-0",
                          info.color
                        )}>
                          {tier}
                        </div>
                        <div>
                          <h2 className="text-xl font-black uppercase tracking-tight leading-none mb-1">
                            {info.label}
                          </h2>
                          <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">
                            {info.desc}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
                        {tierRoles.map(role => (
                          <section
                            key={`${tier}-${role.id}`}
                            className="min-w-0 rounded-2xl border border-white/10 bg-[#11131a]/75 p-3 sm:p-4"
                          >
                            <h3 className={cn(
                              "mb-3 flex items-center gap-2 border-b border-white/10 pb-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.16em]",
                              role.color
                            )}>
                              {role.icon}
                              {role.label}
                            </h3>
                            {tierList[tier][role.id].length > 0 ? (
                              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-x-2 gap-y-4">
                                {tierList[tier][role.id].map((entry) => {
                                  const noteColor = entry.noteType === 'expert'
                                    ? 'text-orange-300'
                                    : entry.noteType === 'partner'
                                      ? 'text-rose-300'
                                      : 'text-emerald-300';
                                  return (
                                    <motion.div
                                      key={`${tier}-${role.id}-${entry.id}`}
                                      whileHover={{ y: -3, scale: 1.04 }}
                                      className="group flex min-w-0 flex-col items-center text-center"
                                    >
                                      <div className={cn(
                                        "relative aspect-square w-full max-w-[88px] overflow-hidden rounded-xl border-2 bg-[#111] shadow-lg transition-all duration-300 group-hover:shadow-xl",
                                        getElementColor(entry.id)
                                      )}>
                                        {(entry.trend || entry.secondaryTrend) && (
                                          <div className="absolute top-1 left-1 z-10 flex items-center gap-0.5">
                                            {[entry.trend, entry.secondaryTrend].filter((t): t is TierTrend => Boolean(t)).map((trendVal, tIdx) => (
                                              <div
                                                key={`${trendVal}-${tIdx}`}
                                                title={
                                                  trendVal === 'up'
                                                    ? 'Поднялся в тире'
                                                    : trendVal === 'down'
                                                      ? 'Опустился в тире'
                                                      : trendVal === 'new'
                                                        ? 'Новый персонаж'
                                                        : trendVal === 'watch_down'
                                                          ? 'Под присмотром (может упасть вниз)'
                                                          : 'Под присмотром (может подняться)'
                                                }
                                                className={cn(
                                                  "inline-flex items-center justify-center rounded px-1 py-0.5 text-[8px] font-black uppercase leading-none shadow-md",
                                                  trendVal === 'up' || trendVal === 'watch_up'
                                                    ? "bg-emerald-500 text-slate-950"
                                                    : trendVal === 'down' || trendVal === 'watch_down'
                                                      ? "bg-rose-500 text-white"
                                                      : "bg-cyan-400 text-slate-950"
                                                )}
                                              >
                                                {trendVal === 'up'
                                                  ? '▲'
                                                  : trendVal === 'down'
                                                    ? '▼'
                                                    : trendVal === 'new'
                                                      ? 'NEW'
                                                      : <Eye className="w-2.5 h-2.5" strokeWidth={2.5} />}
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                        {getCharSplash(entry.id) ? (
                                          <img
                                            src={getCharSplash(entry.id) || ''}
                                            alt={characterBlueprints[entry.id] ? characterBlueprints[entry.id]("", 1, 0).name : entry.id}
                                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
                                            referrerPolicy="no-referrer"
                                          />
                                        ) : (
                                          <span className="flex h-full w-full items-center justify-center text-xs font-bold uppercase text-white/80">
                                            {getCharEmoji(entry.id)}
                                          </span>
                                        )}
                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-1 pb-1 pt-4">
                                          <div className="truncate text-[8px] sm:text-[9px] font-black uppercase tracking-tight text-white drop-shadow">
                                            {characterBlueprints[entry.id] ? characterBlueprints[entry.id]("", 1, 0).name : entry.id}
                                          </div>
                                        </div>
                                      </div>
                                      {entry.note ? (
                                        <div className={cn(
                                          "mt-1.5 w-full text-[8px] sm:text-[9px] font-black uppercase leading-tight tracking-wide",
                                          noteColor
                                        )}>
                                          {entry.note}
                                        </div>
                                      ) : (
                                        <div className="mt-1.5 h-[1em]" />
                                      )}
                                    </motion.div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="flex min-h-20 items-center justify-center rounded-xl border border-dashed border-white/10 text-[9px] font-bold uppercase tracking-widest text-white/20">
                                —
                              </div>
                            )}
                          </section>
                        ))}
                      </div>
                    </div>
                  );
                })}

                <div className="p-8 bg-indigo-500/10 border border-indigo-500/20 rounded-[40px] flex flex-col md:flex-row items-center gap-8">
                   <div className="w-20 h-20 rounded-full bg-indigo-500/20 flex items-center justify-center text-3xl shrink-0">
                      <Sparkles className="w-10 h-10 text-indigo-400" />
                   </div>
                   <div className="space-y-2">
                     <h3 className="text-xl font-black uppercase italic">Совет от ветеранов</h3>
                     <p className="text-white/50 text-sm leading-relaxed italic">
                       "Не забывайте, что сила персонажа зависит от его синергии с другими. Даже персонаж B-тира может стать богом в правильной пачке с правильными артефактами. Всегда ищите баланс между уроном и выживаемостью."
                     </p>
                   </div>
                </div>
              </motion.div>
            ) : activeTab === 'TEAMS' ? (
              <motion.div 
                key="teams"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {recommendedTeams.map((team, idx) => (
                  <motion.div 
                    key={team.name}
                    initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group bg-[#111111]/50 border border-white/5 rounded-[40px] p-8 space-y-6 hover:bg-[#111111] transition-colors relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full" />
                    
                    <div className="space-y-2 relative z-10">
                      <div className="flex gap-2">
                        {team.tags.map(tag => (
                          <span key={tag} className="text-[8px] font-black tracking-widest px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded-full">{tag}</span>
                        ))}
                      </div>
                      <h3 className="text-2xl font-black uppercase tracking-tight">{team.name}</h3>
                      <p className="text-white/50 text-xs leading-relaxed line-clamp-2">{team.description}</p>
                    </div>

                    <div className="grid grid-cols-4 gap-3 relative z-10">
                      {team.members.map((memberId) => (
                        <div key={memberId} className="flex flex-col items-center gap-2">
                           <div className={cn(
                             "w-full aspect-square rounded-3xl flex items-center justify-center overflow-hidden border-2 relative group/card shadow-md bg-[#111111]",
                             getElementColor(memberId)
                           )}>
                             {getCharSplash(memberId) ? (
                               <img 
                                 src={getCharSplash(memberId) || ''} 
                                 alt={memberId} 
                                 className="w-full h-full object-cover object-top group-hover/card:scale-110 transition-transform duration-300"
                                 referrerPolicy="no-referrer"
                               />
                             ) : (
                               <span className="text-xs font-bold uppercase text-white/80">{memberId.slice(0, 2)}</span>
                             )}
                           </div>
                           <div className="text-[8px] font-black uppercase text-white/30 truncate w-full text-center">
                             {characterBlueprints[memberId] ? characterBlueprints[memberId]("", 1, 0).name : memberId}
                           </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-white/5 flex justify-between items-center relative z-10">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                           <span className="text-[8px] text-white/20 font-black uppercase">Уровень сложности</span>
                           <div className="flex gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className={cn("w-1.5 h-1.5 rounded-full", i <= (idx === 4 ? 5 : idx === 3 ? 4 : 3) ? "bg-indigo-500" : "bg-[#1a1a1a]")} />
                              ))}
                           </div>
                        </div>
                      </div>
                      <button className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1 group/btn">
                        Собрать <ChevronRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div 
                key="reactions"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-8 pb-20"
              >
                <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
                   <h2 className="text-3xl font-black uppercase italic tracking-tight">Элементальные Реакции</h2>
                   <p className="text-white/50 text-sm font-medium">Комбинируйте стихии для получения мощных эффектов. Правильное наложение статусов — ключ к победе в сложных сражениях.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {reactions.map((rxn, idx) => (
                    <motion.div 
                      key={rxn.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="relative overflow-hidden bg-[#111111]/40 border border-white/5 rounded-3xl p-6 group hover:border-white/10 transition-all hover:bg-[#111111]/60"
                    >
                      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${rxn.color} opacity-5 blur-3xl group-hover:opacity-10 transition-opacity`} />
                      
                      <div className="flex items-start justify-between mb-4">
                        <div className="p-3 bg-white/5 rounded-3xl border border-white/5 shadow-xl">
                          {rxn.icon}
                        </div>
                        <div className="flex gap-1">
                          {rxn.elements.map(el => (
                            <div key={el} className="p-1 bg-black/40 rounded-xl border border-white/10" title={el}>
                              {getElementIcon(el)}
                            </div>
                          ))}
                        </div>
                      </div>

                      <h3 className="text-xl font-black uppercase tracking-tight mb-2 text-white/90">{rxn.name}</h3>
                      <p className="text-white/50 text-xs leading-relaxed font-medium">{rxn.desc}</p>

                      <div className="mt-6 flex items-center justify-between pt-4 border-t border-white/5">
                        <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">{rxn.elements.join(" + ")}</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="bg-[#111111]/80 border border-white/10 p-8 rounded-[40px] border-dashed">
                  <h4 className="text-lg font-black uppercase italic mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5 text-indigo-400" /> Как это работает?
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-sm text-white/50 font-medium">
                    <div className="space-y-4">
                      <p>1. Первый элемент накладывает <span className="text-indigo-400 font-bold uppercase tracking-tighter">Ауру</span> на врага.</p>
                      <p>2. Второй элемент вызывает <span className="text-amber-400 font-bold uppercase tracking-tighter">Реакцию</span>.</p>
                    </div>
                    <div className="space-y-4">
                      <p>3. <span className="text-cyan-400 font-bold">Гео</span> и <span className="text-white/80 font-bold">Физический</span> урон обычно поглощают ауру или не реагируют с ней (кроме Кристаллизации).</p>
                      <p>4. Порядок наложения часто влияет на множитель и длительность статуса.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
};
