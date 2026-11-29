import React from 'react';

interface BuildingProps {
  x: number;
  y: number;
  w: number;
  h: number;
  height?: number;
  wallColor: string;
  sideColor: string;
  roofColor: string;
  roofShade: string;
  ridgeColor?: string;
  roofType?: 'gable-x' | 'gable-y' | 'hip' | 'flat';
  windows?: boolean;
  windowColor?: string;
  bannerColor?: string;
  rotate?: number;
}

function IsoBuilding({
  x,
  y,
  w,
  h,
  height = 10,
  wallColor,
  sideColor,
  roofColor,
  roofShade,
  ridgeColor = '#cbd5e1',
  roofType = 'gable-x',
  windows = true,
  windowColor = '#fde68a',
  bannerColor,
  rotate = 0
}: BuildingProps) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const sideW = Math.max(4, Math.round(height * 0.45));
  const frontH = height;

  const windowCount = Math.max(1, Math.floor((w - 8) / 8));
  const windowStep = w / (windowCount + 1);

  return (
    <g transform={rotate ? `rotate(${rotate} ${cx} ${cy})` : undefined}>
      {/* Ground drop shadow */}
      <polygon
        points={`${x + 4},${y + h + frontH + 3} ${x + w + sideW + 5},${y + h + frontH + 3} ${x + w + sideW + 7},${y + 6} ${x + w + 4},${y + 4}`}
        fill="#030712"
        fillOpacity="0.42"
      />
      <rect
        x={x + 4}
        y={y + 4}
        width={w + sideW}
        height={h + frontH}
        rx={1}
        fill="#030712"
        fillOpacity="0.32"
      />

      {/* Right extruded side wall (pseudo-iso depth) */}
      <polygon
        points={`${x + w},${y} ${x + w + sideW},${y + 3} ${x + w + sideW},${y + h + frontH} ${x + w},${y + h + frontH}`}
        fill={sideColor}
        stroke="#162233"
        strokeOpacity="0.45"
        strokeWidth="0.7"
      />

      {/* Front (south) wall */}
      <rect
        x={x}
        y={y + h}
        width={w}
        height={frontH}
        fill={wallColor}
        stroke="#162233"
        strokeOpacity="0.45"
        strokeWidth="0.7"
      />

      {/* Subtle vertical wall shading & windows */}
      {windows &&
        Array.from({ length: windowCount }).map((_, idx) => {
          const wx = x + windowStep * (idx + 1) - 1.3;
          const wy = y + h + Math.max(2, frontH * 0.3);
          return (
            <rect
              key={idx}
              x={wx}
              y={wy}
              width={2.6}
              height={Math.min(4.2, frontH - 3)}
              rx={0.6}
              fill={windowColor}
              fillOpacity="0.56"
            />
          );
        })}

      {/* Hanging banner if provided */}
      {bannerColor && (
        <polygon
          points={`${cx - 2.2},${y + h + 1} ${cx + 2.2},${y + h + 1} ${cx + 2.2},${y + h + frontH - 1} ${cx},${y + h + frontH - 3.2} ${cx - 2.2},${y + h + frontH - 1}`}
          fill={bannerColor}
          stroke="#d4b483"
          strokeOpacity="0.45"
          strokeWidth="0.4"
        />
      )}

      {/* Roof Geometry */}
      {roofType === 'gable-x' && (
        <>
          {/* North / top slope (slightly brighter) */}
          <polygon
            points={`${x - 1},${y + h / 2} ${x + 3},${y} ${x + w - 2},${y} ${x + w + sideW + 1},${y + h / 2 + 1}`}
            fill={roofColor}
            stroke="#162233"
            strokeOpacity="0.45"
            strokeWidth="0.7"
          />
          {/* South / front slope (shaded) */}
          <polygon
            points={`${x - 1},${y + h / 2} ${x + w + sideW + 1},${y + h / 2 + 1} ${x + w + 1},${y + h + 1} ${x - 1},${y + h + 1}`}
            fill={roofShade}
            stroke="#162233"
            strokeOpacity="0.45"
            strokeWidth="0.7"
          />
          {/* Roof ridge */}
          <line
            x1={x + 1}
            y1={y + h / 2}
            x2={x + w + sideW - 1}
            y2={y + h / 2 + 0.5}
            stroke={ridgeColor}
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          {/* Subtle tile lines */}
          <line x1={x + w * 0.35} y1={y + 1.5} x2={x + w * 0.35} y2={y + h - 1} stroke="#0f172a" strokeOpacity="0.16" strokeWidth="0.7" />
          <line x1={x + w * 0.68} y1={y + 1.5} x2={x + w * 0.68} y2={y + h - 1} stroke="#0f172a" strokeOpacity="0.16" strokeWidth="0.7" />
        </>
      )}

      {roofType === 'gable-y' && (
        <>
          <polygon
            points={`${x - 1},${y} ${x + w / 2},${y - 1} ${x + w / 2},${y + h + 1} ${x - 1},${y + h + 1}`}
            fill={roofColor}
            stroke="#162233"
            strokeOpacity="0.45"
            strokeWidth="0.7"
          />
          <polygon
            points={`${x + w / 2},${y - 1} ${x + w + sideW + 1},${y + 2} ${x + w + 1},${y + h + 1} ${x + w / 2},${y + h + 1}`}
            fill={roofShade}
            stroke="#162233"
            strokeOpacity="0.45"
            strokeWidth="0.7"
          />
          <line
            x1={x + w / 2}
            y1={y}
            x2={x + w / 2}
            y2={y + h}
            stroke={ridgeColor}
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
        </>
      )}

      {roofType === 'hip' && (
        <>
          <polygon
            points={`${x - 1},${y} ${x + w + sideW},${y + 2} ${x + w},${y + h + 1} ${x - 1},${y + h + 1}`}
            fill={roofShade}
            stroke="#020617"
            strokeOpacity="0.45"
            strokeWidth="0.7"
          />
          <polygon
            points={`${x - 1},${y} ${x + w + sideW},${y + 2} ${x + w * 0.72},${y + h * 0.45} ${x + w * 0.28},${y + h * 0.45}`}
            fill={roofColor}
          />
          <line
            x1={x + w * 0.28}
            y1={y + h * 0.45}
            x2={x + w * 0.72}
            y2={y + h * 0.45}
            stroke={ridgeColor}
            strokeOpacity="0.6"
            strokeWidth="1.1"
          />
        </>
      )}

      {roofType === 'flat' && (
        <>
          <polygon
            points={`${x},${y} ${x + w},${y} ${x + w + sideW},${y + 3} ${x + w + sideW},${y + h + 1} ${x},${y + h}`}
            fill={roofColor}
            stroke={ridgeColor}
            strokeOpacity="0.38"
            strokeWidth="0.8"
          />
          <rect
            x={x + 3}
            y={y + 3}
            width={Math.max(4, w - 6)}
            height={Math.max(3, h - 6)}
            fill={roofShade}
            fillOpacity="0.55"
          />
        </>
      )}
    </g>
  );
}

interface TowerProps {
  cx: number;
  cy: number;
  r: number;
  height?: number;
  wallColor: string;
  sideColor: string;
  roofColor: string;
  roofShade: string;
  spireHeight?: number;
  bannerColor?: string;
}

function IsoTower({
  cx,
  cy,
  r,
  height = 18,
  wallColor,
  sideColor,
  roofColor,
  roofShade,
  spireHeight = 14,
  bannerColor
}: TowerProps) {
  return (
    <g>
      {/* Shadow */}
      <ellipse cx={cx + 5} cy={cy + height + 2} rx={r + 3} ry={r * 0.68} fill="#020617" fillOpacity="0.46" />
      {/* Cylinder/octagon body */}
      <path
        d={`M ${cx - r} ${cy} L ${cx - r} ${cy + height} A ${r} ${r * 0.55} 0 0 0 ${cx + r} ${cy + height} L ${cx + r} ${cy} Z`}
        fill={wallColor}
        stroke="#162233"
        strokeOpacity="0.45"
        strokeWidth="0.8"
      />
      {/* Shaded right half */}
      <path
        d={`M ${cx} ${cy} L ${cx} ${cy + height + r * 0.52} A ${r} ${r * 0.55} 0 0 0 ${cx + r} ${cy + height} L ${cx + r} ${cy} Z`}
        fill={sideColor}
        fillOpacity="0.7"
      />
      {/* Slit window */}
      <rect x={cx - 1.4} y={cy + height * 0.42} width={2.8} height={5} rx={1} fill="#fde68a" fillOpacity="0.52" />
      {bannerColor && (
        <polygon
          points={`${cx - r * 0.45},${cy + 4} ${cx + r * 0.45},${cy + 4} ${cx + r * 0.45},${cy + height - 2} ${cx},${cy + height - 5} ${cx - r * 0.45},${cy + height - 2}`}
          fill={bannerColor}
          stroke="#d4b483"
          strokeOpacity="0.45"
          strokeWidth="0.5"
        />
      )}
      {/* Conical roof */}
      <polygon
        points={`${cx - r - 2},${cy + 2} ${cx},${cy - spireHeight} ${cx + 1},${cy + r * 0.55}`}
        fill={roofColor}
        stroke="#162233"
        strokeOpacity="0.45"
        strokeWidth="0.7"
      />
      <polygon
        points={`${cx},${cy - spireHeight} ${cx + r + 2},${cy + 2} ${cx + 1},${cy + r * 0.55}`}
        fill={roofShade}
        stroke="#162233"
        strokeOpacity="0.45"
        strokeWidth="0.7"
      />
      {/* Spire tip */}
      <circle cx={cx} cy={cy - spireHeight} r={1.5} fill="#cbd5e1" fillOpacity="0.75" />
    </g>
  );
}

function TreeCluster({
  trees,
  palette = 'teal'
}: {
  trees: Array<[number, number, number]>;
  palette?: 'teal' | 'dark';
}) {
  const fillLight = palette === 'teal' ? '#1f6f5b' : '#2d3b32';
  const fillMid = palette === 'teal' ? '#145347' : '#1f2b26';
  const fillDark = palette === 'teal' ? '#0b3831' : '#131b18';
  const strokeCol = palette === 'teal' ? '#5eead4' : '#64748b';

  return (
    <g>
      {trees.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x}, ${y}) scale(${s})`}>
          <ellipse cx={2.5} cy={4} rx={7} ry={4.2} fill="#020617" fillOpacity="0.38" />
          <circle cx={0} cy={0} r={6.8} fill={fillDark} stroke={strokeCol} strokeOpacity="0.16" strokeWidth="0.8" />
          <circle cx={-1.5} cy={-1.8} r={5} fill={fillMid} />
          <circle cx={-2.2} cy={-2.8} r={3} fill={fillLight} fillOpacity="0.85" />
        </g>
      ))}
    </g>
  );
}

function RockCluster({ rocks, dark = false }: { rocks: Array<[number, number, number]>; dark?: boolean }) {
  const base = dark ? '#1e2430' : '#334155';
  const hi = dark ? '#334155' : '#64748b';
  return (
    <g>
      {rocks.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x}, ${y}) scale(${s})`}>
          <polygon points="-8,5 9,6 11,2 2,-6 -6,-4" fill="#020617" fillOpacity="0.42" />
          <polygon points="-9,4 7,4 8,-1 1,-7 -6,-4" fill={base} stroke="#0f172a" strokeWidth="0.8" />
          <polygon points="-6,-4 1,-7 4,-1 -2,1" fill={hi} fillOpacity="0.65" />
        </g>
      ))}
    </g>
  );
}

export function EidoliaMapArt() {
  return (
    <g className="eidolia-illustrated-layer">
      <defs>
        {/* Ambient ground & plateau gradients */}
        <linearGradient id="eidoliaWestGround" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#143a47" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#162e3d" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#152336" stopOpacity="0.94" />
        </linearGradient>
        <linearGradient id="eidoliaEastGround" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1c192b" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#261421" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#141320" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="westCliffFace" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e3a4c" />
          <stop offset="100%" stopColor="#091521" />
        </linearGradient>
        <linearGradient id="eastCliffFace" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2e1b29" />
          <stop offset="100%" stopColor="#0c0912" />
        </linearGradient>
        <linearGradient id="canalWater" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1b596e" stopOpacity="0.86" />
          <stop offset="50%" stopColor="#1e6187" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#264775" stopOpacity="0.74" />
        </linearGradient>
        <linearGradient id="eidoliaWaterfall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#4c8ca8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="chasmWater" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#071320" />
          <stop offset="50%" stopColor="#0c2438" />
          <stop offset="100%" stopColor="#070b14" />
        </linearGradient>
        <linearGradient id="silverCrack" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0" />
          <stop offset="48%" stopColor="#f8fafc" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id="glassFountainGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#0284c7" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="redSealAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
        </radialGradient>

        {/* Subtle Stone Cobble Texture */}
        <pattern id="westStoneTex" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M 0 11 H 22 M 11 0 V 11 M 22 11 V 22" stroke="#bae6fd" strokeOpacity="0.045" strokeWidth="0.8" fill="none" />
          <circle cx="5" cy="5" r="0.6" fill="#e2e8f0" fillOpacity="0.06" />
          <circle cx="17" cy="17" r="0.6" fill="#e2e8f0" fillOpacity="0.05" />
        </pattern>
        <pattern id="eastStoneTex" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 0 10 H 20 M 10 0 V 10 M 0 10 V 20" stroke="#fda4af" strokeOpacity="0.045" strokeWidth="0.8" fill="none" />
          <circle cx="4" cy="15" r="0.6" fill="#fecdd3" fillOpacity="0.05" />
        </pattern>
      </defs>

      {/* ===================================================================== */}
      {/* 1. NATURAL SURROUNDINGS & PLATEAUS (BASE LAYER)                       */}
      {/* ===================================================================== */}

      {/* Outer atmospheric mist / deep chasm around islands */}
      <rect x="0" y="0" width="1000" height="800" fill="#060911" fillOpacity="0.55" />

      {/* Western Cliff Shelf (3D drop beneath Old Eidolia plateau) */}
      <path
        d="M 38 545 C 58 656, 138 712, 234 726 C 340 742, 424 720, 492 712 L 492 740 C 424 750, 340 770, 232 752 C 132 736, 52 678, 34 568 Z"
        fill="url(#westCliffFace)"
        stroke="#020617"
        strokeWidth="1.2"
      />
      {/* Cliff ridge lines */}
      <g stroke="#38bdf8" strokeOpacity="0.14" strokeWidth="1">
        <line x1="90" y1="670" x2="86" y2="700" />
        <line x1="170" y1="712" x2="168" y2="740" />
        <line x1="270" y1="726" x2="268" y2="754" />
        <line x1="380" y1="724" x2="378" y2="750" />
      </g>

      {/* Western Plateau: Старая Эйдолия */}
      <path
        d="M 48 118 C 120 74, 244 88, 354 80 C 422 74, 470 86, 492 104 L 492 712 C 424 720, 340 742, 234 726 C 138 712, 58 656, 40 546 C 28 468, 54 402, 34 318 C 18 242, 16 146, 48 118 Z"
        fill="url(#eidoliaWestGround)"
        stroke="#67e8f9"
        strokeOpacity="0.28"
        strokeWidth="1.8"
      />
      <path
        d="M 48 118 C 120 74, 244 88, 354 80 C 422 74, 470 86, 492 104 L 492 712 C 424 720, 340 742, 234 726 C 138 712, 58 656, 40 546 C 28 468, 54 402, 34 318 C 18 242, 16 146, 48 118 Z"
        fill="url(#westStoneTex)"
      />

      {/* Soft natural green lawns / terraces inside Old Eidolia */}
      <g fill="#164e4a" fillOpacity="0.42">
        <ellipse cx="115" cy="180" rx="52" ry="34" />
        <ellipse cx="265" cy="275" rx="68" ry="38" />
        <ellipse cx="145" cy="545" rx="58" ry="42" />
        <ellipse cx="410" cy="495" rx="48" ry="36" />
      </g>

      {/* Eastern Cliff Shelf (3D drop beneath Central City) */}
      <path
        d="M 508 712 C 626 712, 742 744, 844 716 C 942 690, 980 572, 972 446 L 972 476 C 980 600, 940 718, 842 744 C 742 770, 626 738, 508 738 Z"
        fill="url(#eastCliffFace)"
        stroke="#020617"
        strokeWidth="1.2"
      />
      <g stroke="#fb7185" strokeOpacity="0.12" strokeWidth="1">
        <line x1="590" y1="714" x2="588" y2="740" />
        <line x1="705" y1="728" x2="703" y2="754" />
        <line x1="825" y1="720" x2="823" y2="746" />
        <line x1="920" y1="646" x2="922" y2="672" />
      </g>

      {/* Eastern Plateau: Центральный город и Галерея */}
      <path
        d="M 508 104 C 566 84, 650 76, 750 82 C 852 88, 928 74, 960 138 C 988 196, 964 316, 972 446 C 980 572, 942 690, 844 716 C 742 744, 626 712, 508 712 Z"
        fill="url(#eidoliaEastGround)"
        stroke="#fb7185"
        strokeOpacity="0.26"
        strokeWidth="1.8"
      />
      <path
        d="M 508 104 C 566 84, 650 76, 750 82 C 852 88, 928 74, 960 138 C 988 196, 964 316, 972 446 C 980 572, 942 690, 844 716 C 742 744, 626 712, 508 712 Z"
        fill="url(#eastStoneTex)"
      />

      {/* Elevation Contours & Hills */}
      <g fill="none" stroke="#94a3b8" strokeOpacity="0.12" strokeWidth="1.2">
        <path d="M 62 152 C 122 110, 232 122, 344 112 C 406 108, 450 116, 474 130 L 474 684 C 414 692, 336 710, 238 696 C 154 684, 82 634, 68 538" />
        <path d="M 526 126 C 580 112, 656 106, 748 110 C 838 116, 904 106, 936 160 C 960 212, 940 320, 946 436" />
      </g>

      {/* Small Wilderness Ponds */}
      <g>
        <ellipse cx="290" cy="696" rx="34" ry="12" fill="#0e7490" fillOpacity="0.55" stroke="#67e8f9" strokeOpacity="0.25" strokeWidth="1" />
        <ellipse cx="288" cy="694" rx="22" ry="6" fill="#38bdf8" fillOpacity="0.14" />
        <ellipse cx="645" cy="692" rx="30" ry="10" fill="#1e293b" fillOpacity="0.7" stroke="#64748b" strokeOpacity="0.3" strokeWidth="1" />
      </g>

      {/* ===================================================================== */}
      {/* 2. FLOATING SKY ISLANDS & WATERFALLS (WEST EDGE)                      */}
      {/* ===================================================================== */}
      <g>
        {/* Top-left floating island */}
        <polygon points="34,94 74,76 114,94 96,120 72,130 48,116" fill="#0f293a" stroke="#67e8f9" strokeOpacity="0.35" strokeWidth="1.2" />
        <polygon points="34,94 74,76 114,94 98,104 50,104" fill="#1b5e58" stroke="#5eead4" strokeOpacity="0.35" strokeWidth="1" />
        <IsoBuilding x={62} y={81} w={16} h={10} height={6} wallColor="#d5dde6" sideColor="#8898ab" roofColor="#316b68" roofShade="#224e4c" ridgeColor="#cbd5e1" windows={false} />
        <rect x="70" y="106" width="6" height="72" fill="url(#eidoliaWaterfall)" rx="2" />
        <rect x="80" y="110" width="3" height="54" fill="url(#eidoliaWaterfall)" rx="1.5" />

        {/* Mid-west floating rock islet */}
        <polygon points="10,368 38,350 64,368 50,398 34,408 18,392" fill="#0f293a" stroke="#67e8f9" strokeOpacity="0.3" strokeWidth="1.1" />
        <polygon points="10,368 38,350 64,368 50,378 22,378" fill="#1b5e58" />
        <rect x="33" y="382" width="5" height="68" fill="url(#eidoliaWaterfall)" rx="2" />

        {/* Southwest floating ruin islet */}
        <polygon points="44,656 86,636 124,658 106,690 80,702 54,684" fill="#111d30" stroke="#7dd3fc" strokeOpacity="0.28" strokeWidth="1.2" />
        <polygon points="44,656 86,636 124,658 106,670 58,670" fill="#184e4a" />
        {/* Ancient ruin pillars */}
        <rect x="72" y="644" width="4" height="10" fill="#cbd5e1" fillOpacity="0.7" />
        <rect x="84" y="646" width="4" height="8" fill="#94a3b8" fillOpacity="0.7" />
        <rect x="90" y="672" width="4.5" height="52" fill="url(#eidoliaWaterfall)" rx="2" />
      </g>

      {/* ===================================================================== */}
      {/* 3. DIVIDING CHASM / CANAL BETWEEN OLD EIDOLIA & CENTRAL CITY (x=500)  */}
      {/* ===================================================================== */}
      <rect x="488" y="88" width="24" height="638" fill="url(#chasmWater)" />
      <line x1="488" y1="88" x2="488" y2="726" stroke="#67e8f9" strokeOpacity="0.22" strokeWidth="1.4" />
      <line x1="512" y1="88" x2="512" y2="726" stroke="#fb7185" strokeOpacity="0.22" strokeWidth="1.4" />
      {/* Canal current streaks */}
      <g stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="1.2" strokeDasharray="10 14">
        <line x1="500" y1="115" x2="500" y2="560" />
        <line x1="500" y1="640" x2="500" y2="710" />
      </g>

      {/* ===================================================================== */}
      {/* 4. OLD EIDOLIA (WEST, 1-30): STREETS, PLAZAS, CANAL & ARCHITECTURE    */}
      {/* ===================================================================== */}

      {/* Winding Old Eidolia Canal & Embankments */}
      <path
        d="M 38 518 C 118 510, 152 420, 242 422 C 324 424, 350 326, 434 334 C 464 338, 476 364, 492 384"
        fill="none"
        stroke="#475569"
        strokeOpacity="0.55"
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M 38 518 C 118 510, 152 420, 242 422 C 324 424, 350 326, 434 334 C 464 338, 476 364, 492 384"
        fill="none"
        stroke="url(#canalWater)"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path
        d="M 38 518 C 118 510, 152 420, 242 422 C 324 424, 350 326, 434 334 C 464 338, 476 364, 492 384"
        fill="none"
        stroke="#bae6fd"
        strokeOpacity="0.32"
        strokeWidth="1.6"
        strokeDasharray="5 11"
        strokeLinecap="round"
      />

      {/* Stone Streets & Cobble Plazas (West) */}
      <g fill="none" stroke="#64748b" strokeOpacity="0.34" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 70 216 Q 115 170 170 152 Q 230 165 280 208 Q 338 178 390 152" strokeWidth="14" />
        <path d="M 280 208 L 285 285 L 210 352 L 100 464" strokeWidth="12" />
        <path d="M 390 152 Q 445 240 440 336 Q 380 385 330 408" strokeWidth="11" />
        <path d="M 100 464 Q 125 565 180 616 Q 275 640 370 608 L 492 604" strokeWidth="13" />
      </g>
      <g fill="none" stroke="#94a3b8" strokeOpacity="0.16" strokeWidth="8" strokeLinecap="round">
        <path d="M 70 216 Q 115 170 170 152 Q 230 165 280 208 Q 338 178 390 152" />
        <path d="M 100 464 Q 125 565 180 616 Q 275 640 370 608 L 492 604" />
      </g>

      {/* Arched Stone Canal Bridges (West) */}
      <g>
        {/* Bridge 1 near White District */}
        <polygon points="118,476 138,494 128,504 108,486" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
        <line x1="118" y1="476" x2="138" y2="494" stroke="#f8fafc" strokeOpacity="0.5" strokeWidth="1.2" />
        {/* Bridge 2 center canal */}
        <polygon points="244,406 266,422 257,432 235,416" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
        {/* Bridge 3 toward Sealed Archive */}
        <polygon points="362,334 384,352 374,362 352,344" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
      </g>

      {/* Paved Plazas beneath West Nodes (keeps nodes clearly framed & legible) */}
      <g>
        {/* Bell Square circular stone plaza (Node 2) */}
        <circle cx="170" cy="152" r="32" fill="#334155" fillOpacity="0.58" stroke="#94a3b8" strokeOpacity="0.35" strokeWidth="1.4" />
        <circle cx="170" cy="152" r="22" fill="none" stroke="#bae6fd" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 3" />

        {/* Post Office Plaza (Node 3) */}
        <rect x="255" y="188" width="52" height="36" rx="8" fill="#334155" fillOpacity="0.48" stroke="#94a3b8" strokeOpacity="0.28" />

        {/* White District Forecourt (Node 8) */}
        <rect x="74" y="446" width="54" height="42" rx="8" fill="#cbd5e1" fillOpacity="0.14" stroke="#e2e8f0" strokeOpacity="0.3" />

        {/* Unlisted Hall geometric terrace (Node 9) */}
        <polygon points="150,602 212,596 220,636 144,642" fill="#334155" fillOpacity="0.5" stroke="#94a3b8" strokeOpacity="0.28" />

        {/* Vesperis Gallery Forecourt (Node 10) */}
        <rect x="330" y="582" width="84" height="52" rx="10" fill="#475569" fillOpacity="0.42" stroke="#cbd5e1" strokeOpacity="0.28" />
      </g>

      {/* Old Eidolia 2.5D Buildings & Iconic Landmarks (muted sea-teal, slate-blue, sage-green & pale stone) */}
      <g>
        {/* Gatehouse & Overlook near Node 1 (Вход в Эйдолию) */}
        <IsoBuilding x={36} y={156} w={22} h={14} height={10} wallColor="#d6dee8" sideColor="#8a9aad" roofColor="#346e68" roofShade="#24514d" ridgeColor="#cbd5e1" />
        <IsoBuilding x={84} y={136} w={20} h={12} height={8} wallColor="#c5d0dc" sideColor="#7a8b9e" roofColor="#3e647d" roofShade="#2b485c" ridgeColor="#cbd5e1" />

        {/* Silent Bell Tower & Bell Square Quarter around Node 2 */}
        <IsoTower cx={136} cy={102} r={10} height={24} spireHeight={18} wallColor="#dce3ec" sideColor="#8d9db0" roofColor="#3a7570" roofShade="#275450" />
        <IsoBuilding x={196} y={92} w={28} h={14} height={10} wallColor="#d6dee8" sideColor="#8a9aad" roofColor="#476078" roofShade="#314457" ridgeColor="#cbd5e1" />
        <IsoBuilding x={228} y={102} w={20} h={14} height={9} wallColor="#c5d0dc" sideColor="#7a8b9e" roofColor="#426b62" roofShade="#2e4d47" roofType="gable-y" ridgeColor="#cbd5e1" />

        {/* Post Office Hall & Cottages around Node 3 */}
        <IsoBuilding x={242} y={134} w={30} h={16} height={11} wallColor="#dce3ec" sideColor="#8d9db0" roofColor="#3b637d" roofShade="#29485c" ridgeColor="#cbd5e1" />
        <IsoBuilding x={314} y={160} w={24} h={14} height={9} wallColor="#d4dce6" sideColor="#8898ab" roofColor="#466e66" roofShade="#314f49" ridgeColor="#cbd5e1" />
        <IsoBuilding x={316} y={208} w={22} h={13} height={8} wallColor="#c5d0dc" sideColor="#7a8b9e" roofColor="#344a63" roofShade="#223347" roofType="hip" ridgeColor="#cbd5e1" />

        {/* Winding Alley Townhouses around Node 4 */}
        <IsoBuilding x={346} y={88} w={24} h={13} height={10} wallColor="#d4dce6" sideColor="#8898ab" roofColor="#2f6664" roofShade="#214948" ridgeColor="#cbd5e1" />
        <IsoBuilding x={386} y={90} w={26} h={14} height={11} wallColor="#dce3ec" sideColor="#8d9db0" roofColor="#455f78" roofShade="#2f4357" ridgeColor="#cbd5e1" />
        <IsoBuilding x={432} y={118} w={24} h={15} height={10} wallColor="#c5d0dc" sideColor="#7a8b9e" roofColor="#436e66" roofShade="#2f4e48" roofType="gable-y" ridgeColor="#cbd5e1" />
        <IsoBuilding x={434} y={178} w={26} h={14} height={9} wallColor="#d4dce6" sideColor="#8898ab" roofColor="#334c66" roofShade="#23364a" ridgeColor="#cbd5e1" />

        {/* Sealed Archive Rotunda above Node 5 */}
        <IsoTower cx={444} cy={258} r={14} height={16} spireHeight={14} wallColor="#d6dee8" sideColor="#8a9aad" roofColor="#395275" roofShade="#273a54" />
        <IsoBuilding x={402} y={266} w={24} h={14} height={9} wallColor="#c5d0dc" sideColor="#7a8b9e" roofColor="#356663" roofShade="#254a48" ridgeColor="#cbd5e1" />

        {/* Twilight Manor near Node 6 (Дом после заката) */}
        <IsoBuilding x={294} y={322} w={30} h={16} height={12} wallColor="#d6dee8" sideColor="#8a9aad" roofColor="#335a6b" roofShade="#213d4a" ridgeColor="#94b8c7" />
        <IsoBuilding x={348} y={348} w={22} h={12} height={8} wallColor="#c5d0dc" sideColor="#7a8b9e" roofColor="#446b65" roofShade="#2f4c48" ridgeColor="#cbd5e1" />

        {/* Archive of the Absent complex above Node 7 */}
        <IsoBuilding x={174} y={264} w={34} h={16} height={11} wallColor="#dce3ec" sideColor="#8d9db0" roofColor="#3e627a" roofShade="#2a4557" ridgeColor="#cbd5e1" />
        <IsoBuilding x={214} y={272} w={22} h={15} height={10} wallColor="#c5d0dc" sideColor="#7a8b9e" roofColor="#3b6964" roofShade="#284a46" ridgeColor="#cbd5e1" />
        <IsoBuilding x={136} y={294} w={24} h={13} height={9} wallColor="#d4dce6" sideColor="#8898ab" roofColor="#455b70" roofShade="#304152" ridgeColor="#cbd5e1" />

        {/* White Marble District buildings around Node 8 */}
        <IsoBuilding x={52} y={392} w={30} h={16} height={12} wallColor="#e2e8f0" sideColor="#98a7b8" roofColor="#386e6a" roofShade="#264f4c" ridgeColor="#e2e8f0" />
        <IsoBuilding x={144} y={448} w={26} h={15} height={11} wallColor="#d6dee8" sideColor="#8a9aad" roofColor="#44657d" roofShade="#2f4759" ridgeColor="#cbd5e1" />
        <IsoBuilding x={46} y={472} w={22} h={14} height={10} wallColor="#e2e8f0" sideColor="#98a7b8" roofColor="#364f69" roofShade="#24374a" ridgeColor="#cbd5e1" />

        {/* Unlisted Hall pavilions around Node 9 */}
        <IsoBuilding x={112} y={548} w={26} h={14} height={10} wallColor="#d4dce6" sideColor="#8898ab" roofColor="#3b6b64" roofShade="#294d48" ridgeColor="#cbd5e1" />
        <IsoBuilding x={232} y={564} w={28} h={15} height={11} wallColor="#dce3ec" sideColor="#8d9db0" roofColor="#416178" roofShade="#2d4557" ridgeColor="#cbd5e1" />

        {/* Grand Vesperis Gallery complex above Node 10 */}
        <IsoBuilding x={316} y={512} w={22} h={16} height={11} wallColor="#dce3ec" sideColor="#8d9db0" roofColor="#344a63" roofShade="#223245" ridgeColor="#cbd5e1" />
        <IsoBuilding x={342} y={504} w={48} h={20} height={14} wallColor="#e2e8f0" sideColor="#98a7b8" roofColor="#3c667a" roofShade="#284c59" ridgeColor="#cbd5e1" />
        <IsoBuilding x={394} y={512} w={22} h={16} height={11} wallColor="#dce3ec" sideColor="#8d9db0" roofColor="#344a63" roofShade="#223245" ridgeColor="#cbd5e1" />
        <IsoTower cx={366} cy={502} r={9} height={14} spireHeight={12} wallColor="#e2e8f0" sideColor="#98a7b8" roofColor="#4b7b8f" roofShade="#335869" />
      </g>

      {/* Old Eidolia Gardens, Forests & Ruins */}
      <TreeCluster
        palette="teal"
        trees={[
          [24, 152, 0.9], [36, 134, 1.05], [122, 130, 0.85], [134, 144, 0.75],
          [270, 122, 0.95], [292, 114, 1.1], [312, 128, 0.85],
          [246, 260, 0.9], [264, 274, 1.0], [282, 264, 0.8],
          [66, 306, 0.95], [82, 322, 1.05], [96, 304, 0.8],
          [116, 404, 0.9], [136, 396, 0.8],
          [120, 622, 0.95], [104, 636, 1.05],
          [270, 594, 0.9], [288, 608, 0.85],
          [432, 464, 1.0], [452, 478, 0.9], [442, 496, 0.8],
          [416, 672, 1.0], [438, 666, 0.9]
        ]}
      />
      <RockCluster
        rocks={[
          [56, 286, 0.9], [42, 578, 1.0], [340, 686, 1.05], [456, 224, 0.85]
        ]}
      />

      {/* ===================================================================== */}
      {/* 5. CENTRAL CITY & GALLERY (EAST, 31-60): WALLS, GOTHIC CATHEDRAL & KEEP*/}
      {/* ===================================================================== */}

      {/* Grand Fortified Viaduct Bridge connecting West -> East (y=588..620) */}
      <g>
        <rect x="466" y="592" width="68" height="24" fill="#334155" stroke="#020617" strokeWidth="1.2" />
        <line x1="466" y1="594" x2="534" y2="594" stroke="#cbd5e1" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="466" y1="614" x2="534" y2="614" stroke="#cbd5e1" strokeOpacity="0.45" strokeWidth="1.5" />
        {/* Red Seal Barrier in the center of the bridge */}
        <circle cx="500" cy="604" r="18" fill="url(#redSealAura)" />
        <circle cx="500" cy="604" r="7" fill="#1e1b4b" stroke="#fb7185" strokeWidth="1.5" />
        <circle cx="500" cy="604" r="2.8" fill="#f43f5e" />
      </g>

      {/* Western City Curtain Wall of Central City (x = 514..524) */}
      <g>
        {/* Wall shadow */}
        <rect x="518" y="114" width="11" height="586" fill="#020617" fillOpacity="0.45" />
        {/* North wall segment */}
        <rect x="513" y="112" width="10" height="466" fill="#465264" stroke="#1e293b" strokeWidth="1" />
        <line x1="515" y1="112" x2="515" y2="578" stroke="#94a3b8" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="5 5" />
        {/* South wall segment */}
        <rect x="513" y="624" width="10" height="78" fill="#465264" stroke="#1e293b" strokeWidth="1" />
        {/* Gatehouse Twin Bastion Towers flanking the bridge */}
        <IsoTower cx={518} cy={568} r={9} height={18} spireHeight={12} wallColor="#5b6678" sideColor="#2b3342" roofColor="#692b39" roofShade="#471c26" bannerColor="#94313f" />
        <IsoTower cx={518} cy={622} r={9} height={18} spireHeight={12} wallColor="#5b6678" sideColor="#2b3342" roofColor="#692b39" roofShade="#471c26" bannerColor="#94313f" />
        {/* Wall Bastion Watchtowers */}
        <IsoTower cx={518} cy={132} r={8} height={16} spireHeight={11} wallColor="#5b6678" sideColor="#2b3342" roofColor="#612c38" roofShade="#401b24" />
        <IsoTower cx={518} cy={352} r={8} height={16} spireHeight={11} wallColor="#5b6678" sideColor="#2b3342" roofColor="#612c38" roofShade="#401b24" bannerColor="#94313f" />
        <IsoTower cx={518} cy={684} r={8} height={16} spireHeight={11} wallColor="#5b6678" sideColor="#2b3342" roofColor="#612c38" roofShade="#401b24" />
      </g>

      {/* Monumental Dark Basalt Streets & Grand Plazas (East) */}
      <g fill="none" stroke="#1e293b" strokeOpacity="0.88" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 526 604 L 560 600 L 640 440 L 560 264 L 620 152" strokeWidth="18" />
        <path d="M 640 440 L 750 376 L 860 288 L 920 152" strokeWidth="14" />
        <path d="M 620 152 L 740 192 L 750 376" strokeWidth="12" />
        <path d="M 750 376 L 890 504 L 740 616 L 560 600" strokeWidth="14" />
      </g>
      <g fill="none" stroke="#475569" strokeOpacity="0.34" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 526 604 L 560 600 L 640 440 L 560 264 L 620 152" />
        <path d="M 640 440 L 750 376 L 860 288 L 920 152" />
        <path d="M 750 376 L 890 504 L 740 616" />
      </g>

      {/* Grand Stone Plazas beneath East Nodes */}
      <g>
        {/* Central Road Square (Node 11) */}
        <rect x="536" y="578" width="56" height="44" rx="6" fill="#1e293b" fillOpacity="0.72" stroke="#64748b" strokeOpacity="0.35" />
        {/* Glass Boulevard Plaza (Node 12) */}
        <rect x="610" y="416" width="60" height="48" rx="6" fill="#1e293b" fillOpacity="0.72" stroke="#94a3b8" strokeOpacity="0.3" />
        {/* Admin Citadel Forecourt (Node 13) */}
        <polygon points="532,248 560,236 588,248 588,284 560,296 532,284" fill="#1e1b2e" fillOpacity="0.82" stroke="#c07382" strokeOpacity="0.3" />
        {/* Glass Fountain Grand Cathedral Square (Node 16) */}
        <circle cx="750" cy="376" r="46" fill="#1e293b" fillOpacity="0.7" stroke="#64748b" strokeOpacity="0.36" strokeWidth="1.4" />
        <circle cx="750" cy="376" r="36" fill="url(#glassFountainGlow)" />
        {/* Mirror Gallery Court (Node 19) */}
        <rect x="854" y="482" width="70" height="48" rx="6" fill="#172554" fillOpacity="0.45" stroke="#67e8f9" strokeOpacity="0.24" />
        {/* Final Mirror Sanctum Courtyard (Node 20) */}
        <circle cx="740" cy="616" r="44" fill="#18181b" fillOpacity="0.75" stroke="#94a3b8" strokeOpacity="0.3" strokeWidth="1.4" />
      </g>

      {/* Inner Hidden Wall separating Unmapped Street / Old Wing (around Node 17) */}
      <g>
        <path d="M 808 214 L 808 358" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
        <path d="M 808 214 L 808 358" stroke="#64748b" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 4" />
      </g>

      {/* Central City & Gallery 2.5D Monumental Architecture (weathered burgundy, grey stone & slate) */}
      <g>
        {/* Guard Barracks & Urban Blocks near Node 11 */}
        <IsoBuilding x={596} y={626} w={34} h={16} height={12} wallColor="#5c687a" sideColor="#2b3442" roofColor="#6b2d3b" roofShade="#471d27" ridgeColor="#94a3b8" bannerColor="#94313f" />
        <IsoBuilding x={538} y={496} w={28} h={16} height={11} wallColor="#4c5869" sideColor="#242c38" roofColor="#612c2f" roofShade="#401b1d" ridgeColor="#94a3b8" />

        {/* Dense Burgundy & Grey-Stone Urban Quarters flanking Glass Avenue (Node 12) */}
        <IsoBuilding x={548} y={376} w={32} h={18} height={13} wallColor="#5c687a" sideColor="#2b3442" roofColor="#692b39" roofShade="#451b25" ridgeColor="#94a3b8" />
        <IsoBuilding x={586} y={384} w={26} h={15} height={11} wallColor="#4c5869" sideColor="#242c38" roofColor="#542734" roofShade="#381922" roofType="gable-y" ridgeColor="#94a3b8" />
        <IsoBuilding x={552} y={422} w={28} h={16} height={12} wallColor="#5c687a" sideColor="#2b3442" roofColor="#4d5563" roofShade="#313742" ridgeColor="#cbd5e1" />
        <IsoBuilding x={678} y={462} w={32} h={17} height={12} wallColor="#5c687a" sideColor="#2b3442" roofColor="#6b2d3b" roofShade="#471d27" ridgeColor="#94a3b8" bannerColor="#94313f" />
        <IsoBuilding x={636} y={506} w={28} h={16} height={11} wallColor="#4c5869" sideColor="#242c38" roofColor="#3c3a52" roofShade="#272538" ridgeColor="#94a3b8" />

        {/* Alaric's Administrative Citadel & Gothic Towers above Node 13 */}
        <circle cx="560" cy="202" r="34" fill="url(#redSealAura)" />
        <IsoBuilding x={534} y={176} w={52} h={24} height={16} wallColor="#647082" sideColor="#2d3645" roofColor="#732b3c" roofShade="#4a1a26" ridgeColor="#cbd5e1" bannerColor="#9e3244" />
        <IsoTower cx={532} cy={184} r={7.5} height={22} spireHeight={15} wallColor="#647082" sideColor="#2d3645" roofColor="#692b39" roofShade="#451b25" bannerColor="#9e3244" />
        <IsoTower cx={588} cy={184} r={7.5} height={22} spireHeight={15} wallColor="#647082" sideColor="#2d3645" roofColor="#692b39" roofShade="#451b25" bannerColor="#9e3244" />

        {/* Vault of Red Seals Fortress above Node 14 */}
        <IsoBuilding x={604} y={84} w={42} h={18} height={14} wallColor="#4c5869" sideColor="#222a36" roofColor="#632930" roofShade="#3f191e" ridgeColor="#cbd5e1" bannerColor="#94313f" windows={false} />
        <IsoTower cx={652} cy={92} r={8} height={19} spireHeight={13} wallColor="#4c5869" sideColor="#222a36" roofColor="#692b39" roofShade="#451b25" />
        <circle cx="624" cy="128" r="14" fill="none" stroke="#c06172" strokeOpacity="0.34" strokeWidth="1.1" strokeDasharray="3 3" />

        {/* Hidden Crooked Houses of the Unmapped Street around Node 15 */}
        <IsoBuilding x={686} y={108} w={22} h={13} height={9} wallColor="#556070" sideColor="#2a313d" roofColor="#524d4a" roofShade="#33302e" ridgeColor="#94a3b8" rotate={-6} />
        <IsoBuilding x={718} y={102} w={24} h={14} height={10} wallColor="#4c5869" sideColor="#242c38" roofColor="#5e3e33" roofShade="#3d2720" ridgeColor="#94a3b8" rotate={4} />
        <IsoBuilding x={776} y={128} w={26} h={14} height={10} wallColor="#556070" sideColor="#2a313d" roofColor="#5c2b3a" roofShade="#3b1a24" ridgeColor="#94a3b8" rotate={-4} />
        <IsoBuilding x={782} y={168} w={22} h={13} height={9} wallColor="#4c5869" sideColor="#242c38" roofColor="#4d5563" roofShade="#303640" ridgeColor="#94a3b8" />

        {/* Monumental Gothic Cathedral flanking Fountain Plaza (Node 16) */}
        <IsoBuilding x={662} y={292} w={54} h={22} height={16} wallColor="#647082" sideColor="#2d3645" roofColor="#692b39" roofShade="#451b25" ridgeColor="#cbd5e1" bannerColor="#94313f" />
        <IsoBuilding x={680} y={276} w={18} h={46} height={14} wallColor="#525e70" sideColor="#262f3d" roofColor="#572634" roofShade="#381721" roofType="gable-y" ridgeColor="#cbd5e1" windows={false} />
        <IsoTower cx={689} cy={278} r={8.5} height={24} spireHeight={18} wallColor="#647082" sideColor="#2d3645" roofColor="#732b3c" roofShade="#4a1a26" />
        {/* Glass Fountain Conservatory Dome beside Node 16 */}
        <circle cx="786" cy="342" r="15" fill="#18475e" fillOpacity="0.6" stroke="#7eaec7" strokeOpacity="0.5" strokeWidth="1.2" />
        <path d="M 771 342 L 801 342 M 786 327 L 786 357" stroke="#9ec5d6" strokeOpacity="0.4" strokeWidth="0.9" />
        <circle cx="786" cy="342" r="5" fill="#9ec5d6" fillOpacity="0.45" />

        {/* Old Wing Behind the Wall around Node 17 */}
        <IsoBuilding x={838} y={210} w={36} h={16} height={12} wallColor="#556070" sideColor="#2a313d" roofColor="#524d4a" roofShade="#33302e" ridgeColor="#94a3b8" />
        <IsoBuilding x={880} y={220} w={24} h={15} height={11} wallColor="#4c5869" sideColor="#242c38" roofColor="#612c2f" roofShade="#3d1a1c" ridgeColor="#94a3b8" />

        {/* Hall of Erased Names above Node 18 */}
        <IsoBuilding x={878} y={84} w={48} h={18} height={14} wallColor="#525e70" sideColor="#222a36" roofColor="#52212e" roofShade="#33131c" ridgeColor="#cbd5e1" bannerColor="#8f2d3b" />
        <IsoTower cx={932} cy={92} r={8} height={20} spireHeight={14} wallColor="#525e70" sideColor="#222a36" roofColor="#692b39" roofShade="#451b25" />

        {/* Grand Mirror Gallery Conservatory above Node 19 */}
        <IsoBuilding x={852} y={404} w={68} h={22} height={15} wallColor="#374354" sideColor="#1e2633" roofColor="#2a5e6b" roofShade="#1c414a" ridgeColor="#94b8c7" windowColor="#7ec4d6" />
        <IsoBuilding x={824} y={416} w={24} h={16} height={12} wallColor="#4c5869" sideColor="#222a36" roofColor="#612c38" roofShade="#401b24" ridgeColor="#94a3b8" />
        <IsoTower cx={924} cy={412} r={8} height={20} spireHeight={14} wallColor="#4c5869" sideColor="#222a36" roofColor="#2a5e6b" roofShade="#1c414a" />
        {/* Crystal Mirror Shards */}
        <polygon points="942,468 956,488 946,512 932,494" fill="#67e8f9" fillOpacity="0.13" stroke="#9ec5d6" strokeOpacity="0.36" strokeWidth="1" />

        {/* Twin Dark Sanctum Colonnades & Silver Fracture at Final Mirror (Node 20) */}
        <IsoBuilding x={662} y={556} w={24} h={22} height={13} wallColor="#4c5869" sideColor="#222a36" roofColor="#52212e" roofShade="#33131c" ridgeColor="#94a3b8" />
        <IsoBuilding x={796} y={562} w={26} h={20} height={13} wallColor="#4c5869" sideColor="#222a36" roofColor="#52212e" roofShade="#33131c" ridgeColor="#94a3b8" />
        <path
          d="M 678 666 L 716 632 L 732 638 L 758 606 L 782 612 L 832 568"
          fill="none"
          stroke="url(#silverCrack)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>

      {/* Eastern Wilderness Groves & Crags */}
      <TreeCluster
        palette="dark"
        trees={[
          [562, 108, 0.9], [580, 96, 1.0], [546, 120, 0.8],
          [824, 96, 0.95], [842, 108, 0.85], [952, 232, 0.9], [946, 252, 1.0],
          [948, 344, 0.9], [936, 362, 0.85],
          [860, 648, 1.0], [882, 636, 0.95], [842, 664, 0.85],
          [608, 682, 0.9], [588, 676, 0.85]
        ]}
      />
      <RockCluster
        dark
        rocks={[
          [546, 336, 0.9], [816, 488, 0.9], [928, 594, 1.05], [680, 682, 0.95], [942, 294, 0.85]
        ]}
      />

      {/* ===================================================================== */}
      {/* 6. SECTOR HEADER LABELS                                               */}
      {/* ===================================================================== */}
      <g opacity="0.65">
        <text x="250" y="42" textAnchor="middle" fill="#a5f3fc" fontSize="13" fontWeight="800" letterSpacing="3">
          СТАРАЯ ЭЙДОЛИЯ · 1–30
        </text>
        <text x="750" y="42" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="800" letterSpacing="3">
          ЦЕНТРАЛЬНЫЙ ГОРОД И ГАЛЕРЕЯ · 31–60
        </text>
      </g>
    </g>
  );
}
