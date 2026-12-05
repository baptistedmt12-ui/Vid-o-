import React from "react";
import { C, Face, INK, Mood, Pattern, Scene, Sfx, TITLE, Trans, interpolate, useS } from "../010-marche-30-jours/cartoon";

// Compléments du kit cartoon pour la vidéo 011.
// Consigne : peu de bruitages (≈ 1 toutes les 6 s) et doux → aucun son de transition.

export const SFX_VOL = 0.22;

/** Scène sans bruitage de transition. */
export const Sc: React.FC<{ from: number; to: number; bg: string; pattern?: Pattern; trans?: Trans; name: string; children: React.ReactNode }> = (p) => (
  <Scene {...p} sfx={null} />
);

/** Bruitage doux. */
export const Fx: React.FC<{ t: number; name: string; vol?: number }> = ({ t, name, vol = SFX_VOL }) => <Sfx t={t} name={name} vol={vol} />;

// ---------------------------------------------------------------- Bonhomme articulé

export type Pose = {
  head: [number, number];
  neck: [number, number];
  hip: [number, number];
  lk: [number, number];
  lf: [number, number];
  rk: [number, number];
  rf: [number, number];
  le: [number, number];
  lh: [number, number];
  re: [number, number];
  rh: [number, number];
};

export const P: Record<string, Pose> = {
  stand: { head: [0, -330], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-26, 0], rk: [22, -65], rf: [26, 0], le: [-48, -200], lh: [-58, -130], re: [48, -200], rh: [58, -130] },
  squatUp: { head: [0, -330], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-30, 0], rk: [22, -65], rf: [30, 0], le: [-10, -230], lh: [60, -230], re: [10, -232], rh: [80, -232] },
  squatDown: { head: [40, -225], neck: [25, -170], hip: [-55, -85], lk: [35, -80], lf: [-15, 0], rk: [45, -76], rf: [5, 0], le: [80, -165], lh: [150, -170], re: [90, -160], rh: [160, -165] },
  pushUp: { head: [175, -165], neck: [125, -140], hip: [-60, -105], lk: [-145, -60], lf: [-230, -10], rk: [-140, -55], rf: [-225, -8], le: [125, -70], lh: [125, 0], re: [135, -70], rh: [140, 0] },
  pushDown: { head: [175, -80], neck: [125, -62], hip: [-60, -48], lk: [-145, -28], lf: [-230, -10], rk: [-140, -26], rf: [-225, -8], le: [55, -55], lh: [125, 0], re: [65, -50], rh: [140, 0] },
  plank: { head: [165, -105], neck: [115, -85], hip: [-60, -62], lk: [-145, -35], lf: [-230, -10], rk: [-140, -33], rf: [-225, -8], le: [110, -8], lh: [175, -8], re: [120, -6], rh: [185, -6] },
  sit: { head: [0, -270], neck: [0, -205], hip: [0, -75], lk: [85, -80], lf: [90, 0], rk: [95, -78], rf: [100, 0], le: [40, -140], lh: [95, -160], re: [-40, -140], rh: [-60, -90] },
  bent: { head: [80, -235], neck: [45, -190], hip: [0, -130], lk: [-20, -65], lf: [-26, 0], rk: [25, -65], rf: [26, 0], le: [-30, -160], lh: [-10, -130], re: [90, -140], rh: [70, -100] },
  curlDown: { head: [0, -330], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-30, 0], rk: [22, -65], rf: [30, 0], le: [-50, -195], lh: [-55, -125], re: [50, -195], rh: [55, -125] },
  curlUp: { head: [0, -330], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-30, 0], rk: [22, -65], rf: [30, 0], le: [-50, -195], lh: [-45, -265], re: [50, -195], rh: [45, -265] },
  cheer: { head: [0, -330], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-30, 0], rk: [22, -65], rf: [30, 0], le: [-70, -320], lh: [-95, -390], re: [70, -320], rh: [95, -390] },
  point: { head: [0, -330], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-30, 0], rk: [22, -65], rf: [30, 0], le: [-48, -200], lh: [-58, -130], re: [75, -250], rh: [150, -255] },
};

export const mix = (a: Pose, b: Pose, k: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((key) => {
    o[key] = [a[key][0] + (b[key][0] - a[key][0]) * k, a[key][1] + (b[key][1] - a[key][1]) * k];
  });
  return o;
};

const limb = (pts: [number, number][], col: string, w: number) => {
  const d = `M${pts.map((p) => `${p[0]} ${p[1]}`).join(" L")}`;
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={w + 12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** Bonhomme articulé (même style que Guy) à partir d'une pose. */
export const Body: React.FC<{ pose: Pose; x: number; y: number; s?: number; shirt?: string; mood?: Mood; flip?: boolean; cap?: boolean; hair?: string }> = ({
  pose,
  x,
  y,
  s = 1,
  shirt = C.orange,
  mood = "happy",
  flip = false,
  cap = false,
  hair = "#5B3A29",
}) => {
  const p = pose;
  const [hx, hy] = p.head;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill={INK} opacity={0.15} />
      {limb([p.neck, p.le, p.lh], C.skin, 16)}
      {limb([p.hip, p.lk, p.lf], "#3B4A8C", 20)}
      {limb([p.hip, p.rk, p.rf], "#3B4A8C", 20)}
      <ellipse cx={p.lf[0] + 12} cy={p.lf[1] - 2} rx={26} ry={13} fill={C.white} stroke={INK} strokeWidth={6} />
      <ellipse cx={p.rf[0] + 12} cy={p.rf[1] - 2} rx={26} ry={13} fill={C.white} stroke={INK} strokeWidth={6} />
      {limb([p.neck, p.hip], shirt, 72)}
      {limb([p.neck, p.re, p.rh], C.skin, 16)}
      <circle cx={p.lh[0]} cy={p.lh[1]} r={13} fill={C.skin} stroke={INK} strokeWidth={5} />
      <circle cx={p.rh[0]} cy={p.rh[1]} r={13} fill={C.skin} stroke={INK} strokeWidth={5} />
      <circle cx={hx} cy={hy} r={60} fill={C.skin} stroke={INK} strokeWidth={9} />
      <path
        d={`M${hx - 58} ${hy - 18} Q${hx - 48} ${hy - 78} ${hx} ${hy - 68} Q${hx + 48} ${hy - 78} ${hx + 58} ${hy - 18} Q${hx + 36} ${hy - 46} ${hx} ${hy - 40} Q${hx - 36} ${hy - 46} ${hx - 58} ${hy - 18} Z`}
        fill={hair}
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {cap && <path d={`M${hx - 60} ${hy - 30} Q${hx} ${hy - 110} ${hx + 60} ${hy - 30} Z M${hx - 60} ${hy - 30} L${hx - 120} ${hy - 26}`} fill={C.red} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
      <Face x={hx + 8} y={hy + 6} s={0.9} mood={mood} />
    </g>
  );
};

/** Haltère simple. */
export const Dumbbell: React.FC<{ x: number; y: number; s?: number; rot?: number; col?: string }> = ({ x, y, s = 1, rot = 0, col = "#3B3F52" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-10} width={140} height={20} rx={10} fill="#C8CCD6" stroke={INK} strokeWidth={6} />
    {[-1, 1].map((d) => (
      <rect key={d} x={d * 60 - 18} y={-42} width={36} height={84} rx={12} fill={col} stroke={INK} strokeWidth={6} />
    ))}
  </g>
);

/** Gâteau d'anniversaire avec bougies « 30 ». */
export const Cake: React.FC<{ x: number; y: number; s?: number; k?: number; f: number; label?: string }> = ({ x, y, s = 1, k = 1, f, label = "30" }) => (
  <g transform={`translate(${x} ${y}) scale(${s * k})`}>
    <ellipse cx={14} cy={196} rx={300} ry={40} fill={INK} opacity={0.25} />
    <ellipse cx={0} cy={180} rx={300} ry={40} fill={C.white} stroke={INK} strokeWidth={10} />
    <rect x={-240} y={0} width={480} height={170} rx={30} fill={C.pink} stroke={INK} strokeWidth={10} />
    <path d="M-240 40 Q-200 90 -160 40 Q-120 90 -80 40 Q-40 90 0 40 Q40 90 80 40 Q120 90 160 40 Q200 90 240 40 L240 20 Q240 0 220 0 L-220 0 Q-240 0 -240 20 Z" fill={C.cream} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-120, -40, 40, 120].map((cx, i) => (
      <circle key={i} cx={cx} cy={120} r={14} fill={[C.yellow, C.blue, C.green, C.purple][i]} stroke={INK} strokeWidth={5} />
    ))}
    {[-70, 70].map((cx, i) => (
      <g key={i}>
        <text x={cx} y={-20} textAnchor="middle" fontFamily={TITLE} fontSize={230} fill={i ? C.blue : C.yellow} stroke={INK} strokeWidth={10} paintOrder="stroke">
          {label[i]}
        </text>
        <line x1={cx} y1={-215} x2={cx} y2={-245} stroke={INK} strokeWidth={6} />
        <path d={`M${cx} -300 Q${cx + 22} -262 ${cx} -245 Q${cx - 22} -262 ${cx} -300 Z`} fill={C.orange} stroke={INK} strokeWidth={5} transform={`rotate(${Math.sin(f / 3 + i) * 10} ${cx} -245)`} />
      </g>
    ))}
  </g>
);

/** Carte « ERREUR N°X ». */
export const ErrorCard: React.FC<{ n: number; t: number; style: "stamp" | "drop" | "spin" | "zoom" }> = ({ n, t, style }) => {
  const { pop, f } = useS();
  const k = pop(t, 8, 170);
  let tr = "";
  if (style === "stamp") tr = `scale(${Math.max(0.9, interpolate(k, [0, 1], [2.5, 1]))}) rotate(-6)`;
  if (style === "drop") tr = `translate(0 ${(1 - k) * -1200}) rotate(${(1 - k) * 30 - 4})`;
  if (style === "spin") tr = `rotate(${(1 - k) * 360 - 4}) scale(${k})`;
  if (style === "zoom") tr = `scale(${k * (1 + 0.04 * Math.sin(f / 2))}) rotate(${Math.sin(f / 3) * 3})`;
  return (
    <g transform={`translate(480 860) ${tr}`}>
      <g transform={`rotate(${f * 1.2})`} opacity={0.35}>
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d="M0 0 L-70 -560 L70 -560 Z" fill={C.white} transform={`rotate(${i * 36})`} />
        ))}
      </g>
      <path d="M0 -330 L300 190 L-300 190 Z" fill={INK} opacity={0.25} transform="translate(14 18)" />
      <path d="M0 -330 L300 190 L-300 190 Z" fill={C.yellow} stroke={INK} strokeWidth={22} strokeLinejoin="round" />
      <text x={0} y={150} textAnchor="middle" fontFamily={TITLE} fontSize={330} fill={INK}>
        {n}
      </text>
      <g transform="translate(0 300) rotate(4)">
        <rect x={-260} y={-70} width={520} height={130} rx={24} fill={C.red} stroke={INK} strokeWidth={12} />
        <text x={0} y={36} textAnchor="middle" fontFamily={TITLE} fontSize={100} fill={C.white} letterSpacing={6}>
          ERREUR N°{n}
        </text>
      </g>
    </g>
  );
};

/** Semaine de 7 cases (L M M J V S D). */
export const Week: React.FC<{ x: number; y: number; on: (i: number) => number; icon: (i: number, k: number) => React.ReactNode; w?: number }> = ({ x, y, on, icon, w = 112 }) => {
  const days = ["L", "M", "M", "J", "V", "S", "D"];
  return (
    <g transform={`translate(${x - (7 * w) / 2} ${y})`}>
      <rect x={-20 + 12} y={-80 + 14} width={7 * w + 40} height={260} rx={30} fill={INK} opacity={0.25} />
      <rect x={-20} y={-80} width={7 * w + 40} height={260} rx={30} fill={C.white} stroke={INK} strokeWidth={10} />
      {days.map((d, i) => (
        <g key={i} transform={`translate(${i * w + w / 2} 0)`}>
          <text y={-24} textAnchor="middle" fontFamily={TITLE} fontSize={46} fill={INK}>
            {d}
          </text>
          <rect x={-w / 2 + 8} y={0} width={w - 16} height={w - 16} rx={16} fill="#EEE" stroke={INK} strokeWidth={5} />
          {on(i) > 0.01 && icon(i, on(i))}
        </g>
      ))}
    </g>
  );
};
