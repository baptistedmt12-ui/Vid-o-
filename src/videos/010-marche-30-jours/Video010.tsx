import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, INK, TITLE, sec } from "./cartoon";
import * as A from "./scenes1";
import * as B from "./scenes2";

export const FPS = 30;
export const TOTAL_FRAMES = sec(71.5);

const DAYS: { d: number; t: number }[] = [
  { d: 1, t: 10.02 },
  { d: 3, t: 18.62 },
  { d: 7, t: 26.42 },
  { d: 14, t: 34.88 },
  { d: 21, t: 43.0 },
  { d: 30, t: 51.74 },
];

/** Petit suivi des jours, discret, sur le bord gauche. */
const Tracker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + 10.02;
  const x = 52;
  const y0 = 640;
  const y1 = 1240;
  const yOf = (d: number) => y0 + ((d - 1) / 29) * (y1 - y0);
  let cur = 0;
  DAYS.forEach((D, i) => {
    if (t >= D.t) cur = i;
  });
  const k = spring({ frame: frame - (sec(DAYS[cur].t) - sec(10.02)), fps, config: { damping: 12, stiffness: 160 } });
  const prevY = yOf(DAYS[Math.max(0, cur - 1)].d);
  const yNow = interpolate(k, [0, 1], [cur === 0 ? y0 : prevY, yOf(DAYS[cur].d)]);
  const appear = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const out = interpolate(frame, [sec(56.14) - sec(10.02) - 8, sec(56.14) - sec(10.02)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: appear * out }}>
      <line x1={x} y1={y0} x2={x} y2={y1} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <line x1={x} y1={y0} x2={x} y2={y1} stroke={C.white} strokeWidth={8} strokeLinecap="round" />
      <line x1={x} y1={y0} x2={x} y2={yNow} stroke={C.green} strokeWidth={8} strokeLinecap="round" />
      {DAYS.map((D, i) => {
        const on = i <= cur;
        const isCur = i === cur;
        const r = isCur ? 30 + 6 * k : 24;
        return (
          <g key={D.d}>
            <circle cx={x} cy={yOf(D.d)} r={r} fill={isCur ? C.yellow : on ? C.green : C.white} stroke={INK} strokeWidth={6} />
            <text x={x} y={yOf(D.d) + (isCur ? 11 : 9)} textAnchor="middle" fontFamily={TITLE} fontSize={isCur ? 30 : 24} fill={INK}>
              {D.d}
            </text>
          </g>
        );
      })}
      <text x={x} y={y0 - 50} textAnchor="middle" fontFamily={TITLE} fontSize={26} fill={C.white} stroke={INK} strokeWidth={6} paintOrder="stroke">
        JOUR
      </text>
    </svg>
  );
};

export const Video010: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.yellow }}>
      <A.S01 />
      <A.S02 />
      <A.S03 />
      <A.S04 />
      <A.S05 />
      <A.S06 />
      <A.S07 />
      <A.DayCard from={10.02} to={10.76} num={1} bg={C.orange} pattern="dots" trans="circle" variant="slam" color={C.yellow} />
      <A.S09 />
      <A.S10 />
      <A.S11 />
      <A.S12 />
      <A.S13 />
      <A.S14 />
      <A.DayCard from={18.62} to={19.36} num={3} bg={C.pink} pattern="stripes" trans="wipeL" variant="roll" color={C.sky} />
      <A.S16 />
      <A.S17 />
      <A.S18 />
      <A.S19 />
      <A.S20 />
      <A.DayCard from={26.42} to={27.2} num={7} bg={C.blue} pattern="rays" trans="diag" variant="flip" color={C.yellow} />
      <A.S22 />
      <A.S23 />
      <A.S24 />
      <A.S25 />
      <A.S26 />
      <A.DayCard from={34.88} to={35.66} num={14} bg={C.green} pattern="checker" trans="slideU" variant="drop" color={C.pink} />
      <B.S28 />
      <B.S29 />
      <B.S30 />
      <B.S31 />
      <B.S32 />
      <B.S33 />
      <A.DayCard from={43.0} to={43.98} num={21} bg={C.red} pattern="rays" trans="zoom" variant="spin" color={C.yellow} />
      <B.S35 />
      <B.S36 />
      <B.S37 />
      <B.S38 />
      <B.S39 />
      <B.S40 />
      <B.S41 />
      <B.S42 />
      <B.S43 />
      <B.S44 />
      <B.S45 />
      <B.S46 />
      <B.S47 />
      <B.S48 />
      <B.S49 />
      <B.S50 />
      <B.S51 />
      <B.S52 />
      <B.S53 />
      <B.S54 />

      <Sequence from={sec(10.02)} durationInFrames={sec(56.14) - sec(10.02)} name="Suivi des jours">
        <Tracker />
      </Sequence>

      <Audio src={staticFile("010-marche-30-jours/rushes/voix-off-v3-maxime.mp3")} volume={1} />
      <Audio
        src={staticFile("010-marche-30-jours/assets/sfx/musique.wav")}
        volume={(f) => interpolate(f, [0, 10, TOTAL_FRAMES - 12, TOTAL_FRAMES], [0, 0.13, 0.13, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.linear })}
      />
    </AbsoluteFill>
  );
};
