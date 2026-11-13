import React, { useState } from 'react';
import { PlayerProfile, GameRoute, ArtifactSlot, Artifact, EchoInstance, EchoStatType } from '../types';
import { characterBlueprints, getCharEmoji, getCharSplash, characterConstellations, ARTIFACT_SETS, scoreArtifact, charRarity, CHARACTER_PREFERENCES, formatStatName, formatStatValue } from '../data';
import { ArrowLeft, Zap, Shield, Users, Swords, Plus, TrendingUp, Package, Star, Sparkles, X, Check, Search, Flame, Droplets, Leaf, Snowflake, Mountain, HelpCircle, AudioLines, Lock, BookOpen } from 'lucide-react';
import { cn } from '../lib/utils';
import { SquadBuilder } from './SquadBuilder';
import { ECHO_TEMPLATES, getEchoLevelCap, getEchoStatValue } from '../data/echoes';
import { applyEchoToCombatant } from '../lib/echoes';

const elementNamesRU: Record<string, string> = {
  Pyro: "Пиро",
  Hydro: "Гидро",
  Electro: "Электро",
  Dendro: "Дендро",
  Cryo: "Крио",
  Geo: "Гео",
  Physical: "Физ",
};

const elementIcons: Record<string, React.ReactNode> = {
  Pyro: <Flame className="w-3.5 h-3.5 text-red-400" />,
  Hydro: <Droplets className="w-3.5 h-3.5 text-blue-400" />,
  Electro: <Zap className="w-3.5 h-3.5 text-purple-400" />,
  Dendro: <Leaf className="w-3.5 h-3.5 text-emerald-400" />,
  Cryo: <Snowflake className="w-3.5 h-3.5 text-cyan-400" />,
  Geo: <Mountain className="w-3.5 h-3.5 text-amber-500" />,
  Physical: <Shield className="w-3.5 h-3.5 text-white/70" />,
};

const elementColors: Record<string, string> = {
  Hydro: "text-blue-400 border-blue-400 focus:ring-blue-400",
  Pyro: "text-red-500 border-red-500 focus:ring-red-500",
  Dendro: "text-green-500 border-green-500 focus:ring-green-500",
  Electro: "text-purple-400 border-purple-400 focus:ring-purple-400",
  Geo: "text-yellow-500 border-yellow-500 focus:ring-yellow-500",
  Cryo: "text-cyan-400 border-cyan-400 focus:ring-cyan-400",
  Physical: "text-white/70 border-slate-500 focus:ring-slate-500",
};

const echoStatLabels: Record<EchoStatType, string> = {
  hpPercent: 'HP',
  atkPercent: 'ATK',
  defPercent: 'DEF',
  atk: 'ATK',
  critDamage: 'Крит. урон'
};

const formatEchoStatValue = (type: EchoStatType, value: number): string =>
  `${type === 'atk' ? Math.round(value) : value.toFixed(1)}${type === 'atk' ? '' : '%'}`;

const echoRarityLabels = { S: 'Легендарный', A: 'Редкий', B: 'Обычный' } as const;
const echoRarityTextColors = { S: 'text-yellow-300', A: 'text-purple-300', B: 'text-sky-300' } as const;

interface Props {
  profile: PlayerProfile;
  updateProfile: (updater: (p: PlayerProfile) => PlayerProfile) => void;
  onBack: () => void;
}

export default function CharacterMenu({ profile, updateProfile, onBack }: Props) {
  const ownedIds = Object.keys(profile.roster);
  const [selectedId, setSelectedId] = useState<string>(ownedIds[0] || "");
  const [activeTab, setActiveTab] = useState<'STATS' | 'ARTIFACTS' | 'ECHO' | 'CONSTELLATIONS'>('STATS');
  const [selectingSlot, setSelectingSlot] = useState<ArtifactSlot | null>(null);
  const [artifactSearchQuery, setArtifactSearchQuery] = useState("");
  const [isSquadBuilderOpen, setIsSquadBuilderOpen] = useState(false);
  const [showEchoCollection, setShowEchoCollection] = useState(false);
  const [echoPreviewId, setEchoPreviewId] = useState<string | null>(null);
  const [echoRarityFilter, setEchoRarityFilter] = useState('ALL');
  const [echoStatFilter, setEchoStatFilter] = useState('ALL');
  const [echoResonanceFilter, setEchoResonanceFilter] = useState('ALL');
  const [echoSort, setEchoSort] = useState('rarity');

  if (ownedIds.length === 0) return <div className="text-white p-4">Нет персонажей</div>;

  const selectedData = profile.roster[selectedId];
  const equippedEcho = profile.echoes.find(echo => echo.id === selectedData.echoId);
  const equippedEchoTemplate = equippedEcho ? ECHO_TEMPLATES[equippedEcho.templateId] : null;
  const echoLevelCap = equippedEcho ? getEchoLevelCap(equippedEcho.ascension) : 0;
  const echoUpgradeCost = equippedEcho ? {
    exp: equippedEcho.level * 250,
    gold: equippedEcho.level * 500
  } : null;
  const echoAscensionCost = equippedEcho ? {
    exp: (equippedEcho.ascension + 1) * 5000,
    gold: (equippedEcho.ascension + 1) * 10000
  } : null;
  const echoCanLevel = Boolean(
    equippedEcho && echoUpgradeCost && equippedEcho.level < echoLevelCap
      && profile.heroExp >= echoUpgradeCost.exp && profile.gold >= echoUpgradeCost.gold
  );
  const echoCanAscend = Boolean(
    equippedEcho && echoAscensionCost && equippedEcho.level === echoLevelCap
      && equippedEcho.ascension < 3 && profile.heroExp >= echoAscensionCost.exp && profile.gold >= echoAscensionCost.gold
  );
  const filteredEchoes = profile.echoes
    .filter(echo => {
      const template = ECHO_TEMPLATES[echo.templateId];
      if (!template) return false;
      if (echoRarityFilter !== 'ALL' && template.rarity !== echoRarityFilter) return false;
      if (echoStatFilter !== 'ALL' && template.stats.first.type !== echoStatFilter && template.stats.second.type !== echoStatFilter) return false;
      if (echoResonanceFilter === 'ELEMENTAL' && !template.elementalResonance) return false;
      if (echoResonanceFilter === 'PERSONAL' && !template.personalResonance) return false;
      return true;
    })
    .sort((a, b) => {
      const templateA = ECHO_TEMPLATES[a.templateId];
      const templateB = ECHO_TEMPLATES[b.templateId];
      if (echoSort === 'level') return b.level - a.level || b.resonance - a.resonance;
      if (echoSort === 'name') return templateA.name.localeCompare(templateB.name, 'ru');
      const rarityRank = { S: 3, A: 2, B: 1 };
      return rarityRank[templateB.rarity] - rarityRank[templateA.rarity]
        || templateA.name.localeCompare(templateB.name, 'ru');
    });
  const charArts = profile.artifacts.filter(a => selectedData.artifacts ? Object.values(selectedData.artifacts).includes(a.id) : false);
  const charDef = characterBlueprints[selectedId]("mock", selectedData.level, selectedData.constellation, charArts);
  applyEchoToCombatant(charDef, selectedData.echoId, profile.echoes);
  const consts = characterConstellations[selectedId] || [];

  const inTeam = profile.team.includes(selectedId);
  const toggleTeam = () => {
    updateProfile(p => {
       const currentTeam = p.team || [];
       const newTeam = currentTeam.includes(selectedId) ? currentTeam.filter(id => id !== selectedId) : [...currentTeam, selectedId];
       if (newTeam.length === 0 || newTeam.length > 4) return p;
       
       const newTeams = [...p.teams];
       newTeams[p.activeTeamIndex] = newTeam;
       
       return { ...p, team: newTeam, teams: newTeams };
    });
  };

  const switchTeam = (idx: number) => {
    if (idx === profile.activeTeamIndex) return;
    updateProfile(p => {
       const currentTeams = [...p.teams];
       // Sync current team to storage before switching
       currentTeams[p.activeTeamIndex] = p.team;
       
       const targetTeam = currentTeams[idx] || [];
       return {
         ...p,
         teams: currentTeams,
         activeTeamIndex: idx,
         team: targetTeam.length > 0 ? targetTeam : (targetTeam.length === 0 && idx === 0 ? p.team : [])
       };
    });
  };

  const costGold = selectedData.level * 1000;
  const costExp = selectedData.level * 500;
  const canLevelUp = profile.gold >= costGold && profile.heroExp >= costExp && selectedData.level < 90;

  const levelUp = () => {
    if (!canLevelUp) return;
    updateProfile(p => ({
      ...p,
      gold: p.gold - costGold,
      heroExp: p.heroExp - costExp,
      roster: { ...p.roster, [selectedId]: { ...p.roster[selectedId], level: p.roster[selectedId].level + 1 } }
    }));
  };

  const equipAuto = () => {
    updateProfile(p => {
       const newP = { ...p };
       const cData = { ...newP.roster[selectedId] };
       cData.artifacts = cData.artifacts ? { ...cData.artifacts } : { flower: null, plume: null, sands: null, goblet: null, circlet: null };
       const slots: ArtifactSlot[] = ["flower", "plume", "sands", "goblet", "circlet"];
       
       // Track used artifacts by OTHER characters
       const allUsedArtifacts: Record<string, string> = {}; // artId -> charId
       Object.entries(newP.roster).forEach(([cid, data]) => {
         if (cid === selectedId) return; 
         Object.values(data.artifacts || {}).forEach(aid => {
           if (aid) allUsedArtifacts[aid] = cid;
         });
       });

       const availableArtifacts = p.artifacts.filter(a => !allUsedArtifacts[a.id]);
       const prefs = CHARACTER_PREFERENCES[selectedId] || { main: ["atk"], sub: ["atk"], sets: [] };

       // Try to find the best build
       let bestBuild: Record<ArtifactSlot, string | null> = { flower: null, plume: null, sands: null, goblet: null, circlet: null };
       let bestTotalScore = -1;

       // Consider each preferred set + a general best-in-slot approach
       const targetSets = [...(prefs.sets || []), "any"]; 

       targetSets.forEach(targetSet => {
         const currentBuild: Record<ArtifactSlot, string | null> = { flower: null, plume: null, sands: null, goblet: null, circlet: null };
         let currentTotalScore = 0;
         let setPiecesCount = 0;

         slots.forEach(slot => {
            const possible = availableArtifacts
              .filter(a => a.slot === slot)
              .map(a => ({ art: a, score: scoreArtifact(a, selectedId) }));
            
            // Boost score if it matches the target set we are evaluating
            if (targetSet !== "any") {
              possible.forEach(item => {
                 if (item.art.setName === targetSet) item.score += 5000; 
              });
            }

            possible.sort((a,b) => b.score - a.score);
            
            if (possible[0]) {
              currentBuild[slot] = possible[0].art.id;
              currentTotalScore += possible[0].score;
              if (possible[0].art.setName === targetSet) setPiecesCount++;
            }
         });

         // Penalty if we didn't reach at least 4 pieces of the target set (unless it's "any")
         if (targetSet !== "any" && setPiecesCount < 4) {
            currentTotalScore -= 20000; // Strong penalty to ensure we don't pick a broken set over a good random build
         }

         if (currentTotalScore > bestTotalScore) {
            bestTotalScore = currentTotalScore;
            bestBuild = { ...currentBuild };
         }
       });

       newP.roster[selectedId] = { ...cData, artifacts: bestBuild };
       return newP;
    });
  };

  const equipManual = (art: Artifact) => {
    updateProfile(p => {
      const next = { ...p };
      const cData = { ...next.roster[selectedId] };
      if (!cData.artifacts) cData.artifacts = { flower: null, plume: null, sands: null, goblet: null, circlet: null };
      
      // If artifact is used by someone else, remove it from them
      Object.entries(next.roster).forEach(([cid, data]) => {
        if (data.artifacts) {
          const slot = Object.keys(data.artifacts).find(s => (data.artifacts as any)[s] === art.id) as ArtifactSlot | undefined;
          if (slot) {
            next.roster[cid] = { ...data, artifacts: { ...data.artifacts, [slot]: null } };
          }
        }
      });

      cData.artifacts = { ...cData.artifacts, [art.slot]: art.id };
      next.roster[selectedId] = cData;
      return next;
    });
    setSelectingSlot(null);
  };

  const equipEcho = (echoId: string | null) => {
    updateProfile(profileData => {
      const roster = { ...profileData.roster };
      Object.entries(roster).forEach(([charId, data]) => {
        if (charId !== selectedId && data.echoId === echoId) {
          roster[charId] = { ...data, echoId: null };
        }
      });
      roster[selectedId] = { ...roster[selectedId], echoId };
      return { ...profileData, roster };
    });
    setShowEchoCollection(false);
  };

  const levelUpEcho = () => {
    if (!equippedEcho || !echoUpgradeCost || !echoCanLevel) return;
    updateProfile(profileData => ({
      ...profileData,
      heroExp: profileData.heroExp - echoUpgradeCost.exp,
      gold: profileData.gold - echoUpgradeCost.gold,
      echoes: profileData.echoes.map(echo =>
        echo.id === equippedEcho.id ? { ...echo, level: echo.level + 1 } : echo
      )
    }));
  };

  const ascendEcho = () => {
    if (!equippedEcho || !echoAscensionCost || !echoCanAscend) return;
    updateProfile(profileData => ({
      ...profileData,
      heroExp: profileData.heroExp - echoAscensionCost.exp,
      gold: profileData.gold - echoAscensionCost.gold,
      echoes: profileData.echoes.map(echo =>
        echo.id === equippedEcho.id ? { ...echo, ascension: echo.ascension + 1 } : echo
      )
    }));
  };

  return (
    <div className="w-full max-w-5xl h-[100dvh] md:h-[80vh] md:min-h-[600px] bg-[#0a0a0a] md:rounded-3xl border md:border-white/10 shadow-2xl flex flex-col font-sans text-white/90 relative overflow-hidden">
      {isSquadBuilderOpen && (
        <SquadBuilder 
          profile={profile} 
          updateProfile={updateProfile} 
          onClose={() => setIsSquadBuilderOpen(false)} 
        />
      )}

      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-white/5 bg-[#111111] shrink-0">
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-2xl transition mr-3 sm:mr-4">
             <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <h1 className="text-base sm:text-xl font-black tracking-tight text-white uppercase">
            Отряд / Инвентарь
          </h1>
        </div>

        <button 
          onClick={() => setIsSquadBuilderOpen(true)}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold text-xs uppercase tracking-wider rounded-2xl transition-all min-h-[40px]"
        >
          <Swords className="w-4 h-4" />
          <span className="hidden sm:inline">Настройка боевого отряда</span>
          <span className="sm:hidden">Состав</span>
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
         {/* Roster Selection Sidebar */}
        <div className="w-full md:w-1/3 flex md:flex-col overflow-x-auto md:overflow-y-auto border-b md:border-b-0 md:border-r border-white/5 p-2 gap-2 bg-[#0a0a0a] shrink-0 custom-scrollbar">
           {ownedIds.map(id => {
             const charData = profile.roster[id];
             const preview = characterBlueprints[id]("", charData.level, charData.constellation);
             const isTeam = profile.team.includes(id);
             return (
               <button
                 key={id}
                 onClick={() => setSelectedId(id)}
                 className={cn(
                   "flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-2xl border-2 text-left min-w-[140px] md:min-w-0 transition-all relative overflow-hidden shrink-0 md:shrink",
                   selectedId === id ? "bg-[#1a1a1a] " + elementColors[preview.element] : "border-transparent bg-[#111111] hover:bg-[#1a1a1a] text-white/50"
                 ) + " leading-tight"}
               >
                  {isTeam && <div className="absolute top-0 right-0 bg-indigo-600 text-[8px] sm:text-[9px] px-1 font-bold text-white uppercase rounded-bl-lg">Отряд</div>}
                  <div className={cn("w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0 border flex items-center justify-center font-bold text-lg relative overflow-hidden", preview.color, elementColors[preview.element])}>
                     {getCharSplash(id) ? (
                        <img src={getCharSplash(id) || ""} className="w-full h-full object-cover grayscale-[0.2]" referrerPolicy="no-referrer" />
                     ) : (
                        getCharEmoji(id)
                     )}
                  </div>
                  <div className="min-w-0 flex-1">
                     <div className="font-bold text-xs sm:text-sm truncate flex items-center gap-1 justify-between">
                       <span>{preview.name}</span>
                       <span className={cn(
                         "text-[9px] font-black px-1 rounded",
                         (charRarity[id] || "B") === "G" ? "text-fuchsia-300 bg-fuchsia-500/10" :
                         (charRarity[id] || "B") === "S" ? "text-amber-400 bg-amber-500/10" :
                         (charRarity[id] || "B") === "A" ? "text-purple-400 bg-purple-500/10" :
                         "text-white/50 bg-slate-500/10"
                       )}>{charRarity[id] || "B"}</span>
                     </div>
                     <div className="text-[9px] sm:text-xs opacity-70 flex items-center gap-1 mt-0.5 font-medium">
                       <span>Ур. {charData.level}</span>
                       <span className="opacity-30">|</span>
                       <span className="text-[9px] lowercase font-semibold text-white/70">{elementNamesRU[preview.element] || preview.element}</span>
                     </div>
                  </div>
               </button>
             );
           })}
        </div>

        {/* Selected Char Details */}
        <div className="w-full md:w-2/3 p-4 sm:p-6 overflow-y-auto bg-[#0a0a0a] flex flex-col gap-4">
           
           {/* Team Switcher */}
           <div className="grid grid-cols-3 gap-2 bg-[#111111] p-1.5 rounded-2xl border border-white/5 shrink-0">
             {[0, 1, 2].map(idx => (
               <button
                 key={idx}
                 onClick={() => switchTeam(idx)}
                 className={cn(
                   "py-2 text-[10px] sm:text-xs font-black uppercase tracking-tighter rounded-xl transition-all border-2 flex flex-col items-center justify-center gap-1",
                   profile.activeTeamIndex === idx 
                     ? "bg-indigo-600/10 border-indigo-500 text-indigo-400" 
                     : "bg-transparent border-transparent text-white/40 hover:text-white/70"
                 )}
               >
                 <span className="opacity-50">Слот {idx + 1}</span>
                 <div className="flex gap-0.5">
                    {profile.teams[idx] && profile.teams[idx].length > 0 ? (
                      profile.teams[idx].map(tid => (
                        <div key={tid} className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                      ))
                    ) : (
                      <div className="text-[8px] italic opacity-30 lowercase font-normal">пусто</div>
                    )}
                 </div>
               </button>
             ))}
           </div>

           {/* Top Stats & Actions */}
           <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-start gap-4">
                 <div className={cn("w-16 h-16 sm:w-20 sm:h-20 rounded-3xl border flex items-center justify-center text-3xl shrink-0 relative overflow-hidden", charDef.color, elementColors[charDef.element])}>
                     {getCharSplash(selectedId) ? (
                        <img src={getCharSplash(selectedId) || ""} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                     ) : (
                        getCharEmoji(selectedId)
                     )}
                  </div>
                 <div className="pt-1">
                    <h2 className={cn("text-2xl sm:text-3xl font-bold drop-shadow-md", (elementColors[charDef.element] || "text-white/70").split(' ')[0])}>{charDef.name}</h2>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                       <span className="text-white/50 flex items-center gap-1 text-xs bg-[#111111]/80 px-2.5 py-1 rounded border border-white/5">
                          <Zap className="w-3.5 h-3.5 text-indigo-400" /> Ур. {charDef.level} | Созвездие {charDef.constellation}
                       </span>
                       <span className={cn(
                         "px-2.5 py-1 rounded text-xs font-bold border flex items-center gap-1 bg-[#111111]/80",
                         charDef.element === "Pyro" ? "text-red-400 border-red-500/20" :
                         charDef.element === "Hydro" ? "text-blue-400 border-blue-500/20" :
                         charDef.element === "Electro" ? "text-purple-400 border-purple-500/20" :
                         charDef.element === "Dendro" ? "text-emerald-400 border-emerald-500/20" :
                         charDef.element === "Cryo" ? "text-cyan-300 border-cyan-500/20" :
                         charDef.element === "Geo" ? "text-amber-400 border-amber-500/20" :
                         "text-white/70 border-slate-500/20"
                       )}>
                         {elementIcons[charDef.element] || <HelpCircle className="w-3.5 h-3.5" />}
                         {elementNamesRU[charDef.element] || charDef.element}
                       </span>
                       {(() => {
                         const tier = charRarity[selectedId] || "B";
                         return (
                           <span className={cn(
                             "px-2.5 py-1 rounded text-xs font-black tracking-wider border bg-[#111111]/80",
                             tier === "G" ? "text-fuchsia-300 border-fuchsia-400/40 shadow-[0_0_10px_rgba(232,121,249,0.15)]" :
                             tier === "S" ? "text-amber-400 border-amber-500/25 shadow-[0_0_10px_rgba(245,158,11,0.1)]" :
                             tier === "A" ? "text-purple-400 border-purple-500/25" :
                             "text-white/50 border-slate-500/25"
                           )}>
                             {tier}-Tier
                           </span>
                         );
                       })()}
                    </div>
                 </div>
              </div>
              <div className="flex flex-col gap-2 w-full sm:w-auto">
                 <button onClick={toggleTeam} className={cn("px-4 py-2 font-bold uppercase text-xs tracking-wider rounded-2xl transition-all", inTeam ? "bg-red-950 border border-red-900 text-red-400 hover:bg-red-900" : "bg-indigo-600 hover:bg-indigo-500 text-white")}>
                    {inTeam ? "Убрать из отряда" : "Добавить в отряд"}
                 </button>
              </div>
           </div>

           {/* Tabs */}
           <div className="flex gap-4 border-b border-white/5 shrink-0">
             <button onClick={() => setActiveTab('STATS')} className={cn("pb-2 font-bold uppercase text-[10px] sm:text-xs tracking-widest transition-colors", activeTab === 'STATS' ? "text-white/90 border-b-2 border-gray-400" : "text-gray-600 hover:text-white/50")}>Бой</button>
             <button onClick={() => setActiveTab('ARTIFACTS')} className={cn("pb-2 font-bold uppercase text-[10px] sm:text-xs tracking-widest transition-colors", activeTab === 'ARTIFACTS' ? "text-white/90 border-b-2 border-gray-400" : "text-gray-600 hover:text-white/50")}>Артефакты</button>
             <button onClick={() => setActiveTab('ECHO')} className={cn("pb-2 font-bold uppercase text-[10px] sm:text-xs tracking-widest transition-colors", activeTab === 'ECHO' ? "text-white/90 border-b-2 border-gray-400" : "text-gray-600 hover:text-white/50")}>Отголосок</button>
             <button onClick={() => setActiveTab('CONSTELLATIONS')} className={cn("pb-2 font-bold uppercase text-[10px] sm:text-xs tracking-widest transition-colors", activeTab === 'CONSTELLATIONS' ? "text-white/90 border-b-2 border-gray-400" : "text-gray-600 hover:text-white/50")}>Созвездия</button>
           </div>

           {activeTab === 'STATS' && (
           <div className="animate-in fade-in space-y-4">
               {/* Level Up Banner */}
               <div className="bg-[#111111] border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center sm:items-start gap-4">
                  <div>
                    <h3 className="font-bold flex items-center gap-2 text-sm text-white/70"><TrendingUp className="w-4 h-4 text-green-400"/> Возвышение (Ур. {selectedData.level} ➔ {selectedData.level + 1})</h3>
                    <div className="flex gap-4 mt-2 text-xs font-mono">
                      <span className={profile.heroExp >= costExp ? "text-white/50" : "text-red-400"}>EXP: {costExp}</span>
                      <span className={profile.gold >= costGold ? "text-white/50" : "text-red-400"}>Золото: {costGold}</span>
                    </div>
                  </div>
                  <button onClick={levelUp} disabled={!canLevelUp} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-[#1a1a1a] disabled:text-gray-600 text-white font-bold rounded uppercase text-xs tracking-wider transition-all">
                     Повысить уровень
                  </button>
               </div>

           <div className="bg-[#111111] border border-white/5 rounded-xl p-4 shadow-sm">
              <h3 className="font-bold text-white/50 mb-3 border-b border-white/5 pb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
                 <Users className="w-4 h-4" /> Характеристики
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                 <div className="bg-[#0a0a0a] p-2 rounded border border-white/5"><span className="text-white/40 block mb-1">HP</span> <span className="font-bold text-green-400">{Math.round(charDef.stats.maxHp)}</span></div>
                 <div className="bg-[#0a0a0a] p-2 rounded border border-white/5"><span className="text-white/40 block mb-1">ATK</span> <span className="font-bold text-red-400">{Math.round(charDef.stats.atk)}</span></div>
                 <div className="bg-[#0a0a0a] p-2 rounded border border-white/5"><span className="text-white/40 block mb-1">DEF</span> <span className="font-bold text-blue-400">{Math.round(charDef.stats.def)}</span></div>
                 <div className="bg-[#0a0a0a] p-2 rounded border border-white/5"><span className="text-white/40 block mb-1">SPD</span> <span className="font-bold text-yellow-400">{Math.round(charDef.stats.spd)}</span></div>
                 <div className="bg-[#0a0a0a] p-2 rounded border border-white/5"><span className="text-white/40 block mb-1">КРИТ ШАНС</span> <span className="font-bold text-amber-400">{(Math.round((charDef.stats.critRate ?? 5) * 10) / 10)}%</span></div>
                 <div className="bg-[#0a0a0a] p-2 rounded border border-white/5"><span className="text-white/40 block mb-1">КРИТ УРОН</span> <span className="font-bold text-orange-400">{(Math.round((charDef.stats.critDamage ?? 50) * 10) / 10)}%</span></div>
              </div>
           </div>

           <div>
              <h3 className="font-bold text-white/50 mb-3 border-b border-white/5 pb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
                 <Shield className="w-4 h-4" /> Навыки
              </h3>
              <div className="flex flex-col gap-3">
                 {charDef.skills.map(skill => (
                    <div key={skill.id} className="bg-[#111111]/80 border border-white/5 rounded-xl p-3 hover:border-gray-600 transition-colors">
                       <div className="flex justify-between items-start mb-2 gap-2">
                          <h4 className="font-bold text-white/90 text-sm">{skill.name}</h4>
                          <span className="text-[10px] px-2 py-1 bg-[#0a0a0a] rounded border border-white/5 text-white/50">COST: {skill.cost}</span>
                       </div>
                       <p className="text-xs text-white/50 leading-relaxed">{skill.description}</p>
                       {skill.statsText && (
                         <div className="mt-2 pt-2 border-t border-white/5 flex flex-col gap-0.5">
                           {skill.statsText.split('\n').map((line, i) => (
                             <span key={i} className="text-[10px] sm:text-xs text-white/40 font-mono">{line}</span>
                           ))}
                         </div>
                       )}
                    </div>
                 ))}
              </div>
           </div>
           </div>
           )}

            {activeTab === 'ARTIFACTS' && (
              <div className="animate-in fade-in space-y-6">
                {!selectingSlot ? (
                  <>
                    {/* Set Bonuses Summary */}
                    <div className="bg-[#111111]/50 border border-white/5 rounded-3xl p-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-3">Активные бонусы сетов</h4>
                      <div className="space-y-3">
                        {Object.entries(ARTIFACT_SETS).map(([setId, set]) => {
                          const count = charArts.filter(a => a.setName === setId).length;
                          if (count < 2) return null;
                          return (
                            <div key={setId} className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-3 h-3 text-amber-400" />
                                <span className="text-xs font-bold text-white/90 uppercase">{set.name} ({count}/4)</span>
                              </div>
                              <div className="pl-5 space-y-1">
                                {count >= 2 && <p className="text-[10px] text-white/50 leading-tight"><span className="text-amber-400/80 font-bold">2 предм:</span> {set.twoPieceBonus}</p>}
                                {count >= 4 && <p className="text-[10px] text-white/50 leading-tight"><span className="text-amber-400/80 font-bold">4 предм:</span> {set.fourPieceBonus}</p>}
                              </div>
                            </div>
                          );
                        })}
                        {charArts.length === 0 && <p className="text-[10px] text-white/40 italic">Нет активных бонусов</p>}
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-sm text-white/70 uppercase tracking-widest flex items-center gap-2"><Package className="w-4 h-4"/> Снаряжение</h3>
                      <button onClick={equipAuto} className="text-xs uppercase tracking-widest bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/50 px-4 py-1.5 rounded-full text-indigo-400 font-black transition-all">Авто-Подбор</button>
                    </div>
                    
                    <div className="grid gap-4 pb-8">
                      {(["flower", "plume", "sands", "goblet", "circlet"] as ArtifactSlot[]).map(slot => {
                        const artId = selectedData.artifacts ? selectedData.artifacts[slot] : null;
                        const art = profile.artifacts.find(a => a.id === artId);
                        
                        return (
                           <div key={slot} className="bg-[#111111] border border-white/5 p-4 rounded-3xl flex flex-col sm:flex-row gap-4 group hover:border-white/10 transition-colors">
                              <div className="flex-1 flex gap-4 cursor-pointer" onClick={() => setSelectingSlot(slot)}>
                                 <div className="w-14 h-14 bg-[#0a0a0a] border-2 border-white/5 rounded-2xl font-mono text-[10px] text-white/40 uppercase flex items-center justify-center shrink-0 shadow-inner group-hover:border-white/10 transition-colors">
                                   {slot.slice(0,4)}
                                 </div>
                                 {art ? (
                                   <div className="flex-1 min-w-0">
                                     <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs text-amber-400 font-bold">+{art.level || 0}</span>
                                        <h4 className="font-black text-xs text-white/90 uppercase truncate">{ARTIFACT_SETS[art.setName]?.name || art.setName}</h4>
                                     </div>
                                     <div className="bg-[#0a0a0a]/50 p-2 rounded-xl border border-white/5">
                                        <div className="text-[10px] font-black text-indigo-400 uppercase mb-1">{formatStatName(art.mainStat.type)}: {formatStatValue(art.mainStat.type, art.mainStat.value)}</div>
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                           {art.subStats?.map((s, i) => (
                                              <div key={i} className="text-[9px] font-mono text-white/40 flex justify-between">
                                                 <span className="uppercase opacity-70">{formatStatName(s.type)}</span>
                                                 <span className="text-white/70">{formatStatValue(s.type, s.value)}</span>
                                              </div>
                                           ))}
                                        </div>
                                     </div>
                                   </div>
                                 ) : (
                                   <div className="flex items-center text-xs text-white/40 font-mono italic">Ячейка свободна (Нажми для выбора)</div>
                                 )}
                              </div>
                              
                              <div className="flex sm:flex-col justify-end gap-2">
                                 {art && (
                                    <button 
                                       disabled={art.level >= 20}
                                       onClick={(e) => {
                                          e.stopPropagation();
                                          if ((art.level || 0) >= 20) return;
                                          const cost = (art.level || 0) * 500 + 500;
                                          if (profile.gold < cost) {
                                             alert("Недостаточно золота!");
                                             return;
                                          }
                                          updateProfile(p => {
                                             const n = { ...p, gold: p.gold - cost };
                                             const artIdx = n.artifacts.findIndex(a => a.id === art.id);
                                             if (artIdx !== -1) {
                                                const target = { ...n.artifacts[artIdx] };
                                                target.level = (target.level || 0) + 1;
                                                if (target.mainStat.type === 'critRate') {
                                                   target.mainStat = { ...target.mainStat, value: Math.round((target.mainStat.value + 1.4) * 10) / 10 };
                                                } else if (target.mainStat.type === 'critDamage') {
                                                   target.mainStat = { ...target.mainStat, value: Math.round((target.mainStat.value + 2.8) * 10) / 10 };
                                                } else {
                                                   target.mainStat = { ...target.mainStat, value: Math.floor(target.mainStat.value * 1.1) + 1 };
                                                }
                                                // Boost sub-stats at +4, +8, +12, +16, +20
                                                if (target.level % 4 === 0 && target.subStats && target.subStats.length > 0) {
                                                   const newSubStats = [...target.subStats];
                                                   const sIdx = Math.floor(Math.random() * newSubStats.length);
                                                   const sub = { ...newSubStats[sIdx] };
                                                   if (sub.type === 'critRate') {
                                                      sub.value = Math.round((sub.value + Math.random() * 1.2 + 2.7) * 10) / 10;
                                                   } else if (sub.type === 'critDamage') {
                                                      sub.value = Math.round((sub.value + Math.random() * 2.4 + 5.4) * 10) / 10;
                                                   } else {
                                                      sub.value = Math.floor(sub.value * 1.2) + 1;
                                                   }
                                                   newSubStats[sIdx] = sub;
                                                   target.subStats = newSubStats;
                                                }
                                                n.artifacts[artIdx] = target;
                                             }
                                             return n;
                                          })
                                       }}
                                       className="z-10 text-[10px] font-black uppercase px-4 py-2 bg-[#1a1a1a] text-white/50 rounded-2xl hover:bg-indigo-600 hover:text-white disabled:opacity-50 disabled:hover:bg-[#1a1a1a] disabled:hover:text-white/50 transition-all border border-white/10"
                                    >{art.level >= 20 ? 'МАКС' : 'Улучшить'}</button>
                                 )}
                                 {art && (
                                    <button 
                                       onClick={(e) => {
                                          e.stopPropagation();
                                          updateProfile(p => {
                                             const n = { ...p };
                                             n.roster[selectedId].artifacts = { ...n.roster[selectedId].artifacts!, [slot]: null };
                                             return n;
                                          })
                                       }}
                                       className="z-10 text-[10px] font-black uppercase px-4 py-2 bg-red-950/20 text-red-500 rounded-2xl hover:bg-red-600 hover:text-white transition-all border border-red-900/50"
                                    >Снять</button>
                                 )}
                              </div>
                           </div>
                        )
                      })}
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 bg-[#111111] p-4 rounded-3xl border border-white/5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button onClick={() => setSelectingSlot(null)} className="p-2 hover:bg-[#1a1a1a] rounded-2xl transition-colors text-white/50">
                            <ArrowLeft className="w-5 h-5" />
                          </button>
                          <div>
                            <h4 className="font-black uppercase text-sm tracking-widest text-white">
                              Выбор артефакта: {
                                selectingSlot === 'flower' ? 'Цветок Жизни (HP)' :
                                selectingSlot === 'plume' ? 'Перо Смерти (ATK)' :
                                selectingSlot === 'sands' ? 'Пески Времени' :
                                selectingSlot === 'goblet' ? 'Кубок Пространства' :
                                selectingSlot === 'circlet' ? 'Корона Разума' : selectingSlot
                              }
                            </h4>
                          </div>
                        </div>
                        <button onClick={() => setSelectingSlot(null)} className="p-2 hover:bg-[#1a1a1a] rounded-2xl transition-colors text-white/50">
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Recommended Stats for Active Character */}
                      {CHARACTER_PREFERENCES[selectedId] && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/5 text-[11px]">
                          <span className="font-black uppercase text-[10px] text-amber-400 tracking-wider">Приоритет для {charDef.name}:</span>
                          {CHARACTER_PREFERENCES[selectedId].main.map((st, i) => (
                            <span 
                              key={st} 
                              className={cn(
                                "px-2 py-0.5 rounded-full font-mono text-[10px] font-bold flex items-center gap-1",
                                i === 0 
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-sm" 
                                  : "bg-white/5 text-white/70 border border-white/10"
                              )}
                            >
                              {i === 0 && "★"} {formatStatName(st)} {i === 0 && "(Лучший)"}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      <div className="relative">
                        <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={artifactSearchQuery}
                          onChange={(e) => setArtifactSearchQuery(e.target.value)}
                          placeholder="Поиск по названию сета или стату..."
                          className="w-full bg-[#0a0a0a] border border-white/5 rounded-2xl pl-10 pr-4 py-3 text-sm text-white/90 placeholder:text-white/40 focus:outline-none focus:border-indigo-500 transition-colors font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {(() => {
                        const filteredArtifacts = profile.artifacts
                          .filter(a => a.slot === selectingSlot)
                          .filter(a => {
                            if (!artifactSearchQuery.trim()) return true;
                            const q = artifactSearchQuery.toLowerCase();
                            const setName = (ARTIFACT_SETS[a.setName]?.name || "").toLowerCase();
                            const setRaw = a.setName.toLowerCase();
                            const mainStat = (formatStatName(a.mainStat.type) + " " + a.mainStat.type).toLowerCase();
                            const subStats = a.subStats.map(s => formatStatName(s.type) + " " + s.type).join(" ").toLowerCase();
                            return setName.includes(q) || setRaw.includes(q) || mainStat.includes(q) || subStats.includes(q);
                          })
                          .sort((a, b) => {
                            const prefs = CHARACTER_PREFERENCES[selectedId] || { main: ["atk"], sub: ["atk"], sets: [] };
                            if (selectingSlot !== 'flower' && selectingSlot !== 'plume') {
                              const aRank = prefs.main.indexOf(a.mainStat.type);
                              const bRank = prefs.main.indexOf(b.mainStat.type);
                              const aScoreMain = aRank === -1 ? 999 : aRank;
                              const bScoreMain = bRank === -1 ? 999 : bRank;
                              if (aScoreMain !== bScoreMain) {
                                return aScoreMain - bScoreMain;
                              }
                            }
                            return scoreArtifact(b, selectedId) - scoreArtifact(a, selectedId);
                          });

                        if (filteredArtifacts.length === 0) {
                          return (
                            <div className="p-10 text-center text-white/40 italic font-mono uppercase tracking-widest bg-[#111111]/30 rounded-3xl border border-dashed border-white/5">
                              {profile.artifacts.filter(a => a.slot === selectingSlot).length === 0 
                                ? "Нет доступных артефактов этого типа" 
                                : "Ничего не найдено"}
                            </div>
                          );
                        }

                        return filteredArtifacts.map(art => {
                          const usedBy = Object.keys(profile.roster).find(cid => profile.roster[cid].artifacts?.[selectingSlot!] === art.id);
                          const isCurrent = profile.roster[selectedId].artifacts?.[selectingSlot!] === art.id;
                          const score = scoreArtifact(art, selectedId);
                          const prefs = CHARACTER_PREFERENCES[selectedId] || { main: ["atk"], sub: ["atk"], sets: [] };
                          const mainRank = prefs.main.indexOf(art.mainStat.type);
                          const isTopMainStat = mainRank === 0;
                          const isGoodMainStat = mainRank > 0;
                          const isPreferredSet = prefs.sets?.includes(art.setName);
                          
                          return (
                            <div 
                              key={art.id} 
                              onClick={() => !isCurrent && equipManual(art)}
                              className={cn(
                                "p-4 rounded-3xl border-2 flex flex-col sm:flex-row gap-4 cursor-pointer transition-all",
                                isCurrent 
                                  ? "bg-indigo-900/30 border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.15)]" 
                                  : isTopMainStat
                                  ? "bg-[#111111] border-emerald-500/40 hover:border-emerald-400 hover:shadow-lg shadow-emerald-500/5"
                                  : isGoodMainStat
                                  ? "bg-[#111111] border-teal-500/30 hover:border-teal-400 hover:shadow-lg"
                                  : "bg-[#111111] border-white/5 hover:border-slate-600 hover:shadow-lg"
                              )}
                            >
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold text-amber-500">+{art.level}</span>
                                    <h5 className="font-black text-xs uppercase text-white">{ARTIFACT_SETS[art.setName]?.name}</h5>
                                    {isTopMainStat && (
                                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                        ★ Топ Стат ({formatStatName(art.mainStat.type)})
                                      </span>
                                    )}
                                    {isGoodMainStat && (
                                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-teal-500/20 text-teal-300 border border-teal-500/40">
                                        ✓ Реком. ({formatStatName(art.mainStat.type)})
                                      </span>
                                    )}
                                    {isPreferredSet && (
                                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                                        Реком. сет
                                      </span>
                                    )}
                                    {score > 10000 && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                                  </div>
                                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-tighter">Счет: {score}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className={cn(
                                    "text-xs font-black uppercase",
                                    isTopMainStat ? "text-emerald-400 font-extrabold" : isGoodMainStat ? "text-teal-400 font-bold" : "text-indigo-400"
                                  )}>
                                    {formatStatName(art.mainStat.type)}: {formatStatValue(art.mainStat.type, art.mainStat.value)}
                                  </div>
                                  <div className="space-y-0.5">
                                    {art.subStats.map((s, i) => (
                                      <div key={i} className="text-[10px] font-mono text-white/40 flex justify-between">
                                        <span className={cn(
                                          "uppercase",
                                          CHARACTER_PREFERENCES[selectedId]?.sub.includes(s.type) ? "text-emerald-300/80 font-bold" : "opacity-70"
                                        )}>
                                          {formatStatName(s.type)}
                                        </span>
                                        <span className="text-white/70">{formatStatValue(s.type, s.value)}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center shrink-0">
                                {isCurrent ? (
                                   <div className="text-[9px] font-bold uppercase py-1 px-3 bg-indigo-600 text-white rounded-full flex items-center gap-1">
                                      <Check className="w-3 h-3" /> Экипировано
                                   </div>
                                ) : usedBy ? (
                                  <div className="text-[9px] font-bold uppercase py-1 px-3 bg-[#0a0a0a] border border-white/5 text-white/40 rounded-full">
                                    У {characterBlueprints[usedBy]("mock", 1, 0).name}
                                  </div>
                                ) : (
                                  <div className="text-[9px] font-bold uppercase py-1 px-3 bg-emerald-950/30 border border-emerald-900/50 text-emerald-500 rounded-full">
                                    Свободен
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })})()}
                    </div>
                  </div>
                )}
              </div>
            )}

           {activeTab === 'ECHO' && (
             <div className="animate-in fade-in space-y-4 pb-8">
               {equippedEcho && equippedEchoTemplate ? (
                 <>
                   <div className="relative overflow-hidden rounded-3xl border border-sky-400/30 bg-[#111111]">
                     <img src={equippedEchoTemplate.image} alt={equippedEchoTemplate.name} className="h-52 w-full object-cover object-center sm:h-64" referrerPolicy="no-referrer" />
                     <div className="absolute inset-0 bg-gradient-to-t from-black via-black/15 to-transparent" />
                     <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                       <div className={`mb-1 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${echoRarityTextColors[equippedEchoTemplate.rarity]}`}>
                         <AudioLines className="h-4 w-4" /> {equippedEchoTemplate.rarity} • {echoRarityLabels[equippedEchoTemplate.rarity]} • R{equippedEcho.resonance}
                       </div>
                       <h3 className="text-xl font-black uppercase tracking-wide text-white">{equippedEchoTemplate.name}</h3>
                       <p className="mt-1 text-xs font-mono text-white/70">Уровень {equippedEcho.level} / {equippedEchoTemplate.maxLevel} • Возвышение {equippedEcho.ascension}/3</p>
                     </div>
                   </div>

                   <div className="grid gap-3 sm:grid-cols-2">
                     <div className="rounded-2xl border border-white/5 bg-[#111111] p-4">
                       <h4 className="mb-3 text-[10px] font-black uppercase tracking-widest text-white/40">Характеристики</h4>
                       <div className="space-y-2 text-sm font-bold">
                         <div className="flex justify-between"><span className="text-white/60">{echoStatLabels[equippedEchoTemplate.stats.first.type]}</span><span className="text-emerald-300">+{formatEchoStatValue(equippedEchoTemplate.stats.first.type, getEchoStatValue(equippedEchoTemplate, 'first', equippedEcho.level))}</span></div>
                         <div className="flex justify-between"><span className="text-white/60">{echoStatLabels[equippedEchoTemplate.stats.second.type]}</span><span className="text-sky-300">+{formatEchoStatValue(equippedEchoTemplate.stats.second.type, getEchoStatValue(equippedEchoTemplate, 'second', equippedEcho.level))}</span></div>
                       </div>
                     </div>
                     <div className="rounded-2xl border border-sky-500/20 bg-sky-950/10 p-4">
                       <h4 className="mb-2 text-[10px] font-black uppercase tracking-widest text-sky-300">{equippedEchoTemplate.passive.name}</h4>
                       <p className="text-xs leading-relaxed text-white/70">
                         {equippedEchoTemplate.passive.description}{' '}
                         {equippedEchoTemplate.id === 'oath_of_the_last_ember'
                           ? `Текущий эффект: +${equippedEchoTemplate.passive.valuesByResonance[equippedEcho.resonance - 1]}% ATK и +${equippedEchoTemplate.passive.secondaryValuesByResonance?.[equippedEcho.resonance - 1] || 0}% крит. урона за заряд.`
                           : `Текущий эффект: +${equippedEchoTemplate.passive.valuesByResonance[equippedEcho.resonance - 1]}${equippedEchoTemplate.id === 'the_right_of_the_last_shot' ? '% урона.' : '%.'}`}
                       </p>
                     </div>
                   </div>

                   <div className="grid gap-3 sm:grid-cols-2">
                     {[
                       {
                         title: 'Элементальное Созвучие',
                         active: charDef.element === equippedEchoTemplate.elementalResonance?.element,
                         description: equippedEchoTemplate.elementalResonance?.description || 'Нет элементального созвучия.'
                       },
                       {
                         title: 'Персональное Созвучие',
                         active: Boolean(equippedEchoTemplate.personalResonance?.characterIds.includes(selectedId)),
                         description: equippedEchoTemplate.personalResonance?.description || 'Нет персонального созвучия.'
                       }
                     ].map(resonance => (
                       <div key={resonance.title} className={cn("rounded-2xl border p-4", resonance.active ? "border-emerald-500/30 bg-emerald-950/15" : "border-white/5 bg-[#0a0a0a] opacity-50")}>
                         <div className="mb-2 flex items-center justify-between gap-2">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-white/70">{resonance.title}</h4>
                           <span className={cn("text-[9px] font-bold uppercase", resonance.active ? "text-emerald-300" : "text-white/30")}>{resonance.active ? 'Активно' : 'Неактивно'}</span>
                         </div>
                         <p className="text-[11px] leading-relaxed text-white/60">{resonance.description}</p>
                       </div>
                     ))}
                   </div>

                   <div className="rounded-2xl border border-white/5 bg-[#111111] p-4">
                     <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                       <div>
                         <h4 className="text-xs font-black uppercase tracking-widest text-white/70">
                           {equippedEcho.level < echoLevelCap ? 'Улучшение' : equippedEcho.ascension < 3 ? 'Возвышение доступно' : 'Максимальный уровень'}
                         </h4>
                         <p className="mt-1 text-[10px] font-mono text-white/40">
                           {equippedEcho.level < echoLevelCap && echoUpgradeCost
                             ? `${echoUpgradeCost.exp} EXP • ${echoUpgradeCost.gold} золота`
                             : echoAscensionCost && equippedEcho.ascension < 3
                               ? `${echoAscensionCost.exp} EXP • ${echoAscensionCost.gold} золота`
                               : 'Уровень и возвышение максимальны'}
                         </p>
                       </div>
                       {equippedEcho.level < echoLevelCap ? (
                         <button onClick={levelUpEcho} disabled={!echoCanLevel} className="rounded-xl bg-sky-600 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white transition disabled:cursor-not-allowed disabled:opacity-30 hover:bg-sky-500">
                           Улучшить
                         </button>
                       ) : equippedEcho.ascension < 3 ? (
                         <button onClick={ascendEcho} disabled={!echoCanAscend} className="rounded-xl bg-amber-500 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-black transition disabled:cursor-not-allowed disabled:opacity-30 hover:bg-amber-400">
                           Возвысить
                         </button>
                       ) : null}
                     </div>
                     <div className="h-1.5 overflow-hidden rounded-full bg-black/70">
                       <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-400" style={{ width: `${(equippedEcho.level / equippedEchoTemplate.maxLevel) * 100}%` }} />
                     </div>
                   </div>

                   <div className="flex flex-col gap-2 sm:flex-row">
                     <button onClick={() => { setEchoPreviewId(equippedEcho.id); setShowEchoCollection(true); }} className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white/80 hover:bg-white/10">Сменить</button>
                     <button onClick={() => equipEcho(null)} className="flex-1 rounded-xl border border-rose-500/20 bg-rose-950/20 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-rose-300 hover:bg-rose-950/40">Снять</button>
                     <button onClick={() => setShowEchoCollection(true)} className="flex-1 rounded-xl bg-sky-600 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white hover:bg-sky-500">Коллекция</button>
                   </div>
                   <details className="rounded-2xl border border-white/5 bg-[#111111] p-4">
                     <summary className="flex cursor-pointer list-none items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/50"><BookOpen className="h-4 w-4" /> История</summary>
                     <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-white/60">{equippedEchoTemplate.history}</p>
                   </details>
                 </>
               ) : (
                 <div className="flex min-h-56 flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/10 bg-[#111111]/60 p-6 text-center">
                   <AudioLines className="h-10 w-10 text-sky-300/50" />
                   <div>
                     <h3 className="text-sm font-black uppercase tracking-widest text-white/70">Отголосок не экипирован</h3>
                     <p className="mt-2 text-xs text-white/40">Выберите карточку из коллекции, чтобы усилить персонажа.</p>
                   </div>
                   <button onClick={() => setShowEchoCollection(true)} className="rounded-xl bg-sky-600 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white hover:bg-sky-500">
                     Выбрать Отголосок
                   </button>
                 </div>
               )}
             </div>
           )}

           {activeTab === 'CONSTELLATIONS' && (
              <div className="animate-in fade-in space-y-6">
                <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-4">
                  <h3 className="text-indigo-400 font-bold uppercase text-xs tracking-widest mb-2 flex items-center gap-2">
                    <Star className="w-4 h-4" /> Удаль героя
                  </h3>
                  <p className="text-[10px] text-white/50 leading-relaxed font-sans">
                    Копии персонажей открывают созвездия, которые значительно усиливают способности и открывают новые тактические возможности.
                  </p>
                </div>

                <div className="grid gap-3 pb-8">
                  {[1, 2, 3, 4, 5, 6].map(num => {
                    const cInfo = consts.find(c => c.level === num);
                    const isUnlocked = selectedData.constellation >= num;
                    
                    return (
                      <div 
                        key={num} 
                        className={cn(
                          "p-4 rounded-2xl border-2 transition-all group relative overflow-hidden",
                          isUnlocked 
                            ? "bg-[#111111] border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.1)]" 
                            : "bg-[#0a0a0a]/50 border-white/5 grayscale opacity-60"
                        )}
                      >
                        {isUnlocked && (
                          <div className="absolute top-0 right-0 p-1 bg-indigo-500 text-white text-[8px] font-black uppercase">Разблокировано</div>
                        )}
                        <div className="flex items-center gap-4 relative z-10">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center font-black border-2",
                            isUnlocked ? "bg-indigo-950 border-indigo-500 text-indigo-400" : "bg-[#111111] border-white/5 text-gray-700"
                          )}>
                            {num}
                          </div>
                          <div>
                            <div className={cn("text-xs font-bold uppercase tracking-tight", isUnlocked ? "text-white/90" : "text-white/40")}>
                              {cInfo?.name || `Уровень ${num}`}
                            </div>
                            <div className="text-[10px] text-white/50 mt-1 leading-normal font-sans">
                              {cInfo?.description || (num === 3 || num === 5 ? "Значительно повышает эффективность навыков персонажа." : "Открывает скрытые резервы силы.")}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
           )}
        </div>
      </div>
      {showEchoCollection && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6">
          <div className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/5 bg-[#111111] p-4 sm:p-5">
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Коллекция Отголосков</h3>
                <p className="mt-1 text-[10px] font-mono text-white/40">Получено: {profile.echoes.length}</p>
              </div>
              <button onClick={() => setShowEchoCollection(false)} className="rounded-xl p-2 text-white/50 hover:bg-white/10 hover:text-white" aria-label="Закрыть коллекцию"><X className="h-5 w-5" /></button>
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[1.1fr_0.9fr] md:overflow-hidden">
              <div className="space-y-3 border-b border-white/5 p-4 md:overflow-y-auto md:border-b-0 md:border-r">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <select value={echoRarityFilter} onChange={event => setEchoRarityFilter(event.target.value)} className="rounded-lg border border-white/10 bg-[#111111] px-2 py-2 text-[10px] text-white">
                    <option value="ALL">Все редкости</option><option value="S">S</option><option value="A">A</option><option value="B">B</option>
                  </select>
                  <select value={echoStatFilter} onChange={event => setEchoStatFilter(event.target.value)} className="rounded-lg border border-white/10 bg-[#111111] px-2 py-2 text-[10px] text-white">
                    <option value="ALL">Любая характеристика</option><option value="hpPercent">HP%</option><option value="atkPercent">ATK%</option><option value="defPercent">DEF%</option><option value="atk">ATK</option><option value="critDamage">Крит. урон</option>
                  </select>
                  <select value={echoResonanceFilter} onChange={event => setEchoResonanceFilter(event.target.value)} className="rounded-lg border border-white/10 bg-[#111111] px-2 py-2 text-[10px] text-white">
                    <option value="ALL">Любое Созвучие</option><option value="ELEMENTAL">Элементальное</option><option value="PERSONAL">Персональное</option>
                  </select>
                  <select value={echoSort} onChange={event => setEchoSort(event.target.value)} className="rounded-lg border border-white/10 bg-[#111111] px-2 py-2 text-[10px] text-white">
                    <option value="rarity">Сначала редкие</option><option value="level">По уровню</option><option value="name">По названию</option>
                  </select>
                </div>
                {filteredEchoes.length ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {filteredEchoes.map(echo => {
                      const template = ECHO_TEMPLATES[echo.templateId];
                      const owner = Object.entries(profile.roster).find(([, data]) => data.echoId === echo.id)?.[0];
                      return (
                        <button key={echo.id} onClick={() => setEchoPreviewId(echo.id)} className={cn("group relative overflow-hidden rounded-2xl border text-left transition", echoPreviewId === echo.id ? "border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.2)]" : "border-white/10 hover:border-white/30")}>
                          <img src={template.image} alt={template.name} className="h-32 w-full object-cover transition group-hover:scale-105" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                          <div className="absolute bottom-0 left-0 right-0 p-2.5">
                            <span className={`text-[9px] font-black uppercase ${echoRarityTextColors[template.rarity]}`}>{template.rarity} • R{echo.resonance}</span>
                            <p className="mt-0.5 truncate text-[10px] font-bold text-white">{template.name}</p>
                            <p className="mt-0.5 text-[9px] text-white/60">Ур. {echo.level}{owner ? ` • ${characterBlueprints[owner]?.("tmp", 1, 0).name || owner}` : ''}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 text-center">
                    <AudioLines className="h-8 w-8 text-white/20" />
                    <p className="text-xs text-white/40">{profile.echoes.length ? 'Нет Отголосков по выбранным фильтрам.' : 'Коллекция пока пуста. Получите Отголосок в молитвах.'}</p>
                  </div>
                )}
              </div>
              <div className="min-h-72 space-y-4 p-4 md:overflow-y-auto md:p-5">
                {(() => {
                  const echo = profile.echoes.find(item => item.id === echoPreviewId);
                  const template = echo ? ECHO_TEMPLATES[echo.templateId] : null;
                  if (!echo || !template) return (
                    <div className="flex h-full min-h-56 items-center justify-center text-center text-xs text-white/35">Выберите карточку, чтобы посмотреть подробности.</div>
                  );
                  const owner = Object.entries(profile.roster).find(([, data]) => data.echoId === echo.id)?.[0];
                  const alreadyOnCharacter = owner === selectedId;
                  return (
                    <>
                      <img src={template.image} alt={template.name} className="max-h-56 w-full rounded-2xl object-cover" referrerPolicy="no-referrer" />
                      <div>
                        <p className={`text-[10px] font-black uppercase tracking-widest ${echoRarityTextColors[template.rarity]}`}>{template.rarity} • {echoRarityLabels[template.rarity]} • Уровень {echo.level} • R{echo.resonance}</p>
                        <h4 className="mt-1 text-lg font-black text-white">{template.name}</h4>
                      </div>
                      <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-xs leading-relaxed text-white/70">
                        <p>{echoStatLabels[template.stats.first.type]} +{formatEchoStatValue(template.stats.first.type, getEchoStatValue(template, 'first', echo.level))}</p>
                        <p>{echoStatLabels[template.stats.second.type]} +{formatEchoStatValue(template.stats.second.type, getEchoStatValue(template, 'second', echo.level))}</p>
                        <p className="mt-2"><b className="text-sky-300">{template.passive.name}:</b> {template.passive.description}{' '}
                          {template.id === 'oath_of_the_last_ember'
                            ? `Текущий эффект: +${template.passive.valuesByResonance[echo.resonance - 1]}% ATK и +${template.passive.secondaryValuesByResonance?.[echo.resonance - 1] || 0}% крит. урона за заряд.`
                            : `Текущий эффект: +${template.passive.valuesByResonance[echo.resonance - 1]}${template.id === 'the_right_of_the_last_shot' ? '% урона.' : '%.'}`}</p>
                        {template.elementalResonance && <p className="mt-2"><b className="text-emerald-300">Элементальное Созвучие:</b> {template.elementalResonance.description}</p>}
                        {template.personalResonance && <p className="mt-2"><b className="text-amber-300">Персональное Созвучие:</b> {template.personalResonance.description}</p>}
                      </div>
                      {owner && !alreadyOnCharacter && <p className="text-[10px] text-amber-300">Сейчас экипирован: {characterBlueprints[owner]?.("tmp", 1, 0).name || owner}. При выборе Отголосок будет снят с него.</p>}
                      <button onClick={() => equipEcho(echo.id)} disabled={alreadyOnCharacter} className="w-full rounded-xl bg-sky-600 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white transition disabled:cursor-default disabled:bg-emerald-900/50 disabled:text-emerald-300 hover:bg-sky-500">
                        {alreadyOnCharacter ? 'Уже экипирован' : `Экипировать ${characterBlueprints[selectedId]("tmp", 1, 0).name}`}
                      </button>
                      <details className="rounded-xl border border-white/5 bg-[#111111] p-3">
                        <summary className="cursor-pointer text-[10px] font-black uppercase tracking-widest text-white/50">История</summary>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-white/60">{template.history}</p>
                      </details>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
