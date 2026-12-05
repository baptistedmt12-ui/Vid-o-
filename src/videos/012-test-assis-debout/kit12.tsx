import React from "react";
import { C, INK, TITLE, interpolate, useS } from "../010-marche-30-jours/cartoon";
import { P as P11, Pose, mix } from "../011-quatre-erreurs/kit11";

// Poses supplémentaires pour la vidéo 012 (test assis-debout).

export const P: Record<string, Pose> = {
  ...P11,
  crouch: { head: [0, -300], neck: [0, -238], hip: [0, -110], lk: [-75, -125], lf: [-45, 0], rk: [75, -125], rf: [45, 0], le: [-60, -205], lh: [-25, -175], re: [60, -205], rh: [25, -175] },
  floorSit: { head: [0, -255], neck: [0, -192], hip: [0, -60], lk: [-115, -45], lf: [40, -18], rk: [115, -45], rf: [-40, -18], le: [-70, -135], lh: [-105, -62], re: [70, -135], rh: [105, -62] },
  handDown: { head: [-20, -250], neck: [-10, -188], hip: [0, -60], lk: [-115, -45], lf: [40, -18], rk: [115, -45], rf: [-40, -18], le: [-70, -135], lh: [-105, -62], re: [100, -110], rh: [165, -6] },
  elbowDown: { head: [30, -210], neck: [20, -160], hip: [0, -60], lk: [-115, -45], lf: [40, -18], rk: [115, -45], rf: [-40, -18], le: [-70, -120], lh: [-105, -62], re: [130, -12], rh: [210, -20] },
  kneeDown: { head: [0, -330], neck: [0, -265], hip: [0, -140], lk: [-40, -12], lf: [-140, -6], rk: [60, -135], rf: [70, 0], le: [-48, -200], lh: [-58, -130], re: [48, -200], rh: [58, -130] },
  wobbleL: { head: [-70, -320], neck: [-55, -258], hip: [0, -130], lk: [-22, -65], lf: [-30, 0], rk: [40, -80], rf: [80, -30], le: [-130, -260], lh: [-200, -300], re: [30, -230], rh: [100, -290] },
  wobbleR: { head: [70, -320], neck: [55, -258], hip: [0, -130], lk: [-40, -80], lf: [-80, -30], rk: [22, -65], rf: [30, 0], le: [-30, -230], lh: [-100, -290], re: [130, -260], rh: [200, -300] },
  lunge: { head: [5, -335], neck: [0, -272], hip: [0, -140], lk: [90, -72], lf: [95, 0], rk: [-80, -18], rf: [-170, -6], le: [-45, -205], lh: [-25, -150], re: [45, -205], rh: [25, -150] },
  lungeUp: { head: [5, -360], neck: [0, -297], hip: [0, -165], lk: [55, -85], lf: [95, 0], rk: [-60, -80], rf: [-170, -6], le: [-45, -230], lh: [-25, -175], re: [45, -230], rh: [25, -175] },
  oneLeg: { head: [0, -330], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-26, 0], rk: [70, -110], rf: [40, -45], le: [-100, -255], lh: [-185, -265], re: [100, -255], rh: [185, -265] },
  butterfly: { head: [0, -255], neck: [0, -192], hip: [0, -60], lk: [-150, -30], lf: [-20, -14], rk: [150, -30], rf: [20, -14], le: [-55, -120], lh: [-25, -30], re: [55, -120], rh: [25, -30] },
  shrug: { head: [0, -325], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-26, 0], rk: [22, -65], rf: [26, 0], le: [-85, -215], lh: [-135, -265], re: [85, -215], rh: [135, -265] },
  heart: { head: [0, -330], neck: [0, -265], hip: [0, -130], lk: [-22, -65], lf: [-26, 0], rk: [22, -65], rf: [26, 0], le: [-48, -200], lh: [-58, -130], re: [40, -180], rh: [-20, -220] },
  chairSit: { head: [45, -240], neck: [30, -180], hip: [-50, -105], lk: [40, -100], lf: [40, 0], rk: [50, -96], rf: [55, 0], le: [80, -165], lh: [150, -170], re: [90, -160], rh: [160, -165] },
};

/** Descente debout → assis en tailleur (k de 0 à 1), et l'inverse avec 1-k. */
export const sitPose = (k: number): Pose => (k < 0.5 ? mix(P.stand, P.crouch, k * 2) : mix(P.crouch, P.floorSit, k * 2 - 1));

/** Pastille de score « N / 10 ». */
export const Score: React.FC<{ x: number; y: number; v: string; k?: number; color?: string; r?: number }> = ({ x, y, v, k = 1, color = C.green, r = 150 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={r} fill={INK} opacity={0.25} transform="translate(10 12)" />
    <circle r={r} fill={color} stroke={INK} strokeWidth={r * 0.08} />
    <circle r={r * 0.82} fill="none" stroke={C.white} strokeWidth={r * 0.05} opacity={0.6} />
    <text y={r * 0.2} textAnchor="middle" fontFamily={TITLE} fontSize={r * (v.length > 2 ? 0.62 : 0.85)} fill={C.white} stroke={INK} strokeWidth={r * 0.05} paintOrder="stroke">
      {v}
    </text>
    <text y={r * 0.62} textAnchor="middle" fontFamily={TITLE} fontSize={r * 0.3} fill={C.white}>
      / 10
    </text>
  </g>
);

/** Repère rouge qui clignote (contact interdit avec le sol). */
export const Ping: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const { f, at } = useS();
  const e = f - at(t);
  if (e < 0) return null;
  const r = interpolate(e % 18, [0, 18], [30, 110]);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={C.red} strokeWidth={10} opacity={1 - (e % 18) / 18} />
      <circle cx={x} cy={y} r={26} fill={C.red} stroke={INK} strokeWidth={6} />
    </g>
  );
};

/** Téléphone. */
export const Phone: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={-150} width={160} height={300} rx={30} fill={INK} />
    <rect x={-66} y={-128} width={132} height={250} rx={14} fill={C.sky} />
    <rect x={-25} y={-142} width={50} height={8} rx={4} fill="#555" />
    <path d="M-20 -30 L30 0 L-20 30 Z" fill={C.white} />
  </g>
);
