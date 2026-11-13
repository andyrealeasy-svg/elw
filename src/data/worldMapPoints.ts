export type WorldDimensionId = 'different_dimension' | 'eidolia';

export interface WorldMapLocation {
  id: string;
  dimensionId: WorldDimensionId;
  chapterId: string;
  storyStageId: string;
  storyRange: string;
  requiresStageId?: string;
  name: string;
  description: string;
  element: 'Pyro' | 'Cryo' | 'Electro' | 'Dendro' | 'Geo' | 'Hydro';
  elementColor: string;
  bgGradient: string;
  glowColor: string;
  coords: { x: number; y: number };
  chest: { id: string; name: string; cost: number; gems: number; gold: number; condition: string };
  anomaly: {
    id: string;
    name: string;
    level: number;
    disorder: string;
    reward: { gems: number; gold: number; exp: number };
    enemies: string[];
    enemyIcons: string[];
  };
}

interface LocationConfig {
  id: string;
  stage: number;
  name: string;
  description: string;
  element: WorldMapLocation['element'];
  elementColor: string;
  bgGradient: string;
  glowColor: string;
  disorder: string;
  enemies: string[];
  enemyIcons: string[];
}

const firstDimension: LocationConfig[] = [
  { id: 'road', stage: 8, name: 'Тропа за гранью', description: 'Дорога, лесная поляна и первая граница, за которой мир начинает давать сбои.', element: 'Geo', elementColor: 'text-amber-300 border-amber-500/30 bg-amber-950/10', bgGradient: 'from-amber-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-amber-400/20', disorder: 'Искажения чередуют усиление физических и элементальных атак.', enemies: ['gaia', 'blaze'], enemyIcons: ['🌳', '🔥'] },
  { id: 'station', stage: 16, name: 'Старая станция', description: 'Заброшенная станция и дом, хранящий следы людей, которых будто никогда не было.', element: 'Electro', elementColor: 'text-indigo-300 border-indigo-500/30 bg-indigo-950/10', bgGradient: 'from-indigo-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-indigo-400/20', disorder: 'Электрические разряды ускоряют чередование ходов.', enemies: ['neuron', 'spark'], enemyIcons: ['🧠', '🔌'] },
  { id: 'ashers-trial', stage: 27, name: 'Испытание Ашера', description: 'Лабиринт следов и воспоминаний приводит к испытанию и первой точке невозврата.', element: 'Pyro', elementColor: 'text-red-300 border-red-500/30 bg-red-950/10', bgGradient: 'from-red-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-red-400/20', disorder: 'Пиро-атаки усиливаются, когда противник теряет защиту.', enemies: ['asher', 'viper'], enemyIcons: ['⚒️', '🐍'] },
  { id: 'forgotten-garden', stage: 35, name: 'Сад без прошлого', description: 'Сад и его жители пытаются удержать память о тех, кого мир стирает.', element: 'Dendro', elementColor: 'text-emerald-300 border-emerald-500/30 bg-emerald-950/10', bgGradient: 'from-emerald-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-emerald-400/20', disorder: 'Реакции Дендро периодически восстанавливают здоровье отряда.', enemies: ['selva', 'aelita'], enemyIcons: ['⚡', '🍃'] },
  { id: 'nameless-shrine', stage: 43, name: 'Святилище без имени', description: 'У святилища появляются первые следы чужой памяти и несовместимой истории.', element: 'Cryo', elementColor: 'text-cyan-300 border-cyan-500/30 bg-cyan-950/10', bgGradient: 'from-cyan-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-cyan-400/20', disorder: 'Крио-атаки замедляют противников, а реакции усиливают контроль.', enemies: ['kairen', 'glacier'], enemyIcons: ['❄️', '🏔️'] },
  { id: 'memory-border', stage: 55, name: 'Граница воспоминаний', description: 'За границей начинают звучать голоса прошлого, а привычная реальность трескается.', element: 'Geo', elementColor: 'text-amber-300 border-amber-500/30 bg-amber-950/10', bgGradient: 'from-amber-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-amber-400/20', disorder: 'Смена версий мира открывает короткие окна усиленного урона.', enemies: ['neuron', 'asher'], enemyIcons: ['🧠', '⚒️'] },
  { id: 'tide-garden', stage: 63, name: 'Сад прилива и камня', description: 'Течение без реки приводит к саду прилива и камню, удерживающему путь.', element: 'Hydro' as WorldMapLocation['element'], elementColor: 'text-blue-300 border-blue-500/30 bg-blue-950/10', bgGradient: 'from-blue-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-blue-400/20', disorder: 'Гидро-атаки создают приливные импульсы, наносящие дополнительный урон.', enemies: ['nereus', 'kern'], enemyIcons: ['🪸', '⛏️'] },
  { id: 'far-side', stage: 78, name: 'Комната по ту сторону', description: 'За местом, которого нет, герои находят комнату и новую сторону разлома.', element: 'Dendro', elementColor: 'text-emerald-300 border-emerald-500/30 bg-emerald-950/10', bgGradient: 'from-emerald-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-emerald-400/20', disorder: 'Искажённое поле усиливает реакции и меняет темп боя.', enemies: ['viper', 'selva'], enemyIcons: ['🐍', '⚡'] },
  { id: 'archive', stage: 86, name: 'Архив забытых', description: 'Архив хранит страницы прошлого, забытые имена и разорванные нити.', element: 'Electro', elementColor: 'text-purple-300 border-purple-500/30 bg-purple-950/10', bgGradient: 'from-purple-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-purple-400/20', disorder: 'Архивные отголоски оставляют после себя уязвимые окна.', enemies: ['neuron', 'raven'], enemyIcons: ['🧠', '🔪'] },
  { id: 'glass-core', stage: 100, name: 'Стеклянный зал и ядро', description: 'Последние загадки ведут через Стеклянный зал к ядру аномалии.', element: 'Electro', elementColor: 'text-violet-300 border-violet-500/30 bg-violet-950/10', bgGradient: 'from-violet-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-violet-400/20', disorder: 'Аномалия чередует отражения и усиливает финальные волны противников.', enemies: ['raven', 'neuron', 'gaia'], enemyIcons: ['🔪', '🧠', '🌳'] },
  { id: 'new-page', stage: 102, name: 'Новая страница', description: 'После шторма мир получает шанс начать новую главу.', element: 'Geo', elementColor: 'text-amber-300 border-amber-500/30 bg-amber-950/10', bgGradient: 'from-amber-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-amber-400/20', disorder: 'Осколки старого мира испытывают отряд последним резонансом.', enemies: ['aegis', 'asher'], enemyIcons: ['🛡️', '⚒️'] }
];

const eidolia: LocationConfig[] = [
  { id: 'city-approach', stage: 3, name: 'Вход в Эйдолию', description: 'Возвышенность, меняющиеся улицы и первые шаги по городу, которого нет на привычных картах.', element: 'Hydro', elementColor: 'text-blue-300 border-blue-500/30 bg-blue-950/10', bgGradient: 'from-blue-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-blue-400/20', disorder: 'Городская мелодия меняет ритм боя и чередование ходов.', enemies: ['viper', 'nereus'], enemyIcons: ['🐍', '🪸'] },
  { id: 'bell-square', stage: 5, name: 'Площадь и немой колокол', description: 'Центральная площадь хранит несовпадающие воспоминания и колокольню без звука.', element: 'Geo', elementColor: 'text-amber-300 border-amber-500/30 bg-amber-950/10', bgGradient: 'from-amber-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-amber-400/20', disorder: 'Беззвучный звон на короткое время меняет порядок ходов.', enemies: ['krona', 'snezhana'], enemyIcons: ['❄️', '❄️'] },
  { id: 'post-office', stage: 10, name: 'Почтовый квартал', description: 'Почтовая служба, старое отделение и дом №17 связывают пропавших адресатов.', element: 'Pyro', elementColor: 'text-red-300 border-red-500/30 bg-red-950/10', bgGradient: 'from-red-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-red-400/20', disorder: 'Бумажные отголоски собираются в волны, когда их атакуют.', enemies: ['claymore', 'neuron'], enemyIcons: ['🧨', '🧠'] },
  { id: 'changing-lanes', stage: 13, name: 'Переулки Эйдолии', description: 'Следы выводят в неизвестный переулок, а вечер на площади начинает повторяться.', element: 'Electro', elementColor: 'text-indigo-300 border-indigo-500/30 bg-indigo-950/10', bgGradient: 'from-indigo-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-indigo-400/20', disorder: 'Повторяющийся ритм ускоряет противников, но усиливает контратаки.', enemies: ['selva', 'raven'], enemyIcons: ['⚡', '🔪'] },
  { id: 'sealed-archive', stage: 15, name: 'Архивная печать', description: 'В почтовом архиве обнаруживается печать, подтверждающая принятие неизвестного отправления.', element: 'Geo', elementColor: 'text-violet-300 border-violet-500/30 bg-violet-950/10', bgGradient: 'from-violet-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-violet-400/20', disorder: 'Печать поглощает часть импульсов противника и возвращает их уроном.', enemies: ['neuron', 'asher'], enemyIcons: ['🧠', '⚒️'] },
  { id: 'ghost-house', stage: 17, name: 'Дом после заката', description: 'Дом появляется в сумерках и исчезает вместе с противоречивыми воспоминаниями о его жильцах.', element: 'Dendro', elementColor: 'text-emerald-300 border-emerald-500/30 bg-emerald-950/10', bgGradient: 'from-emerald-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-emerald-400/20', disorder: 'Иллюзорные цели появляются между волнами противников.', enemies: ['viper', 'gaia'], enemyIcons: ['🐍', '🌳'] },
  { id: 'absent-archive', stage: 20, name: 'Архив отсутствующих', description: 'Записи о несуществовавших людях и окна, открывающие разные версии города.', element: 'Cryo', elementColor: 'text-cyan-300 border-cyan-500/30 bg-cyan-950/10', bgGradient: 'from-cyan-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-cyan-400/20', disorder: 'Несовместимые версии города чередуют уязвимости противников.', enemies: ['gotka', 'ineffa'], enemyIcons: ['🔮', '🪞'] },
  { id: 'white-district', stage: 23, name: 'Белый квартал', description: 'За старым мостом находится белое здание с залом тишины и каталогом невозможного.', element: 'Cryo', elementColor: 'text-cyan-300 border-cyan-500/30 bg-cyan-950/10', bgGradient: 'from-cyan-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-cyan-400/20', disorder: 'Тишина подавляет действия на поле, пока не разрушены стражи.', enemies: ['glacier', 'krona'], enemyIcons: ['🏔️', '❄️'] },
  { id: 'unlisted-hall', stage: 25, name: 'Зал вне плана', description: 'Невидимая лестница приводит в зал нескольких версий Эйдолии и к письму Весперис.', element: 'Geo', elementColor: 'text-amber-300 border-amber-500/30 bg-amber-950/10', bgGradient: 'from-amber-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-amber-400/20', disorder: 'Отражённые линии перестраиваются после каждого хода.', enemies: ['neuron', 'nereus'], enemyIcons: ['🧠', '🪸'] },
  { id: 'vesperis-gallery', stage: 30, name: 'Галерея Весперис', description: 'Портреты без лиц, письмо без отправителя и взгляд, который замечает героев.', element: 'Electro', elementColor: 'text-violet-300 border-violet-500/30 bg-violet-950/10', bgGradient: 'from-violet-950/40 via-[#111111]/50 to-[#0a0a0a]/80', glowColor: 'shadow-violet-400/20', disorder: 'Отголосок Весперис испытывает отряд чередой отражённых атак.', enemies: ['gotka', 'ineffa'], enemyIcons: ['🔮', '🪞'] }
];

const buildLocations = (
  dimensionId: WorldDimensionId,
  chapterId: string,
  configs: LocationConfig[]
): WorldMapLocation[] => configs.map((location, index) => {
  const stageId = `s${chapterId === 'chap1' ? 1 : 2}_${location.stage}`;
  const previous = configs[index - 1];
  const coordinates = dimensionId === 'different_dimension'
    ? [[12, 24], [31, 16], [53, 26], [78, 17], [86, 43], [67, 52], [46, 42], [25, 55], [13, 76], [43, 79], [76, 77]]
    : [[13, 25], [33, 15], [55, 24], [80, 17], [86, 42], [68, 53], [48, 42], [28, 57], [15, 77], [50, 79]];

  return {
    ...location,
    id: `${dimensionId}_${location.id}`,
    dimensionId,
    chapterId,
    storyStageId: stageId,
    storyRange: `Действия ${previous ? previous.stage + 1 : 1}–${location.stage}`,
    requiresStageId: previous ? `s${chapterId === 'chap1' ? 1 : 2}_${previous.stage}` : undefined,
    coords: { x: coordinates[index][0], y: coordinates[index][1] },
    chest: {
      id: `chest_${dimensionId}_${location.id}`,
      name: `Тайник: ${location.name}`,
      cost: 0,
      gems: 15,
      gold: 2000,
      condition: 'Можно открыть один раз'
    },
    anomaly: {
      id: `anomaly_${dimensionId}_${location.id}`,
      name: `Аномалия: ${location.name}`,
      level: Math.min(100, 8 + index * 5 + (chapterId === 'chap2' ? 8 : 0)),
      disorder: location.disorder,
      reward: { gems: 20, gold: 3000, exp: 400 },
      enemies: location.enemies,
      enemyIcons: location.enemyIcons
    }
  };
});

export const STORY_MAP_LOCATIONS: WorldMapLocation[] = [
  ...buildLocations('different_dimension', 'chap1', firstDimension),
  ...buildLocations('eidolia', 'chap2', eidolia)
];
