import React, { useEffect, useState } from 'react';
import { PlayerProfile } from '../types';
import { CheckCircle2, Compass, Eye, Gem, Gift, Mail, Sparkles, Swords } from 'lucide-react';
import { cn } from '../lib/utils';
import { getCharSplash, characterBlueprints } from '../data';
import EidoliaEvents, { EidoliaEventId } from './EidoliaEvents';

interface Props {
  profile: PlayerProfile;
  updateProfile: (updater: (p: PlayerProfile) => PlayerProfile) => void;
  setRoute: (r: any) => void;
}

type EventsSubTab = EidoliaEventId | 'TESTRUN' | 'UPDATE' | 'LOGIN';

const VALID_SUB_TABS: EventsSubTab[] = [
  'POST_LETTER',
  'SHIFTING_STREET',
  'MARBLE_GAZE',
  'TESTRUN',
  'UPDATE',
  'LOGIN'
];

export default function EventsMenu({ profile, updateProfile, setRoute }: Props) {
  const [subTab, setSubTab] = useState<EventsSubTab>(() => {
    try {
      const saved = localStorage.getItem('ed_events_subtab_v21') as EventsSubTab | null;
      if (saved && VALID_SUB_TABS.includes(saved)) return saved;
    } catch {
      // ignore storage access issues
    }
    return 'POST_LETTER';
  });

  useEffect(() => {
    try {
      localStorage.setItem('ed_events_subtab_v21', subTab);
    } catch {
      // ignore storage access issues
    }
  }, [subTab]);

  // Dates & Checks
  const todayStr = new Date().toISOString().split('T')[0];

  // Helper getters
  const eventsData = profile.events || {};
  const clearedPost230Combats: string[] = eventsData.post230Combats || [];
  // EVENT: TEST RUN (BANNER 2.1 SYNERGY SQUADS)
  const testRuns = [
    {
      id: 'test_alaric',
      char: 'alaric',
      title: 'Аларик',
      desc: 'Аларик перенаправляет урон и копит «Долг веры», Керн усиливается от защиты и поля Завета, Лиора и Снежана поддерживают отряд',
      team: ['alaric', 'kern', 'liora', 'snezhana']
    },
    {
      id: 'test_miriel',
      char: 'miriel',
      title: 'Мириэль',
      desc: 'Мириэль перенаправляет атаки зеркалом, режет Cryo RES и копит Отпечатки для ультимейта под крио-комбо Кайрена, Снежаны и защиты Лиоры',
      team: ['miriel', 'kairen', 'snezhana', 'liora']
    },
    {
      id: 'test_aveline',
      char: 'aveline',
      title: 'Авелин',
      desc: 'Авелин раскрывает «Лазурный сад» и усиливает элементальный урон отряда ультимейтом с Отголоском, поддерживая реакции Вайрена, Селины и Лиоры',
      team: ['aveline', 'vairen', 'selina', 'liora']
    },
    {
      id: 'test_maestro',
      char: 'maestro',
      title: 'Маэстро',
      desc: 'Маэстро накладывает «Метку Изоляции», ускоряет ATB союзников и открывает цели для залпов Сайруса, Рейвена и поддержки Вольты',
      team: ['maestro', 'cyrus', 'raven', 'volta']
    }
  ];

  const completedTestRuns: string[] = eventsData.completedTestRuns || [];

  const handleStartTestRun = (testId: string, team: string[], charName?: string) => {
    const isCompleted = completedTestRuns.includes(testId);
    setRoute({
      type: 'TRIAL_BATTLE',
      trialId: 1, 
      isTestRun: true,
      testId,
      team,
      title: charName ? `Тестовый Забег: ${charName}` : "Тестовый Забег",
      rewardGems: isCompleted ? 0 : 50,
      rewardGold: isCompleted ? 0 : 10000
    });
  };

  // ==========================================
  // EVENT 7: LOGIN (7 DAYS)
  // ==========================================
  const lastLoginDate = eventsData.initLastClaimDay || "";
  const loginStreak = eventsData.initStreak || 0;
  const alreadyCheckedIn = lastLoginDate === todayStr;

  const handleCheckIn = () => {
    if (alreadyCheckedIn) return;
    const nextStreak = loginStreak >= 7 ? 1 : loginStreak + 1;
    updateProfile(p => ({
      ...p, gems: p.gems + 160, gold: p.gold + (nextStreak * 5000),
      events: { ...p.events, initStreak: nextStreak, initLastClaimDay: todayStr }
    }));
  };

  return (
    <div className="flex flex-col md:flex-row items-start rounded-3xl border border-white/10 bg-[#08080a] overflow-hidden select-none">
      {/* Sidebar */}
      <div className="w-full md:w-56 lg:w-64 md:border-r border-b md:border-b-0 border-white/5 bg-[#0a0a0a] p-4 flex flex-col gap-2 shrink-0 md:sticky md:top-0">
        <h3 className="text-white/30 text-xs font-black uppercase tracking-widest mb-2 px-2">События</h3>
        
        {[
          {
            id: 'POST_LETTER' as EidoliaEventId,
            title: 'Почта без отправителя',
            combatPrefix: 'post230_combat_letter',
            icon: <Mail className="h-4 w-4 shrink-0 text-amber-300" />,
            activeCls: 'border-amber-400/40 bg-amber-950/35 text-white'
          },
          {
            id: 'SHIFTING_STREET' as EidoliaEventId,
            title: 'Улица, которой нет на карте',
            combatPrefix: 'post230_combat_street',
            icon: <Compass className="h-4 w-4 shrink-0 text-cyan-300" />,
            activeCls: 'border-cyan-400/40 bg-cyan-950/35 text-white'
          },
          {
            id: 'MARBLE_GAZE' as EidoliaEventId,
            title: 'Взгляд из мраморной галереи',
            combatPrefix: 'post230_combat_gallery',
            icon: <Eye className="h-4 w-4 shrink-0 text-rose-300" />,
            activeCls: 'border-rose-400/45 bg-rose-950/40 text-white'
          }
        ].map((item) => {
          const clearedCount = [1, 2, 3].filter((lvl) =>
            clearedPost230Combats.includes(`${item.combatPrefix}_${lvl}`)
          ).length;
          return (
            <button
              key={item.id}
              onClick={() => setSubTab(item.id)}
              className={cn(
                'flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition shrink-0 cursor-pointer',
                subTab === item.id
                  ? item.activeCls
                  : 'border-white/5 bg-[#111111]/40 text-white/65 hover:bg-white/5'
              )}
            >
              {item.icon}
              <span className="min-w-0 flex-1 truncate">{item.title}</span>
              {clearedCount === 3 ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <span className="text-[11px] font-mono tabular-nums text-white/40 shrink-0">
                  {clearedCount}/3
                </span>
              )}
            </button>
          );
        })}

        {/* TEST RUN */}
        <button 
          onClick={() => setSubTab('TESTRUN')} 
          className={cn(
            "flex items-center gap-2 px-4 py-3 rounded-xl font-bold transition shrink-0 cursor-pointer", 
            subTab === 'TESTRUN' ? "bg-amber-500/20 text-amber-300 shadow-lg border border-amber-500/30" : "text-white/50 hover:bg-[#1a1a1a]/50"
          )}
        >
          <Swords className="w-4 h-4" /> 
          <div className="text-left leading-tight">
            <div className="text-[10px] opacity-70">Специальное</div>
            Тестовый Забег
          </div>
        </button>

        <div className="h-px bg-white/10 w-full my-2"></div>

        {/* UPDATE 2.1 */}
        <button 
          onClick={() => setSubTab('UPDATE')} 
          className={cn(
            "flex items-center gap-2 px-4 py-3 rounded-xl font-bold transition shrink-0 cursor-pointer", 
            subTab === 'UPDATE' ? "bg-gradient-to-r from-rose-700 to-red-700 text-white shadow-lg shadow-rose-950/40" : "text-white/50 hover:bg-[#1a1a1a]/50"
          )}
        >
          <Gift className="w-4 h-4" /> Обновление 2.1
        </button>

        {/* LOGIN 7 DAYS */}
        <button 
          onClick={() => setSubTab('LOGIN')} 
          className={cn(
            "flex items-center gap-2 px-4 py-3 rounded-xl font-bold transition shrink-0", 
            subTab === 'LOGIN' ? "bg-indigo-600 text-white" : "text-white/50 hover:bg-[#1a1a1a]/50"
          )}
        >
          <Sparkles className="w-4 h-4" /> Инициализация
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8 bg-black/40">
        {(subTab === 'POST_LETTER' || subTab === 'SHIFTING_STREET' || subTab === 'MARBLE_GAZE') && (
          <EidoliaEvents
            eventId={subTab}
            profile={profile}
            updateProfile={updateProfile}
            setRoute={setRoute}
          />
        )}

        {/* ======================================================== */}
        {/* TAB 5: TEST RUN (BANNER SQUADS)                          */}
        {/* ======================================================== */}
        {subTab === 'TESTRUN' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-amber-900/40 to-black border border-amber-500/30 rounded-3xl p-6 relative overflow-hidden">
               <h2 className="text-2xl sm:text-3xl font-black text-amber-400 uppercase tracking-tight flex items-center gap-3">
                 <Swords className="w-8 h-8" /> Тестовый Забег (Баннеры 2.1)
               </h2>
               <p className="text-sm text-white/60 mt-2 max-w-2xl leading-relaxed">
                 Испытайте персонажей текущих баннеров в сбалансированных синергетических отрядах на среднем уровне прокачки! Получите 50 Гемов за каждое первое прохождение.
               </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {testRuns.map((tr) => {
                const isCompleted = completedTestRuns.includes(tr.id);
                const charSplash = getCharSplash(tr.char);
                const charName = tr.title || characterBlueprints[tr.char]?.(tr.char, 1, 0, []).name || tr.char;
                return (
                  <div key={tr.id} className="relative rounded-2xl overflow-hidden border border-white/10 group h-56">
                    <img src={charSplash || ''} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 transition duration-500 scale-105 group-hover:scale-110" alt="splash" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4 flex flex-col justify-end">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xl font-black text-white">{charName}</h3>
                          {tr.desc && <p className="text-[10px] text-amber-300/80 font-mono">{tr.desc}</p>}
                        </div>
                        {isCompleted && (
                          <span className="text-[10px] font-bold text-green-400 bg-green-500/20 border border-green-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Пройдено
                          </span>
                        )}
                      </div>
                      
                      {/* Squad members roster preview */}
                      <div className="flex items-center gap-2 mt-2 mb-3">
                        {tr.team.map((tid, i) => {
                          const cInfo = characterBlueprints[tid]?.(tid, 1, 0, []);
                          return (
                            <div key={i} className="flex flex-col items-center">
                              <div className="w-9 h-9 rounded-full border border-white/20 overflow-hidden bg-black/60 shadow-md">
                                <img src={getCharSplash(tid) || ''} className="w-full h-full object-cover" alt={tid} />
                              </div>
                              <span className="text-[8px] font-mono text-white/60 truncate max-w-[40px] text-center mt-0.5">{cInfo?.name || tid}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className={cn("text-xs font-mono font-bold px-2 py-1 rounded", isCompleted ? "text-white/40 bg-white/5 line-through" : "text-amber-400 bg-amber-500/10")}>
                          <Gem className="inline h-3.5 w-3.5" /> 50 Гемов {isCompleted && <span className="no-underline text-white/40 text-[10px] ml-1">(получено)</span>}
                        </span>
                        {isCompleted ? (
                          <button 
                            onClick={() => handleStartTestRun(tr.id, tr.team, charName)} 
                            className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white/80 rounded-lg text-xs font-bold uppercase tracking-wider transition border border-white/10 flex items-center gap-1 active:scale-95 cursor-pointer"
                            title="Повторить забег (без наград)"
                          >
                            Повтор
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleStartTestRun(tr.id, tr.team, charName)} 
                            className="px-6 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-amber-900/50 active:scale-95 cursor-pointer"
                          >
                            Испытать
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: UPDATE 2.1 (800 GEMS)                              */}
        {/* ======================================================== */}
        {subTab === 'UPDATE' && (
          <div className="flex min-h-full flex-col items-center justify-start py-4 sm:py-6 w-full max-w-lg mx-auto">
            <div className="w-full bg-gradient-to-b from-[#16080c] to-[#0a0709] border border-rose-500/35 rounded-3xl p-8 flex flex-col items-center text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-600 via-red-500 to-amber-400" />
              <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center mb-4">
                <Gem className="h-7 w-7 text-rose-300" />
              </div>
              <h2 className="text-2xl font-black text-white mb-1.5">Обновление 2.1</h2>
              <p className="text-sm font-bold text-rose-300 mb-3">«Красный кардинал»</p>
              <p className="text-sm text-white/65 mb-6 leading-relaxed">
                Эхо белого здания и алый отзвук в мраморной галерее открыли три новых городских испытания Эйдолии — с маршрутом Ренна, блуждающей улицей Лиоры и зеркальными печатями Весперис. Заберите 800 Камней Истока в честь выхода версии 2.1!
              </p>
              
              <div className="flex items-center gap-3 mb-8 bg-rose-950/35 px-6 py-3 rounded-2xl border border-rose-500/30">
                 <Gem className="h-6 w-6 text-rose-300" />
                 <span className="text-2xl font-black text-rose-200 font-mono tabular-nums tracking-widest">800</span>
              </div>
              
              <button 
                onClick={() => {
                  updateProfile(p => {
                    if (p.events?.update21Claimed) return p;
                    return ({
                      ...p, gems: p.gems + 800, events: { ...p.events, update21Claimed: true }
                    });
                  });
                }}
                disabled={profile.events?.update21Claimed}
                className={cn(
                  "w-full py-3.5 rounded-2xl font-black uppercase tracking-widest text-xs transition cursor-pointer active:scale-95 shadow-lg", 
                  profile.events?.update21Claimed
                    ? "bg-white/5 text-white/30 border border-white/5 cursor-not-allowed" 
                    : "bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 text-white hover:from-rose-400 hover:to-red-500 shadow-rose-950/60"
                )}
              >
                {profile.events?.update21Claimed
                  ? "Получено"
                  : <span className="inline-flex items-center justify-center gap-2"><Gem className="h-4 w-4" /> Получить 800</span>}
              </button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 8: LOGIN (7 DAYS)                                    */}
        {/* ======================================================== */}
        {subTab === 'LOGIN' && (
          <div className="bg-[#111111] border border-white/5 rounded-3xl p-6 space-y-6 max-w-2xl mx-auto">
            <h2 className="text-xl font-black text-indigo-400 uppercase tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5" /> Проект: Инициализация (7 Дней Входа)
            </h2>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const isClaimed = loginStreak >= day;
                const isToday = loginStreak + 1 === day && !alreadyCheckedIn;
                return (
                  <div key={day} className={cn("aspect-square rounded-2xl border flex flex-col items-center justify-center p-2", isClaimed ? "bg-indigo-900/30 border-indigo-500/50" : isToday ? "bg-indigo-600 border-indigo-400 shadow-lg scale-105 z-10" : "bg-[#0a0a0a] border-white/5 opacity-50")}>
                    <span className={cn("text-[10px] font-bold mb-1", (isClaimed || isToday) ? "text-white" : "text-white/40")}>День {day}</span>
                    {isClaimed ? <CheckCircle2 className="w-5 h-5 text-indigo-400" /> : <Gift className={cn("w-5 h-5", isToday ? "text-white animate-pulse" : "text-white/20")} />}
                    <span className={cn("text-[10px] mt-1 font-mono font-bold flex items-center gap-1", (isClaimed || isToday) ? "text-indigo-200" : "text-white/30")}>+160 <Gem className="h-3 w-3" /></span>
                  </div>
                );
              })}
            </div>
            <button onClick={handleCheckIn} disabled={alreadyCheckedIn} className={cn("w-full py-4 rounded-2xl font-black uppercase text-sm flex justify-center gap-2", alreadyCheckedIn ? "bg-[#1a1a1a] text-white/30 border border-white/5" : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg")}>
              {alreadyCheckedIn ? "Синхронизация завершена" : "Синхронизировать"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
