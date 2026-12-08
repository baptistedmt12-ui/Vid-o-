import React from "react";
import { C, Face, INK, Mood, TITLE, interpolate, lerp, useS } from "../010-marche-30-jours/cartoon";
import { Pose, mix } from "../011-quatre-erreurs/kit11";
import { P as P12 } from "../012-test-assis-debout/kit12";

// Kit de la vidéo 014 (muscu : machines vs poids du corps / gros mouvements).

type V = [number, number];
const arms = (p: Pose, le: V, lh: V, re: V, rh: V): Pose => ({ ...p, le, lh, re, rh });
const stand = P12.stand;
const chair = P12.chairSit;

export const P: Record<string, Pose> = {
  ...P12,
  hangBottom: { head: [0, -330], neck: [0, -270], hip: [0, -140], lk: [-15, -75], lf: [-10, -10], rk: [15, -75], rf: [10, -10], le: [-50, -400], lh: [-55, -470], re: [50, -400], rh: [55, -470] },
  hangTop: { head: [0, -500], neck: [0, -435], hip: [0, -305], lk: [-15, -240], lf: [-10, -175], rk: [15, -240], rf: [10, -175], le: [-110, -420], lh: [-55, -470], re: [110, -420], rh: [55, -470] },
  benchUp: { head: [-235, -140], neck: [-170, -128], hip: [0, -122], lk: [90, -112], lf: [110, 0], rk: [95, -110], rf: [120, 0], le: [-150, -190], lh: [-150, -265], re: [-140, -190], rh: [-140, -265] },
  benchDown: { head: [-235, -140], neck: [-170, -128], hip: [0, -122], lk: [90, -112], lf: [110, 0], rk: [95, -110], rf: [120, 0], le: [-205, -150], lh: [-150, -175], re: [-95, -150], rh: [-140, -175] },
  deadDown: { head: [95, -215], neck: [60, -178], hip: [-45, -118], lk: [30, -70], lf: [0, 0], rk: [35, -68], rf: [5, 0], le: [62, -115], lh: [60, -55], re: [70, -115], rh: [68, -55] },
  deadUp: arms(stand, [5, -198], [12, -132], [15, -198], [22, -132]),
  rowDown: { head: [125, -205], neck: [82, -186], hip: [-40, -140], lk: [10, -75], lf: [-10, 0], rk: [15, -75], rf: [-5, 0], le: [82, -125], lh: [84, -65], re: [92, -125], rh: [94, -65] },
  rowUp: { head: [125, -205], neck: [82, -186], hip: [-40, -140], lk: [10, -75], lf: [-10, 0], rk: [15, -75], rf: [-5, 0], le: [15, -190], lh: [70, -150], re: [25, -190], rh: [80, -150] },
  ohpDown: arms(stand, [-80, -235], [-60, -295], [80, -235], [60, -295]),
  ohpUp: arms(stand, [-65, -360], [-60, -430], [65, -360], [60, -430]),
  barSquatUp: arms(stand, [-95, -250], [-75, -290], [95, -250], [75, -290]),
  barSquatDown: { head: [40, -225], neck: [25, -170], hip: [-55, -85], lk: [35, -80], lf: [-15, 0], rk: [45, -76], rf: [5, 0], le: [-40, -165], lh: [10, -200], re: [-30, -160], rh: [20, -198] },
  tableUp: { head: [178, -272], neck: [132, -232], hip: [-20, -122], lk: [-70, -60], lf: [-120, 0], rk: [-65, -58], rf: [-115, 0], le: [172, -206], lh: [212, -182], re: [182, -204], rh: [222, -180] },
  tableDown: { head: [222, -246], neck: [178, -208], hip: [0, -116], lk: [-62, -58], lf: [-120, 0], rk: [-58, -56], rf: [-115, 0], le: [150, -250], lh: [212, -182], re: [160, -248], rh: [222, -180] },
  carry: arms(stand, [-70, -190], [-82, -112], [70, -190], [82, -112]),
  liftKid: arms(stand, [55, -250], [110, -310], [65, -248], [120, -305]),
  flex: arms(stand, [-110, -245], [-100, -330], [110, -245], [100, -330]),
  curlMDown: arms(chair, [95, -150], [175, -150], [105, -148], [185, -148]),
  curlMUp: arms(chair, [95, -150], [110, -235], [105, -148], [120, -232]),
  legExtDown: { ...arms(chair, [10, -150], [-40, -110], [20, -148], [-30, -108]), lf: [40, 0], rf: [55, 0] },
  legExtUp: { ...arms(chair, [10, -150], [-40, -110], [20, -148], [-30, -108]), lf: [135, -95], rf: [145, -90] },
  shPressDown: { ...chair, head: [0, -270], neck: [0, -205], hip: [-20, -105], le: [-80, -175], lh: [-60, -235], re: [80, -175], rh: [60, -235] },
  shPressUp: { ...chair, head: [0, -270], neck: [0, -205], hip: [-20, -105], le: [-70, -300], lh: [-60, -370], re: [70, -300], rh: [60, -370] },
  collapse: { head: [175, -45], neck: [125, -38], hip: [-60, -35], lk: [-145, -22], lf: [-230, -10], rk: [-140, -20], rf: [-225, -8], le: [60, -90], lh: [125, 0], re: [70, -86], rh: [140, 0] },
};

/** Va-et-vient de répétition (0 → 1 → 0) à la période donnée (en images). */
export const rep = (f: number, period = 24, phase = 0) => 0.5 - 0.5 * Math.cos(((f + phase) / period) * Math.PI * 2);
export const pmix = (a: string, b: string, k: number) => mix(P[a], P[b], k);

export const Floor: React.FC<{ y?: number }> = ({ y = 1300 }) => <rect x={60} y={y} width={840} height={26} rx={13} fill={INK} opacity={0.18} />;

// ---------------------------------------------------------------- Matériel

/** Barre de traction (y = hauteur de la barre). */
export const PullBar: React.FC<{ x: number; y: number; w?: number; floor?: number }> = ({ x, y, w = 420, floor = 1300 }) => (
  <g>
    {[-1, 1].map((d) => (
      <rect key={d} x={x + (d * w) / 2 - 18} y={y - 20} width={36} height={floor - y + 20} rx={10} fill="#5A6178" stroke={INK} strokeWidth={8} />
    ))}
    <rect x={x - w / 2 - 10} y={y - 14} width={w + 20} height={28} rx={14} fill="#C8CCD6" stroke={INK} strokeWidth={8} />
  </g>
);

/** Barre olympique avec disques (centrée en x, y). */
export const Barbell: React.FC<{ x: number; y: number; s?: number; rot?: number; plate?: string; w?: number }> = ({ x, y, s = 1, rot = 0, plate = C.red, w = 300 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-w} y={-9} width={2 * w} height={18} rx={9} fill="#C8CCD6" stroke={INK} strokeWidth={6} />
    {[-1, 1].map((d) => (
      <g key={d}>
        <rect x={d * (w - 60) - 22} y={-62} width={44} height={124} rx={12} fill={plate} stroke={INK} strokeWidth={7} />
        <rect x={d * (w - 104) - 14} y={-44} width={28} height={88} rx={8} fill={C.yellow} stroke={INK} strokeWidth={6} />
      </g>
    ))}
  </g>
);

/** Banc plat. */
export const Bench: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x - 280} y={y - 118} width={330} height={40} rx={14} fill={C.purple} stroke={INK} strokeWidth={8} />
    <rect x={x - 230} y={y - 80} width={24} height={80} fill="#5A6178" stroke={INK} strokeWidth={6} />
    <rect x={x - 10} y={y - 80} width={24} height={80} fill="#5A6178" stroke={INK} strokeWidth={6} />
  </g>
);

/** Table (pour les pompes inclinées). */
export const Table: React.FC<{ x: number; y: number; top: number; w?: number }> = ({ x, y, top, w = 260 }) => (
  <g>
    {[0, w - 30].map((dx) => (
      <rect key={dx} x={x + dx} y={y - top} width={30} height={top} fill="#8B5A3C" stroke={INK} strokeWidth={7} />
    ))}
    <rect x={x - 20} y={y - top - 30} width={w + 40} height={34} rx={10} fill="#B5774D" stroke={INK} strokeWidth={8} />
  </g>
);

/** Machine guidée : cadre + pile de poids qui monte de k (0..1). x = position du siège. */
export const Machine: React.FC<{ x: number; y: number; k: number; col?: string; seat?: boolean; label?: string }> = ({ x, y, k, col = C.teal, seat = true, label }) => {
  const sx = x - 240;
  return (
    <g>
      <rect x={sx - 70} y={y - 560} width={30} height={560} fill="#5A6178" stroke={INK} strokeWidth={8} />
      <rect x={sx + 70} y={y - 560} width={30} height={560} fill="#5A6178" stroke={INK} strokeWidth={8} />
      <rect x={sx - 80} y={y - 590} width={190} height={40} rx={12} fill={col} stroke={INK} strokeWidth={8} />
      <line x1={sx + 15} y1={y - 560} x2={sx + 15} y2={y - 260 - k * 120} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 7 }, (_, i) => {
        const moving = i < 3;
        const yy = y - 60 - i * 34 - (moving ? 0 : 0);
        return <rect key={i} x={sx - 30} y={yy - (i >= 4 ? k * 120 : 0)} width={90} height={28} rx={6} fill={i >= 4 ? C.red : "#3B3F52"} stroke={INK} strokeWidth={5} />;
      })}
      {seat && (
        <g>
          <rect x={x - 100} y={y - 112} width={150} height={36} rx={14} fill={col} stroke={INK} strokeWidth={8} />
          <rect x={x - 40} y={y - 78} width={26} height={78} fill="#5A6178" stroke={INK} strokeWidth={6} />
          <rect x={x - 120} y={y - 330} width={40} height={230} rx={16} fill={col} stroke={INK} strokeWidth={8} />
        </g>
      )}
      {label && (
        <g transform={`translate(${sx + 15} ${y - 640})`}>
          <rect x={-110} y={-40} width={220} height={70} rx={20} fill={C.white} stroke={INK} strokeWidth={7} />
          <text y={18} textAnchor="middle" fontFamily={TITLE} fontSize={46} fill={INK}>
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

/** Tapis de course avec bande qui défile. */
export const Treadmill: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g>
    <rect x={x + 150} y={y - 330} width={30} height={300} rx={10} fill="#5A6178" stroke={INK} strokeWidth={8} transform={`rotate(12 ${x + 165} ${y - 30})`} />
    <rect x={x + 110} y={y - 380} width={150} height={70} rx={16} fill={C.night} stroke={INK} strokeWidth={8} />
    <text x={x + 185} y={y - 332} textAnchor="middle" fontFamily={TITLE} fontSize={40} fill={C.green}>
      {`${String(Math.floor(f / 30) % 60).padStart(2, "0")}:${String(Math.floor((f * 7) % 60)).padStart(2, "0")}`}
    </text>
    <rect x={x - 260} y={y - 40} width={460} height={50} rx={25} fill="#3B3F52" stroke={INK} strokeWidth={9} />
    {Array.from({ length: 9 }, (_, i) => {
      const xx = x - 240 + ((i * 55 - f * 9) % 440 + 440) % 440;
      return <rect key={i} x={xx} y={y - 22} width={22} height={14} rx={5} fill="#6B7390" />;
    })}
  </g>
);

/** Sac de courses. */
export const Bag: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = C.yellow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-28 0 Q-28 -40 0 -40 Q28 -40 28 0" stroke={INK} strokeWidth={9} fill="none" />
    <rect x={-50} y={0} width={100} height={110} rx={14} fill={col} stroke={INK} strokeWidth={8} />
    <circle cx={-20} cy={-6} r={18} fill={C.green} stroke={INK} strokeWidth={5} />
    <rect x={8} y={-30} width={20} height={40} rx={6} fill={C.red} stroke={INK} strokeWidth={5} />
  </g>
);

/** Enfant (petit bonhomme). */
export const Kid: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-34} y={-10} width={68} height={80} rx={26} fill={C.pink} stroke={INK} strokeWidth={8} />
    {[-1, 1].map((d) => (
      <rect key={d} x={d * 22 - 10} y={60} width={20} height={44} rx={10} fill="#3B4A8C" stroke={INK} strokeWidth={6} />
    ))}
    <circle cx={0} cy={-46} r={42} fill={C.skin} stroke={INK} strokeWidth={8} />
    <Face x={4} y={-42} s={0.62} mood="happy" />
  </g>
);

/** Escaliers. */
export const Stairs: React.FC<{ x: number; y: number; n?: number; w?: number; h?: number }> = ({ x, y, n = 5, w = 120, h = 70 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <rect key={i} x={x + i * w} y={y - (i + 1) * h} width={(n - i) * w} height={h} fill={i % 2 ? "#E9E2D3" : C.cream} stroke={INK} strokeWidth={8} />
    ))}
  </g>
);

// ---------------------------------------------------------------- Corps « anatomie » (vue de face)

export type Lit = Partial<Record<"shoulders" | "pecs" | "biceps" | "abs" | "quads" | "calves" | "forearms", number>>;

const muscleCol = (k: number) => {
  const a = [255, 176, 138];
  const b = [255, 77, 77];
  const m = a.map((v, i) => Math.round(lerp(v, b[i], Math.min(1, k))));
  return `rgb(${m[0]},${m[1]},${m[2]})`;
};

/** Bonhomme de face dont on peut allumer les muscles (lit : 0..1). y = pieds. */
export const Anat: React.FC<{ x: number; y: number; s?: number; lit?: Lit; mood?: Mood; glow?: number }> = ({ x, y, s = 1, lit = {}, mood = "happy", glow = 0 }) => {
  const L = (k: keyof Lit) => lit[k] ?? 0;
  const M: React.FC<{ k: keyof Lit; children: React.ReactElement<React.SVGProps<SVGElement>> }> = ({ k, children }) =>
    React.cloneElement(children, { fill: muscleCol(L(k)), stroke: INK, strokeWidth: 6, opacity: 1 } as React.SVGProps<SVGElement>);
  const g = glow;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={130} ry={18} fill={INK} opacity={0.15} />
      {/* jambes */}
      {[-1, 1].map((d) => (
        <g key={`l${d}`}>
          <rect x={d * 48 - 34} y={-330} width={68} height={330} rx={30} fill={C.skin} stroke={INK} strokeWidth={9} />
          <M k="quads">
            <ellipse cx={d * 48} cy={-245} rx={26} ry={62} />
          </M>
          <M k="calves">
            <ellipse cx={d * 48} cy={-95} rx={20} ry={40} />
          </M>
          <ellipse cx={d * 48 + d * 6} cy={-4} rx={40} ry={16} fill={C.white} stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <path d="M-95 -340 L95 -340 L80 -300 L-80 -300 Z" fill="#3B4A8C" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* bras */}
      {[-1, 1].map((d) => (
        <g key={`a${d}`} transform={`rotate(${d * -14} ${d * 120} -600)`}>
          <rect x={d * 128 - 30} y={-610} width={60} height={290} rx={28} fill={C.skin} stroke={INK} strokeWidth={9} />
          <M k="biceps">
            <ellipse cx={d * 128} cy={-520} rx={24} ry={50} />
          </M>
          <M k="forearms">
            <ellipse cx={d * 128} cy={-400} rx={20} ry={44} />
          </M>
          <circle cx={d * 128} cy={-312} r={24} fill={C.skin} stroke={INK} strokeWidth={7} />
        </g>
      ))}
      {/* tronc */}
      <path d="M-120 -630 Q0 -660 120 -630 L100 -330 L-100 -330 Z" fill={C.skin} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {[-1, 1].map((d) => (
        <M key={`s${d}`} k="shoulders">
          <circle cx={d * 122} cy={-612} r={40} />
        </M>
      ))}
      {[-1, 1].map((d) => (
        <M key={`p${d}`} k="pecs">
          <path d={`M${d * 6} -610 Q${d * 100} -625 ${d * 98} -560 Q${d * 60} -515 ${d * 6} -530 Z`} />
        </M>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <M key={`ab${i}`} k="abs">
          <rect x={(i % 2 ? 4 : -46)} y={-505 + Math.floor(i / 2) * 52} width={42} height={44} rx={12} />
        </M>
      ))}
      {g > 0 && (
        <g opacity={g}>
          <path d="M-150 -660 Q-200 -330 -120 0" stroke={C.yellow} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="20 30" />
          <path d="M150 -660 Q200 -330 120 0" stroke={C.yellow} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="20 30" />
        </g>
      )}
      <rect x={-22} y={-680} width={44} height={50} fill={C.skin} stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={-740} r={72} fill={C.skin} stroke={INK} strokeWidth={10} />
      <path d="M-70 -760 Q-60 -830 0 -820 Q60 -830 70 -760 Q40 -790 0 -786 Q-40 -790 -70 -760 Z" fill="#5B3A29" stroke={INK} strokeWidth={7} />
      <Face x={0} y={-732} s={1} mood={mood} />
    </g>
  );
};

/** Petit muscle-personnage (pour « travailler en équipe »). */
export const Buddy: React.FC<{ x: number; y: number; s?: number; rot?: number; mood?: Mood; col?: string; armL?: number; armR?: number }> = ({
  x,
  y,
  s = 1,
  rot = 0,
  mood = "happy",
  col = C.red,
  armL = 0,
  armR = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M-60 -10 L${-120} ${-10 - armL * 60}`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
    <path d={`M-60 -10 L${-120} ${-10 - armL * 60}`} stroke={col} strokeWidth={12} strokeLinecap="round" />
    <path d={`M60 -10 L${120} ${-10 - armR * 60}`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
    <path d={`M60 -10 L${120} ${-10 - armR * 60}`} stroke={col} strokeWidth={12} strokeLinecap="round" />
    <path d="M0 -110 Q80 -100 70 0 Q60 100 0 110 Q-60 100 -70 0 Q-80 -100 0 -110 Z" fill={col} stroke={INK} strokeWidth={9} />
    {[-30, 0, 30].map((dx) => (
      <path key={dx} d={`M${dx} -80 Q${dx + 10} 0 ${dx} 80`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.45} />
    ))}
    <Face x={0} y={-10} s={0.8} mood={mood} />
  </g>
);

/** Escalier « le bon ordre » : 3 marches. hi = marche mise en avant (1..3), k = apparition. */
export const OrderSteps: React.FC<{ x: number; y: number; hi?: number; k?: number[] }> = ({ x, y, hi = 0, k = [1, 1, 1] }) => {
  const { f } = useS();
  const data: [string, string, string][] = [
    ["1", "POIDS DU CORPS", C.green],
    ["2", "CHARGES", C.orange],
    ["3", "ISOLATION", C.purple],
  ];
  const w = 260;
  return (
    <g>
      {data.map(([n, t, col], i) => {
        const h = 170 + i * 150;
        const kk = k[i] ?? 1;
        const on = hi === i + 1;
        const bob = on ? Math.sin(f / 4) * 6 : 0;
        return (
          <g key={i} transform={`translate(${x + (i - 1) * w} ${y}) scale(1 ${kk})`} opacity={hi && !on ? 0.55 : 1}>
            <rect x={-w / 2 + 6} y={-h} width={w - 12} height={h} rx={18} fill={col} stroke={INK} strokeWidth={10} />
            <text y={-h + 110 + bob} textAnchor="middle" fontFamily={TITLE} fontSize={110} fill={C.white} stroke={INK} strokeWidth={12} paintOrder="stroke">
              {n}
            </text>
            <text y={-h + 170} textAnchor="middle" fontFamily={TITLE} fontSize={t.length > 10 ? 34 : 42} fill={C.white} stroke={INK} strokeWidth={6} paintOrder="stroke">
              {t}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Compteur « N » discret avec libellé (petit, sur le côté). */
export const Counter: React.FC<{ x: number; y: number; v: string; label: string; col?: string; k?: number }> = ({ x, y, v, label, col = C.white, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-95} y={-80} width={190} height={170} rx={30} fill={col} stroke={INK} strokeWidth={9} />
    <text y={30} textAnchor="middle" fontFamily={TITLE} fontSize={110} fill={INK}>
      {v}
    </text>
    <text y={74} textAnchor="middle" fontFamily={TITLE} fontSize={32} fill={INK}>
      {label}
    </text>
  </g>
);

export { interpolate };
