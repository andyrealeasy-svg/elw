import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  Eye,
  Gem,
  Mail,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Users
} from 'lucide-react';
import { PlayerProfile } from '../types';
import { characterBlueprints, getCharSplash } from '../data';
import { cn } from '../lib/utils';

export type EidoliaEventId = 'POST_LETTER' | 'SHIFTING_STREET' | 'MARBLE_GAZE';
export type EventLevel = 1 | 2 | 3;

interface Props {
  eventId: EidoliaEventId;
  profile: PlayerProfile;
  updateProfile: (updater: (p: PlayerProfile) => PlayerProfile) => void;
  setRoute: (r: any) => void;
}

interface LevelConfig {
  level: EventLevel;
  label: string;
  difficultyLabel: string;
  minigameInstruction: string;
  enemySummary: string;
  minigameGems: number;
  combatGems: number;
  combatGold: number;
  combatExp: number;
}

interface Post230EventMeta {
  id: EidoliaEventId;
  combatPrefix: string;
  title: string;
  subtitle: string;
  illustration: string;
  storyLead: string;
  storyBeat: string;
  minigameTitle: string;
  combatTitle: string;
  combatDesc: string;
  storyTeam: string[];
  levels: Record<EventLevel, LevelConfig>;
}

const POST230_EVENTS: Record<EidoliaEventId, Post230EventMeta> = {
  POST_LETTER: {
    id: 'POST_LETTER',
    combatPrefix: 'post230_combat_letter',
    title: 'Почта без отправителя',
    subtitle: 'Площадь у фонтана • Курьерский маршрут Ренна',
    illustration: 'https://i.postimg.cc/YSLwPb6p/Solnecnaa-plosad_-goroda-s-fontanom.png',
    storyLead:
      'Разобрав утреннюю сумку на площади, Ренн обнаружил, что безымянный конверт из той самой связки всё-таки нужно доставить — но улицы в старом квартале начали сдвигаться в такт шагам.',
    storyBeat:
      '«Сначала собери сургучные печати и доберись до набережной. Если письмо опять потеряет адрес, разберёмся на месте».',
    minigameTitle: 'Маршрут курьера',
    combatTitle: 'Разрыв у почтового ящика',
    combatDesc:
      'Едва печать легла на конверт, из щели в брусчатке вырвался сгусток уличного искажения.',
    storyTeam: ['renn', 'moyan', 'kopro', 'liora'],
    levels: {
      1: {
        level: 1,
        label: 'Уровень 1',
        difficultyLabel: 'Лёгкий',
        minigameInstruction:
          'Проведите Ренна по сетке 4×4 не более чем за 16 ходов, обойдите два завала и соберите обе печати перед выходом к цели.',
        enemySummary: 'Волна 1: Гадюка сдвига · Пульс-разведчик (ур. 62)',
        minigameGems: 30,
        combatGems: 80,
        combatGold: 15000,
        combatExp: 3000
      },
      2: {
        level: 2,
        label: 'Уровень 2',
        difficultyLabel: 'Средний',
        minigameInstruction:
          'Сетка 4×4, 15 ходов, 2 печати. Мерцающие проходы ◈ и ✕ меняются местами после каждого вашего шага.',
        enemySummary: 'Волна 1: Гадюка сдвига · Пульс-разведчик · Искра квартала (ур. 68–70)',
        minigameGems: 40,
        combatGems: 110,
        combatGold: 25000,
        combatExp: 5000
      },
      3: {
        level: 3,
        label: 'Уровень 3',
        difficultyLabel: 'Сложный',
        minigameInstruction:
          'Квартал 5×5, 20 ходов, 3 печати. Ворота сдвига открываются и закрываются парами каждые два хода — рассчитайте момент прохода.',
        enemySummary: 'Волна 1: Гадюка сдвига · Пульс-разведчик · Искра квартала [Элита] (ур. 72–74)',
        minigameGems: 50,
        combatGems: 150,
        combatGold: 35000,
        combatExp: 7500
      }
    }
  },
  SHIFTING_STREET: {
    id: 'SHIFTING_STREET',
    combatPrefix: 'post230_combat_street',
    title: 'Улица, которой нет на карте',
    subtitle: 'Белые мосты • Прогулка с Лиорой',
    illustration: 'https://i.postimg.cc/KzXyhBfd/Nebesnyj-gorod-sredi-vodopadov-i-sakur.png',
    storyLead:
      'Как и предупреждала Лиора на прощание, один из переулков у фонтана просто решил переместиться к белым мостам. Карта показывает пустоту, но контур дороги всё ещё можно свести вручную.',
    storyBeat:
      '«Не ищи улицу там, где она была вчера. Просто поверни каменные пролёты так, чтобы проход снова захотел открыться».',
    minigameTitle: 'Калибровка мостов',
    combatTitle: 'Стражи белого тумана',
    combatDesc:
      'Когда контур квартала замкнулся, за белой аркой пробудились охранные тени тумана.',
    storyTeam: ['liora', 'moyan', 'kopro', 'selina'],
    levels: {
      1: {
        level: 1,
        label: 'Уровень 1',
        difficultyLabel: 'Лёгкий',
        minigameInstruction:
          'Поверните 7 пролётов на поле 3×3 (две колонны неподвижны), чтобы соединить Вход сверху слева с Белой аркой снизу справа.',
        enemySummary: 'Волна 1: Ледяной часовой · Приливный страж (ур. 64)',
        minigameGems: 30,
        combatGems: 80,
        combatGold: 15000,
        combatExp: 3000
      },
      2: {
        level: 2,
        label: 'Уровень 2',
        difficultyLabel: 'Средний',
        minigameInstruction:
          'Соедините все 9 секций моста на поле 3×3 единой линией от Входа (сверху слева) до Белой арки (снизу справа).',
        enemySummary: 'Волна 1: Ледяной часовой · Приливный страж · Импульсный дрон (ур. 70–72)',
        minigameGems: 40,
        combatGems: 110,
        combatGold: 25000,
        combatExp: 5000
      },
      3: {
        level: 3,
        label: 'Уровень 3',
        difficultyLabel: 'Сложный',
        minigameInstruction:
          'Большая развязка 4×4: соедините все 15 активных мостов в единый маршрут вокруг каменной колонны к Белой арке.',
        enemySummary: 'Волна 1: Ледяной часовой · Приливный страж · Импульсный дрон [Элита] (ур. 74–76)',
        minigameGems: 50,
        combatGems: 150,
        combatGold: 35000,
        combatExp: 7500
      }
    }
  },
  MARBLE_GAZE: {
    id: 'MARBLE_GAZE',
    combatPrefix: 'post230_combat_gallery',
    title: 'Взгляд из мраморной галереи',
    subtitle: 'Белое здание • Алый отзвук Весперис',
    illustration: 'https://i.postimg.cc/vZNsXpVb/Portret-Vesperis-v-mramornoj-galeree.png',
    storyLead:
      'Когда глаза на портрете Весперис открылись лишь на мгновение, по мраморной галерее пробежала алая рябь. На зеркальных гранях у входа проступили три печати Красного кардинала.',
    storyBeat:
      '«Не смотри в треснувшие отражения. Повтори узор, который отвечает на голос галереи — и узнаем, кто зовёт изнутри».',
    minigameTitle: 'Резонанс зеркал',
    combatTitle: 'Эхо Красного кардинала',
    combatDesc:
      'Снятие печатей раскололо тишину галереи — путь вперёд преградило алое воплощение резонанса.',
    storyTeam: ['moyan', 'kopro', 'liora', 'miriel'],
    levels: {
      1: {
        level: 1,
        label: 'Уровень 1',
        difficultyLabel: 'Лёгкий',
        minigameInstruction:
          '2 спокойных раунда (3 и 4 вспышки) без треснувших зеркал. Запомните порядок граней и повторите его.',
        enemySummary: 'Волна 1: Алый авангард · Искра галереи (ур. 66)',
        minigameGems: 30,
        combatGems: 90,
        combatGold: 20000,
        combatExp: 4000
      },
      2: {
        level: 2,
        label: 'Уровень 2',
        difficultyLabel: 'Средний',
        minigameInstruction:
          '3 раунда (3, 4 и 5 вспышек). В третьем раунде появляется одна треснувшая ложная грань — не нажимайте на неё.',
        enemySummary: 'Волна 1: Алый авангард · Манифестация Красного кардинала [Босс] (ур. 72–74)',
        minigameGems: 40,
        combatGems: 130,
        combatGold: 30000,
        combatExp: 6500
      },
      3: {
        level: 3,
        label: 'Уровень 3',
        difficultyLabel: 'Сложный',
        minigameInstruction:
          '3 быстрых раунда (4, 5 и 6 вспышек). Во втором раунде 1 треснувшая грань, в третьем — сразу 2 ложные грани.',
        enemySummary: 'Волна 1: Алый авангард · Тень галереи · Манифестация Красного кардинала [Босс] (ур. 75–78)',
        minigameGems: 60,
        combatGems: 180,
        combatGold: 45000,
        combatExp: 10000
      }
    }
  }
};

// ==========================================
// MINI-GAME 1: COURIER ROUTE (3 LEVELS)
// ==========================================
interface CourierLevelDef {
  size: number;
  maxMoves: number;
  start: { r: number; c: number };
  goal: { r: number; c: number };
  seals: { r: number; c: number }[];
  walls: Set<string>;
  gateMode: 'none' | 'every1' | 'every2';
  gatesA: Set<string>;
  gatesB: Set<string>;
}

const COURIER_LEVELS: Record<EventLevel, CourierLevelDef> = {
  1: {
    size: 4,
    maxMoves: 16,
    start: { r: 0, c: 0 },
    goal: { r: 3, c: 3 },
    seals: [{ r: 0, c: 3 }, { r: 2, c: 1 }],
    walls: new Set(['1,1', '2,2']),
    gateMode: 'none',
    gatesA: new Set(),
    gatesB: new Set()
  },
  2: {
    size: 4,
    maxMoves: 15,
    start: { r: 0, c: 0 },
    goal: { r: 3, c: 3 },
    seals: [{ r: 0, c: 3 }, { r: 2, c: 0 }],
    walls: new Set(['1,1', '2,3']),
    gateMode: 'every1',
    gatesA: new Set(['1,2']), // open when moves % 2 === 0
    gatesB: new Set(['2,2'])  // open when moves % 2 === 1
  },
  3: {
    size: 5,
    maxMoves: 20,
    start: { r: 0, c: 0 },
    goal: { r: 4, c: 4 },
    seals: [{ r: 0, c: 4 }, { r: 2, c: 2 }, { r: 4, c: 0 }],
    walls: new Set(['1,1', '1,3', '3,1', '3,3']),
    gateMode: 'every2',
    gatesA: new Set(['2,1']), // open when Math.floor(moves / 2) % 2 === 0
    gatesB: new Set(['2,3'])  // open when Math.floor(moves / 2) % 2 === 1
  }
};

function CourierRouteGame({
  level,
  alreadyCleared,
  onSolved
}: {
  level: EventLevel;
  alreadyCleared: boolean;
  onSolved: () => void;
}) {
  const cfg = COURIER_LEVELS[level];
  const [pos, setPos] = useState(cfg.start);
  const [moves, setMoves] = useState(0);
  const [collected, setCollected] = useState<string[]>([]);
  const [won, setWon] = useState(false);

  const phaseAOpen =
    cfg.gateMode === 'every1'
      ? moves % 2 === 0
      : cfg.gateMode === 'every2'
      ? Math.floor(moves / 2) % 2 === 0
      : true;
  const phaseBOpen = !phaseAOpen;

  const isBlocked = useCallback(
    (r: number, c: number, stepCount: number) => {
      const key = `${r},${c}`;
      if (cfg.walls.has(key)) return true;
      if (cfg.gateMode === 'every1') {
        if (cfg.gatesA.has(key) && stepCount % 2 === 1) return true;
        if (cfg.gatesB.has(key) && stepCount % 2 === 0) return true;
      } else if (cfg.gateMode === 'every2') {
        const phase = Math.floor(stepCount / 2) % 2;
        if (cfg.gatesA.has(key) && phase === 1) return true;
        if (cfg.gatesB.has(key) && phase === 0) return true;
      }
      return false;
    },
    [cfg]
  );

  const reset = useCallback(() => {
    setPos(cfg.start);
    setMoves(0);
    setCollected([]);
    setWon(false);
  }, [cfg]);

  const moveTo = useCallback(
    (nr: number, nc: number) => {
      if (won) return;
      if (nr < 0 || nr >= cfg.size || nc < 0 || nc >= cfg.size) return;
      if (Math.abs(nr - pos.r) + Math.abs(nc - pos.c) !== 1) return;
      if (moves >= cfg.maxMoves) return;
      if (isBlocked(nr, nc, moves)) return;

      const nextMoves = moves + 1;
      const key = `${nr},${nc}`;
      const nextCollected =
        cfg.seals.some((s) => `${s.r},${s.c}` === key) && !collected.includes(key)
          ? [...collected, key]
          : collected;

      setPos({ r: nr, c: nc });
      setMoves(nextMoves);
      setCollected(nextCollected);

      if (nr === cfg.goal.r && nc === cfg.goal.c && nextCollected.length === cfg.seals.length) {
        setWon(true);
        onSolved();
      }
    },
    [won, cfg, pos, moves, isBlocked, collected, onSolved]
  );

  const outOfMoves = !won && moves >= cfg.maxMoves;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-xs text-white/70">
        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span>
            Ходы: <strong className={cn(outOfMoves ? 'text-rose-400' : 'text-white')}>{moves}</strong> / {cfg.maxMoves}
          </span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span>
            Печати: <strong className="text-amber-300">{collected.length}</strong> / {cfg.seals.length}
          </span>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10 transition cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Сбросить
        </button>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 items-center xl:items-start">
        <div
          className={cn(
            'grid gap-2 w-full shrink-0 mx-auto xl:mx-0',
            cfg.size === 5
              ? 'grid-cols-5 max-w-[360px] min-w-[270px]'
              : 'grid-cols-4 max-w-[340px] min-w-[260px]'
          )}
        >
          {Array.from({ length: cfg.size * cfg.size }, (_, idx) => {
            const r = Math.floor(idx / cfg.size);
            const c = idx % cfg.size;
            const key = `${r},${c}`;
            const isPlayer = pos.r === r && pos.c === c;
            const isGoal = r === cfg.goal.r && c === cfg.goal.c;
            const hasSeal = cfg.seals.some((s) => s.r === r && s.c === c) && !collected.includes(key);
            const isStaticWall = cfg.walls.has(key);
            const isGate = cfg.gatesA.has(key) || cfg.gatesB.has(key);
            const blockedNow = isBlocked(r, c, moves);
            const adjacent = Math.abs(r - pos.r) + Math.abs(c - pos.c) === 1;
            const canStep = !won && !outOfMoves && adjacent && !blockedNow;

            return (
              <button
                key={key}
                type="button"
                disabled={!canStep}
                onClick={() => moveTo(r, c)}
                aria-label={`Клетка ${r + 1}-${c + 1}`}
                className={cn(
                  'aspect-square min-w-0 rounded-xl border p-1 flex flex-col items-center justify-center text-center transition relative select-none overflow-hidden',
                  isPlayer
                    ? 'border-amber-400 bg-amber-500/20 text-white shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                    : isStaticWall
                    ? 'border-white/5 bg-black/70 text-white/25 cursor-not-allowed'
                    : blockedNow
                    ? 'border-rose-500/30 bg-rose-950/30 text-rose-300/75 cursor-not-allowed'
                    : canStep
                    ? 'border-cyan-400/50 bg-cyan-950/30 text-white hover:bg-cyan-500/20 cursor-pointer'
                    : 'border-white/10 bg-white/[0.03] text-white/60'
                )}
              >
                {isPlayer ? (
                  <>
                    <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300 shrink-0" />
                    <span className="mt-1 text-[9px] sm:text-[10px] font-bold leading-none">Ренн</span>
                  </>
                ) : isStaticWall ? (
                  <>
                    <ShieldAlert className="h-4 w-4 opacity-50 shrink-0" />
                    <span className="mt-1 text-[9px] leading-none">Завал</span>
                  </>
                ) : isGate ? (
                  <>
                    <span className="text-xs font-mono font-bold leading-none">{blockedNow ? '✕' : '◈'}</span>
                    <span className="mt-1 text-[8px] sm:text-[9px] leading-none">
                      {blockedNow ? 'Закр.' : 'Откр.'}
                    </span>
                  </>
                ) : hasSeal ? (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
                    <span className="mt-1 text-[8px] sm:text-[9px] font-bold text-amber-200 leading-none">Печать</span>
                  </>
                ) : isGoal ? (
                  <>
                    <CheckCircle2 className={cn('h-4 w-4 shrink-0', collected.length === cfg.seals.length ? 'text-emerald-300' : 'text-white/35')} />
                    <span className="mt-1 text-[9px] font-bold leading-none">Цель</span>
                  </>
                ) : (
                  <span className="text-[10px] text-white/30 font-mono">·</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex-1 w-full min-w-0 space-y-3 rounded-xl border border-white/10 bg-black/40 p-4 text-xs text-white/75">
          <div className="font-semibold text-white">Управление и ориентиры</div>
          <p className="text-[11px] leading-relaxed text-white/60">
            {cfg.gateMode === 'none'
              ? 'Нажимайте на соседние подсвеченные клетки или стрелки ниже. Соберите обе печати и дойдите до цели.'
              : cfg.gateMode === 'every1'
              ? 'Ворота сдвига ◈ и ✕ переключаются на каждом шаге. Соберите печати и дойдите до цели.'
              : 'Ворота сдвига ◈ и ✕ меняются каждые два ваших шага — следите за фазой перед поворотом в центр.'}
          </p>
          <div className="grid grid-cols-3 gap-1.5 max-w-[140px] mx-auto pt-1">
            <div />
            <button
              type="button"
              onClick={() => moveTo(pos.r - 1, pos.c)}
              aria-label="Вверх"
              className="h-10 rounded-lg border border-white/15 bg-white/5 flex items-center justify-center hover:bg-white/15 cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => moveTo(pos.r, pos.c - 1)}
              aria-label="Влево"
              className="h-10 rounded-lg border border-white/15 bg-white/5 flex items-center justify-center hover:bg-white/15 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => moveTo(pos.r + 1, pos.c)}
              aria-label="Вниз"
              className="h-10 rounded-lg border border-white/15 bg-white/5 flex items-center justify-center hover:bg-white/15 cursor-pointer"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => moveTo(pos.r, pos.c + 1)}
              aria-label="Вправо"
              className="h-10 rounded-lg border border-white/15 bg-white/5 flex items-center justify-center hover:bg-white/15 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          {cfg.gateMode !== 'none' && (
            <div className="pt-1 text-[11px] text-white/50 font-mono">
              Сдвиг A: {phaseAOpen ? 'открыт' : 'закрыт'} · Сдвиг B: {phaseBOpen ? 'открыт' : 'закрыт'}
              {cfg.gateMode === 'every2' && ` · смена через ${2 - (moves % 2)} ход(а)`}
            </div>
          )}
        </div>
      </div>

      {outOfMoves && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200 flex items-center justify-between gap-3">
          <span>Ходы закончились, а улица снова ускользнула. Попробуйте другой маршрут!</span>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-rose-500/20 px-3 py-1 font-bold text-rose-100 hover:bg-rose-500/30 cursor-pointer shrink-0"
          >
            Заново
          </button>
        </div>
      )}

      {(won || alreadyCleared) && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Письмо доставлено к набережной! Мини-игра пройдена — открыта боевая сцена.</span>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MINI-GAME 2: BRIDGE CALIBRATION (3 LEVELS)
// ==========================================
type PipeType = 'straight' | 'corner' | 'pillar';
interface PipeTile {
  type: PipeType;
  rot: number; // 0..3 clockwise 90 deg
}

const BASE_PORTS: Record<Exclude<PipeType, 'pillar'>, number[]> = {
  straight: [0, 2], // N, S
  corner: [0, 1]    // N, E
};

const getTilePorts = (tile: PipeTile): number[] => {
  if (tile.type === 'pillar') return [];
  return BASE_PORTS[tile.type].map((d) => (d + tile.rot) % 4);
};

interface BridgeLevelDef {
  size: number;
  tiles: PipeTile[];
}

const BRIDGE_LEVELS: Record<EventLevel, BridgeLevelDef> = {
  // Level 1: 3x3 with 2 pillars (0,2) and (1,2), 7 bridges
  // Path: (0,0)->(0,1)->(1,1)->(1,0)->(2,0)->(2,1)->(2,2)
  1: {
    size: 3,
    tiles: [
      { type: 'corner', rot: 2 },   // (0,0) target 0 [N, E]
      { type: 'corner', rot: 0 },   // (0,1) target 2 [S, W]
      { type: 'pillar', rot: 0 },   // (0,2)
      { type: 'corner', rot: 3 },   // (1,0) target 1 [E, S]
      { type: 'corner', rot: 1 },   // (1,1) target 3 [W, N]
      { type: 'pillar', rot: 0 },   // (1,2)
      { type: 'corner', rot: 2 },   // (2,0) target 0 [N, E]
      { type: 'straight', rot: 0 }, // (2,1) target 1 [E, W]
      { type: 'corner', rot: 0 }    // (2,2) target 2 [S, W]
    ]
  },
  // Level 2: 3x3 all 9 bridges S-curve
  // Path: (0,0)->(1,0)->(2,0)->(2,1)->(1,1)->(0,1)->(0,2)->(1,2)->(2,2)
  2: {
    size: 3,
    tiles: [
      { type: 'straight', rot: 1 }, // (0,0) target 0 [N, S]
      { type: 'corner', rot: 3 },   // (0,1) target 1 [E, S]
      { type: 'corner', rot: 0 },   // (0,2) target 2 [S, W]
      { type: 'straight', rot: 1 }, // (1,0) target 0 [N, S]
      { type: 'straight', rot: 1 }, // (1,1) target 0 [N, S]
      { type: 'straight', rot: 1 }, // (1,2) target 0 [N, S]
      { type: 'corner', rot: 2 },   // (2,0) target 0 [N, E]
      { type: 'corner', rot: 1 },   // (2,1) target 3 [W, N]
      { type: 'straight', rot: 1 }  // (2,2) target 0 [N, S]
    ]
  },
  // Level 3: 4x4 with 1 pillar (1,2), 15 bridges
  // Path: (0,0)->(0,1)->(0,2)->(0,3)->(1,3)->(2,3)->(2,2)->(2,1)->(1,1)->(1,0)->(2,0)->(3,0)->(3,1)->(3,2)->(3,3)
  3: {
    size: 4,
    tiles: [
      { type: 'corner', rot: 2 },   // (0,0) target 0 [N, E]
      { type: 'straight', rot: 0 }, // (0,1) target 1 [E, W]
      { type: 'straight', rot: 0 }, // (0,2) target 1 [E, W]
      { type: 'corner', rot: 0 },   // (0,3) target 2 [S, W]
      { type: 'corner', rot: 3 },   // (1,0) target 1 [E, S]
      { type: 'corner', rot: 0 },   // (1,1) target 2 [S, W]
      { type: 'pillar', rot: 0 },   // (1,2)
      { type: 'straight', rot: 1 }, // (1,3) target 0 [N, S]
      { type: 'straight', rot: 1 }, // (2,0) target 0 [N, S]
      { type: 'corner', rot: 2 },   // (2,1) target 0 [N, E]
      { type: 'straight', rot: 0 }, // (2,2) target 1 [E, W]
      { type: 'corner', rot: 1 },   // (2,3) target 3 [W, N]
      { type: 'corner', rot: 2 },   // (3,0) target 0 [N, E]
      { type: 'straight', rot: 0 }, // (3,1) target 1 [E, W]
      { type: 'straight', rot: 0 }, // (3,2) target 1 [E, W]
      { type: 'corner', rot: 0 }    // (3,3) target 2 [S, W]
    ]
  }
};

function BridgeCalibrationGame({
  level,
  alreadyCleared,
  onSolved
}: {
  level: EventLevel;
  alreadyCleared: boolean;
  onSolved: () => void;
}) {
  const cfg = BRIDGE_LEVELS[level];
  const [tiles, setTiles] = useState<PipeTile[]>(() => cfg.tiles.map((t) => ({ ...t })));
  const [rotations, setRotations] = useState(0);
  const [won, setWon] = useState(false);

  const totalBridges = useMemo(
    () => cfg.tiles.filter((t) => t.type !== 'pillar').length,
    [cfg]
  );

  const { powered, isSolved } = useMemo(() => {
    const visited = new Set<number>();
    const queue: number[] = [];
    const n = cfg.size;
    const exitIdx = n * n - 1;

    if (getTilePorts(tiles[0]).includes(0)) {
      visited.add(0);
      queue.push(0);
    }

    const deltas: Record<number, { dr: number; dc: number; opp: number }> = {
      0: { dr: -1, dc: 0, opp: 2 },
      1: { dr: 0, dc: 1, opp: 3 },
      2: { dr: 1, dc: 0, opp: 0 },
      3: { dr: 0, dc: -1, opp: 1 }
    };

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const r = Math.floor(curr / n);
      const c = curr % n;
      const ports = getTilePorts(tiles[curr]);
      for (const dir of ports) {
        const { dr, dc, opp } = deltas[dir];
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
        const nIdx = nr * n + nc;
        if (!visited.has(nIdx) && getTilePorts(tiles[nIdx]).includes(opp)) {
          visited.add(nIdx);
          queue.push(nIdx);
        }
      }
    }

    const exitConnected = visited.has(exitIdx) && getTilePorts(tiles[exitIdx]).includes(2);
    const allBridgesPowered = visited.size === totalBridges;
    return { powered: visited, isSolved: exitConnected && allBridgesPowered };
  }, [tiles, cfg.size, totalBridges]);

  useEffect(() => {
    if (isSolved && !won) {
      setWon(true);
      onSolved();
    }
  }, [isSolved, won, onSolved]);

  const rotateTile = (index: number) => {
    if (won || tiles[index].type === 'pillar') return;
    setTiles((prev) =>
      prev.map((t, i) => (i === index ? { ...t, rot: (t.rot + 1) % 4 } : t))
    );
    setRotations((r) => r + 1);
  };

  const reset = () => {
    setTiles(cfg.tiles.map((t) => ({ ...t })));
    setRotations(0);
    setWon(false);
  };

  const exitIdx = cfg.size * cfg.size - 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-xs text-white/70">
        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span>
            Повороты: <strong className="text-white">{rotations}</strong>
          </span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span>
            Контур:{' '}
            <strong className={isSolved ? 'text-emerald-300' : 'text-cyan-300'}>
              {isSolved ? `Соединён (${totalBridges} / ${totalBridges})` : `${powered.size} / ${totalBridges} секций`}
            </strong>
          </span>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10 transition cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Сбросить
        </button>
      </div>

      <div className="flex flex-col items-center py-2">
        <div className={cn('w-full min-w-[240px]', cfg.size === 4 ? 'max-w-[340px]' : 'max-w-[300px]')}>
          {/* Top Entry Marker over (0,0) */}
          <div className={cn('grid gap-2 mb-1.5', cfg.size === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
            <div className="flex flex-col items-center text-xs font-semibold text-cyan-300">
              <span>Вход</span>
              <ArrowDown className="h-4 w-4 mt-0.5" />
            </div>
          </div>

          <div className={cn('grid gap-2 w-full', cfg.size === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
            {tiles.map((tile, idx) => {
              if (tile.type === 'pillar') {
                return (
                  <div
                    key={idx}
                    aria-label="Каменная колонна"
                    className="aspect-square rounded-xl border border-white/5 bg-black/75 flex items-center justify-center text-white/20 select-none"
                  >
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                );
              }

              const ports = getTilePorts(tile);
              const active = powered.has(idx);
              const hasN = ports.includes(0);
              const hasE = ports.includes(1);
              const hasS = ports.includes(2);
              const hasW = ports.includes(3);

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => rotateTile(idx)}
                  aria-label={`Повернуть участок моста ${idx + 1}`}
                  className={cn(
                    'aspect-square rounded-xl border relative overflow-hidden transition cursor-pointer active:scale-95',
                    active
                      ? 'border-cyan-400/75 bg-cyan-950/45 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                      : 'border-white/15 bg-black/50 hover:border-white/35'
                  )}
                >
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    <g
                      stroke={active ? '#22d3ee' : '#64748b'}
                      strokeWidth="16"
                      strokeLinecap="round"
                    >
                      {hasN && <line x1="50" y1="50" x2="50" y2="0" />}
                      {hasE && <line x1="50" y1="50" x2="100" y2="50" />}
                      {hasS && <line x1="50" y1="50" x2="50" y2="100" />}
                      {hasW && <line x1="50" y1="50" x2="0" y2="50" />}
                    </g>
                    <circle cx="50" cy="50" r="10" fill={active ? '#a5f3fc' : '#94a3b8'} />
                    {idx === 0 && (
                      <polygon points="42,2 58,2 50,14" fill="#22d3ee" />
                    )}
                    {idx === exitIdx && (
                      <polygon points="42,86 58,86 50,98" fill={isSolved ? '#34d399' : '#fbbf24'} />
                    )}
                  </svg>
                </button>
              );
            })}
          </div>

          {/* Bottom Exit Marker under bottom-right tile */}
          <div className={cn('grid gap-2 mt-1.5', cfg.size === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
            {Array.from({ length: cfg.size - 1 }).map((_, i) => (
              <div key={i} />
            ))}
            <div className={cn(
              'flex flex-col items-center text-xs font-semibold text-center leading-tight',
              isSolved ? 'text-emerald-300' : 'text-amber-300'
            )}>
              <ArrowDown className="h-4 w-4 mb-0.5" />
              <span>Белая арка</span>
            </div>
          </div>
        </div>
      </div>

      {(won || alreadyCleared) && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Переулок зафиксирован! Проход к Белой арке открыт — впереди короткий бой.</span>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MINI-GAME 3: MIRROR RESONANCE (3 LEVELS)
// ==========================================
const MIRROR_SYMBOLS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

interface MirrorLevelDef {
  rounds: { length: number; decoys: number; stepMs: number }[];
}

const MIRROR_LEVELS: Record<EventLevel, MirrorLevelDef> = {
  1: {
    rounds: [
      { length: 3, decoys: 0, stepMs: 620 },
      { length: 4, decoys: 0, stepMs: 560 }
    ]
  },
  2: {
    rounds: [
      { length: 3, decoys: 0, stepMs: 560 },
      { length: 4, decoys: 0, stepMs: 500 },
      { length: 5, decoys: 1, stepMs: 450 }
    ]
  },
  3: {
    rounds: [
      { length: 4, decoys: 0, stepMs: 480 },
      { length: 5, decoys: 1, stepMs: 440 },
      { length: 6, decoys: 2, stepMs: 400 }
    ]
  }
};

function MirrorResonanceGame({
  level,
  alreadyCleared,
  onSolved
}: {
  level: EventLevel;
  alreadyCleared: boolean;
  onSolved: () => void;
}) {
  const cfg = MIRROR_LEVELS[level];
  const totalRounds = cfg.rounds.length;
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'IDLE' | 'SHOWING' | 'INPUT' | 'ERROR' | 'SOLVED'>('IDLE');
  const [sequence, setSequence] = useState<number[]>([]);
  const [decoys, setDecoys] = useState<number[]>([]);
  const [activeFlash, setActiveFlash] = useState<number | null>(null);
  const [playerStep, setPlayerStep] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const startRound = useCallback(
    (targetRound: number) => {
      clearTimers();
      const rCfg = cfg.rounds[targetRound];
      const pool = [0, 1, 2, 3, 4, 5];
      const chosenDecoys: number[] = [];
      while (chosenDecoys.length < rCfg.decoys) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (!chosenDecoys.includes(pick)) chosenDecoys.push(pick);
      }

      const allowed = pool.filter((i) => !chosenDecoys.includes(i));
      const nextSeq: number[] = [];
      for (let i = 0; i < rCfg.length; i++) {
        nextSeq.push(allowed[Math.floor(Math.random() * allowed.length)]);
      }

      setRound(targetRound);
      setDecoys(chosenDecoys);
      setSequence(nextSeq);
      setPlayerStep(0);
      setActiveFlash(null);
      setPhase('SHOWING');

      nextSeq.forEach((mirrorIdx, idx) => {
        const onTimer = window.setTimeout(() => setActiveFlash(mirrorIdx), idx * rCfg.stepMs + 220);
        const offTimer = window.setTimeout(() => setActiveFlash(null), idx * rCfg.stepMs + rCfg.stepMs - 110);
        timersRef.current.push(onTimer, offTimer);
      });

      const doneTimer = window.setTimeout(() => {
        setActiveFlash(null);
        setPhase('INPUT');
      }, nextSeq.length * rCfg.stepMs + 260);
      timersRef.current.push(doneTimer);
    },
    [cfg, clearTimers]
  );

  const handleTap = (idx: number) => {
    if (phase !== 'INPUT') return;

    setActiveFlash(idx);
    const t = window.setTimeout(() => setActiveFlash(null), 180);
    timersRef.current.push(t);

    if (decoys.includes(idx) || idx !== sequence[playerStep]) {
      setPhase('ERROR');
      return;
    }

    const nextStep = playerStep + 1;
    setPlayerStep(nextStep);

    if (nextStep >= sequence.length) {
      if (round + 1 >= totalRounds) {
        setPhase('SOLVED');
        onSolved();
      } else {
        const nextRound = round + 1;
        const pauseTimer = window.setTimeout(() => startRound(nextRound), 450);
        timersRef.current.push(pauseTimer);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-xs text-white/70">
        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span>
            Раунд: <strong className="text-white">{Math.min(round + 1, totalRounds)}</strong> / {totalRounds}
          </span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span>
            Последовательность:{' '}
            <strong className="text-rose-300">
              {phase === 'INPUT' ? `${playerStep} / ${sequence.length}` : `${cfg.rounds[round].length} граней`}
            </strong>
          </span>
        </div>

        <button
          type="button"
          onClick={() => startRound(phase === 'ERROR' ? round : 0)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/15 px-3.5 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-500/25 transition cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          {phase === 'IDLE'
            ? 'Запустить резонанс'
            : phase === 'ERROR'
            ? 'Повторить раунд'
            : 'Начать заново'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 max-w-[400px] mx-auto py-2">
        {MIRROR_SYMBOLS.map((sym, idx) => {
          const isLit = activeFlash === idx;
          const isDecoy = decoys.includes(idx) && phase !== 'IDLE';

          return (
            <button
              key={sym}
              type="button"
              disabled={phase !== 'INPUT'}
              onClick={() => handleTap(idx)}
              className={cn(
                'min-h-[82px] aspect-[4/3] rounded-xl border flex flex-col items-center justify-center transition duration-150 select-none',
                isDecoy
                  ? 'border-purple-500/40 bg-purple-950/35 text-purple-300/70 hover:bg-purple-900/40'
                  : isLit
                  ? 'border-rose-300 bg-rose-500/40 text-white scale-[1.03] shadow-[0_0_24px_rgba(244,63,94,0.55)]'
                  : phase === 'INPUT'
                  ? 'border-white/15 bg-black/50 text-white/80 hover:border-rose-400/50 hover:bg-rose-950/25 cursor-pointer'
                  : 'border-white/10 bg-black/40 text-white/40'
              )}
            >
              <span className="text-lg font-black font-serif tracking-wider">{sym}</span>
              <span className="mt-1 text-[10px]">
                {isDecoy ? 'Трещина' : isLit ? 'Отзвук' : 'Зеркало'}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-center text-xs text-white/60">
        {phase === 'IDLE' && 'Нажмите «Запустить резонанс» и запомните порядок вспышек.'}
        {phase === 'SHOWING' && 'Наблюдайте за зеркалами галереи…'}
        {phase === 'INPUT' && 'Повторите последовательность вспышек без ошибок.'}
        {phase === 'ERROR' && 'Алое отражение сбилось. Нажмите «Повторить раунд» и попробуйте снова.'}
      </p>

      {(phase === 'SOLVED' || alreadyCleared) && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Зеркальные печати сняты! Открыта короткая схватка у портрета Весперис.</span>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MAIN POST-2.30 EVENTS CONTROLLER
// ==========================================
export default function EidoliaEvents({ eventId, profile, updateProfile, setRoute }: Props) {
  const meta = POST230_EVENTS[eventId];
  const [levelByEvent, setLevelByEvent] = useState<Record<EidoliaEventId, EventLevel>>(() => {
    try {
      const saved = localStorage.getItem('ed_events_levels_v21');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          POST_LETTER: [1, 2, 3].includes(parsed?.POST_LETTER) ? parsed.POST_LETTER : 1,
          SHIFTING_STREET: [1, 2, 3].includes(parsed?.SHIFTING_STREET) ? parsed.SHIFTING_STREET : 1,
          MARBLE_GAZE: [1, 2, 3].includes(parsed?.MARBLE_GAZE) ? parsed.MARBLE_GAZE : 1
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      POST_LETTER: 1,
      SHIFTING_STREET: 1,
      MARBLE_GAZE: 1
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('ed_events_levels_v21', JSON.stringify(levelByEvent));
    } catch {
      // ignore storage errors
    }
  }, [levelByEvent]);
  const [usePlayerTeam, setUsePlayerTeam] = useState(false);

  const selectedLevel = levelByEvent[eventId];
  const levelMeta = meta.levels[selectedLevel];

  const minigameKey = `${eventId}_${selectedLevel}`;
  const combatId = `${meta.combatPrefix}_${selectedLevel}`;

  const clearedMinigames: string[] = profile.events?.post230Minigames || [];
  const clearedCombats: string[] = profile.events?.post230Combats || [];

  const isMinigameDone = clearedMinigames.includes(minigameKey);
  const isCombatDone = clearedCombats.includes(combatId);

  const handleMinigameSolved = useCallback(() => {
    updateProfile((p) => {
      const prev: string[] = p.events?.post230Minigames || [];
      if (prev.includes(minigameKey)) return p;
      return {
        ...p,
        gems: p.gems + levelMeta.minigameGems,
        events: {
          ...p.events,
          post230Minigames: [...prev, minigameKey]
        }
      };
    });
  }, [minigameKey, levelMeta.minigameGems, updateProfile]);

  const handleLaunchCombat = () => {
    setRoute({
      type: 'TRIAL_BATTLE',
      trialId: 1,
      testId: combatId,
      team: usePlayerTeam ? undefined : meta.storyTeam,
      title: `${meta.title} (${levelMeta.label})`,
      rewardGems: isCombatDone ? 0 : levelMeta.combatGems,
      rewardGold: isCombatDone ? 0 : levelMeta.combatGold,
      rewardExp: isCombatDone ? 0 : levelMeta.combatExp
    });
  };

  const activePartyPreview = usePlayerTeam ? profile.team.filter(Boolean) : meta.storyTeam;

  return (
    <div className="mx-auto max-w-5xl w-full space-y-6 pb-4">
      {/* Banner / Story Header */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b0a0e]">
        <div className="relative h-48 sm:h-56 w-full overflow-hidden">
          <img
            src={meta.illustration}
            alt={meta.title}
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a0e] via-[#0b0a0e]/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <div className="text-xs text-rose-300/90 font-medium">{meta.subtitle}</div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-black text-white tracking-tight">
              {meta.title}
            </h2>
          </div>
        </div>

        <div className="px-5 sm:px-6 pb-6 pt-2 space-y-3">
          <p className="text-sm text-white/80 leading-relaxed">{meta.storyLead}</p>
          <p className="text-sm italic text-white/60 border-t border-white/10 pt-3">
            {meta.storyBeat}
          </p>
        </div>
      </div>

      {/* Difficulty Level Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {([1, 2, 3] as EventLevel[]).map((lvl) => {
          const cfg = meta.levels[lvl];
          const mgDone = clearedMinigames.includes(`${eventId}_${lvl}`);
          const cbDone = clearedCombats.includes(`${meta.combatPrefix}_${lvl}`);
          const allDone = mgDone && cbDone;
          const active = selectedLevel === lvl;

          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelByEvent((prev) => ({ ...prev, [eventId]: lvl }))}
              className={cn(
                'rounded-2xl border px-4 py-3 text-left transition cursor-pointer flex items-center justify-between gap-2',
                active
                  ? 'border-rose-400/60 bg-rose-950/35 text-white shadow-lg shadow-rose-950/30'
                  : 'border-white/10 bg-[#0f0e13] text-white/70 hover:bg-white/5 hover:text-white'
              )}
            >
              <div className="min-w-0">
                <div className="text-sm font-bold flex items-center gap-1.5">
                  <span>{cfg.label}</span>
                  <span className="text-white/30" aria-hidden="true">·</span>
                  <span className={cn(
                    'text-xs font-semibold',
                    lvl === 1 ? 'text-emerald-300' : lvl === 2 ? 'text-amber-300' : 'text-rose-300'
                  )}>
                    {cfg.difficultyLabel}
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-mono tabular-nums text-white/50">
                  +{cfg.minigameGems + cfg.combatGems} Гемов
                </div>
              </div>
              {allDone && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Stage 1: Interactive Mini-Game */}
      <section className="rounded-3xl border border-white/10 bg-[#0f0e13] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-white/50">
              Этап 1 · Интерактивная мини-игра · {levelMeta.label} ({levelMeta.difficultyLabel})
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5 flex items-center gap-2">
              <Compass className="h-5 w-5 text-amber-300" />
              {meta.minigameTitle}
            </h3>
            <p className="text-xs text-white/65 mt-1 max-w-2xl leading-relaxed">
              {levelMeta.minigameInstruction}
            </p>
          </div>
          <div className="text-right font-mono text-xs tabular-nums shrink-0">
            <div className={cn('font-bold', isMinigameDone ? 'text-emerald-300' : 'text-amber-300')}>
              +{levelMeta.minigameGems} Гемов
            </div>
            <div className="text-[11px] text-white/45">
              {isMinigameDone ? 'Получено' : 'За решение'}
            </div>
          </div>
        </div>

        {eventId === 'POST_LETTER' && (
          <CourierRouteGame
            key={`POST_LETTER_${selectedLevel}`}
            level={selectedLevel}
            alreadyCleared={isMinigameDone}
            onSolved={handleMinigameSolved}
          />
        )}
        {eventId === 'SHIFTING_STREET' && (
          <BridgeCalibrationGame
            key={`SHIFTING_STREET_${selectedLevel}`}
            level={selectedLevel}
            alreadyCleared={isMinigameDone}
            onSolved={handleMinigameSolved}
          />
        )}
        {eventId === 'MARBLE_GAZE' && (
          <MirrorResonanceGame
            key={`MARBLE_GAZE_${selectedLevel}`}
            level={selectedLevel}
            alreadyCleared={isMinigameDone}
            onSolved={handleMinigameSolved}
          />
        )}
      </section>

      {/* Stage 2: Short Combat Encounter */}
      <section
        className={cn(
          'rounded-3xl border p-5 sm:p-6 space-y-4 transition',
          isMinigameDone
            ? 'border-rose-500/30 bg-[#120d11]'
            : 'border-white/10 bg-[#0d0c10] opacity-75'
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-rose-300/80">
              Этап 2 · Короткая боевая сцена · {levelMeta.label} ({levelMeta.difficultyLabel})
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5 flex items-center gap-2">
              <Swords className="h-5 w-5 text-rose-400" />
              {meta.combatTitle}
            </h3>
            <p className="text-xs text-white/65 mt-1 max-w-2xl leading-relaxed">
              {meta.combatDesc}
            </p>
            <p className="text-xs font-mono text-white/50 mt-2">{levelMeta.enemySummary}</p>
          </div>

          <div className="text-right font-mono text-xs tabular-nums shrink-0 space-y-0.5">
            <div className={cn('font-bold inline-flex items-center gap-1', isCombatDone ? 'text-emerald-300' : 'text-rose-300')}>
              <Gem className="h-3.5 w-3.5" /> +{levelMeta.combatGems} Гемов
            </div>
            <div className="text-[11px] text-amber-300/80">+{levelMeta.combatGold.toLocaleString()} Золота</div>
            <div className="text-[11px] text-emerald-300/80">+{levelMeta.combatExp.toLocaleString()} Опыта</div>
          </div>
        </div>

        {/* Squad selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2.5">
            {activePartyPreview.map((tid) => {
              const info = characterBlueprints[tid]?.(tid, 1, 0, []);
              return (
                <div key={tid} className="flex flex-col items-center">
                  <div className="h-10 w-10 rounded-full border border-white/20 overflow-hidden bg-black/70">
                    <img src={getCharSplash(tid) || ''} alt={info?.name || tid} className="h-full w-full object-cover" />
                  </div>
                  <span className="mt-1 text-[10px] text-white/60 truncate max-w-[52px]">
                    {info?.name || tid}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
            <button
              type="button"
              onClick={() => setUsePlayerTeam(false)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer',
                !usePlayerTeam ? 'bg-white/15 text-white' : 'text-white/55 hover:text-white'
              )}
            >
              Отряд истории (ур. 75)
            </button>
            <button
              type="button"
              onClick={() => setUsePlayerTeam(true)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1',
                usePlayerTeam ? 'bg-white/15 text-white' : 'text-white/55 hover:text-white'
              )}
            >
              <Users className="h-3.5 w-3.5" /> Мой отряд
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {!isMinigameDone ? (
            <span className="text-xs text-white/50">
              Сначала завершите мини-игру этого уровня, чтобы открыть боевую сцену.
            </span>
          ) : isCombatDone ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> Уровень пройден, награды получены.
            </span>
          ) : (
            <span className="text-xs text-rose-200/80">
              Схватка из одной волны — победа принесёт полную награду этого уровня.
            </span>
          )}

          <button
            type="button"
            disabled={!isMinigameDone}
            onClick={handleLaunchCombat}
            className={cn(
              'px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-2',
              !isMinigameDone
                ? 'bg-white/5 text-white/30 border border-white/10 cursor-not-allowed'
                : isCombatDone
                ? 'bg-white/10 hover:bg-white/20 text-white border border-white/15 cursor-pointer'
                : 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-lg shadow-rose-950/60 cursor-pointer active:scale-95'
            )}
          >
            <Swords className="h-4 w-4" />
            {isCombatDone ? 'Повторить бой' : 'Начать короткий бой'}
          </button>
        </div>
      </section>
    </div>
  );
}
