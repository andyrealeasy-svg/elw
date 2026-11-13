import { Combatant, EchoInstance } from '../types';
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
    } else if (type === 'critDamage') {
      combatant.stats.critDamage = (combatant.stats.critDamage || 50) + value;
    } else if (type === 'defPercent') {
      combatant.stats.def = Math.floor(combatant.stats.def * (1 + value / 100));
    }
  };
  applyStat(template.stats.first.type, firstStat + (template.stats.first.type === 'hpPercent' ? elementalHpBonus : 0));
  applyStat(template.stats.second.type, secondStat + (template.stats.second.type === 'hpPercent' ? elementalHpBonus : 0));

  if (template.elementalResonance?.element === combatant.element) {
    combatant.buffs.pyroDmgBoost =
      (combatant.buffs.pyroDmgBoost || 0) + (template.elementalResonance.pyroDamagePercent || 0);
    combatant.buffs.dendroDmgBoost =
      (combatant.buffs.dendroDmgBoost || 0) + (template.elementalResonance.dendroDamagePercent || 0);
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
  if (template.passive.damageCondition) {
    combatant.buffs.echoPassiveDamagePercent =
      template.passive.valuesByResonance[echo.resonance - 1] || 0;
    combatant.buffs.echoPassiveDamageCondition = template.passive.damageCondition;
  }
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
    target.buffs.echoBurningTurns ||
    (target.buffs.spd || 0) < 0 ||
    (target.buffs.def || 0) < 0 ||
    (target.buffs.atk || 0) < 0
  );

export const advanceEchoEnemyTurn = (unit: Combatant): void => {
  if ((unit.buffs.echoBurningTurns || 0) > 0) {
    unit.buffs.echoBurningTurns = (unit.buffs.echoBurningTurns || 0) - 1;
  }
};

export type EchoActionSnapshot = Map<string, { hp: number; shield: number }>;

export const captureEchoActionState = (party: Combatant[]): EchoActionSnapshot =>
  new Map(party.map(unit => [unit.uid, {
    hp: unit.stats.hp,
    shield: unit.buffs.shield || 0
  }]));

export const applyEchoActionEffects = (
  source: Combatant,
  party: Combatant[],
  before: EchoActionSnapshot,
  addLog: (message: string) => void,
  floatText?: (targetUid: string, text: string, color: string) => void
): void => {
  const atkPerActivation = source.buffs.echoRoseAtkPerActivation || 0;
  if (atkPerActivation <= 0) return;

  const healed = party.some(unit => unit.stats.hp > (before.get(unit.uid)?.hp ?? unit.stats.hp));
  const shielded = party.some(
    unit => (unit.buffs.shield || 0) > (before.get(unit.uid)?.shield ?? (unit.buffs.shield || 0))
  );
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
};
