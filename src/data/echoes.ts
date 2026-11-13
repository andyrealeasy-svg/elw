import { EchoTemplate } from '../types';

const createPatternArt = (colors: [string, string, string], symbol: string): string => {
  const [background, primary, accent] = colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${background}"/><stop offset="1" stop-color="#090b18"/></linearGradient><radialGradient id="glow"><stop stop-color="${accent}" stop-opacity=".48"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient><pattern id="grid" width="72" height="72" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M36 0 72 36 36 72 0 36Z" fill="none" stroke="${primary}" stroke-opacity=".24" stroke-width="2"/><circle cx="36" cy="36" r="4" fill="${accent}" fill-opacity=".72"/></pattern></defs><rect width="600" height="800" fill="url(#bg)"/><circle cx="300" cy="360" r="300" fill="url(#glow)"/><rect width="600" height="800" fill="url(#grid)"/><path d="M300 120 480 400 300 680 120 400Z" fill="none" stroke="${accent}" stroke-opacity=".72" stroke-width="5"/><path d="M300 190 420 400 300 610 180 400Z" fill="none" stroke="${primary}" stroke-opacity=".7" stroke-width="3"/><circle cx="300" cy="400" r="94" fill="#080a14" fill-opacity=".72" stroke="${accent}" stroke-width="4"/><text x="300" y="426" text-anchor="middle" fill="${accent}" font-family="serif" font-size="76" font-weight="700">${symbol}</text><path d="M0 700Q150 620 300 700T600 700V800H0Z" fill="${background}" fill-opacity=".7"/></svg>`;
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
  }
};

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
