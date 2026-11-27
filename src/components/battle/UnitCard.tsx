import React from 'react';
import { Shield } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Combatant } from '../../types';
import { SnowDustAura } from '../SnowDustAura';
import {
  VoltageCircuitAura,
  OvercoolFrostAura,
  AzurePetalsAura,
  KairenFrostShardsAura,
  KairenColdMarkAura,
  DuelReticleAura,
  CyrusDuelistAura,
  RavenPhantomAura,
  NereusSeaGardenAura,
  NereusSeaFlowerAura,
  IvaFloraBondAura,
  IvaThornDebuffAura,
  KernTectonicAura,
  AelitaThornsEmpowerAura,
  MaestroConductorAura,
  MaestroIsolationTargetAura,
  IneffaMirrorAura,
  GotkaPuppetAura,
  VolosatinyaHairAura,
  VairenDarkFloraAura,
  FenrisBeastModeAura,
  KronaTimeAura,
  AurumGoldAura,
  ZephyrMirrorAura,
  LioraCardAura,
  AlaricSanctuaryAura,
  MirielMirrorAura,
} from './UnitCardAuras';
import { EffectsOverlay } from '../EffectsOverlay';

interface UnitCardProps {
  unit: Combatant;
  isPlayer: boolean;
  isActive: boolean;
  isAttacking: boolean;
  isTargetable: boolean;
  hasRavenInParty: boolean;
  isLioraWorldActive?: boolean;
  onSelect: (target: Combatant, isPlayer: boolean) => void;
  onRegisterRef: (uid: string, el: any) => void;
}

export const UnitCard: React.FC<UnitCardProps> = React.memo(({
  unit,
  isPlayer,
  isActive,
  isAttacking,
  isTargetable,
  hasRavenInParty,
  isLioraWorldActive = false,
  onSelect,
  onRegisterRef,
}) => {
  const isDead = unit.stats.hp <= 0;
  const hpPercent = (unit.stats.hp / unit.stats.maxHp) * 100;

  const handleRef = React.useCallback((el: any) => {
    if (onRegisterRef) onRegisterRef(unit.uid, el);
  }, [unit.uid, onRegisterRef]);

  const handleClick = React.useCallback(() => {
    if (!isDead) onSelect(unit, isPlayer);
  }, [isDead, onSelect, unit, isPlayer]);

  return (
    <div 
      onClick={handleClick}
      data-unit-uid={unit.uid}
      style={{ 
        transform: isAttacking 
          ? (isPlayer ? 'translateY(-30px) translateX(15px) rotate(4deg) scale(1.08)' : 'translateY(30px) translateX(-15px) rotate(-4deg) scale(1.08)')
          : isActive ? 'translateY(-6px) scale(1.08)' : 'none',
        transition: 'transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.18s ease-out',
        zIndex: isAttacking || isActive ? 50 : 1,
      }}
      className={cn(
        "relative flex flex-col p-0 rounded-xl sm:rounded-2xl border-2 cursor-pointer flex-1 min-w-[70px] sm:min-w-[80px] max-w-[95px] sm:max-w-[120px] shadow-lg group bg-[#0a0a0a] select-none",
        unit.color,
        isActive ? "ring-2 sm:ring-4 ring-yellow-400 ring-offset-2 sm:ring-offset-4 ring-offset-gray-950 border-white shadow-md" : "border-white/10 opacity-90",
        isDead ? "opacity-30 grayscale cursor-not-allowed contrast-75 brightness-50" : "hover:scale-105 hover:opacity-100",
        isTargetable && !isDead ? "animate-pulse cursor-crosshair border-white ring-2 ring-white ring-offset-2 ring-offset-gray-900" : ""
      )}
    >
      {!isPlayer && (unit.buffs.rennAddressatTurns || 0) > 0 && (
        <div className="absolute inset-0 z-20 rounded-xl border-2 border-amber-300/80 shadow-[inset_0_0_18px_rgba(251,191,36,0.28)] pointer-events-none" />
      )}
      {/* Snow Dust Aura on Enemy (Снежная пыль) */}
      <SnowDustAura 
        active={Boolean(!isPlayer && unit.buffs.snowDust && unit.buffs.snowDust > 0 && !isDead)} 
        stacks={unit.buffs.snowDust} 
      />

      {/* Dynamic Character Visual Auras (Вольта, Снежана, Авелин, Кайрен, Сайрус, Рейвен, Нереус, Ива, Керн) */}
      <LioraCardAura unit={unit} isDead={isDead} isWorldActive={isPlayer && isLioraWorldActive} />
      <VoltageCircuitAura unit={unit} isDead={isDead} />
      <OvercoolFrostAura unit={unit} isDead={isDead} />
      <AzurePetalsAura unit={unit} isDead={isDead} />
      <KairenFrostShardsAura unit={unit} isDead={isDead} />
      <KairenColdMarkAura unit={unit} isDead={isDead} />
      <DuelReticleAura unit={unit} isDead={isDead} />
      <CyrusDuelistAura unit={unit} isDead={isDead} />
      <RavenPhantomAura unit={unit} isDead={isDead} isPlayer={isPlayer} hasRavenInParty={hasRavenInParty} />
      <NereusSeaGardenAura unit={unit} isDead={isDead} />
      <NereusSeaFlowerAura unit={unit} isDead={isDead} />
      <IvaFloraBondAura unit={unit} isDead={isDead} />
      <IvaThornDebuffAura unit={unit} isDead={isDead} />
      <KernTectonicAura unit={unit} isDead={isDead} />
      <AelitaThornsEmpowerAura unit={unit} isDead={isDead} />
      <MaestroConductorAura unit={unit} isDead={isDead} />
      <MaestroIsolationTargetAura unit={unit} isDead={isDead} />
      <IneffaMirrorAura unit={unit} isDead={isDead} />
      <GotkaPuppetAura unit={unit} isDead={isDead} />
      <VolosatinyaHairAura unit={unit} isDead={isDead} />
      <VairenDarkFloraAura unit={unit} isDead={isDead} />
      <FenrisBeastModeAura unit={unit} isDead={isDead} />
      <KronaTimeAura unit={unit} isDead={isDead} />
      <AurumGoldAura unit={unit} isDead={isDead} />
      <ZephyrMirrorAura unit={unit} isDead={isDead} />
      <AlaricSanctuaryAura unit={unit} isDead={isDead} />
      <MirielMirrorAura unit={unit} isDead={isDead} />

      {/* Upper Splashart Wrapper */}
      <div className="relative w-full aspect-[1.15] sm:aspect-square rounded-t-[6px] sm:rounded-t-[10px] overflow-hidden bg-[#111111]/60 flex-shrink-0">
        {unit.image ? (
          <img 
            src={unit.image} 
            alt={unit.name} 
            className={cn(
              "w-full h-full object-cover scale-105 group-hover:scale-120 transition-transform duration-700 opacity-95 group-hover:opacity-100", 
              unit.name.includes("БОСС") && "brightness-125 contrast-125"
            )} 
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl bg-[#1a1a1a]">
            {unit.id === "cmh" ? "🔥" : unit.id === "hofmannita" ? "🎤" : "⚔️"}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/40 via-transparent to-transparent" />
        {unit.name.includes("БОСС") && <div className="absolute inset-0 bg-indigo-500/10 mix-blend-overlay animate-pulse" />}
        {unit.id === "hofmannita" && (unit.buffs.hofmannitaMainStageTurns || 0) > 0 && (
          <div className="absolute inset-1 rounded-t-lg border border-fuchsia-300/70 shadow-[inset_0_0_24px_rgba(232,121,249,0.35)] animate-pulse pointer-events-none" />
        )}
        {unit.id === "cmh" && !isDead && ((unit.buffs.cmhFullRaveTurns || 0) > 0 || (unit.buffs.cmhOverbeatTurns || 0) > 0) && (
          <div className="absolute inset-1 rounded-t-lg border border-orange-300/70 shadow-[inset_0_0_24px_rgba(249,115,22,0.4)] animate-pulse pointer-events-none" />
        )}
        {unit.id === "hofmannita" && !isDead && (
          (unit.buffs.hofmannitaNeonSceneTurns || 0) > 0 ||
          (unit.buffs.hofmannitaMainStageTurns || 0) > 0 ||
          (unit.buffs.hofmannitaOverdriveTurns || 0) > 0
        ) && (
          <div className="absolute inset-0 z-20 overflow-hidden pointer-events-none">
            <div className={cn(
              "absolute inset-x-1 top-1 h-1 rounded-full blur-[1px]",
              (unit.buffs.hofmannitaOverdriveTurns || 0) > 0
                ? "bg-fuchsia-100 shadow-[0_0_12px_rgba(255,255,255,0.9)]"
                : "bg-fuchsia-400/80 shadow-[0_0_10px_rgba(232,121,249,0.8)]"
            )} />
            <div className="absolute -right-5 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-fuchsia-200/70 border-dashed anim-bloom-rotate" />
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex h-5 items-end gap-0.5 opacity-90">
              {[7, 13, 9, 17, 11, 15, 6].map((height, index) => (
                <span
                  key={index}
                  className="w-1 rounded-t-sm bg-fuchsia-200 shadow-[0_0_5px_rgba(232,121,249,0.9)] animate-pulse"
                  style={{ height: `${height}px`, animationDelay: `${index * 70}ms` }}
                />
              ))}
            </div>
            {(unit.buffs.hofmannitaOverdriveTurns || 0) > 0 && (
              <div className="absolute inset-0 bg-gradient-to-t from-fuchsia-500/15 via-transparent to-violet-400/10 animate-pulse" />
            )}
          </div>
        )}

        {/* Buff Icons & Aura inside Splashart Wrapper for clean layout */}
        <div className="absolute top-1 right-1 flex flex-col gap-0.5 items-end z-30">
          {unit.aura && (
            <div 
              className={cn(
                "w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-[8px] sm:text-[10px] text-white font-black rounded border border-white/40 uppercase shadow-lg",
                unit.aura === "Hydro" ? "bg-blue-600" :
                unit.aura === "Pyro" ? "bg-red-600" :
                unit.aura === "Dendro" ? "bg-green-600" :
                unit.aura === "Electro" ? "bg-purple-600" :
                unit.aura === "Cryo" ? "bg-cyan-500" :
                unit.aura === "Geo" ? "bg-orange-600" : "bg-gray-500"
              )}
            >
              {unit.aura.substring(0, 1)}
            </div>
          )}
           
          <div className="flex gap-0.5 flex-wrap justify-end max-w-[40px]">
            {unit.id === "hofmannita" && <div className="text-[7px] bg-fuchsia-900 text-fuchsia-100 font-black rounded-sm px-0.5 border border-fuchsia-300/70" title="ХАЙП">🎤{unit.buffs.hofmannitaHype || 0}</div>}
            {unit.id === "cmh" && <div className="text-[7px] bg-red-950 text-orange-100 font-black rounded-sm px-0.5 border border-orange-400/70" title="БИТЫ">🎧{unit.buffs.cmhBits || 0}/{unit.constellation >= 1 ? 8 : 6}</div>}
            {(unit.buffs.cmhRhythmTurns ?? 0) > 0 && <div className="text-[7px] bg-orange-950 text-orange-200 font-bold rounded-sm px-0.5 border border-orange-400/50" title="РИТМ">🎚️{unit.buffs.cmhRhythmTurns}</div>}
            {(unit.buffs.cmhFullRaveTurns ?? 0) > 0 && <div className="text-[7px] bg-red-700 text-white font-black rounded-sm px-0.5 border border-orange-200 animate-pulse" title="FULL RAVE">🔥RAVE:{unit.buffs.cmhFullRaveTurns}</div>}
            {(unit.buffs.cmhOverbeatTurns ?? 0) > 0 && <div className="text-[7px] bg-orange-700 text-white font-black rounded-sm px-0.5 border border-orange-200 animate-pulse" title="OVERBEAT">💥OB:{unit.buffs.cmhOverbeatTurns}</div>}
            {(unit.buffs.cmhFinalDropTurns ?? 0) > 0 && <div className="text-[7px] bg-red-950 text-orange-100 font-black rounded-sm px-0.5 border border-red-300 animate-pulse" title="FINAL DROP">🔥FD:{unit.buffs.cmhFinalDropTurns}</div>}
            {(unit.buffs.cmhEncoreTurns ?? 0) > 0 && <div className="text-[7px] bg-amber-700 text-white font-black rounded-sm px-0.5 border border-amber-200" title="ENCORE">🎤ENC</div>}
            {(unit.buffs.cmhBassTurns ?? 0) > 0 && <div className="text-[7px] bg-red-950 text-orange-200 font-bold rounded-sm px-0.5 border border-orange-400/60" title="Оглушающий бас: Pyro RES -15%">🔊-{unit.buffs.cmhBassResDown || 15}%</div>}
            {(unit.buffs.lioraShelterTurns ?? 0) > 0 && <div className="text-[7px] bg-sky-950 text-sky-100 font-bold rounded-sm px-0.5 border border-sky-300/60" title={`Укрытие Лиоры: ${unit.buffs.lioraShelterTurns} хода`}>☂️{unit.buffs.lioraShelterTurns}</div>}
            {unit.id === "liora" && (unit.buffs.lioraWorldTurns ?? 0) > 0 && <div className="text-[7px] bg-cyan-800 text-cyan-100 font-bold rounded-sm px-0.5 border border-cyan-300/60" title="Мир Лиоры">🌧️{unit.buffs.lioraWorldTurns}</div>}
            {unit.id === "liora" && (unit.buffs.lioraMirrorTurns ?? 0) > 0 && <div className="text-[7px] bg-indigo-800 text-indigo-100 font-bold rounded-sm px-0.5 border border-indigo-300/60" title="Зеркальная Лиора">🪞</div>}
            {(unit.buffs.rennAddressatTurns ?? 0) > 0 && <div className="text-[7px] bg-amber-950 text-amber-100 font-bold rounded-sm px-0.5 border border-amber-300/70" title={`Адресат: ${unit.buffs.rennAddressatTurns} хода`}>✉️{unit.buffs.rennAddressatTurns}</div>}
            {(unit.buffs.rennPhysicalResDownTurns ?? 0) > 0 && <div className="text-[7px] bg-orange-950 text-orange-200 font-bold rounded-sm px-0.5 border border-orange-300/60" title={`Physical RES −10%: ${unit.buffs.rennPhysicalResDownTurns} хода`}>⚔️−10%</div>}
            {unit.id === "renn" && (unit.buffs.rennExpressTurns ?? 0) > 0 && <div className="text-[7px] bg-amber-700 text-white font-black rounded-sm px-0.5 border border-amber-200/80 animate-pulse" title="Экспресс-режим">🚚{unit.buffs.rennExpressTurns}</div>}
            {unit.id === "renn" && (unit.buffs.rennRouteTurns ?? 0) > 0 && <div className="text-[7px] bg-yellow-900 text-yellow-100 font-bold rounded-sm px-0.5 border border-yellow-300/70" title="Точный маршрут: +20% к следующей атаке по адресу">🎯</div>}
            {(unit.buffs.hofmannitaNeonSceneTurns ?? 0) > 0 && <div className="text-[7px] bg-violet-950 text-fuchsia-200 font-bold rounded-sm px-0.5 border border-fuchsia-400/50" title="Неоновая сцена">🎤{unit.buffs.hofmannitaNeonSceneTurns}</div>}
            {(unit.buffs.hofmannitaMainStageTurns ?? 0) > 0 && <div className="text-[7px] bg-fuchsia-700 text-white font-black rounded-sm px-0.5 border border-fuchsia-200 animate-pulse" title="MAIN STAGE">🎵{unit.buffs.hofmannitaMainStageTurns}</div>}
            {(unit.buffs.hofmannitaOverdriveTurns ?? 0) > 0 && <div className="text-[7px] bg-fuchsia-100 text-fuchsia-950 font-black rounded-sm px-0.5 border border-white animate-pulse" title="OVERDRIVE">⚡OD:{unit.buffs.hofmannitaOverdriveTurns}</div>}
            {(unit.buffs.hofmannitaVipTurns ?? 0) > 0 && <div className="text-[7px] bg-fuchsia-600 text-white font-bold rounded-sm px-0.5 border border-fuchsia-200" title="VIP">⭐VIP</div>}
            {(unit.buffs.hofmannitaBrokenRhythmTurns ?? 0) > 0 && <div className="text-[7px] bg-fuchsia-950 text-fuchsia-200 font-bold rounded-sm px-0.5 border border-fuchsia-400/60" title="Разбитый ритм: -15% Электро-сопротивления">🎵{unit.buffs.hofmannitaBrokenRhythmTurns}</div>}
            {unit.buffs.duelMark > 0 && <div className="text-[7px] bg-red-950 text-red-200 font-bold rounded-sm px-0.5 border border-red-500/60 shadow-sm" title="Метка дуэли">ДУЭЛЬ</div>}
            {unit.buffs.shield > 0 && <Shield className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-emerald-300 shadow-sm" />}
            {unit.buffs.puppets > 0 && <div className="text-[7px] bg-red-700 text-white rounded-sm px-0.5 border border-white/20 font-bold">🎭{unit.buffs.puppets}</div>}
            {unit.buffs.frenzyStacks > 0 && <div className="text-[7px] bg-amber-600 text-white rounded-sm px-0.5 border border-white/20 font-bold">🔥{unit.buffs.frenzyStacks}</div>}
            {unit.buffs.joyStacks > 0 && <div className="text-[7px] bg-purple-600 text-white rounded-sm px-0.5 border border-white/20 font-bold">✨{unit.buffs.joyStacks}</div>}
            {unit.buffs.thorns > 0 && <div className="text-[7px] bg-emerald-700 text-white rounded-sm px-0.5 border border-white/20 font-bold">🌿{unit.buffs.thorns}</div>}
            {unit.buffs.roseEmbers > 0 && <div className="text-[7px] bg-rose-700 text-white rounded-sm px-0.5 border border-white/20 font-bold">🌹{unit.buffs.roseEmbers}</div>}
            {unit.buffs.trapStacks > 0 && <div className="text-[7px] bg-orange-700 text-white rounded-sm px-0.5 border border-white/20 font-bold">💣{unit.buffs.trapStacks}</div>}
            {unit.buffs.isolationMark > 0 && <div className="text-[7px] bg-purple-600 text-white rounded-sm px-0.5 border border-purple-400 font-bold">🎯{unit.buffs.isolationMark}</div>}
            {(unit.buffs.voltage ?? 0) > 0 && <div className="text-[7px] bg-violet-600 text-yellow-300 font-bold rounded-sm px-0.5 border border-yellow-400/40">⚡{unit.buffs.voltage}</div>}
            {(unit.buffs.conductionCircuit ?? 0) > 0 && <div className="text-[7px] bg-cyan-600 text-white font-bold rounded-sm px-0.5 border border-cyan-300/40">🔄{unit.buffs.conductionCircuit}</div>}
            {(unit.buffs.kairenShards ?? 0) > 0 && <div className="text-[7px] bg-sky-600 text-white font-bold rounded-sm px-0.5 border border-sky-300/40" title="Осколки инея">❄️{unit.buffs.kairenShards}</div>}
            {(unit.buffs.kairenWinterTurns ?? 0) > 0 && <div className="text-[7px] bg-cyan-900 text-cyan-200 font-bold rounded-sm px-0.5 border border-cyan-400/50" title="Вечная зима">👑{unit.buffs.kairenWinterTurns}</div>}
            {(unit.buffs.kairenFrostTurns ?? 0) > 0 && <div className="text-[7px] bg-cyan-800 text-cyan-100 font-bold rounded-sm px-0.5 border border-cyan-300/40" title="Иней (+20% Cryo)">❄️+{unit.buffs.kairenFrostTurns}</div>}
            {(unit.buffs.kairenColdMark ?? 0) > 0 && <div className="text-[7px] bg-sky-950 text-cyan-300 font-bold rounded-sm px-0.5 border border-cyan-400 animate-pulse" title="Холодная метка (C4)">❄️🎯{unit.buffs.kairenColdMark}</div>}
            {(unit.buffs.kairenC6CryoBuff ?? 0) > 0 && <div className="text-[7px] bg-indigo-900 text-cyan-100 font-bold rounded-sm px-0.5 border border-cyan-200" title="Конец вечной зимы: +30% Cryo">🏔️{unit.buffs.kairenC6CryoBuff}</div>}
            {(unit.buffs.avelinePetals ?? 0) > 0 && <div className="text-[7px] bg-pink-600 text-white font-bold rounded-sm px-0.5 border border-pink-300/40">🌸{unit.buffs.avelinePetals}</div>}
            {(unit.buffs.avelineGardenTurns ?? 0) > 0 && <div className="text-[7px] bg-sky-700 text-cyan-200 font-bold rounded-sm px-0.5 border border-sky-400/40" title="Лазурный сад">🪷{unit.buffs.avelineGardenTurns}</div>}
            {(unit.buffs.avelineGreatFlowerTurns ?? 0) > 0 && <div className="text-[7px] bg-fuchsia-800 text-fuchsia-100 font-bold rounded-sm px-0.5 border border-fuchsia-400/50" title="Вечное цветение">🌺{unit.buffs.avelineGreatFlowerTurns}</div>}
            {unit.buffs.nereusFlower && (unit.buffs.nereusFlower.hits > 0) && <div className="text-[7px] bg-teal-800 text-cyan-200 font-bold rounded-sm px-0.5 border border-cyan-400/50" title="Морской цветок">🪸{unit.buffs.nereusFlower.hits}</div>}
            {(unit.buffs.nereusGardenTurns ?? 0) > 0 && <div className="text-[7px] bg-teal-900 text-cyan-100 font-bold rounded-sm px-0.5 border border-teal-400/50" title="Сад вечного моря">🌊{unit.buffs.nereusGardenTurns}</div>}
            {(unit.buffs.snowDust ?? 0) > 0 && <div className="text-[7px] bg-cyan-700 text-cyan-100 font-bold rounded-sm px-0.5 border border-cyan-300/40">❄️{unit.buffs.snowDust}</div>}
            {(unit.buffs.whiteField ?? 0) > 0 && <div className="text-[7px] bg-sky-800 text-sky-100 font-bold rounded-sm px-0.5 border border-sky-300/40">🌨️{unit.buffs.whiteField}</div>}
            {(unit.buffs.ivaFloralBondTurns ?? 0) > 0 && <div className="text-[7px] bg-emerald-900 text-emerald-200 font-bold rounded-sm px-0.5 border border-emerald-400/50" title="Связь с флорой">🌿{unit.buffs.ivaFloralBondTurns}</div>}
            {(unit.buffs.ivaBloomTurns ?? 0) > 0 && <div className="text-[7px] bg-emerald-800 text-emerald-100 font-bold rounded-sm px-0.5 border border-emerald-300/40" title="Цветение">🌸{unit.buffs.ivaBloomTurns}</div>}
            {(unit.buffs.kernOverloadTurns ?? 0) > 0 && <div className="text-[7px] bg-amber-900 text-amber-200 font-bold rounded-sm px-0.5 border border-amber-400/50" title="Перенапряжение (+10% АТК)">⚡{unit.buffs.kernOverloadTurns}</div>}
            {(unit.buffs.kernQBonusTurns ?? 0) > 0 && <div className="text-[7px] bg-orange-950 text-amber-300 font-bold rounded-sm px-0.5 border border-amber-500/50" title="Усиление Q (+15% АТК)">💥{unit.buffs.kernQBonusTurns}</div>}
            {unit.buffs.kernCritOverloadActive && <div className="text-[7px] bg-rose-950 text-amber-300 font-bold rounded-sm px-0.5 border border-amber-400 animate-pulse" title="Критическое перенапряжение (C6)">🌋C6</div>}
            {(unit.buffs.kernC2DefStacks ?? 0) > 0 && <div className="text-[7px] bg-stone-800 text-amber-300 font-bold rounded-sm px-0.5 border border-amber-400/40" title="Каменная кровь (C2)">🛡️+{unit.buffs.kernC2DefStacks * 10}%</div>}
            {unit.buffs.vairenDarkSeeds?.length > 0 && <div className="text-[7px] bg-emerald-950 text-emerald-300 font-bold rounded-sm px-0.5 border border-emerald-500/50" title="Семена мрака">🌱{unit.buffs.vairenDarkSeeds.length}</div>}
            {unit.buffs.vairenDarkFlowers?.length > 0 && <div className="text-[7px] bg-emerald-900 text-emerald-100 font-bold rounded-sm px-0.5 border border-emerald-400/60" title="Цветы мрака">🥀{unit.buffs.vairenDarkFlowers.length}</div>}
            {(unit.buffs.vairenForestHeartStacks ?? 0) > 0 && <div className="text-[7px] bg-green-950 text-green-300 font-bold rounded-sm px-0.5 border border-green-400/50" title="Сердце леса (+10% Dendro DMG на слот 1)">💚+{unit.buffs.vairenForestHeartStacks * 10}%</div>}
            {(unit.buffs.vairenWildBloomStacks ?? 0) > 0 && <div className="text-[7px] bg-teal-950 text-teal-300 font-bold rounded-sm px-0.5 border border-teal-400/50" title="Дикое цветение (C1)">🌾{unit.buffs.vairenWildBloomStacks}</div>}
            {(unit.buffs.vairenEternalBloomStacks ?? 0) > 0 && <div className="text-[7px] bg-emerald-800 text-emerald-200 font-bold rounded-sm px-0.5 border border-emerald-300 animate-pulse" title="Вечное цветение (C6)">🌸C6:{unit.buffs.vairenEternalBloomStacks}/3</div>}
            {unit.id === 'fenris' && (
              <div 
                className={cn(
                  "text-[7px] font-black rounded-sm px-0.5 border shadow-sm",
                  unit.buffs.beastMode === 'Protective' 
                    ? "bg-emerald-950 text-emerald-300 border-emerald-500/70" 
                    : "bg-red-950 text-red-300 border-red-500/70 animate-pulse"
                )}
                title={unit.buffs.beastMode === 'Protective' ? "Режим Зверя: Защита" : "Режим Зверя: Атака"}
              >
                {unit.buffs.beastMode === 'Protective' ? '🛡️ЗАЩ' : '🔥АТК'}
              </div>
            )}
            {unit.id === 'krona' && <div className="text-[7px] bg-cyan-950 text-cyan-200 font-bold rounded-sm px-0.5 border border-cyan-400/60" title="Хроно-вектор">⏳</div>}
            {unit.id === 'aurum' && <div className="text-[7px] bg-amber-950 text-amber-200 font-bold rounded-sm px-0.5 border border-yellow-500/60" title="Осколки роскоши">🪙</div>}
            {unit.id === 'zephyr' && <div className="text-[7px] bg-purple-950 text-purple-200 font-bold rounded-sm px-0.5 border border-purple-400/60" title="Зеркальная призма">🪞</div>}
            {unit.id === 'alaric' && <div className="text-[7px] bg-amber-950 text-amber-200 font-black rounded-sm px-0.5 border border-amber-400/70" title={`Долг веры: ${unit.buffs.alaricFaithStacks?.length || 0}/8`}>⚖️{unit.buffs.alaricFaithStacks?.length || 0}/8</div>}
            {(unit.buffs.alaricVowTurns ?? 0) > 0 && <div className="text-[7px] bg-stone-900 text-amber-200 font-bold rounded-sm px-0.5 border border-amber-400/60" title={`Священный обет: ${unit.buffs.alaricVowTurns} х.`}>🛡️{unit.buffs.alaricVowTurns}</div>}
            {unit.id === 'alaric' && (unit.buffs.alaricCovenantField?.turns ?? 0) > 0 && <div className="text-[7px] bg-yellow-900 text-yellow-100 font-black rounded-sm px-0.5 border border-yellow-300/70 animate-pulse" title={`Поле Завета: ${unit.buffs.alaricCovenantField?.turns} х.`}>🏛️{unit.buffs.alaricCovenantField?.turns}</div>}
            {unit.id === 'alaric' && unit.constellation >= 6 && unit.buffs.alaricLastVowCharges === 0 && !unit.buffs.alaricC6SaveUsed && <div className="text-[7px] bg-amber-800 text-yellow-100 font-black rounded-sm px-0.5 border border-yellow-200" title="C6: резервное спасение 20% HP готово">C6🛡️</div>}
            {unit.id === 'miriel' && (unit.buffs.mirielMirrorTurns ?? 0) > 0 && <div className="text-[7px] bg-cyan-950 text-cyan-200 font-black rounded-sm px-0.5 border border-cyan-400/70" title={`Искажённое зеркало: ${unit.buffs.mirielMirrorTurns} х.`}>🪞{unit.buffs.mirielMirrorTurns}х</div>}
            {(unit.buffs.mirielCryoResStacks ?? 0) > 0 && (unit.buffs.mirielCryoResTurns ?? 0) > 0 && <div className="text-[7px] bg-cyan-950 text-cyan-200 font-bold rounded-sm px-0.5 border border-cyan-400/60" title={`Крио RES -${Math.min((unit.buffs.mirielCryoResPerStack || 4) >= 6 ? 18 : 12, (unit.buffs.mirielCryoResStacks || 0) * (unit.buffs.mirielCryoResPerStack || 4))}%`}>❄️-{Math.min((unit.buffs.mirielCryoResPerStack || 4) >= 6 ? 18 : 12, (unit.buffs.mirielCryoResStacks || 0) * (unit.buffs.mirielCryoResPerStack || 4))}%</div>}
            {(unit.buffs.mirielDistortionTurns ?? 0) > 0 && <div className="text-[7px] bg-sky-900 text-cyan-100 font-bold rounded-sm px-0.5 border border-sky-300/60" title={`Искажение (C4): +10% Cryo урона (${unit.buffs.mirielDistortionTurns} х.)`}>🌀+10%</div>}
            {(unit.buffs.mirielFragileTurns ?? 0) > 0 && <div className="text-[7px] bg-slate-900 text-sky-200 font-bold rounded-sm px-0.5 border border-sky-400/60" title="Хрупкое отражение (C5): -20% урона, без Отпечатка">💥Хрупк</div>}
            {(unit.buffs.mirielLastEchoTurns ?? 0) > 0 && <div className="text-[7px] bg-cyan-800 text-white font-black rounded-sm px-0.5 border border-cyan-200 animate-pulse" title="Последнее эхо (C6): следующая атака будет перенаправлена">🪞Эхо</div>}
            {(unit.buffs.echoOathStacks ?? 0) > 0 && (
              <div
                className={cn(
                  "text-[7px] font-black rounded-sm px-0.5 border",
                  (unit.buffs.echoOathStacks ?? 0) >= 5
                    ? "bg-amber-700 text-yellow-100 border-yellow-300 animate-pulse"
                    : "bg-stone-900 text-amber-300 border-amber-500/60"
                )}
                title={`Клятва, пережившая вечность: ${unit.buffs.echoOathStacks}/5 (+${(unit.buffs.echoOathDefPctPerStack || 0) * (unit.buffs.echoOathStacks || 0)}% DEF, ${unit.buffs.echoOathTurns || 0} х.)`}
              >
                🛡️К:{unit.buffs.echoOathStacks}/5
              </div>
            )}
            {(unit.buffs.echoMirrorStacks ?? 0) > 0 && (unit.buffs.echoMirrorTurns ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-cyan-950 text-cyan-200 border-cyan-400/70"
                title={`След на холодном стекле: ${unit.buffs.echoMirrorStacks}/3 (+${(unit.buffs.echoMirrorCryoPerStack || 0) * (unit.buffs.echoMirrorStacks || 0)}% Крио урона, ${unit.buffs.echoMirrorTurns || 0} х.)`}
              >
                🪞+{(unit.buffs.echoMirrorCryoPerStack || 0) * (unit.buffs.echoMirrorStacks || 0)}%
              </div>
            )}
            {(unit.buffs.echoFlowerGardenStacks ?? 0) > 0 && (unit.buffs.echoFlowerGardenTurns ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-sky-950 text-sky-200 border-sky-400/70"
                title={`Сад вечного прилива: ${unit.buffs.echoFlowerGardenStacks}/3 (+${(unit.buffs.echoFlowerGardenBonusPerStack || 0) * (unit.buffs.echoFlowerGardenStacks || 0)}% Элем. урона, ${unit.buffs.echoFlowerGardenTurns || 0} х.)`}
              >
                🌊+{(unit.buffs.echoFlowerGardenBonusPerStack || 0) * (unit.buffs.echoFlowerGardenStacks || 0)}%
              </div>
            )}
            {(unit.buffs.soloPartTurns ?? 0) > 0 && (unit.buffs.soloPartSingleDmgPct ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-purple-950 text-purple-200 border-purple-400/70"
                title={`Сольная партия: +${unit.buffs.soloPartSingleDmgPct}% урона одиночных атак и +${unit.buffs.soloPartDebuffDmgPct || 6}% по целям с дебаффом (${unit.buffs.soloPartTurns} х.)`}
              >
                🎻+{unit.buffs.soloPartSingleDmgPct}%
              </div>
            )}
            {(unit.buffs.echoInterceptTurns ?? 0) > 0 && (unit.buffs.echoInterceptDmgPct ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-violet-950 text-violet-200 border-violet-400/70"
                title={`Перехват: +${unit.buffs.echoInterceptDmgPct}% урона${unit.buffs.echoInterceptPersonal ? ' и +8% Электро урона мега-атакам' : ''} (${unit.buffs.echoInterceptTurns} х.)`}
              >
                ⚡+{unit.buffs.echoInterceptDmgPct}%
              </div>
            )}
            {(unit.buffs.echoSignalTurns ?? 0) > 0 && (unit.buffs.echoSignalStacks ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-indigo-950 text-indigo-200 border-indigo-400/70"
                title={`Непрерывная передача: ${unit.buffs.echoSignalStacks}/2 (+${(unit.buffs.echoSignalDmgPerStack || 0) * (unit.buffs.echoSignalStacks || 0)}% урона, ${unit.buffs.echoSignalTurns} х.)`}
              >
                📡+{((unit.buffs.echoSignalDmgPerStack || 0) * (unit.buffs.echoSignalStacks || 0))}%
              </div>
            )}
            {(unit.buffs.echoSynapseTurns ?? 0) > 0 && (unit.buffs.echoSynapseStacks ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-purple-950 text-purple-200 border-purple-400/70"
                title={`Синапс: ${unit.buffs.echoSynapseStacks}/3 (+${(unit.buffs.echoSynapseStacks || 0) * 5}% ATK, ${unit.buffs.echoSynapseTurns} х.)`}
              >
                🧠+{(unit.buffs.echoSynapseStacks || 0) * 5}%
              </div>
            )}
            {(unit.buffs.echoInkOathTurns ?? 0) > 0 && (unit.buffs.echoInkOathActivePct ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-amber-950 text-amber-200 border-amber-400/70"
                title={`Защищённая запись: +${unit.buffs.echoInkOathActivePct}% ATK${unit.buffs.echoInkOathGeoDmgBoost ? ` и +${unit.buffs.echoInkOathGeoDmgBoost}% Гео урона` : ''} (${unit.buffs.echoInkOathTurns} х.)`}
              >
                📜+{unit.buffs.echoInkOathActivePct}%
              </div>
            )}
            {(unit.buffs.echoInkOathDmgRedTurns ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-stone-900 text-yellow-200 border-yellow-400/70"
                title={`Клятва, оставленная чернилами: -8% получаемого урона (${unit.buffs.echoInkOathDmgRedTurns} х.)`}
              >
                🛡️-8%
              </div>
            )}
            {(unit.buffs.echoHuntStacks ?? 0) > 0 && (
              <div
                className={cn(
                  "text-[7px] font-black rounded-sm px-0.5 border",
                  (unit.buffs.echoHuntStacks ?? 0) >= 3
                    ? "bg-amber-800 text-amber-100 border-amber-300 animate-pulse"
                    : "bg-emerald-950 text-emerald-200 border-emerald-400/70"
                )}
                title={`Охотничий инстинкт: ${unit.buffs.echoHuntStacks}/3 (+${(unit.buffs.echoHuntStacks || 0) * (unit.buffs.echoHuntAtkPctPerStack || 0)}% ATK${(unit.buffs.echoHuntStacks ?? 0) >= 3 ? `, след. атака +${unit.buffs.echoHuntExtraDmgPct || 40}% ATK` : ''})`}
              >
                🐾{unit.buffs.echoHuntStacks}/3
              </div>
            )}
            {unit.id === 'fenris' && unit.buffs.echoHuntBeastBonusReady && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-lime-950 text-lime-200 border-lime-400/70"
                title="Два следа на одной тропе: следующий удар Зверя нанесёт +12% урона"
              >
                🐺+12%
              </div>
            )}
            {(unit.buffs.penitentVowBuffTurns ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-amber-950 text-amber-200 border-amber-400/70"
                title={`Вериги Искупления: +15% ATK и +15% DEF (${unit.buffs.penitentVowBuffTurns} х.)`}
              >
                ⛓️+15%
              </div>
            )}
            {(unit.buffs.frostGlassResDownTurns ?? 0) > 0 && (
              <div
                className="text-[7px] font-black rounded-sm px-0.5 border bg-cyan-950 text-cyan-200 border-cyan-300/70"
                title={`Ледяное Зазеркалье: сопротивление снижено на 12% (${unit.buffs.frostGlassResDownTurns} х.)`}
              >
                ❄️-12%R
              </div>
            )}
          </div>
        </div>
      </div>

      {isActive && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-[100] pointer-events-none">
          <div className={cn("w-2 h-2 rounded-full shadow-sm animate-pulse", unit.name.includes("БОСС") ? "bg-red-500" : "bg-yellow-400")} />
          <div className={cn("text-[10px] font-black uppercase text-white px-2 py-0.5 rounded-full tracking-widest shadow-md whitespace-nowrap shadow-2xl", unit.name.includes("БОСС") ? "bg-red-600" : "bg-yellow-500")}>
            {unit.name.includes("БОСС") ? "БОСС" : "Ходит"}
          </div>
        </div>
      )}

      {/* Lower Info Wrapper */}
      <div className="p-1.5 sm:p-2 flex flex-col gap-1 sm:gap-1.5 bg-[#0a0a0a]/95 rounded-b-[6px] sm:rounded-b-[10px] flex-grow">
        <div className={cn(
          "text-white font-black text-[9px] sm:text-xs uppercase tracking-tight text-center truncate shadow-sm",
          unit.name.includes("БОСС") && "text-red-400 sm:text-sm font-black"
        )}>
          {unit.name}
        </div>
        
        {/* HP Bar (GPU CSS transition) */}
        <div className="relative w-full bg-black/60 h-2 sm:h-2.5 rounded-full overflow-hidden border border-white/10 shadow-inner">
          <div 
            style={{ width: `${Math.max(0, Math.min(100, hpPercent))}%` }}
            className={cn(
              "h-full relative rounded-full transition-all duration-300 ease-out",
              hpPercent > 50 ? "bg-gradient-to-r from-green-600 to-green-400" : hpPercent > 20 ? "bg-gradient-to-r from-yellow-600 to-yellow-400" : "bg-gradient-to-r from-red-600 to-red-400"
            )}
          >
            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20" />
          </div>
        </div>
        <div className="flex justify-between items-center text-[8px] sm:text-[10px] font-black text-white uppercase leading-none mt-0.5">
           <span className="text-white/50">HP</span>
           <span className="tabular-nums tracking-tight">
             {unit.isTrainingDummy
               ? '∞'
               : unit.stats.maxHp >= 10000000
               ? `${(unit.stats.hp / 1000000).toFixed(1)}M / ${(unit.stats.maxHp / 1000000).toFixed(1)}M`
               : `${Math.round(unit.stats.hp)} / ${Math.round(unit.stats.maxHp)}`
             }
           </span>
        </div>
        
        {/* ATB Bar (GPU CSS transition) */}
        <div className="w-full bg-black/40 h-1 sm:h-1.5 rounded-full overflow-hidden border border-white/5 shadow-inner">
          <div 
            className="bg-yellow-400 h-full rounded-full transition-transform duration-100 ease-linear" 
            style={{ transform: `scaleX(${unit.atb / 100})`, transformOrigin: 'left' }} 
          />
        </div>
      </div>

      <EffectsOverlay unitId={unit.uid} ref={handleRef} />
    </div>
  );
});
