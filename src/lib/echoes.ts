import { Combatant, EchoInstance, Skill } from '../types';
import { ECHO_TEMPLATES, getEchoStatValue } from '../data/echoes';

export const resolveEchoPullRarity = (
  roll: number,
  pityS: number,
  pityA: number
): { rarity: 'S' | 'A' | 'B'; pityS: number; pityA: number } => {
  const nextPityS = pityS + 1;
  const nextPityA = pityA + 1;
  const rarity = roll < 0.05 || nextPityS >= 80
    ? 'S'
    : roll < 0.25 || nextPityA >= 10
      ? 'A'
      : 'B';

  return {
    rarity,
    pityS: rarity === 'S' ? 0 : nextPityS,
    pityA: rarity === 'A' ? 0 : nextPityA
  };
};

export const applyEchoToCombatant = (
  combatant: Combatant,
  echoId: string | null | undefined,
  inventory: EchoInstance[]
): void => {
  const echo = inventory.find(item => item.id === echoId);
  const template = echo ? ECHO_TEMPLATES[echo.templateId] : undefined;
  if (!echo || !template) return;

  const firstStat = getEchoStatValue(template, 'first', echo.level);
  const secondStat = getEchoStatValue(template, 'second', echo.level);
  const elementalHpBonus = template.elementalResonance?.element === combatant.element
    ? template.elementalResonance.hpPercent || 0
    : 0;

  const applyStat = (type: string, value: number) => {
    if (type === 'hpPercent') {
      combatant.stats.maxHp = Math.floor(combatant.stats.maxHp * (1 + value / 100));
      combatant.stats.hp = combatant.stats.maxHp;
    } else if (type === 'atkPercent') {
      combatant.stats.atk = Math.floor(combatant.stats.atk * (1 + value / 100));
    } else if (type === 'atk') {
      combatant.stats.atk += value;
    } else if (type === 'critRate') {
      combatant.stats.critRate = (combatant.stats.critRate || 5) + value;
    } else if (type === 'critDamage') {
      combatant.stats.critDamage = (combatant.stats.critDamage || 50) + value;
    } else if (type === 'def') {
      combatant.stats.def += Math.round(value);
    } else if (type === 'defPercent') {
      combatant.stats.def = Math.floor(combatant.stats.def * (1 + value / 100));
    } else if (type === 'spdPercent') {
      combatant.stats.spd = Math.min(180, Math.round(combatant.stats.spd * (1 + value / 100)));
    }
  };
  applyStat(template.stats.first.type, firstStat + (template.stats.first.type === 'hpPercent' ? elementalHpBonus : 0));
  applyStat(template.stats.second.type, secondStat + (template.stats.second.type === 'hpPercent' ? elementalHpBonus : 0));

  if (template.elementalResonance?.element === combatant.element) {
    if (template.elementalResonance.atkPercent) {
      combatant.stats.atk = Math.floor(combatant.stats.atk * (1 + template.elementalResonance.atkPercent / 100));
    }
    if (template.elementalResonance.defPercent) {
      combatant.stats.def = Math.floor(combatant.stats.def * (1 + template.elementalResonance.defPercent / 100));
    }
    if (template.elementalResonance.critDamagePercent) {
      combatant.stats.critDamage = (combatant.stats.critDamage || 50) + template.elementalResonance.critDamagePercent;
    }
    combatant.buffs.pyroDmgBoost =
      (combatant.buffs.pyroDmgBoost || 0) + (template.elementalResonance.pyroDamagePercent || 0);
    combatant.buffs.dendroDmgBoost =
      (combatant.buffs.dendroDmgBoost || 0) + (template.elementalResonance.dendroDamagePercent || 0);
    combatant.buffs.electroDmgBoost =
      (combatant.buffs.electroDmgBoost || 0) + (template.elementalResonance.electroDamagePercent || 0);
    if (template.elementalResonance.conditionalDebuffDamagePercent) {
      combatant.buffs.echoSignalElectroDmgBoost =
        (combatant.buffs.echoSignalElectroDmgBoost || 0) + template.elementalResonance.conditionalDebuffDamagePercent;
    }
    if (template.elementalResonance.conditionalGeoDamagePercent) {
      combatant.buffs.echoInkOathGeoDmgBoost =
        (combatant.buffs.echoInkOathGeoDmgBoost || 0) + template.elementalResonance.conditionalGeoDamagePercent;
    }
  }

  if (template.id === 'streets_remember_rain') {
    combatant.buffs.echoRainMultiplier =
      (template.passive.valuesByResonance[echo.resonance - 1] || 0) / 100;
  }
  if (template.id === 'when_the_last_rose_burns') {
    combatant.buffs.echoRoseAtkPerActivation =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoRoseCombinedActivationBonus = 4;
  }
  if (template.id === 'streets_remember_rain' && template.personalResonance?.characterIds.includes(combatant.id)) {
    combatant.buffs.echoRainLioraHealPercent =
      template.personalResonance.echoHealingHpPercent || 0;
  }
  if (template.id === 'when_the_last_rose_burns' && template.personalResonance?.characterIds.includes(combatant.id)) {
    combatant.buffs.echoRoseSelinaPersonal = true;
    combatant.buffs.echoRoseSelinaAtkPercent = template.personalResonance.atkPercent || 0;
    combatant.buffs.echoRoseSelinaSkillName = template.personalResonance.skillName;
    combatant.buffs.echoRoseSelinaDurationTurns = template.personalResonance.durationTurns || 2;
  }
  if (template.id === 'oath_of_the_last_ember') {
    combatant.buffs.echoCinderAtkPerStack =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoCinderCritDamagePerBurningStack =
      template.passive.secondaryValuesByResonance?.[echo.resonance - 1] || 0;
    combatant.buffs.echoCinderPersonal =
      Boolean(template.personalResonance?.characterIds.includes(combatant.id));
  }
  if (template.id === 'the_right_of_the_last_shot') {
    combatant.buffs.echoLastShotDamageBoost =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    if (template.personalResonance?.characterIds.includes(combatant.id)) {
      combatant.buffs.echoLastShotCyrusAtkPercent = 10;
    }
  }
  if (template.id === 'oath_that_outlived_eternity') {
    combatant.buffs.echoOathDefPctPerStack =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoOathUltBonusPct =
      template.passive.secondaryValuesByResonance?.[echo.resonance - 1] || 0;
    combatant.buffs.echoOathBaseDef = combatant.stats.def;
    if (template.personalResonance?.characterIds.includes(combatant.id)) {
      combatant.buffs.echoOathPersonal = true;
      combatant.buffs.echoOathAlaricFaithDmgPerStack =
        template.personalResonance.faithDmgPerStackPercent || 10;
    }
  }
  if (template.id === 'mirror_remembering_the_touch') {
    combatant.buffs.echoMirrorCryoPerStack =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    if (template.personalResonance?.characterIds.includes(combatant.id)) {
      combatant.buffs.echoMirrorPersonal = true;
    }
  }
  if (template.id === 'where_flowers_remember_the_sea') {
    combatant.buffs.echoFlowerGardenBasePerStack =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoFlowerGardenPersonal = Boolean(
      template.personalResonance?.characterIds.includes(combatant.id)
    );
  }
  if (template.id === 'applause_in_an_empty_hall') {
    combatant.buffs.echoApplauseSingleTargetPct =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoApplauseDebuffDmgPct = 6;
    if (template.personalResonance?.characterIds.includes(combatant.id)) {
      combatant.buffs.echoApplauseMaestroCritRate = 12;
    }
  }
  if (template.id === 'beyond_protocol') {
    combatant.buffs.echoInterceptDmgPct =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    if (template.personalResonance?.characterIds.includes(combatant.id)) {
      combatant.buffs.echoInterceptPersonal = true;
    }
  }
  if (template.id === 'echo_beyond_the_signal') {
    combatant.buffs.echoSignalDmgPerStack =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoSynapseBaseAtk = combatant.stats.atk;
    if (template.personalResonance?.characterIds.includes(combatant.id)) {
      combatant.buffs.echoSignalPersonal = true;
    }
  }
  if (template.id === 'oath_left_in_ink') {
    combatant.buffs.echoInkOathAtkPct =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    if (template.personalResonance?.characterIds.includes(combatant.id)) {
      combatant.buffs.echoInkOathMoYanPersonal = true;
    }
  }
  if (template.id === 'two_tracks_on_one_path') {
    combatant.buffs.echoHuntAtkPctPerStack =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoHuntExtraDmgPct =
      template.passive.secondaryValuesByResonance?.[echo.resonance - 1] || 0;
    if (template.personalResonance?.characterIds.includes(combatant.id)) {
      combatant.buffs.echoHuntPersonal = true;
    }
  }
  if (template.passive.damageCondition) {
    combatant.buffs.echoPassiveDamagePercent =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoPassiveDamageCondition = template.passive.damageCondition;
  }
  if (template.passive.statType) {
    applyStat(
      template.passive.statType,
      template.passive.valuesByResonance[echo.resonance - 1] || 0
    );
  }
};

export const syncOathEchoDefBuff = (unit: Combatant): void => {
  const stacks = unit.buffs.echoOathStacks || 0;
  const pct = unit.buffs.echoOathDefPctPerStack || 0;
  const baseDef = unit.buffs.echoOathBaseDef ?? unit.stats.def;
  const targetDelta = stacks > 0 && pct > 0 ? Math.floor(baseDef * pct * stacks / 100) : 0;
  const prevDelta = unit.buffs.echoOathDefBuffAmount || 0;
  if (targetDelta !== prevDelta) {
    unit.stats.def = Math.max(1, unit.stats.def - prevDelta + targetDelta);
    unit.buffs.echoOathDefBuffAmount = targetDelta;
  }
};

const grantOathEchoStack = (
  unit: Combatant,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void,
  sourceLabel?: string,
): void => {
  if (!unit.buffs.echoOathDefPctPerStack || unit.stats.hp <= 0) return;
  const nextStacks = Math.min(5, (unit.buffs.echoOathStacks || 0) + 1);
  unit.buffs.echoOathStacks = nextStacks;
  unit.buffs.echoOathTurns = 2;
  unit.buffs.echoOathFresh = true;
  syncOathEchoDefBuff(unit);

  const totalPct = (unit.buffs.echoOathDefPctPerStack || 0) * nextStacks;
  const tag = sourceLabel ? ` • ${sourceLabel}` : '';
  floatText?.(unit.uid, `Клятва ${nextStacks}/5 (+${totalPct}% DEF)${tag}`, 'text-amber-300 font-bold text-xs');
  addLog?.(
    `${unit.name}: «Нести то, что не вынести другим»${sourceLabel ? ` (${sourceLabel})` : ''} — ${nextStacks}/5 (+${totalPct}% DEF).`,
  );
};

export const triggerOathEchoHit = (
  target: Combatant,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void,
): void => {
  grantOathEchoStack(target, floatText, addLog);
};

export const triggerOathEchoRedirect = (
  alaric: Combatant,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void,
): void => {
  if (!alaric.buffs.echoOathDefPctPerStack || !alaric.buffs.echoOathPersonal || alaric.stats.hp <= 0) return;
  if (alaric.buffs.echoOathRedirectUsedThisTurn) return;
  alaric.buffs.echoOathRedirectUsedThisTurn = true;
  grantOathEchoStack(alaric, floatText, addLog, 'Обет');
};

export const consumeOathEchoUltStacks = (
  unit: Combatant,
  addLog?: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void,
): void => {
  if (!unit.buffs.echoOathUltConsumedPending) return;
  unit.buffs.echoOathUltConsumedPending = false;
  unit.buffs.echoOathStacks = 0;
  unit.buffs.echoOathTurns = 0;
  unit.buffs.echoOathFresh = false;
  syncOathEchoDefBuff(unit);
  floatText?.(unit.uid, '✦ Клятва: разрядка (0/5)', 'text-amber-300 font-bold text-xs');
  addLog?.(`${unit.name}: усиленный ультимейт Отголоска «Клятва, пережившая вечность» расходует все 5 зарядов.`);
};

export const triggerCinderEcho = (
  source: Combatant,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void
): void => {
  if (!source.buffs.echoCinderAtkPerStack) return;
  source.buffs.echoCinderStacks = Math.min(2, (source.buffs.echoCinderStacks || 0) + 1);
  source.buffs.echoCinderTurns = 2;
  source.buffs.echoCinderFresh = true;
  floatText?.(source.uid, `Угольная закалка ×${source.buffs.echoCinderStacks}`, 'text-orange-300 font-bold text-xs');
  addLog?.(`${source.name}: «Угольная закалка» — ${source.buffs.echoCinderStacks}/2.`);
};

export const triggerMirrorTouchEchoRedirect = (
  unit: Combatant | undefined,
  isUnitTurnActive: boolean,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void,
): void => {
  if (!unit || !unit.buffs.echoMirrorCryoPerStack || unit.stats.hp <= 0) return;
  const nextStacks = Math.min(3, (unit.buffs.echoMirrorStacks || 0) + 1);
  unit.buffs.echoMirrorStacks = nextStacks;
  unit.buffs.echoMirrorTurns = 2;
  unit.buffs.echoMirrorFresh = isUnitTurnActive;

  const totalPct = unit.buffs.echoMirrorCryoPerStack * nextStacks;
  floatText?.(unit.uid, `🪞 След ${nextStacks}/3 (+${totalPct}% Крио)`, 'text-cyan-300 font-bold text-xs');
  addLog?.(`${unit.name}: «След на холодном стекле» — ${nextStacks}/3 (+${totalPct}% Крио урона, 2 х.).`);
};

export const refreshMirrorTouchEchoResonance = (
  miriel: Combatant | undefined,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void,
): void => {
  if (!miriel || miriel.stats.hp <= 0 || !miriel.buffs.echoMirrorPersonal || !miriel.buffs.echoMirrorCryoPerStack) return;
  if ((miriel.buffs.echoMirrorStacks || 0) <= 0) return;

  miriel.buffs.echoMirrorTurns = 2;
  miriel.buffs.echoMirrorFresh = true;
  const totalPct = miriel.buffs.echoMirrorCryoPerStack * (miriel.buffs.echoMirrorStacks || 0);
  floatText?.(miriel.uid, `🪞 Созвучие: +${totalPct}% Крио (2 х.)`, 'text-cyan-200 font-black text-xs');
  addLog?.(`Созвучие «Зеркало, помнящее прикосновение»: длительность усиления Крио урона (+${totalPct}%) обновлена до 2 ходов.`);
};

export const hasEchoDebuffOrMark = (target: Combatant): boolean =>
  Boolean(
    target.buffs.thorns ||
    target.buffs.poison ||
    target.buffs.frozen ||
    target.buffs.burn ||
    target.buffs.mute ||
    target.buffs.resDown ||
    target.buffs.bleed ||
    target.buffs.duelMark ||
    target.buffs.isolationMark ||
    target.buffs.critOvercool ||
    target.buffs.overcool ||
    target.buffs.frostbite ||
    target.buffs.snowDust ||
    target.buffs.echoBurningTurns ||
    target.buffs.mirielCryoResTurns ||
    target.buffs.mirielDistortionTurns ||
    target.buffs.mirielFragileTurns ||
    target.buffs.mirielLastEchoTurns ||
    target.buffs.frostGlassResDownTurns ||
    target.buffs.rennAddressatTurns ||
    target.buffs.rennPhysicalResDownTurns ||
    target.buffs.hofmannitaBrokenRhythmTurns ||
    target.buffs.cmhBassTurns ||
    (target.buffs.vulnerable || 0) > 0 ||
    (target.buffs.spd || 0) < 0 ||
    (target.buffs.def || 0) < 0 ||
    (target.buffs.atk || 0) < 0
  );

export const hasEchoStatusOrDebuff = (target: Combatant): boolean =>
  Boolean(target.aura) || hasEchoDebuffOrMark(target);

export const syncSynapseEchoAtkBuff = (unit: Combatant): void => {
  const stacks = unit.buffs.echoSynapseStacks || 0;
  const baseAtk = unit.buffs.echoSynapseBaseAtk ?? unit.stats.atk;
  const targetDelta = stacks > 0 ? Math.floor(baseAtk * 5 * stacks / 100) : 0;
  const prevDelta = unit.buffs.echoSynapseAtkBuffAmount || 0;
  if (targetDelta !== prevDelta) {
    unit.buffs.atk = (unit.buffs.atk || 0) - prevDelta + targetDelta;
    unit.buffs.echoSynapseAtkBuffAmount = targetDelta;
  }
};

export const triggerSignalEchoHit = (
  source: Combatant,
  targetHasStatusOrDebuff: boolean,
  actionId: string,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void
): void => {
  if (source.isEnemy || source.stats.hp <= 0 || !targetHasStatusOrDebuff) return;
  const dmgPerStack = source.buffs.echoSignalDmgPerStack || 0;
  if (dmgPerStack <= 0) return;
  if (source.buffs.echoSignalLastActionId === actionId) return;

  source.buffs.echoSignalLastActionId = actionId;
  const nextSignalStacks = Math.min(2, (source.buffs.echoSignalStacks || 0) + 1);
  source.buffs.echoSignalStacks = nextSignalStacks;
  source.buffs.echoSignalTurns = 2;
  source.buffs.echoSignalFresh = true;

  const totalDmgPct = nextSignalStacks * dmgPerStack;
  let synapseText = '';
  if (source.buffs.echoSignalPersonal && source.id === 'neuron') {
    const nextSynapseStacks = Math.min(3, (source.buffs.echoSynapseStacks || 0) + 1);
    source.buffs.echoSynapseStacks = nextSynapseStacks;
    source.buffs.echoSynapseTurns = 2;
    source.buffs.echoSynapseFresh = true;
    syncSynapseEchoAtkBuff(source);
    synapseText = ` • Синапс ${nextSynapseStacks}/3 (+${nextSynapseStacks * 5}% ATK)`;
  }

  floatText?.(
    source.uid,
    `📡 Передача ${nextSignalStacks}/2 (+${totalDmgPct}%)${synapseText ? ` · ⚡Синапс ${source.buffs.echoSynapseStacks}/3` : ''}`,
    'text-indigo-300 font-bold text-xs'
  );
  addLog?.(
    `${source.name}: «Непрерывная передача» — ${nextSignalStacks}/2 (+${totalDmgPct}% урона, 2 х.)${synapseText}.`
  );
};

export const syncInkOathEchoAtkBuff = (unit: Combatant): void => {
  const pct = (unit.buffs.echoInkOathTurns || 0) > 0 ? (unit.buffs.echoInkOathActivePct || 0) : 0;
  if (unit.buffs.echoInkOathBaseAtk === undefined) {
    unit.buffs.echoInkOathBaseAtk = unit.stats.atk - (unit.buffs.echoInkOathAtkDelta || 0);
  }
  const baseAtk = unit.buffs.echoInkOathBaseAtk;
  const targetDelta = pct > 0 ? Math.floor(baseAtk * pct / 100) : 0;
  const prevDelta = unit.buffs.echoInkOathAtkDelta || 0;
  if (targetDelta !== prevDelta) {
    unit.stats.atk = Math.max(1, unit.stats.atk - prevDelta + targetDelta);
    unit.buffs.echoInkOathAtkDelta = targetDelta;
  }
  if (pct <= 0) {
    unit.buffs.echoInkOathBaseAtk = undefined;
  }
};

export const triggerInkOathEcho = (
  source: Combatant,
  party: Combatant[],
  addLog?: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void,
  activeActorUid?: string
): void => {
  const atkPct = source.buffs.echoInkOathAtkPct || 0;
  if (source.isEnemy || source.stats.hp <= 0 || atkPct <= 0) return;

  source.buffs.echoInkOathTriggeredThisAction = true;
  const actorUid = activeActorUid ?? source.uid;
  let grantedAny = false;

  party.forEach(ally => {
    if (ally.stats.hp <= 0) return;
    const currentActive = (ally.buffs.echoInkOathTurns || 0) > 0 ? (ally.buffs.echoInkOathActivePct || 0) : 0;
    ally.buffs.echoInkOathActivePct = Math.max(currentActive, atkPct);
    ally.buffs.echoInkOathTurns = 2;
    ally.buffs.echoInkOathFresh = ally.uid === actorUid;
    syncInkOathEchoAtkBuff(ally);
    grantedAny = true;
    floatText?.(
      ally.uid,
      `📜 Запись (+${ally.buffs.echoInkOathActivePct}% ATK)`,
      'text-amber-200 font-bold text-xs'
    );
  });

  if (grantedAny) {
    addLog?.(
      `${source.name}: «Пока чернила не высохнут» — весь отряд получает «Защищённую запись» (+${atkPct}% ATK, 2 х.).`
    );
  }
};

export const triggerInkOathMoYanPersonal = (
  source: Combatant,
  party: Combatant[],
  addLog?: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void,
  activeActorUid?: string
): void => {
  if (source.isEnemy || source.id !== 'moyan' || !source.buffs.echoInkOathMoYanPersonal || source.stats.hp <= 0) {
    return;
  }
  const actorUid = activeActorUid ?? source.uid;
  party.forEach(ally => {
    if (ally.stats.hp <= 0) return;
    ally.buffs.echoInkOathDmgRedTurns = 2;
    ally.buffs.echoInkOathDmgRedFresh = ally.uid === actorUid;
    floatText?.(ally.uid, '🛡️ -8% входящего урона (2 х.)', 'text-yellow-200 font-bold text-xs');
  });
  addLog?.(
    'Созвучие «Клятва, оставленная чернилами»: лечение «Оживления рукописи» усилено на 15%, весь отряд получает 8% снижения получаемого урона на 2 хода.'
  );
};

export const syncHuntInstinctEchoAtkBuff = (unit: Combatant): void => {
  const stacks = unit.buffs.echoHuntStacks || 0;
  const pct = unit.buffs.echoHuntAtkPctPerStack || 0;
  if (stacks > 0 && unit.buffs.echoHuntBaseAtk === undefined) {
    unit.buffs.echoHuntBaseAtk = unit.stats.atk - (unit.buffs.echoHuntAtkDelta || 0);
  }
  const baseAtk = unit.buffs.echoHuntBaseAtk ?? (unit.stats.atk - (unit.buffs.echoHuntAtkDelta || 0));
  const targetDelta = stacks > 0 && pct > 0 ? Math.floor(baseAtk * pct * stacks / 100) : 0;
  const prevDelta = unit.buffs.echoHuntAtkDelta || 0;
  if (targetDelta !== prevDelta) {
    unit.stats.atk = Math.max(1, unit.stats.atk - prevDelta + targetDelta);
    unit.buffs.echoHuntAtkDelta = targetDelta;
  }
  if (stacks <= 0) {
    unit.buffs.echoHuntBaseAtk = undefined;
  }
};

export const grantHuntInstinctStack = (
  unit: Combatant,
  sourceKey: string | undefined,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void,
  reasonLabel?: string
): void => {
  if (unit.isEnemy || unit.stats.hp <= 0 || !unit.buffs.echoHuntAtkPctPerStack) return;
  if (sourceKey && unit.buffs.echoHuntLastActionKey === sourceKey) return;
  if (sourceKey) {
    unit.buffs.echoHuntLastActionKey = sourceKey;
  }
  const curStacks = unit.buffs.echoHuntStacks || 0;
  if (curStacks >= 3) return;

  const nextStacks = Math.min(3, curStacks + 1);
  unit.buffs.echoHuntStacks = nextStacks;
  syncHuntInstinctEchoAtkBuff(unit);

  const totalPct = nextStacks * (unit.buffs.echoHuntAtkPctPerStack || 0);
  const tag = reasonLabel ? ` • ${reasonLabel}` : '';
  floatText?.(
    unit.uid,
    `🐾 Инстинкт ${nextStacks}/3 (+${totalPct}% ATK)${tag}`,
    nextStacks >= 3 ? 'text-amber-300 font-black text-xs' : 'text-emerald-300 font-bold text-xs'
  );
  addLog?.(
    `${unit.name}: «Инстинкт совместной охоты»${reasonLabel ? ` (${reasonLabel})` : ''} — ${nextStacks}/3 (+${totalPct}% ATK).`
  );
};

export const consumeHuntInstinctDischarge = (
  unit: Combatant,
  floatText?: (targetUid: string, text: string, color: string) => void,
  addLog?: (message: string) => void
): void => {
  if ((unit.buffs.echoHuntStacks || 0) <= 0) return;
  unit.buffs.echoHuntStacks = 0;
  syncHuntInstinctEchoAtkBuff(unit);
  floatText?.(unit.uid, '🐾 Разрядка инстинкта (0/3)', 'text-amber-300 font-bold text-xs');
  addLog?.(`${unit.name}: 3 заряда «Охотничьего инстинкта» поглощены.`);
};

export const advanceEchoEnemyTurn = (unit: Combatant): void => {
  if ((unit.buffs.echoBurningTurns || 0) > 0) {
    unit.buffs.echoBurningTurns = (unit.buffs.echoBurningTurns || 0) - 1;
  }
};

export type EchoActionSnapshot = Map<string, { hp: number; shield: number; atb: number }>;

export const captureEchoActionState = (party: Combatant[]): EchoActionSnapshot =>
  new Map(
    party.map(unit => {
      unit.buffs.frostGlassAtbGainPending = 0;
      unit.buffs.echoCrystallizeShieldGained = 0;
      unit.buffs.echoInkOathTriggeredThisAction = false;
      return [
        unit.uid,
        {
          hp: unit.stats.hp,
          shield: unit.buffs.shield || 0,
          atb: unit.atb
        }
      ];
    })
  );

export const triggerFlowerGardenEchoUltimate = (
  source: Combatant,
  party: Combatant[],
  addLog: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void
): void => {
  const basePerStack = source.buffs.echoFlowerGardenBasePerStack || 0;
  if (basePerStack <= 0 || source.stats.hp <= 0) return;

  const bonusPerStack = basePerStack + (source.buffs.echoFlowerGardenPersonal ? 1 : 0);
  party.forEach(ally => {
    if (ally.stats.hp <= 0) return;
    const nextStacks = Math.min(3, (ally.buffs.echoFlowerGardenStacks || 0) + 1);
    ally.buffs.echoFlowerGardenStacks = nextStacks;
    ally.buffs.echoFlowerGardenBonusPerStack = bonusPerStack;
    ally.buffs.echoFlowerGardenTurns = 2;
    ally.buffs.echoFlowerGardenFresh = ally.uid === source.uid;
    floatText?.(
      ally.uid,
      `🌊 +${nextStacks * bonusPerStack}% Элем. (${nextStacks}/3)`,
      'text-pink-300 font-bold text-xs'
    );
  });

  addLog(
    `${source.name}: «Сад вечного прилива» усиливает элементальный урон отряда (+${bonusPerStack}% за заряд, до 3 стаков на 2 х.).`
  );
};

export const applyApplauseEchoAtbTrigger = (
  source: Combatant,
  party: Combatant[],
  before: EchoActionSnapshot,
  addLog: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void
): void => {
  const singleTargetPct = source.buffs.echoApplauseSingleTargetPct || 0;
  if (singleTargetPct <= 0 || source.stats.hp <= 0) {
    party.forEach(unit => {
      unit.buffs.frostGlassAtbGainPending = 0;
    });
    return;
  }

  const debuffDmgPct = source.buffs.echoApplauseDebuffDmgPct || 6;
  const affectedNames: string[] = [];

  party.forEach(ally => {
    const frostGlassGain = ally.buffs.frostGlassAtbGainPending || 0;
    ally.buffs.frostGlassAtbGainPending = 0;
    if (ally.stats.hp <= 0) return;

    const beforeAtb = before.get(ally.uid)?.atb ?? ally.atb;
    const skillAtbGain = ally.atb - beforeAtb - frostGlassGain;
    if (skillAtbGain > 0.001) {
      ally.buffs.soloPartSingleDmgPct = singleTargetPct;
      ally.buffs.soloPartDebuffDmgPct = debuffDmgPct;
      ally.buffs.soloPartTurns = 1;
      ally.buffs.soloPartFresh = ally.uid === source.uid;
      affectedNames.push(ally.name);
      floatText?.(ally.uid, `🎻 Сольная партия (+${singleTargetPct}%)`, 'text-purple-300 font-bold text-xs');
    }
  });

  if (affectedNames.length > 0) {
    addLog(
      `${source.name}: «Дирижёр последнего аккорда» даёт «Сольную партию» (${affectedNames.join(', ')}): +${singleTargetPct}% урона одиночных атак и +${debuffDmgPct}% по целям с дебаффами (1 х.).`
    );
  }
};

export const triggerInterceptEchoSkill1 = (
  source: Combatant,
  addLog: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void
): void => {
  const dmgPct = source.buffs.echoInterceptDmgPct || 0;
  if (dmgPct <= 0 || source.stats.hp <= 0) return;

  source.buffs.echoInterceptTurns = 2;
  source.buffs.echoInterceptFresh = true;
  floatText?.(source.uid, `⚡ Перехват (+${dmgPct}%)`, 'text-violet-300 font-bold text-xs');
  addLog(`${source.name}: «Полный контроль» активирует «Перехват» (+${dmgPct}% урона на 2 х.).`);
};

export const applyEchoActionEffects = (
  source: Combatant,
  party: Combatant[],
  before: EchoActionSnapshot,
  addLog: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void,
  skillType?: Skill['type'],
  skill?: Skill
): void => {
  consumeOathEchoUltStacks(source, addLog, floatText);
  if (skillType === 'Skill1') {
    triggerInterceptEchoSkill1(source, addLog, floatText);
  }
  if (skillType === 'Skill2') {
    triggerFlowerGardenEchoUltimate(source, party, addLog, floatText);
  }
  applyApplauseEchoAtbTrigger(source, party, before, addLog, floatText);

  const healed = party.some(unit => unit.stats.hp > (before.get(unit.uid)?.hp ?? unit.stats.hp));
  const shielded = party.some(unit => {
    const crystallizeGain = unit.uid === source.uid ? (unit.buffs.echoCrystallizeShieldGained || 0) : 0;
    return ((unit.buffs.shield || 0) - crystallizeGain) > (before.get(unit.uid)?.shield ?? (unit.buffs.shield || 0));
  });

  if ((source.buffs.echoInkOathAtkPct || 0) > 0 && !source.buffs.echoInkOathTriggeredThisAction) {
    const isAllySupportSkill = Boolean(
      skill &&
      (skill.target === 'AllAllies' || skill.target === 'SingleAlly') &&
      /леч|восстан|щит|реген/i.test(`${skill.description} ${skill.statsText || ''}`)
    );
    if (healed || shielded || isAllySupportSkill) {
      triggerInkOathEcho(source, party, addLog, floatText, source.uid);
    }
  }

  party.forEach(unit => {
    unit.buffs.echoCrystallizeShieldGained = 0;
  });
  source.buffs.echoInkOathTriggeredThisAction = false;

  const atkPerActivation = source.buffs.echoRoseAtkPerActivation || 0;
  if (atkPerActivation <= 0) return;

  const newHealTrigger = healed && !source.buffs.echoRoseHealUsedThisTurn;
  const newShieldTrigger = shielded && !source.buffs.echoRoseShieldUsedThisTurn;
  if (!newHealTrigger && !newShieldTrigger) return;

  source.buffs.echoRoseHealUsedThisTurn = Boolean(source.buffs.echoRoseHealUsedThisTurn || newHealTrigger);
  source.buffs.echoRoseShieldUsedThisTurn = Boolean(source.buffs.echoRoseShieldUsedThisTurn || newShieldTrigger);

  const stacks = source.buffs.echoRoseAtkStacks || 0;
  const newStacks = Math.min(2, stacks + Number(newHealTrigger) + Number(newShieldTrigger));
  const gainedStacks = newStacks - stacks;
  const simultaneousBonus = newHealTrigger && newShieldTrigger && gainedStacks > 0
    ? source.buffs.echoRoseCombinedActivationBonus || 0
    : 0;
  const gainedPercent = gainedStacks * atkPerActivation + simultaneousBonus;
  const gainedAtk = Math.floor(source.stats.atk * gainedPercent / 100);
  source.buffs.atk = (source.buffs.atk || 0) + gainedAtk;
  source.buffs.echoRoseAtkBuffAmount = (source.buffs.echoRoseAtkBuffAmount || 0) + gainedAtk;
  source.buffs.echoRoseAtkStacks = newStacks;
  source.buffs.echoRoseAtkTurns = 2;
  source.buffs.echoRoseAtkFresh = true;

  if (gainedAtk > 0) {
    floatText?.(source.uid, `+${gainedPercent}% ATK • Пламя под лепестками`, 'text-rose-300 font-bold text-xs');
    addLog(`${source.name}: «Пламя под лепестками» усиливает ATK на ${gainedPercent}%.`);
  }
};

export const applySelinaEchoResonance = (
  selina: Combatant,
  party: Combatant[],
  addLog: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void
): void => {
  if (!selina.buffs.echoRoseSelinaPersonal) return;

  party.forEach(ally => {
    if (ally.stats.hp <= 0 || (ally.buffs.shield || 0) <= 0) return;
    const atkPercent = selina.buffs.echoRoseSelinaAtkPercent || 0;
    const atkAmount = Math.floor(ally.stats.atk * atkPercent / 100);
    ally.buffs.atk = (ally.buffs.atk || 0) - (ally.buffs.echoRosePersonalAtkAmount || 0) + atkAmount;
    ally.buffs.echoRosePersonalAtkAmount = atkAmount;
    ally.buffs.echoRosePersonalAtkTurns = selina.buffs.echoRoseSelinaDurationTurns || 2;
    ally.buffs.echoRosePersonalAtkFresh = true;
    floatText?.(ally.uid, `+${atkPercent}% ATK • Алая Роза`, 'text-rose-300 font-bold text-xs');
  });
  addLog(`Созвучие «Когда догорит последняя роза»: союзники под щитом Селины получают +${selina.buffs.echoRoseSelinaAtkPercent || 0}% ATK.`);
};

export const advanceEchoTurn = (unit: Combatant): void => {
  unit.buffs.echoRoseHealUsedThisTurn = false;
  unit.buffs.echoRoseShieldUsedThisTurn = false;
  unit.buffs.echoOathRedirectUsedThisTurn = false;
  unit.buffs.echoHuntBeastBonusUsedThisTurn = false;

  if ((unit.buffs.echoOathTurns || 0) > 0) {
    if (unit.buffs.echoOathFresh) {
      unit.buffs.echoOathFresh = false;
    } else {
      unit.buffs.echoOathTurns = (unit.buffs.echoOathTurns || 0) - 1;
      if (unit.buffs.echoOathTurns === 0) {
        unit.buffs.echoOathStacks = 0;
        syncOathEchoDefBuff(unit);
      }
    }
  }

  if ((unit.buffs.echoMirrorTurns || 0) > 0) {
    if (unit.buffs.echoMirrorFresh) {
      unit.buffs.echoMirrorFresh = false;
    } else {
      unit.buffs.echoMirrorTurns = (unit.buffs.echoMirrorTurns || 0) - 1;
      if (unit.buffs.echoMirrorTurns === 0) {
        unit.buffs.echoMirrorStacks = 0;
      }
    }
  }

  if ((unit.buffs.echoCinderTurns || 0) > 0) {
    if (unit.buffs.echoCinderFresh) {
      unit.buffs.echoCinderFresh = false;
    } else {
      unit.buffs.echoCinderTurns = (unit.buffs.echoCinderTurns || 0) - 1;
      if (unit.buffs.echoCinderTurns === 0) {
        unit.buffs.echoCinderStacks = 0;
      }
    }
  }

  if ((unit.buffs.echoRoseAtkTurns || 0) > 0) {
    if (unit.buffs.echoRoseAtkFresh) {
      unit.buffs.echoRoseAtkFresh = false;
    } else {
      unit.buffs.echoRoseAtkTurns = (unit.buffs.echoRoseAtkTurns || 0) - 1;
      if (unit.buffs.echoRoseAtkTurns === 0) {
        unit.buffs.atk = (unit.buffs.atk || 0) - (unit.buffs.echoRoseAtkBuffAmount || 0);
        unit.buffs.echoRoseAtkBuffAmount = 0;
        unit.buffs.echoRoseAtkStacks = 0;
      }
    }
  }

  if ((unit.buffs.echoRosePersonalAtkTurns || 0) > 0) {
    if (unit.buffs.echoRosePersonalAtkFresh) {
      unit.buffs.echoRosePersonalAtkFresh = false;
    } else {
      unit.buffs.echoRosePersonalAtkTurns = (unit.buffs.echoRosePersonalAtkTurns || 0) - 1;
      if (unit.buffs.echoRosePersonalAtkTurns === 0) {
        unit.buffs.atk = (unit.buffs.atk || 0) - (unit.buffs.echoRosePersonalAtkAmount || 0);
        unit.buffs.echoRosePersonalAtkAmount = 0;
      }
    }
  }

  if ((unit.buffs.echoFlowerGardenTurns || 0) > 0) {
    if (unit.buffs.echoFlowerGardenFresh) {
      unit.buffs.echoFlowerGardenFresh = false;
    } else {
      unit.buffs.echoFlowerGardenTurns = (unit.buffs.echoFlowerGardenTurns || 0) - 1;
      if (unit.buffs.echoFlowerGardenTurns === 0) {
        unit.buffs.echoFlowerGardenStacks = 0;
        unit.buffs.echoFlowerGardenBonusPerStack = 0;
      }
    }
  }

  if ((unit.buffs.soloPartTurns || 0) > 0) {
    if (unit.buffs.soloPartFresh) {
      unit.buffs.soloPartFresh = false;
    } else {
      unit.buffs.soloPartTurns = (unit.buffs.soloPartTurns || 0) - 1;
      if (unit.buffs.soloPartTurns === 0) {
        unit.buffs.soloPartSingleDmgPct = 0;
        unit.buffs.soloPartDebuffDmgPct = 0;
      }
    }
  }

  if ((unit.buffs.echoInterceptTurns || 0) > 0) {
    if (unit.buffs.echoInterceptFresh) {
      unit.buffs.echoInterceptFresh = false;
    } else {
      unit.buffs.echoInterceptTurns = (unit.buffs.echoInterceptTurns || 0) - 1;
    }
  }

  if ((unit.buffs.echoSignalTurns || 0) > 0) {
    if (unit.buffs.echoSignalFresh) {
      unit.buffs.echoSignalFresh = false;
    } else {
      unit.buffs.echoSignalTurns = (unit.buffs.echoSignalTurns || 0) - 1;
      if (unit.buffs.echoSignalTurns === 0) {
        unit.buffs.echoSignalStacks = 0;
      }
    }
  }

  if ((unit.buffs.echoSynapseTurns || 0) > 0) {
    if (unit.buffs.echoSynapseFresh) {
      unit.buffs.echoSynapseFresh = false;
    } else {
      unit.buffs.echoSynapseTurns = (unit.buffs.echoSynapseTurns || 0) - 1;
      if (unit.buffs.echoSynapseTurns === 0) {
        unit.buffs.echoSynapseStacks = 0;
        syncSynapseEchoAtkBuff(unit);
      }
    }
  }

  if ((unit.buffs.echoInkOathTurns || 0) > 0) {
    if (unit.buffs.echoInkOathFresh) {
      unit.buffs.echoInkOathFresh = false;
    } else {
      unit.buffs.echoInkOathTurns = (unit.buffs.echoInkOathTurns || 0) - 1;
      if (unit.buffs.echoInkOathTurns === 0) {
        unit.buffs.echoInkOathActivePct = 0;
        syncInkOathEchoAtkBuff(unit);
      }
    }
  }

  if ((unit.buffs.echoInkOathDmgRedTurns || 0) > 0) {
    if (unit.buffs.echoInkOathDmgRedFresh) {
      unit.buffs.echoInkOathDmgRedFresh = false;
    } else {
      unit.buffs.echoInkOathDmgRedTurns = (unit.buffs.echoInkOathDmgRedTurns || 0) - 1;
    }
  }
};
