import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, ChevronRight, Expand, Gem, Map, Music2, Sparkles, X } from 'lucide-react';
import { PlayerProfile } from '../types';
import { getCharSplash } from '../data';
import { LIORA_ROUTE_ACTS, LioraRouteAct } from '../data/lioraRouteEvent';
import { cn } from '../lib/utils';

export type EidoliaEventId = 'LIORA_ROUTE' | 'POSTCARD' | 'STREET_MUSIC' | 'FIVE_MINUTES';

interface Props {
  eventId: EidoliaEventId;
  profile: PlayerProfile;
  updateProfile: (updater: (p: PlayerProfile) => PlayerProfile) => void;
}

const PIXEL_LIORA = [
  '......HHHH......',
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '...HHHSSSSHHH...',
  '...HHSSSSSSHH...',
  '....HSESSSEHH...',
  '....HHSSSSHHH...',
  '.....HPPPHHH....',
  '.....HPPPHH......',
  '....CCBBBBCC.....',
  '...CCBBBBBBCC....',
  '....CBBBBBBC.....',
  '.....BBBBBB......',
  '.....BBBBBB......',
  '....HH.BB.HH.....',
  '....HH.BB.HH.....',
  '....HH.BB.HH.....',
  '....DD....DD.....'
];

const PIXEL_COLORS: Record<string, string> = {
  H: '#63749e', S: '#f5d6c5', E: '#34466d', P: '#efb4dc',
  C: '#e9a9d2', B: '#a9c5e8', D: '#593f67'
};

function PixelLiora() {
  return (
    <svg viewBox="0 0 16 18" className="h-full w-full overflow-visible [image-rendering:pixelated]" role="img" aria-label="Пиксельная Лиора">
      {PIXEL_LIORA.flatMap((row, y) => [...row].map((pixel, x) => pixel !== '.' && (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PIXEL_COLORS[pixel] || '#63749e'} />
      )))}
    </svg>
  );
}

const terrainFor = (x: number, y: number) => {
  const landmarks: Record<string, string> = {
    '4,2': 'bg-[#8c634b]',
    '5,2': 'bg-[#9a6a4b]',
    '11,2': 'bg-[#99705b]',
    '12,2': 'bg-[#a47b62]',
    '13,6': 'bg-[#536f9a]',
    '14,6': 'bg-[#536f9a]',
    '7,7': 'bg-[#907356]',
    '8,7': 'bg-[#907356]'
  };
  if (landmarks[`${x},${y}`]) return landmarks[`${x},${y}`];
  const path = Math.abs(y - (7 - Math.round(x * 0.35))) <= 1
    || Math.abs(y - (2 + Math.round(x * 0.25))) <= 1
    || (x >= 4 && x <= 8 && y >= 4 && y <= 6)
    || (x >= 9 && x <= 13 && y >= 3 && y <= 5);
  if (path) return (x + y) % 2 ? 'bg-[#9a7958]' : 'bg-[#8b6b4d]';
  return (x * 7 + y * 11) % 4 === 0 ? 'bg-[#41694c]' : 'bg-[#365d43]';
};

const pointDistance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function RouteMiniGame({ actIndex, onSolved }: { actIndex: number; onSolved: () => void }) {
  const [answer, setAnswer] = useState<number | null>(null);
  const [sequence, setSequence] = useState<number[]>([]);
  const [rings, setRings] = useState([0, 0, 0]);
  const [echoes, setEchoes] = useState<number[]>([]);
  const routeSolved = answer === 0;
  const musicPattern = [1, 0, 2, 1];
  const musicSolved = sequence.length === musicPattern.length && sequence.every((note, i) => note === musicPattern[i]);
  const signsSolved = rings[0] === 2 && rings[1] === 0 && rings[2] === 3;
  const memorySolved = answer === 1;
  const echoesSolved = echoes.length >= 5;
  const postcardOrder = actIndex === 6 ? [0, 2, 1] : [0, 1, 2];
  const postcardSolved = sequence.length === postcardOrder.length && sequence.every((value, i) => value === postcardOrder[i]);

  const choose = (value: number, correct: boolean) => {
    setAnswer(value);
    if (correct) onSolved();
  };
  const tapNote = (note: number) => {
    const next = [...sequence, note];
    setSequence(next);
    if (next.length === musicPattern.length && next.every((value, i) => value === musicPattern[i])) onSolved();
    else if (next.some((value, i) => value !== musicPattern[i])) setSequence([]);
  };
  const tapPostcard = (value: number) => {
    const next = [...sequence, value];
    setSequence(next);
    if (next.length === postcardOrder.length && next.every((item, i) => item === postcardOrder[i])) onSolved();
    else if (next.some((item, i) => item !== postcardOrder[i])) setSequence([]);
  };
  const descriptions: Record<LioraRouteAct['miniGame'], string> = {
    none: '',
    route: 'На развилке выберите путь по подсказке Лиоры.',
    rhythm: 'Повторите короткую мелодию музыканта.',
    signs: 'Поверните указатели: круг, волна и лист.',
    memory: 'Что на миг изменилось в тихом дворике?',
    echoes: 'Нажмите на пять городских отголосков, пока они не исчезли.',
    postcard: actIndex === 6
      ? 'Соберите маршрут: площадь, сад, беседка.'
      : 'Нарисуйте прогулку: фонтан, арка, чашка чая.'
  };

  return (
    <section className="rounded-2xl border border-fuchsia-300/15 bg-black/30 p-4">
      <p className="text-[10px] font-black uppercase tracking-widest text-fuchsia-200">{descriptions[LIORA_ROUTE_ACTS[actIndex].miniGame]}</p>
      {LIORA_ROUTE_ACTS[actIndex].miniGame === 'route' && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {['Налево, к арке', 'Направо, к мастерской'].map((label, index) => (
            <button key={label} onClick={() => choose(index, index === 0)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-xs font-bold text-white hover:border-fuchsia-300/40">{label}</button>
          ))}
          {answer !== null && !routeSolved && <p className="col-span-2 text-xs text-amber-200">Лиора уверена, что направо уже ходила.</p>}
        </div>
      )}
      {LIORA_ROUTE_ACTS[actIndex].miniGame === 'rhythm' && (
        <>
          <p className="mt-3 text-[10px] text-cyan-100/70">Мотив: высокая → низкая → звонкая → высокая.</p>
          <div className="mt-3 flex gap-2">
            {['низкая', 'высокая', 'звонкая'].map((label, note) => <button key={label} onClick={() => tapNote(note)} aria-label={label} className={cn('flex h-12 flex-1 flex-col items-center justify-center gap-1 rounded-xl border text-cyan-100 transition hover:bg-cyan-400/20', note === 1 ? 'border-cyan-200/30 bg-cyan-400/10' : 'border-white/10 bg-white/5')}><Music2 className="h-4 w-4" /><span className="text-[8px] uppercase">{label}</span></button>)}
          </div>
          <p className="mt-2 text-[10px] text-white/40">Нот сыграно: {sequence.length}/4</p>
        </>
      )}
      {LIORA_ROUTE_ACTS[actIndex].miniGame === 'signs' && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          <p className="col-span-3 text-[10px] text-amber-100/70">Совместите контуры: круг — 3, волна — 1, лист — 4.</p>
          {rings.map((value, i) => <button key={i} onClick={() => setRings(previous => previous.map((n, index) => index === i ? (n + 1) % 4 : n))} className="rounded-xl border border-white/10 bg-white/5 py-3 text-center text-lg text-amber-100 hover:border-amber-200/40">{['◯', '〰', '❧'][i]}<span className="block text-[9px] text-white/40">{value + 1} • повернуть</span></button>)}
          {signsSolved && <button onClick={onSolved} className="col-span-3 rounded-xl bg-emerald-500/20 py-2 text-xs font-black text-emerald-200">Открыть проход</button>}
        </div>
      )}
      {LIORA_ROUTE_ACTS[actIndex].miniGame === 'memory' && (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {['В чашке появился чай', 'За окном наступил вечер', 'На столе лежит карта'].map((label, i) => <button key={label} onClick={() => choose(i, i === 1)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-xs font-bold text-white hover:border-fuchsia-300/40">{label}</button>)}
          {answer !== null && !memorySolved && <p className="text-xs text-amber-200 sm:col-span-3">Вспомните, что на мгновение изменилось в окне.</p>}
        </div>
      )}
      {LIORA_ROUTE_ACTS[actIndex].miniGame === 'echoes' && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }, (_, i) => <button key={i} disabled={echoes.includes(i)} onClick={() => { const next = [...echoes, i]; setEchoes(next); if (next.length === 5) onSolved(); }} className={cn('aspect-square rounded-xl border text-xl transition', echoes.includes(i) ? 'border-emerald-300/20 bg-emerald-400/10 opacity-30' : 'animate-pulse border-indigo-300/20 bg-indigo-400/10 hover:bg-indigo-400/25')}>✧</button>)}
          <p className="col-span-5 text-[10px] text-white/40">Осталось отголосков: {5 - echoes.length}</p>
        </div>
      )}
      {LIORA_ROUTE_ACTS[actIndex].miniGame === 'postcard' && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(actIndex === 6 ? ['Площадь', 'Беседка', 'Сад'] : ['Фонтан', 'Арка', 'Чай']).map((place, i) => <button key={place} onClick={() => tapPostcard(i)} className="rounded-xl border border-white/10 bg-white/5 px-2 py-3 text-xs font-bold text-white hover:border-fuchsia-300/40">{place}<span className="mt-1 block text-[9px] text-white/40">{sequence.includes(i) ? `Остановка ${sequence.indexOf(i) + 1}` : 'Выбрать'}</span></button>)}
          <p className="col-span-3 text-[10px] text-white/40">Карточек выбрано: {sequence.length}/3</p>
        </div>
      )}
      {(routeSolved || musicSolved || signsSolved || memorySolved || echoesSolved || postcardSolved) && (
        <p className="mt-3 flex items-center gap-1 text-xs font-bold text-emerald-200"><Check className="h-4 w-4" /> Готово — можно продолжать прогулку.</p>
      )}
    </section>
  );
}

const smallEventContent: Record<Exclude<EidoliaEventId, 'LIORA_ROUTE'>, {
  title: string; subtitle: string; description: string; reward: number; gold: number; claimedKey: string
}> = {
  POSTCARD: {
    title: 'Открытка без адреса',
    subtitle: 'Соберите три места в правильной последовательности',
    description: 'На обороте старой открытки Лиора оставила подсказку к короткой прогулке. Восстановите порядок остановок.',
    reward: 60, gold: 12000, claimedKey: 'eidoliaPostcardClaimed'
  },
  STREET_MUSIC: {
    title: 'Мелодия на паузе',
    subtitle: 'Повторите мотив музыканта',
    description: 'Музыкант играет ноты у фонтана, но каждый раз останавливается перед последней. Запомните и повторите весь мотив.',
    reward: 75, gold: 15000, claimedKey: 'eidoliaMusicClaimed'
  },
  FIVE_MINUTES: {
    title: 'Ещё пять минут',
    subtitle: 'Найдите единственную деталь, которая изменилась',
    description: 'В тихом дворике время будто замерло. Сравните два мгновения и отыщите, что на короткий миг было не на своём месте.',
    reward: 90, gold: 18000, claimedKey: 'eidoliaFiveMinutesClaimed'
  }
};

function SmallEvent({ eventId, profile, updateProfile }: Props) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [answer, setAnswer] = useState<number | null>(null);
  const [claimedNow, setClaimedNow] = useState(false);
  const info = smallEventContent[eventId as keyof typeof smallEventContent];
  const completed = Boolean(profile.events?.[info.claimedKey]);
  const rhythmPattern = [1, 0, 2, 1];
  const postcardPattern = [0, 1, 2];
  const solved = eventId === 'POSTCARD'
    ? sequence.length === 3 && sequence.every((item, i) => item === postcardPattern[i])
    : eventId === 'STREET_MUSIC'
      ? sequence.length === 4 && sequence.every((item, i) => item === rhythmPattern[i])
      : answer === 0;

  const handleSequence = (value: number) => {
    const target = eventId === 'POSTCARD' ? postcardPattern : rhythmPattern;
    const next = [...sequence, value];
    if (next.some((item, i) => item !== target[i])) setSequence([]);
    else setSequence(next);
  };
  const claim = () => {
    if (!solved || completed) return;
    updateProfile(p => ({
      ...p,
      gems: p.gems + info.reward,
      gold: p.gold + info.gold,
      events: { ...p.events, [info.claimedKey]: true }
    }));
    setClaimedNow(true);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <section className="relative overflow-hidden rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-cyan-950/50 via-[#10141b] to-indigo-950/30 p-6 sm:p-8">
        <div className="absolute -right-8 -top-10 opacity-10"><Sparkles className="h-48 w-48" /></div>
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-200">Маленькая история Эйдолии</p>
        <h2 className="mt-2 text-3xl font-black text-white">{info.title}</h2>
        <p className="mt-1 text-xs font-bold text-cyan-100/60">{info.subtitle}</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/65">{info.description}</p>
        <p className="mt-5 flex items-center gap-2 text-xs font-bold text-amber-200"><Gem className="h-4 w-4" /> Награда: {info.reward} кристаллов и {info.gold.toLocaleString('ru-RU')} золота</p>
      </section>
      <section className="rounded-3xl border border-white/10 bg-[#111114] p-5 sm:p-7">
        {eventId === 'POSTCARD' && (
          <>
            <p className="mb-4 text-xs font-bold text-white/55">Выберите точки маршрута по очереди: фонтан → булочная → лестница к саду.</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {['Фонтан', 'Булочная', 'Лестница к саду'].map((place, i) => <button key={place} onClick={() => handleSequence(i)} disabled={completed} className={cn('rounded-2xl border px-4 py-6 text-sm font-black text-white transition', sequence.includes(i) ? 'border-emerald-300/30 bg-emerald-500/10' : 'border-white/10 bg-white/5 hover:border-cyan-200/30')}>{place}<span className="mt-2 block text-[10px] text-white/40">{sequence.includes(i) ? `Остановка ${sequence.indexOf(i) + 1}` : 'Выбрать'}</span></button>)}
            </div>
          </>
        )}
        {eventId === 'STREET_MUSIC' && (
          <>
            <p className="mb-4 text-xs font-bold text-white/55">Мотив: высокая, низкая, звонкая, высокая. Нажмите ноты в том же порядке.</p>
            <div className="grid grid-cols-3 gap-3">
              {['Низкая', 'Высокая', 'Звонкая'].map((label, i) => <button key={label} onClick={() => handleSequence(i)} disabled={completed} className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-5 text-xs font-black text-white transition hover:border-cyan-200/30"><Music2 className={cn('h-6 w-6', i === 1 ? 'text-pink-200' : i === 2 ? 'text-amber-200' : 'text-cyan-200')} />{label}</button>)}
            </div>
          </>
        )}
        {eventId === 'FIVE_MINUTES' && (
          <>
            <p className="mb-4 text-xs font-bold text-white/55">Первое мгновение: в окне дневной свет. Второе мгновение: чашка всё ещё тёплая, а на улице солнечно.</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {['В окне мелькнул закат', 'Чашка остыла', 'На скамье закрылась книга'].map((label, i) => <button key={label} onClick={() => setAnswer(i)} disabled={completed} className={cn('rounded-2xl border px-4 py-5 text-xs font-bold text-white transition', answer === i ? 'border-cyan-200/40 bg-cyan-400/10' : 'border-white/10 bg-white/5 hover:border-cyan-200/30')}>{label}</button>)}
            </div>
            {answer !== null && answer !== 0 && <p className="mt-3 text-xs text-amber-200">Попробуйте ещё раз: в этом дворике время на миг показало себя.</p>}
          </>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4">
          <span className="text-xs text-white/40">{completed || claimedNow ? 'Награда получена' : solved ? 'Загадка решена!' : eventId === 'STREET_MUSIC' ? `Нот: ${sequence.length}/4` : eventId === 'POSTCARD' ? `Остановок: ${sequence.length}/3` : 'Выберите ответ'}</span>
          <button disabled={!solved || completed} onClick={claim} className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 py-2.5 text-xs font-black uppercase text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">{completed || claimedNow ? 'Получено' : 'Завершить и получить награду'}</button>
        </div>
      </section>
    </div>
  );
}

function LioraRouteEvent(props: Props) {
  const [player, setPlayer] = useState({ x: 1, y: 7 });
  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [challengeSolved, setChallengeSolved] = useState(false);
  const [interactionOpen, setInteractionOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const handledArrival = useRef<string | null>(null);
  const currentAct = Math.min(Number(props.profile.events?.lioraRouteStage || 0), LIORA_ROUTE_ACTS.length);
  const complete = currentAct >= LIORA_ROUTE_ACTS.length;
  const act = LIORA_ROUTE_ACTS[Math.min(currentAct, LIORA_ROUTE_ACTS.length - 1)];
  const line = act.dialogue[dialogueIndex];
  const activeIllustration = act.dialogue.slice(0, dialogueIndex + 1).reverse().find(item => item.illustration)?.illustration;
  const arrived = !complete && pointDistance(player, act) === 0;
  const speakerCharacterIds: Record<string, string> = { 'Лиора': 'liora', 'Мо Янь': 'moyan', 'Копро': 'kopro' };
  const speakerCharacterId = line?.characterId || speakerCharacterIds[line?.speaker || ''];
  const speakerSplash = speakerCharacterId ? getCharSplash(speakerCharacterId) : null;

  const move = (dx: number, dy: number) => {
    if (dialogueOpen || interactionOpen) return;
    setPlayer(previous => ({
      x: Math.max(0, Math.min(15, previous.x + dx)),
      y: Math.max(0, Math.min(9, previous.y + dy))
    }));
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const moves: Record<string, [number, number]> = {
        ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1],
        ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0]
      };
      const direction = moves[event.key];
      if (!direction) return;
      event.preventDefault();
      move(direction[0], direction[1]);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  useEffect(() => {
    if (!arrived || complete) return;
    const arrivalId = `${currentAct}:${player.x}:${player.y}`;
    if (handledArrival.current === arrivalId) return;
    handledArrival.current = arrivalId;
    if (act.miniGame === 'none' || challengeSolved) {
      setDialogueIndex(0);
      setDialogueOpen(true);
    } else {
      setInteractionOpen(true);
    }
  }, [arrived, complete, currentAct, player.x, player.y, act.miniGame, challengeSolved]);

  const startInteraction = () => {
    if (act.miniGame === 'none' || challengeSolved) {
      setDialogueIndex(0);
      setDialogueOpen(true);
    } else {
      setInteractionOpen(true);
    }
  };

  const finishAct = () => {
    const nextStage = currentAct + 1;
    props.updateProfile(p => ({
      ...p,
      events: {
        ...p.events,
        lioraRouteStage: nextStage,
        ...(nextStage === LIORA_ROUTE_ACTS.length ? { lioraRouteComplete: true } : {})
      }
    }));
    setDialogueOpen(false);
    setDialogueIndex(0);
    setChallengeSolved(false);
    setInteractionOpen(false);
  };

  const restart = () => {
    props.updateProfile(p => ({ ...p, events: { ...p.events, lioraRouteStage: 0 } }));
    setPlayer({ x: 1, y: 7 });
    setChallengeSolved(false);
    setDialogueOpen(false);
    setInteractionOpen(false);
    handledArrival.current = null;
  };

  const smallLandmarks = new Set(['4,2', '5,2', '11,2', '12,2', '13,6', '14,6', '7,7', '8,7']);
  const tiles = Array.from({ length: 160 }, (_, index) => {
    const x = index % 16;
    const y = Math.floor(index / 16);
    return { x, y };
  });

  return (
    <div className={cn('mx-auto max-w-6xl space-y-5', isFullscreen && 'fixed inset-0 z-[110] max-w-none overflow-y-auto bg-[#08090b] p-3 sm:p-5')}>
      {!isFullscreen && <section className="relative isolate overflow-hidden rounded-3xl border border-fuchsia-300/20 bg-gradient-to-r from-[#10121b] via-[#20162a] to-[#11151d]">
        <img src={getCharSplash('liora') || ''} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_30%] opacity-30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a0a0c] via-[#0a0a0c]/85 to-transparent" />
        <div className="flex min-h-52 flex-col justify-end p-6 sm:p-8">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-fuchsia-200">Сюжетное событие • Эйдолия</p>
          <h2 className="mt-2 text-2xl font-black leading-tight text-white sm:text-3xl">Маршрут без конечной точки</h2>
          <p className="mt-2 max-w-2xl text-sm text-white/65">Прогуляйтесь по городу вместе с Лиорой. Управляйте её пиксельной версией, встречайте жителей и открывайте новые остановки.</p>
          <div className="mt-4 flex flex-wrap gap-3 text-[10px] font-bold text-white/50">
            <span>Действие {complete ? 8 : currentAct + 1} / 8</span><span>•</span><span>Управление: WASD, стрелки или кнопки</span>
          </div>
        </div>
      </section>}

      {isFullscreen && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111318] px-4 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-black text-white">Маршрут без конечной точки</p>
            <p className="truncate text-[10px] text-amber-100/65">{complete ? 'Прогулка завершена' : act.objective}</p>
          </div>
          <button onClick={() => setIsFullscreen(false)} aria-label="Закрыть полноэкранную карту" className="rounded-lg border border-white/10 p-2 text-white/60 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className={cn('grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]', isFullscreen && 'min-h-[calc(100dvh-76px)] gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]')}>
        <section className={cn('rounded-3xl border border-emerald-200/10 bg-[#101611] p-3 sm:p-5', isFullscreen && 'flex min-h-[min(78dvh,900px)] flex-col')}>
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <div><p className="text-[9px] font-black uppercase tracking-widest text-emerald-200/60">Интерактивная карта</p><p className="mt-1 text-xs font-bold text-white/80">{complete ? 'Прогулка завершена' : act.title}</p></div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-white/35">{player.x + 1}:{player.y + 1}</span>
              {!isFullscreen && <button onClick={() => setIsFullscreen(true)} aria-label="Открыть карту на весь экран" title="Открыть карту на весь экран" className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/60 transition hover:border-emerald-200/30 hover:text-white"><Expand className="h-4 w-4" /></button>}
            </div>
          </div>
          <div className={cn('relative mx-auto aspect-[16/10] w-full max-w-[760px] overflow-hidden rounded-2xl border-4 border-[#72513a] bg-[#365d43] shadow-[inset_0_0_30px_rgba(0,0,0,0.4)]', isFullscreen && 'min-h-[min(64dvh,760px)] max-w-none flex-1 aspect-auto')}>
            <div className="absolute inset-0 grid grid-cols-16 grid-rows-10">
              {tiles.map(({ x, y }) => {
                const landmark = smallLandmarks.has(`${x},${y}`);
                return (
                  <button
                    key={`${x}-${y}`}
                    onClick={() => pointDistance(player, { x, y }) === 1 && move(x - player.x, y - player.y)}
                    aria-label={`Клетка ${x + 1}, ${y + 1}`}
                    className={cn('relative border-[0.5px] border-black/10', terrainFor(x, y), (x + y) % 2 === 0 && 'brightness-105')}
                  >
                    {landmark && <span className="absolute inset-[18%] border-2 border-[#503a36]/70 bg-[#b38a62] shadow-[inset_0_-4px_0_#71533f]"><span className="absolute left-1/4 top-1/4 h-1/4 w-1/4 bg-cyan-100/80" /></span>}
                    {!landmark && (x * 3 + y * 5) % 13 === 0 && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 bg-emerald-200/40" />}
                  </button>
                );
              })}
            </div>
            {!complete && (
              <>
                <div className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${((act.x + 0.5) / 16) * 100}%`, top: `${((act.y + 0.45) / 10) * 100}%` }}>
                  <span className="mb-0.5 rounded bg-black/70 px-1.5 py-0.5 text-[7px] font-black text-amber-100">{arrived ? 'ЗДЕСЬ' : 'ЦЕЛЬ'}</span>
                  <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-black', arrived ? 'border-amber-100 bg-amber-300 text-black animate-pulse' : 'border-amber-100/50 bg-amber-800/80 text-white')}>✦</span>
                </div>
                <div className="absolute z-20 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_3px_2px_rgba(0,0,0,0.8)] transition-all duration-100" style={{ left: `${((player.x + 0.5) / 16) * 100}%`, top: `${((player.y + 0.5) / 10) * 100}%`, width: '7%', height: '16%' }}>
                  <PixelLiora />
                </div>
              </>
            )}
            {complete && <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40"><div className="rounded-2xl border border-emerald-200/30 bg-[#0b1110]/90 px-6 py-5 text-center"><Check className="mx-auto h-8 w-8 text-emerald-200" /><p className="mt-2 text-sm font-black text-white">Маршрут пройден</p><button onClick={restart} className="mt-3 rounded-xl border border-white/10 px-4 py-2 text-[10px] font-black uppercase text-white/65 hover:bg-white/10">Пройти заново</button></div></div>}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-[9px] text-white/35">Нажимайте соседние клетки или используйте клавиатуру.</p>
            <div className="grid grid-cols-3 gap-1">
              <span /><button onClick={() => move(0, -1)} aria-label="Вверх" className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 hover:bg-white/10"><ArrowUp className="h-3.5 w-3.5" /></button><span />
              <button onClick={() => move(-1, 0)} aria-label="Влево" className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 hover:bg-white/10"><ArrowLeft className="h-3.5 w-3.5" /></button>
              <button onClick={() => move(0, 1)} aria-label="Вниз" className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 hover:bg-white/10"><ArrowDown className="h-3.5 w-3.5" /></button>
              <button onClick={() => move(1, 0)} aria-label="Вправо" className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 hover:bg-white/10"><ArrowRight className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        </section>

        <aside className={cn('space-y-4', isFullscreen && 'max-h-[calc(100dvh-76px)] overflow-y-auto pr-1')}>
          <section className="rounded-3xl border border-white/10 bg-[#111114] p-5">
            <p className="text-[9px] font-black uppercase tracking-widest text-fuchsia-200/70">{complete ? 'История завершена' : `Остановка ${currentAct + 1}`}</p>
            <h3 className="mt-2 text-xl font-black text-white">{complete ? 'Маршрут без конечной точки' : act.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-white/60">{complete ? 'Лиора оставила карточку маршрута на доске. А на карте появилась ещё одна крошечная отметка.' : act.objective}</p>
            {!complete && (
              <div className="mt-4">
                {arrived ? (
                <button onClick={() => interactionOpen || dialogueOpen ? (setInteractionOpen(false), setDialogueOpen(false)) : startInteraction()} className="flex w-full items-center justify-center gap-2 rounded-xl bg-fuchsia-600 px-4 py-3 text-xs font-black uppercase text-white transition hover:bg-fuchsia-500">
                  {interactionOpen || dialogueOpen ? 'Свернуть сцену' : challengeSolved ? 'Продолжить разговор' : act.miniGame === 'none' ? 'Поговорить с Лиорой' : 'Осмотреть место'} <ChevronRight className="h-4 w-4" />
                </button>
                ) : <p className="rounded-xl border border-white/5 bg-black/20 px-3 py-3 text-[10px] font-bold text-white/40">Дойдите до мерцающей отметки на карте.</p>}
              </div>
            )}
          </section>

          {!complete && (
            <section className="rounded-3xl border border-white/10 bg-[#111114] p-4">
              <p className="mb-3 text-[9px] font-black uppercase tracking-widest text-white/35">Путь прогулки</p>
              <div className="space-y-2">
                {LIORA_ROUTE_ACTS.map((item, index) => <div key={item.title} className={cn('flex items-center gap-2 text-[10px]', index < currentAct ? 'text-emerald-200/60' : index === currentAct ? 'font-black text-amber-100' : 'text-white/25')}><span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[8px]">{index < currentAct ? '✓' : index + 1}</span>{item.title}</div>)}
              </div>
            </section>
          )}
          {interactionOpen && arrived && !complete && (
            <RouteMiniGame actIndex={currentAct} onSolved={() => { setChallengeSolved(true); setInteractionOpen(false); setDialogueIndex(0); setDialogueOpen(true); }} />
          )}
        </aside>
      </div>

      {dialogueOpen && line && (
        <div className="fixed inset-0 z-[130] flex items-end justify-center bg-black/85 p-3 sm:items-center sm:p-6">
          <section className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-fuchsia-200/20 bg-[#101015] shadow-2xl md:grid-cols-[0.8fr_1.2fr]">
            <button onClick={() => setDialogueOpen(false)} aria-label="Закрыть диалог" className="absolute right-3 top-3 z-10 rounded-lg bg-black/50 p-2 text-white/60 transition hover:text-white"><X className="h-4 w-4" /></button>
            <div className="relative flex min-h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-fuchsia-950/50 to-black sm:min-h-64">
              {activeIllustration ? (
                <img src={activeIllustration} alt="Маршрут на карте Эйдолии" className="h-full max-h-72 w-full object-cover" />
              ) : line.speaker === 'Сцена' ? (
                <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(49,77,67,0.7),#101015)]"><Map className="h-20 w-20 text-emerald-100/30" /></div>
              ) : speakerSplash ? (
                <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-[#17131d]">
                  <span className="absolute bottom-3 left-3 z-10 rounded-lg bg-black/50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white/60">{line.speaker}</span>
                  <img src={speakerSplash} alt={line.speaker} onError={event => { event.currentTarget.style.display = 'none'; }} className="h-full max-h-72 w-full object-contain object-top" />
                </div>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-[#17131d]">
                  <span className="text-6xl text-white/20">✦</span>
                  <span className="mt-3 text-xs font-black uppercase tracking-widest text-white/45">{line.speaker}</span>
                </div>
              )}
            </div>
            <div className="p-5 sm:p-7">
              <p className="text-[9px] font-black uppercase tracking-widest text-fuchsia-200/65">{act.title}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <h3 className="text-lg font-black text-white">{line.speaker}</h3>
                <span className="text-[10px] font-mono text-white/35">{dialogueIndex + 1}/{act.dialogue.length}</span>
              </div>
              <p className="mt-3 min-h-20 text-sm leading-relaxed text-white/70">{line.text}</p>
              <button onClick={() => dialogueIndex < act.dialogue.length - 1 ? setDialogueIndex(index => index + 1) : finishAct()} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-fuchsia-600 px-4 py-3 text-xs font-black uppercase text-white transition hover:bg-fuchsia-500">
                {dialogueIndex < act.dialogue.length - 1 ? 'Далее' : currentAct === LIORA_ROUTE_ACTS.length - 1 ? 'Завершить прогулку' : 'К следующей остановке'} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function EidoliaEvents(props: Props) {
  return props.eventId === 'LIORA_ROUTE'
    ? <LioraRouteEvent {...props} />
    : <SmallEvent {...props} />;
}
