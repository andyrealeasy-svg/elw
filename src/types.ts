export type Element = "Hydro" | "Pyro" | "Dendro" | "Electro" | "Geo" | "Physical" | "Cryo";

export type StatBlock = {
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number; // Speed determines how fast ATB fills
  critRate?: number;
  critDamage?: number;
  baseAtk?: number;
  baseDef?: number;
};

export type SkillType = "Attack" | "Skill1" | "Skill2";
export type TargetType = "SingleEnemy" | "AllEnemies" | "SingleAlly" | "AllAllies" | "Self";

export interface Skill {
  id: string;
  name: string;
  description: string;
  type: SkillType;
  cost: number; // Cooldown turns
  target: TargetType;
  statsText?: string; // e.g. "Урон: 120% АТК\nЛечение: 20% HP"
  execute: (source: Combatant, target: Combatant[], battleState: BattleState, addLog: (msg: string) => void, addFloatText?: (targetUid: string, text: string, color: string) => void, playEffect?: (targetUid: string, effectType: string) => void) => void;
}

export interface Combatant {
  id: string; // Blueprint ID
  uid: string; // Instance ID
  isEnemy: boolean;
  isBoss?: boolean;
  isTrainingDummy?: boolean;
  image?: string;
  name: string;
  element: Element;
  stats: StatBlock;
  atb: number; // 0 to 100
  skills: Skill[];
  color: string;
  aura?: Element | null;
  level: number;
  constellation: number;
  // Status effects
  cooldowns: Record<string, number>;
  buffs: {
    atk?: number;
    pyroDmgBoost?: number;
    dendroDmgBoost?: number;
    cryoDmgBoost?: number;
    echoPassiveDamagePercent?: number;
    echoPassiveDamageCondition?: 'always' | 'debuff' | 'aura';
    echoCinderAtkPerStack?: number;
    echoCinderCritDamagePerBurningStack?: number;
    echoCinderStacks?: number;
    echoCinderTurns?: number;
    echoCinderFresh?: boolean;
    echoCinderPersonal?: boolean;
    echoCinderLinkOwnerUid?: string;
    echoBurningTurns?: number;
    echoLastShotDamageBoost?: number;
    echoLastShotCyrusAtkPercent?: number;
    echoRoseAtkPerActivation?: number;
    echoRoseCombinedActivationBonus?: number;
    echoRoseAtkStacks?: number;
    echoRoseAtkTurns?: number;
    echoRoseAtkFresh?: boolean;
    echoRoseAtkBuffAmount?: number;
    echoRoseHealUsedThisTurn?: boolean;
    echoRoseShieldUsedThisTurn?: boolean;
    echoRoseSelinaPersonal?: boolean;
    echoRoseSelinaAtkPercent?: number;
    echoRoseSelinaSkillName?: string;
    echoRoseSelinaDurationTurns?: number;
    echoRosePersonalAtkTurns?: number;
    echoRosePersonalAtkFresh?: boolean;
    echoRosePersonalAtkAmount?: number;
    def?: number;
    spd?: number;
    shield?: number;
    joyStacks?: number; // Specific to Selva
    frenzyStacks?: number; // Specific to Kopro
    puppets?: number; // Specific to Gotka
    thorns?: number; // Specific to Aelita
    roseEmbers?: number; // Specific to Selina
    echoAura?: string | null; // Specific to Echo
    trapStacks?: number; // Specific to Miner
    poison?: number;
    frozen?: number;
    burn?: number;
    regen?: number;
    mute?: number;
    res?: number;
    resDown?: number;
    critStacks?: number;
    bleed?: number;
    beastMode?: 'Aggressive' | 'Protective';
    lastHitBlocked?: boolean;
    frozenTurns?: number;
    dmgBoost?: number;
    critChance?: number;
    skillDmg?: number;
    critDamage?: number;
    bossRushWeakTo?: Element[];
    bossRushMechanic?: 'single_target' | 'freeze' | 'geo';
    hpBoost?: number;
    rainEchoStacks?: number;
    rainEcho4pc?: number;
    hpFreeze?: number;
    smolderLink?: number;
    voltage?: number; // Specific to Volta (S-tier Electro Sustain)
    conductionCircuit?: number; // Specific to Volta's Conduction Circuit mark
    duelMark?: number;
    isolationMark?: number;
    defIgnoreBoost?: number;
    nereusFlower?: { hits: number; turns: number; nereusUid: string; rxnExplosionUsedThisTurn?: boolean };
    nereusGardenTurns?: number;
    ivaFloralBondTurns?: number;
    ivaBloomTurns?: number;
    kernOverloadTurns?: number;
    kernQBonusTurns?: number;
    kernC4BonusTurns?: number;
    kernCritOverloadActive?: boolean;
    kernCritOverloadTurns?: number;
    kernC6Used?: boolean;
    kernC2DefStacks?: number;
    kernC2DefTurns?: number;
    kernNormalAttackCount?: number;
    // Specific to Vairen (S-tier Dendro Sub-DPS / Applicator)
    vairenDarkSeeds?: Array<{ id: string; turns: number; enemyUid?: string; isC6Reseed?: boolean; isCycleReseed?: boolean }>;
    vairenDarkFlowers?: Array<{ id: string; turns: number; rxnCount: number; lastRxn: string; isC6Ready?: boolean; baseDamageMult?: number }>;
    vairenWildBloomStacks?: number;
    vairenForestHeartStacks?: number;
    vairenForestHeartTurns?: number;
    vairenC3HealCountThisTurn?: number;
    vairenC4NextBloomBonus?: boolean;
    vairenDarkFruitStacks?: number;
    vairenEternalBloomStacks?: number;
    vairenQUsedLastTurn?: boolean;
    cmhBits?: number;
    cmhSharpBeats?: number;
    cmhRhythmTurns?: number;
    cmhFullRaveTurns?: number;
    cmhOverbeatTurns?: number;
    cmhFinalDropTurns?: number;
    cmhEncoreTurns?: number;
    cmhEncoreTriggered?: boolean;
    cmhEnergyRechargeTurns?: number;
    cmhBitsGainedThisTurn?: number;
    cmhBitsTotalGainedThisTurn?: number;
    cmhRhythmBitsThisTurn?: number;
    cmhSharpDropsThisRave?: boolean;
    cmhSharpActionIds?: Record<string, boolean>;
    cmhC3HitActors?: Record<string, boolean>;
    cmhFinalDropHitCount?: number;
    cmhFinalDropCount?: number;
    cmhC1DropReady?: boolean;
    cmhExtraActionPending?: boolean;
    cmhBassTurns?: number;
    cmhBassResDown?: number;
    // Specific to Alaric (S-tier Geo Tank Support / Sub-DPS)
    alaricFaithStacks?: Array<{ turns: number; fresh?: boolean }>;
    alaricFaithProgress?: number;
    alaricVowTurns?: number;
    alaricVowOwnerUid?: string;
    alaricVowFresh?: boolean;
    alaricLastVowCharges?: number;
    alaricC6SaveUsed?: boolean;
    alaricC2HealUsedThisTurn?: boolean;
    alaricCovenantField?: { turns: number; fresh?: boolean; atkPct: number; defPct: number };
    alaricCovenantAtkDelta?: number;
    alaricCovenantDefDelta?: number;
    echoOathDefPctPerStack?: number;
    echoOathUltBonusPct?: number;
    echoOathPersonal?: boolean;
    echoOathAlaricFaithDmgPerStack?: number;
    echoOathBaseDef?: number;
    echoOathDefBuffAmount?: number;
    echoOathStacks?: number;
    echoOathTurns?: number;
    echoOathFresh?: boolean;
    echoOathRedirectUsedThisTurn?: boolean;
    echoOathUltConsumedPending?: boolean;
    // Specific to Miriel (S-tier Cryo Control / Sub-DPS)
    mirielMirrorTurns?: number;
    mirielMirrorFresh?: boolean;
    mirielImprints?: number;
    mirielImprintExpireTurns?: number;
    mirielImprintExpireFresh?: boolean;
    mirielRedirectedEnemies?: Record<string, boolean>;
    mirielCryoResStacks?: number;
    mirielCryoResPerStack?: number;
    mirielCryoResTurns?: number;
    mirielDistortionTurns?: number;
    mirielDistortionFresh?: boolean;
    mirielFragileTurns?: number;
    mirielLastEchoTurns?: number;
    mirielC2HitThisTurn?: boolean;
    mirielRedirectedMarkerTurns?: number;
    // Specific to «Зеркало, помнящее прикосновение» Echo
    echoMirrorCryoPerStack?: number;
    echoMirrorStacks?: number;
    echoMirrorTurns?: number;
    echoMirrorFresh?: boolean;
    echoMirrorPersonal?: boolean;
    // Specific to «Там, где цветы помнят море» Echo
    echoFlowerGardenBasePerStack?: number;
    echoFlowerGardenPersonal?: boolean;
    echoFlowerGardenStacks?: number;
    echoFlowerGardenBonusPerStack?: number;
    echoFlowerGardenTurns?: number;
    echoFlowerGardenFresh?: boolean;
    // Specific to «Аплодисменты в пустом зале» Echo (Maestro) & Сольная партия
    electroDmgBoost?: number;
    echoApplauseSingleTargetPct?: number;
    echoApplauseDebuffDmgPct?: number;
    echoApplauseMaestroCritRate?: number;
    soloPartSingleDmgPct?: number;
    soloPartDebuffDmgPct?: number;
    soloPartTurns?: number;
    soloPartFresh?: boolean;
    frostGlassAtbGainPending?: number;
    // Specific to «За пределами протокола» Echo (Selva) & Перехват
    echoInterceptDmgPct?: number;
    echoInterceptPersonal?: boolean;
    echoInterceptTurns?: number;
    echoInterceptFresh?: boolean;
    // Specific to «Эхо за пределами сигнала» Echo (Neuron) & Синапс
    echoSignalDmgPerStack?: number;
    echoSignalStacks?: number;
    echoSignalTurns?: number;
    echoSignalFresh?: boolean;
    echoSignalElectroDmgBoost?: number;
    echoSignalPersonal?: boolean;
    echoSynapseStacks?: number;
    echoSynapseTurns?: number;
    echoSynapseFresh?: boolean;
    echoSynapseBaseAtk?: number;
    echoSynapseAtkBuffAmount?: number;
    echoSignalLastActionId?: string;
    // Specific to «Клятва, оставленная чернилами» Echo (Mo Yan) & Защищённая запись
    echoInkOathAtkPct?: number;
    echoInkOathGeoDmgBoost?: number;
    echoInkOathMoYanPersonal?: boolean;
    echoInkOathActivePct?: number;
    echoInkOathTurns?: number;
    echoInkOathFresh?: boolean;
    echoInkOathBaseAtk?: number;
    echoInkOathAtkDelta?: number;
    echoInkOathDmgRedTurns?: number;
    echoInkOathDmgRedFresh?: boolean;
    echoCrystallizeShieldGained?: number;
    echoInkOathTriggeredThisAction?: boolean;
    // Specific to «Два следа на одной тропе» Echo (Fenris) & Охотничий инстинкт
    echoHuntAtkPctPerStack?: number;
    echoHuntExtraDmgPct?: number;
    echoHuntPersonal?: boolean;
    echoHuntStacks?: number;
    echoHuntBaseAtk?: number;
    echoHuntAtkDelta?: number;
    echoHuntLastActionKey?: string;
    echoHuntBeastBonusReady?: boolean;
    echoHuntBeastBonusUsedThisTurn?: boolean;
    echoHuntBeastBonusConsumingKey?: string;
    // Specific to «Вериги Искупления» & «Ледяное Зазеркалье» artifact sets
    penitentVow4pc?: number;
    penitentVowUsedThisTurn?: boolean;
    penitentVowBuffTurns?: number;
    penitentVowBuffFresh?: boolean;
    penitentVowAtkDelta?: number;
    penitentVowDefDelta?: number;
    frostGlass4pc?: number;
    frostGlassAtbUsedThisTurn?: boolean;
    frostGlassResDownTurns?: number;
    [key: string]: any;
  };
}

export interface LioraEchoPayload {
  actorUid: string;
  lioraUid: string;
  ratio: number;
  maxHpBonusRatio: number;
  constellation: number;
  damageByTarget: Record<string, number>;
  healingByTarget: Record<string, number>;
}

export interface LioraEchoCapture {
  payload: LioraEchoPayload;
  schedule: () => void;
}

export interface BattleState {
  playerParty: Combatant[];
  enemyParty: Combatant[];
  turnQueue: Combatant[];
  activeUnit: Combatant | null;
  activeSkill?: Skill;
  isSubDmg?: boolean;
  logs: string[];
  damageDealt: Record<string, number>; // uid -> total damage
  hofmannitaSceneDamage?: boolean;
  cmhDropDamage?: boolean;
  cmhRhythmDamage?: boolean;
  cmhFinalDropDamage?: boolean;
  cmhOverbeatDamage?: boolean;
  cmhActionId?: string;
  lioraEchoCapture?: LioraEchoCapture;
  lioraEchoReplay?: boolean;
  alaricRedirectDamage?: boolean;
  mirielCounterDamage?: boolean;
  fenrisSource?: 'hunter' | 'beast';
}

export type GameRoute = 'HUB' | 'BATTLE' | 'VICTORY' | 'DEFEAT' | 'ROSTER' | 'GACHA' | 'ECHO_GACHA' | 'EVENT_GACHA' | 'BP' | 'ABYSS' | 'DUNGEON' | 'META' | 'ARTIFACT_DUNGEON_SELECTOR' | 'STORY' | 'MAP' | 'BOSS_RUSH_MENU' | 'DISTORTION' | 'TRAINING_SETUP' | { type: 'TRAINING_BATTLE', teamIds: string[], aura: Element | null, attacksEnabled: boolean, attackPower: number, attackSpeed: number } | { type: 'DISTORTION_BATTLE', stage: number, distortionBuffIds: string[], teamSlots: { charId: string; usePlayerBuild: boolean }[] } | { type: 'BOSS_RUSH_BATTLE', stage: number, teams: string[][] } | { type: 'GLITCH_BATTLE', sectorId: number, level: number, name: string, rewardGems: number, rewardGold: number } | { type: 'TRIAL_BATTLE', trialId: number, title: string, rewardGems: number, rewardGold: number, rewardExp?: number, rewardEventCurrency?: number, team?: string[], isTestRun?: boolean, testId?: string };

export type ArtifactSlot = "flower" | "plume" | "sands" | "goblet" | "circlet";
export type StatType = "hp" | "atk" | "def" | "spd" | "critRate" | "critDamage";
export type Rarity = "G" | "S" | "A" | "B";

export interface ArtifactSubStat {
  type: StatType;
  value: number;
}

export interface Artifact {
  id: string;
  slot: ArtifactSlot;
  setName: string;
  mainStat: { type: StatType; value: number };
  subStats: ArtifactSubStat[];
  rarity: number; // 1-5
  level: number; // 0-20
}

export interface ArtifactSet {
  id: string;
  name: string;
  twoPieceBonus: string;
  fourPieceBonus: string;
  bonusEffect: (combatant: Combatant) => void;
}

export interface Dungeon {
  id: string;
  name: string;
  description: string;
  level: number;
  entryCost: number; // Resin
  rewardSets: string[]; // IDs of artifact sets
  enemyTeam: string[]; // IDs of enemies
  effectDescription: string;
  effect: (battleState: BattleState) => void;
}

export interface CharData {
  level: number;
  constellation: number;
  artifacts?: Record<ArtifactSlot, string | null>;
  echoId?: string | null;
}

export type EchoStatType = 'hpPercent' | 'atkPercent' | 'defPercent' | 'atk' | 'def' | 'critRate' | 'critDamage' | 'spdPercent';

export interface EchoInstance {
  id: string;
  templateId: string;
  level: number;
  ascension: number;
  resonance: number;
}

export interface EchoTemplate {
  id: string;
  name: string;
  bannerLabel: string;
  rarity: 'B' | 'A' | 'S';
  image: string;
  stats: {
    first: { type: EchoStatType; maxValue: number };
    second: { type: EchoStatType; maxValue: number; ascensionValues: number[] };
  };
  passive: {
    name: string;
    description: string;
    valuesByResonance: number[];
    secondaryValuesByResonance?: number[];
    damageCondition?: 'always' | 'debuff' | 'aura';
    statType?: EchoStatType;
  };
  elementalResonance?: {
    element: Element;
    description: string;
    hpPercent?: number;
    atkPercent?: number;
    defPercent?: number;
    pyroDamagePercent?: number;
    dendroDamagePercent?: number;
    electroDamagePercent?: number;
    critDamagePercent?: number;
    conditionalDebuffDamagePercent?: number;
    conditionalGeoDamagePercent?: number;
  };
  personalResonance?: {
    characterIds: string[];
    description: string;
    echoHealingHpPercent?: number;
    atkPercent?: number;
    durationTurns?: number;
    skillName?: string;
    linkSkillId?: string;
    faithDmgPerStackPercent?: number;
  };
  history: string;
  maxLevel: number;
}

export interface ConstellationInfo {
  level: number;
  name: string;
  description: string;
}

export interface Expedition {
  id: string;
  charId: string;
  startTime: number;
  durationHours: number;
  completed: boolean;
  claimed: boolean;
}

export interface StoryStage {
  id: string;
  name: string;
  description: string;
  type: 'BATTLE' | 'DIALOGUE' | 'RIDDLE';
  enemyBlueprintIds?: string[];
  enemyName?: string;
  isBoss?: boolean;
  level: number;
  characters?: string[];
  target?: string;
  outcome?: string;
  storyFlag?: string;
  dialogue?: StoryDialogueLine[];
  completionDialogue?: StoryDialogueLine[];
  riddle?: { 
    question: string; 
    options: string[]; 
    correctIndex: number;
    hint: string;
  };
  reward: { gems?: number; gold?: number; exp?: number };
}

export interface StoryDialogueLine {
  speaker: string;
  text: string;
  charId?: string;
  illustration?: string;
  kind?: 'narration' | 'illustration';
}

export interface StoryChapter {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  stages: StoryStage[];
}

export interface PlayerProfile {
  tutorialCompleted?: boolean;
  gems: number;
  claimedPromos?: string[]; // Premium currency
  resin: number; // Energy
  gold: number;
  heroExp: number;
  clearedAbyssFloor: number;
  artifacts: Artifact[];
  roster: Record<string, CharData>;
  echoes: EchoInstance[];
  team: string[]; // Blueprint IDs of active team (legacy/current sync)
  teams: string[][]; // Array of 10 team compositions
  activeTeamIndex: number; // 0, 1, or 2
  bpExp: number;
  bpClaimedLevels: number[];
  bpClaimedLevelsPremium: number[];
  hasGoldenPass: boolean;
  bpResetTime?: number;
  bossRushSeason2Claimed?: boolean; // Legacy
  bossRushSeason3Claimed?: boolean; // Legacy Season 3 (Update 1.3)
  bossRushSeason4Claimed?: boolean; // Rewards for Boss Rush Season 4 (Update 1.4)
  bossRushSeason5Claimed?: boolean; // Rewards for Boss Rush Season 5 (Update 1.5)
  bossRushSeason6Claimed?: boolean;
  bossRushSeason7Claimed?: boolean;
  lunarAbyssClaimed: number[]; // floors 9-12
  lunarAbyssResetTime: number; 
  achievements: Record<string, boolean>; // id -> claimed
  expeditions: Expedition[];
  events: Record<string, any>;
  gachaPityS?: number;
  gachaPityA?: number;
  gachaGuaranteed?: boolean;
  gachaPityG?: number;
  gachaPityGCMH?: number;
  echoGachaPityS?: number;
  echoGachaPityA?: number;
  echoGachaGuaranteed?: boolean;
  standardEchoGachaPityS?: number;
  standardEchoGachaPityA?: number;
  distortionProgress?: {
    level: number;
    currentExp: number;
    claimedLevels: number[];
    weeklyExpGained: number;
    weeklyFullClearsClaimed: number;
    lastWeekId: string;
  };
  storyProgress?: {
    unlockedChapters: string[];
    completedStages: string[]; // IDs
  };
  mapState?: {
    claimedChests: string[]; // IDs of claimed chests
    completedAnomalies: string[]; // IDs of completed anomalies
    unlockedRegions: string[]; // list of unlocked region IDs
  };
  dailies: {
    battlesWon: number;
    skillsUsed: number;
    gachaPulls: number;
    resinsSpent: number;
    itemsBought: number;
    claimed: boolean[]; // 0: win a battle, 1: use 5 skills, 2: 1 gacha pull, 3: spend 20 resin, 4: buy item from shop
  };
}
