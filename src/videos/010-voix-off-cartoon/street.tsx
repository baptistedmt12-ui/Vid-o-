import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { C, CarTop, CREAM, INK, clamp, useB } from "./cartoon";

/*
 * Rue vue de dessus (monde 1080×1920). La voiture garée devant occupe y 490–710,
 * l'emplacement libre y 710–1060, la voiture de derrière y 1060–1280 (voie de
 * stationnement centrée en x = 690, trottoir à partir de x = 760).
 * Notre voiture suit une vraie trajectoire de créneau (modèle « bicyclette » :
 * arcs de rayon R = empattement / tan(braquage)), calée sur la voix off.
 */
export const FRONT_CAR = { x: 690, y: 600 };
export const BACK_CAR = { x: 690, y: 1170 };
export const CURB_X = 760;
const R = 200; // rayon de braquage de l'essieu arrière (empattement 140, braquage 35°)
const AXLE = 70; // distance centre → essieu arrière
const D = 46.4; // ligne droite à 45°
const deg = Math.PI / 180;

const k = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });

export type Pose = { x: number; y: number; a: number; steer: number };

/** Position de notre voiture (centre, cap en degrés, braquage des roues) à la seconde t. */
export const poseAt = (t: number): Pose => {
  // braquage des roues avant
  const steer = 35 * k(t, 32.9, 34.3) - 35 * k(t, 40.6, 41.9) - 35 * k(t, 48.0, 49.2) + 35 * k(t, 53.4, 54.4);
  let rx: number, ry: number, a: number;
  if (t < 35.4) {
    // approche puis marche arrière en ligne droite
    let cy: number;
    if (t < 15.6) cy = interpolate(t, [8, 15.6], [1900, 1500], clamp);
    else if (t < 21.6) cy = interpolate(t, [15.6, 17.6], [1500, 420], { ...clamp, easing: Easing.out(Easing.cubic) });
    else cy = interpolate(t, [21.6, 31.0], [420, 600], { ...clamp, easing: Easing.inOut(Easing.sin) });
    rx = 540;
    ry = cy + AXLE;
    a = 0;
  } else if (t < 42.9) {
    // arc 1 : braqué à droite, en marche arrière, cap 0 → -45°
    a = -45 * k(t, 35.4, 39.9, Easing.inOut(Easing.sin));
    rx = 740 - R * Math.cos(a * deg);
    ry = 670 - R * Math.sin(a * deg);
  } else if (t < 50.0) {
    // ligne droite à 45°
    a = -45;
    const s = D * k(t, 42.9, 47.6, Easing.inOut(Easing.sin));
    rx = 740 - R * Math.cos(a * deg) + s * Math.SQRT1_2;
    ry = 670 - R * Math.sin(a * deg) + s * Math.SQRT1_2;
  } else {
    // arc 2 : braqué à gauche, cap -45° → 0, puis on avance un peu
    a = -45 + 45 * k(t, 50.0, 52.7, Easing.inOut(Easing.sin));
    const cx2 = 490;
    const cy2 = 985.6;
    rx = cx2 + R * Math.cos(a * deg);
    ry = cy2 + R * Math.sin(a * deg);
    ry -= 30 * k(t, 54.7, 55.8);
  }
  return { x: rx + AXLE * Math.sin(a * deg), y: ry - AXLE * Math.cos(a * deg), a, steer };
};

/** Point de notre voiture exprimé dans son repère (dx à droite, dy vers l'arrière). */
export const carPoint = (p: Pose, dx: number, dy: number) => {
  const c = Math.cos(p.a * deg), s = Math.sin(p.a * deg);
  return { x: p.x + dx * c - dy * s, y: p.y + dx * s + dy * c };
};

export type Cam = { x: number; y: number; z: number; r?: number };

export const Street: React.FC<{
  cam: Cam;
  cam2?: Cam;
  /** frames de l'animation de caméra (défaut : toute la durée du plan) */
  camFrames?: [number, number];
  blink?: boolean;
  glowMe?: string;
  trail?: [number, number];
  under?: (p: Pose) => React.ReactNode;
  over?: (p: Pose) => React.ReactNode;
  children?: React.ReactNode;
}> = ({ cam, cam2, camFrames, blink, glowMe, trail, under, over, children }) => {
  const { f, t, dur } = useB();
  const p = poseAt(t);
  const kk = interpolate(f, camFrames ?? [0, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const c2 = cam2 ?? cam;
  const cx = cam.x + (c2.x - cam.x) * kk;
  const cy = cam.y + (c2.y - cam.y) * kk;
  const z = cam.z + (c2.z - cam.z) * kk;
  const rot = (cam.r ?? 0) + ((c2.r ?? 0) - (cam.r ?? 0)) * kk;
  const blinkOn = !!blink && Math.floor(f / 8) % 2 === 0;
  const trailPts: string[] = [];
  if (trail) for (let tt = trail[0]; tt <= Math.min(t, trail[1]); tt += 0.1) {
    const q = poseAt(tt);
    trailPts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
  }
  return (
    <AbsoluteFill style={{ background: "#4A4E69" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(540 960) rotate(${rot}) scale(${z}) translate(${-cx} ${-cy})`}>
          <rect x={-2000} y={-2000} width={5000} height={6000} fill="#4A4E69" />
          {/* voie d'en face */}
          <rect x={-2000} y={-2000} width={2240} height={6000} fill="#454860" />
          {Array.from({ length: 40 }).map((_, i) => (
            <rect key={i} x={448} y={-1000 + i * 140} width={14} height={70} rx={7} fill="#fff" opacity={0.85} />
          ))}
          {Array.from({ length: 40 }).map((_, i) => (
            <rect key={"o" + i} x={232} y={-1000 + i * 140} width={14} height={70} rx={7} fill="#fff" opacity={0.4} />
          ))}
          {/* trottoir */}
          <rect x={CURB_X} y={-2000} width={2000} height={6000} fill={CREAM} />
          <rect x={CURB_X} y={-2000} width={22} height={6000} fill="#D8CBA8" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={"d" + i} x1={CURB_X + 22} y1={-1000 + i * 120} x2={CURB_X + 400} y2={-1000 + i * 120} stroke="#E8DCBC" strokeWidth={5} />
          ))}
          {[200, 900, 1500, -300, 2100].map((ty, i) => (
            <g key={"t" + i} transform={`translate(${940 + (i % 2) * 40} ${ty})`}>
              <circle r={95} fill="#6BBF59" {...{ stroke: INK, strokeWidth: 8 }} />
              <circle cx={-25} cy={-25} r={40} fill="#8FD86F" />
            </g>
          ))}
          {/* marquages de places */}
          {[490 - 20, 710 + 0, 1060, 1280 + 20].map((yy, i) => (
            <line key={"m" + i} x1={630} y1={yy} x2={CURB_X} y2={yy} stroke="#fff" strokeWidth={6} opacity={0.5} strokeDasharray="16 14" />
          ))}
          {under?.(p)}
          {trail && trailPts.length > 1 && (
            <polyline points={trailPts.join(" ")} fill="none" stroke={C.yellow} strokeWidth={10} strokeDasharray="4 22" strokeLinecap="round" />
          )}
          <g transform={`translate(${FRONT_CAR.x} ${FRONT_CAR.y})`}>
            <CarTop color={C.blue} />
          </g>
          <g transform={`translate(${BACK_CAR.x} ${BACK_CAR.y})`}>
            <CarTop color={C.green} />
          </g>
          <g transform={`translate(${p.x} ${p.y}) rotate(${p.a})`}>
            <CarTop color={C.red} steer={p.steer} blink={blinkOn} glow={glowMe} eyes />
          </g>
          {over?.(p)}
        </g>
      </svg>
      {children}
    </AbsoluteFill>
  );
};
