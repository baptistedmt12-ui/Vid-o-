import React from "react";
import { BigX, Blob, C, Check, Face, INK, Mood } from "../010-marche-30-jours/cartoon";
import { Fc, Txt, heartPath, useK } from "./theme";

// Objets dessinés dans les deux thèmes (cartoon / blanc).

type O = { stroke?: string; strokeWidth?: number; strokeLinejoin?: "round" };
const useO = () => {
  const k = useK();
  const o = (w = 10): O => (k.cartoon ? { stroke: INK, strokeWidth: w, strokeLinejoin: "round" } : {});
  return { ...k, o };
};

/** Tête (sur l'oreiller, etc.). */
export const Head: React.FC<{ x: number; y: number; r?: number; mood?: Mood }> = ({ x, y, r = 80, mood = "sleep" }) => {
  const { cartoon } = useO();
  if (!cartoon)
    return (
      <g>
        <circle cx={x + 4} cy={y + 6} r={r} fill="#9EA6B4" />
        <circle cx={x} cy={y} r={r} fill="url(#tete)" />
      </g>
    );
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.skin} stroke={INK} strokeWidth={9} />
      <path d={`M${x - r} ${y - 10} Q${x - r * 0.8} ${y - r * 1.25} ${x} ${y - r * 1.05} Q${x + r * 0.8} ${y - r * 1.25} ${x + r} ${y - 10} Q${x + r * 0.5} ${y - r * 0.6} ${x} ${y - r * 0.55} Q${x - r * 0.5} ${y - r * 0.6} ${x - r} ${y - 10} Z`} fill="#5B3A29" stroke={INK} strokeWidth={7} />
      <Face x={x + 5} y={y + 10} s={r / 75} mood={mood} blink={false} />
    </g>
  );
};

/** Lit avec quelqu'un dedans (tête sur l'oreiller). */
export const Bed: React.FC<{ x: number; y: number; mood?: Mood; empty?: boolean; lift?: number }> = ({ x, y, mood = "sleep", empty, lift = 0 }) => {
  const { c, o, sh } = useO();
  return (
    <g transform={`translate(${x} ${y})`} filter={sh}>
      <rect x={-400} y={-170} width={50} height={400} rx={20} fill={c("wood")} {...o()} />
      <rect x={350} y={-60} width={50} height={290} rx={20} fill={c("wood")} {...o()} />
      <rect x={-380} y={0} width={760} height={150} rx={30} fill={c("wood")} {...o()} />
      <rect x={-345} y={-75} width={190} height={95} rx={42} fill={c("paper")} {...o(9)} />
      {!empty && <Head x={-250 + lift * 40} y={-95 - lift * 110} r={78} mood={mood} />}
      <path d={`M-200 ${-60 + lift * 10} Q60 -125 350 -40 L350 40 L-200 40 Z`} fill={c("primary")} {...o()} />
      <path d="M-200 -10 Q60 -70 350 10" stroke={c("paper")} strokeWidth={10} fill="none" opacity={0.35} />
    </g>
  );
};

/** Horloge à aiguilles, avec arc de progression optionnel (0..1 du tour). */
export const Clock: React.FC<{ x: number; y: number; r: number; h?: number; m?: number; arc?: number; arcCol?: string; label?: string }> = ({ x, y, r, h = 8, m = 0, arc = 0, arcCol, label }) => {
  const { c, o, sh, ink } = useO();
  const ha = ((h % 12) + m / 60) * 30;
  const ma = m * 6;
  const a = arc * 2 * Math.PI;
  const ri = r * 0.84;
  return (
    <g filter={sh}>
      <circle cx={x} cy={y} r={r} fill={c("paper")} {...o(14)} />
      {arc > 0.001 && (
        <path
          d={arc >= 0.999 ? `M${x} ${y - ri} A${ri} ${ri} 0 1 1 ${x - 0.01} ${y - ri} Z` : `M${x} ${y} L${x} ${y - ri} A${ri} ${ri} 0 ${arc > 0.5 ? 1 : 0} 1 ${x + ri * Math.sin(a)} ${y - ri * Math.cos(a)} Z`}
          fill={arcCol ?? c("primary")}
          opacity={0.85}
        />
      )}
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={x} y1={y - r * 0.88} x2={x} y2={y - r * (i % 3 ? 0.8 : 0.72)} stroke={ink} strokeWidth={i % 3 ? 6 : 10} strokeLinecap="round" transform={`rotate(${i * 30} ${x} ${y})`} />
      ))}
      <line x1={x} y1={y} x2={x} y2={y - r * 0.45} stroke={ink} strokeWidth={14} strokeLinecap="round" transform={`rotate(${ha} ${x} ${y})`} />
      <line x1={x} y1={y} x2={x} y2={y - r * 0.68} stroke={ink} strokeWidth={9} strokeLinecap="round" transform={`rotate(${ma} ${x} ${y})`} />
      <circle cx={x} cy={y} r={r * 0.07} fill={c("danger")} />
      {label && (
        <Txt x={x} y={y + r * 0.55} size={r * 0.3}>
          {label}
        </Txt>
      )}
    </g>
  );
};

/** Réveil à cloches. */
export const Alarm: React.FC<{ x: number; y: number; r: number; h?: number; m?: number; ring?: number; f: number; face?: Mood | null }> = ({ x, y, r, h = 7, m = 0, ring = 0, f, face = null }) => {
  const { c, o, sh } = useO();
  const sh2 = ring > 0 ? Math.sin(f * 2.4) * 8 * ring : 0;
  return (
    <g transform={`rotate(${sh2} ${x} ${y + r})`} filter={sh}>
      {[-1, 1].map((d) => (
        <g key={d}>
          <line x1={x + d * r * 0.55} y1={y + r * 0.75} x2={x + d * r * 0.8} y2={y + r * 1.15} stroke={c("dark")} strokeWidth={r * 0.09} strokeLinecap="round" />
          <path d={`M${x + d * r * 0.95} ${y - r * 0.55} A${r * 0.42} ${r * 0.42} 0 0 ${d > 0 ? 0 : 1} ${x + d * r * 0.4} ${y - r * 1.05} Z`} fill={c("danger")} {...o(9)} />
        </g>
      ))}
      <rect x={x - r * 0.08} y={y - r * 1.2} width={r * 0.16} height={r * 0.25} fill={c("dark")} />
      <circle cx={x} cy={y} r={r} fill={c("danger")} {...o(12)} />
      <Clock x={x} y={y} r={r * 0.8} h={h} m={m} />
      {face && <Fc x={x} y={y + r * 0.3} s={r / 230} mood={face} />}
      {ring > 0 &&
        [-1, 1].map((d) => (
          <g key={d} opacity={ring}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${x + d * (r * 1.2 + i * 30)} ${y - r * 0.9 + i * 10} q${d * 25} ${r * 0.4} 0 ${r * 0.8}`} stroke={c("paper")} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.9 - i * 0.25} />
            ))}
          </g>
        ))}
    </g>
  );
};

/** Écran d'heure numérique. */
export const Digital: React.FC<{ x: number; y: number; w: number; text: string; col?: string }> = ({ x, y, w, text, col }) => {
  const { c, o, sh } = useO();
  const h = w * 0.42;
  return (
    <g filter={sh}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h * 0.22} fill={c("dark")} {...o(12)} />
      <rect x={x - w / 2 + 20} y={y - h / 2 + 20} width={w - 40} height={h - 40} rx={h * 0.14} fill="#0B0F1A" />
      <Txt x={x} y={y + h * 0.2} size={h * 0.55} fill={col ?? c("good")}>
        {text}
      </Txt>
    </g>
  );
};

/** Cerveau. */
export const Brain: React.FC<{ x: number; y: number; s: number; mood?: Mood }> = ({ x, y, s, mood = "happy" }) => {
  const { cartoon, sh } = useO();
  const circles: [number, number, number][] = [
    [-120, -40, 95],
    [-40, -100, 100],
    [70, -95, 100],
    [140, -20, 95],
    [100, 70, 95],
    [-10, 80, 100],
    [-120, 50, 90],
    [0, -10, 120],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={sh}>
      {cartoon ? (
        <Blob circles={circles} fill="#FF9CC2" sw={9} />
      ) : (
        <g>
          {circles.map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#F2C9D6" />
          ))}
          {circles.map(([cx, cy, r], i) => (
            <circle key={`h${i}`} cx={cx} cy={cy} r={r} fill="url(#boule)" />
          ))}
        </g>
      )}
      <path d="M-150 -30 Q-110 -80 -70 -40 M60 -140 Q40 -90 80 -60 M150 40 Q100 30 90 80 M-120 90 Q-80 60 -40 100 M10 -190 L10 -120" stroke={cartoon ? "#D9578B" : "#D59AAE"} strokeWidth={12} fill="none" strokeLinecap="round" />
      <Fc x={10} y={10} s={1.3} mood={mood} />
    </g>
  );
};

/** Batterie. */
export const Battery: React.FC<{ x: number; y: number; w: number; level: number; mood?: Mood }> = ({ x, y, w, level, mood }) => {
  const { c, o, sh } = useO();
  const h = w * 0.5;
  const col = level < 0.25 ? c("danger") : level < 0.55 ? c("accent") : c("good");
  return (
    <g filter={sh}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={28} fill={c("paper")} {...o(12)} />
      <rect x={x + w / 2 + 2} y={y - h * 0.2} width={w * 0.07} height={h * 0.4} rx={8} fill={c("dark")} />
      <rect x={x - w / 2 + 18} y={y - h / 2 + 18} width={Math.max(0, (w - 36) * level)} height={h - 36} rx={14} fill={col} />
      {mood && <Fc x={x} y={y + 4} s={w / 420} mood={mood} />}
    </g>
  );
};

/** Ampoule. */
export const Bulb: React.FC<{ x: number; y: number; s: number; on: number; f: number }> = ({ x, y, s, on, f }) => {
  const { c, o, sh } = useO();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={sh}>
      {on > 0 &&
        Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={-10} y={-250} width={20} height={55} rx={10} fill={c("accent")} opacity={on} transform={`rotate(${i * 36 + f})`} />
        ))}
      <circle cx={0} cy={-40} r={150} fill={on > 0.5 ? c("accent") : c("light")} {...o(12)} />
      <rect x={-70} y={100} width={140} height={90} rx={16} fill={c("mid")} {...o(10)} />
      <path d="M-40 70 Q-40 10 0 10 Q40 10 40 70" stroke={c("warm")} strokeWidth={12} fill="none" />
      <Fc x={0} y={-60} s={1.2} mood="happy" />
    </g>
  );
};

/** Soleil. */
export const Sun: React.FC<{ x: number; y: number; r: number; f: number; k?: number }> = ({ x, y, r, f, k = 1 }) => {
  const { c, o, sh, cartoon } = useO();
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {!cartoon && <circle r={r * 2} fill={c("accent")} opacity={0.25} filter="url(#flou)" />}
      <g transform={`rotate(${f * 1.5})`}>
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={-r * 0.1} y={-r * 1.65} width={r * 0.2} height={r * 0.45} rx={r * 0.1} fill={c("accent")} {...o(6)} transform={`rotate(${i * 36})`} />
        ))}
      </g>
      <circle r={r} fill={c("accent")} {...o(10)} filter={sh} />
      <Fc x={0} y={0} s={r / 110} mood="happy" />
    </g>
  );
};

/** Lune. */
export const Moon: React.FC<{ x: number; y: number; r: number; mood?: Mood }> = ({ x, y, r, mood = "sleep" }) => {
  const { c, o, sh, cartoon } = useO();
  return (
    <g transform={`translate(${x} ${y})`}>
      {!cartoon && <circle r={r * 1.6} fill="#FFF3C4" opacity={0.18} filter="url(#flou)" />}
      <path d={`M${r * 0.2} ${-r} A${r} ${r} 0 1 0 ${r * 0.2} ${r} A${r * 0.78} ${r * 0.78} 0 1 1 ${r * 0.2} ${-r} Z`} fill={cartoon ? C.yellow : "#FFF3C4"} {...o(10)} filter={sh} />
      <Fc x={-r * 0.45} y={r * 0.1} s={r / 190} mood={mood} />
    </g>
  );
};

/** Coche / croix du thème. */
export const Ok: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  const { c, cartoon, sh } = useO();
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} filter={sh}>
      <circle r={r} fill={c("good")} stroke={cartoon ? INK : "none"} strokeWidth={10} />
      <Check x={0} y={4} r={r * 0.52} k={k} color={C.white} />
    </g>
  );
};

export const No: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  const { cartoon, c } = useO();
  if (cartoon) return <BigX x={x} y={y} r={r} k={k} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1.2, 0.6 + 0.4 * k)})`} opacity={Math.min(1, k * 2)} filter="url(#ombre)">
      {[45, -45].map((a) => (
        <rect key={a} x={-r} y={-r * 0.09} width={2 * r} height={r * 0.18} rx={r * 0.09} fill={c("danger")} transform={`rotate(${a})`} />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- Hypnogramme

/** Niveaux : 0 = éveil, 0.25 = rêves, 0.5 = léger, 1 = profond. Un cycle = u de 0 à 1. */
const CYCLE: [number, number][] = [
  [0, 0.42],
  [0.12, 0.5],
  [0.22, 0.6],
  [0.32, 1],
  [0.52, 1],
  [0.62, 0.55],
  [0.72, 0.25],
  [0.92, 0.25],
  [1, 0.42],
];
const FIRST: [number, number][] = [[0, 0], [0.06, 0.42], ...CYCLE.slice(1)];

export const levelAt = (u: number, first = true) => {
  const pts = first ? FIRST : CYCLE;
  for (let i = 1; i < pts.length; i++) {
    if (u <= pts[i][0]) {
      const [u0, l0] = pts[i - 1];
      const [u1, l1] = pts[i];
      return l0 + ((l1 - l0) * (u - u0)) / Math.max(1e-6, u1 - u0);
    }
  }
  return pts[pts.length - 1][1];
};

export const Hypno: React.FC<{
  x0: number;
  x1: number;
  y: number;
  h: number;
  cycles?: number;
  prog: number;
  labels?: boolean;
  marker?: number | null;
  markerCol?: string;
  breakAt?: number | null;
}> = ({ x0, x1, y, h, cycles = 1, prog, labels = true, marker = null, markerCol, breakAt = null }) => {
  const { c, o, sh, ink, cartoon } = useO();
  const W = x1 - x0;
  const pt = (g: number) => {
    const ci = Math.min(cycles - 1, Math.floor(g * cycles));
    const u = g * cycles - ci;
    return [x0 + g * W, y + levelAt(u, ci === 0) * h] as [number, number];
  };
  const N = 60 * cycles;
  let d = "";
  for (let i = 0; i <= N; i++) {
    const g = (i / N) * prog;
    const [px, py] = pt(g);
    d += `${i ? "L" : "M"}${px} ${py} `;
  }
  const lv: [string, number, string][] = [
    ["ÉVEIL", 0, c("accent")],
    ["RÊVES", 0.25, c("purple")],
    ["LÉGER", 0.5, c("primary")],
    ["PROFOND", 1, c("night")],
  ];
  return (
    <g>
      <rect x={x0 - 40} y={y - 70} width={W + 80} height={h + 140} rx={36} fill={c("paper")} {...o(12)} filter={sh} opacity={cartoon ? 1 : 0.95} />
      {lv.map(([n, l, col]) => (
        <g key={n}>
          <line x1={x0} y1={y + l * h} x2={x1} y2={y + l * h} stroke={col} strokeWidth={4} strokeDasharray="12 12" opacity={0.6} />
          {labels && (
            <Txt x={x0 + 4} y={y + l * h - 14} size={30} anchor="start" fill={col}>
              {n}
            </Txt>
          )}
        </g>
      ))}
      <path d={d} stroke={c("primary")} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {breakAt !== null && breakAt !== undefined && (
        <g>
          <circle cx={pt(breakAt)[0]} cy={pt(breakAt)[1]} r={34} fill={c("danger")} {...o(6)} />
          <path d={`M${pt(breakAt)[0] - 14} ${pt(breakAt)[1] - 14} l28 28 M${pt(breakAt)[0] + 14} ${pt(breakAt)[1] - 14} l-28 28`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      {marker !== null && marker !== undefined && (
        <g transform={`translate(${pt(marker)[0]} ${pt(marker)[1]})`}>
          <circle r={26} fill={markerCol ?? c("warm")} stroke={cartoon ? INK : "#fff"} strokeWidth={cartoon ? 7 : 6} />
        </g>
      )}
      {cartoon && <line x1={x0} y1={y + h + 40} x2={x1} y2={y + h + 40} stroke={ink} strokeWidth={0} />}
    </g>
  );
};

/** Flèches de cycle qui tournent. */
export const CycleRing: React.FC<{ x: number; y: number; r: number; rot: number; label?: string }> = ({ x, y, r, rot, label }) => {
  const { c, o, sh } = useO();
  return (
    <g transform={`translate(${x} ${y})`} filter={sh}>
      <g transform={`rotate(${rot})`}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`rotate(${i * 120})`}>
            <path d={`M${r} 0 A${r} ${r} 0 0 1 ${r * Math.cos(1.6)} ${r * Math.sin(1.6)}`} stroke={[c("primary"), c("purple"), c("night")][i]} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" />
            <path d={`M${r * Math.cos(1.6) + r * 0.2} ${r * Math.sin(1.6) - 6} L${r * Math.cos(1.6) - r * 0.15} ${r * Math.sin(1.6) + r * 0.05} L${r * Math.cos(1.6) + r * 0.08} ${r * Math.sin(1.6) + r * 0.3} Z`} fill={[c("primary"), c("purple"), c("night")][i]} {...o(6)} />
          </g>
        ))}
      </g>
      {label && (
        <Txt x={0} y={r * 0.15} size={r * 0.42} fill={c("paper")} outline>
          {label}
        </Txt>
      )}
    </g>
  );
};

/** Fenêtre avec volet roulant (open : 0 fermé → 1 ouvert). */
export const Win: React.FC<{ x: number; y: number; w: number; h: number; open: number; f: number }> = ({ x, y, w, h, open, f }) => {
  const { c, o, sh, cartoon } = useO();
  const sh2 = h * (1 - open);
  return (
    <g filter={sh}>
      <rect x={x - w / 2 - 30} y={y - h / 2 - 30} width={w + 60} height={h + 60} rx={20} fill={c("paper")} {...o(12)} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={cartoon ? C.sky : "#9CC8F0"} />
      <g transform={`translate(${x + w * 0.15} ${y - h * 0.1})`}>
        <circle r={w * 0.16} fill={c("accent")} {...o(6)} />
      </g>
      <line x1={x} y1={y - h / 2} x2={x} y2={y + h / 2} stroke={c("paper")} strokeWidth={14} />
      <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={c("paper")} strokeWidth={14} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={sh2} fill={c("mid")} />
      {Array.from({ length: Math.floor(sh2 / 36) }, (_, i) => (
        <line key={i} x1={x - w / 2} y1={y - h / 2 + i * 36 + 18} x2={x + w / 2} y2={y - h / 2 + i * 36 + 18} stroke={c("dark")} strokeWidth={4} opacity={0.3} />
      ))}
      {open > 0.2 && (
        <path d={`M${x - w / 2} ${y + h / 2} L${x + w / 2} ${y + h / 2} L${x + w * 1.1} ${y + h * 2.4} L${x - w * 0.9} ${y + h * 2.4} Z`} fill={c("accent")} opacity={0.22 * open} />
      )}
      <rect x={x - w / 2 - 30} y={y - h / 2 - 50} width={w + 60} height={40} rx={12} fill={c("mid")} {...o(8)} />
    </g>
  );
};

/** Téléphone avec alarme « Répéter / Arrêter ». */
export const PhoneAlarm: React.FC<{ x: number; y: number; s: number; press: number; f: number }> = ({ x, y, s, press, f }) => {
  const { c, o, sh, cartoon } = useO();
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f * 2) * 3 * (1 - press)})`} filter={sh}>
      <rect x={-170} y={-330} width={340} height={660} rx={50} fill={c("dark")} {...o(12)} />
      <rect x={-150} y={-305} width={300} height={610} rx={34} fill={cartoon ? "#1E2A4A" : "#1A2238"} />
      <Txt x={0} y={-150} size={110} fill="#fff">
        07:00
      </Txt>
      <rect x={-120} y={-20} width={240} height={90} rx={45} fill={c("warm")} transform={`scale(${1 - press * 0.08})`} />
      <Txt x={0} y={42} size={48} fill="#fff">
        RÉPÉTER
      </Txt>
      <rect x={-120} y={110} width={240} height={90} rx={45} fill="#3A4560" />
      <Txt x={0} y={172} size={48} fill="#fff">
        ARRÊTER
      </Txt>
    </g>
  );
};

/** Bulle de commentaire. */
export const Bubble: React.FC<{ x: number; y: number; s: number; f: number; text?: string }> = ({ x, y, s, f, text }) => {
  const { c, o, sh } = useO();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={sh}>
      <path d="M-330 -200 Q-330 -260 -270 -260 L270 -260 Q330 -260 330 -200 L330 140 Q330 200 270 200 L-60 200 L-180 310 L-160 200 L-270 200 Q-330 200 -330 140 Z" fill={c("paper")} {...o(12)} />
      {text ? (
        <Txt x={0} y={30} size={150}>
          {text}
        </Txt>
      ) : (
        [0, 1, 2].map((i) => <circle key={i} cx={-130 + i * 130} cy={-30 - Math.max(0, Math.sin(f / 3 - i * 0.9)) * 40} r={44} fill={[c("warm"), c("pink"), c("primary")][i]} {...o(8)} />)
      )}
    </g>
  );
};

/** Nuage d'orage. */
export const Storm: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => {
  const { cartoon, c, sh } = useO();
  const cs: [number, number, number][] = [
    [-120, 0, 90],
    [0, -50, 110],
    [120, 0, 90],
    [0, 30, 100],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={sh}>
      {cartoon ? <Blob circles={cs} fill="#5E6475" sw={8} /> : cs.map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#5F6779" />)}
      <Fc x={0} y={0} s={1} mood="angry" />
      {f % 10 < 5 && <path d="M-20 100 L-60 190 L-10 180 L-40 270 L40 150 L-5 160 L20 100 Z" fill={c("accent")} stroke={cartoon ? INK : "none"} strokeWidth={6} />}
    </g>
  );
};

/** Enclume. */
export const Anvil: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const { o, sh, cartoon } = useO();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={sh}>
      <path d="M-150 -60 L120 -60 Q180 -60 200 -20 L60 -10 L40 40 L80 80 L-80 80 L-40 40 L-60 -10 L-150 -20 Z" fill={cartoon ? "#4A4F63" : "#3E4352"} {...o(9)} />
      <Txt x={0} y={30} size={44} fill="#fff">
        10 KG
      </Txt>
    </g>
  );
};

/** Cœur. */
export const HeartO: React.FC<{ x: number; y: number; r: number; mood?: Mood }> = ({ x, y, r, mood = "love" }) => {
  const { c, o, sh } = useO();
  return (
    <g filter={sh}>
      <path d={heartPath(x, y, r)} fill={c("danger")} {...o(r * 0.08)} />
      <Fc x={x} y={y - r * 0.05} s={r / 110} mood={mood} />
    </g>
  );
};
