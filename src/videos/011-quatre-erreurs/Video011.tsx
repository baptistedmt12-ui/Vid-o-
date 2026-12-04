import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BigX, C, INK, TITLE, sec } from "../010-marche-30-jours/cartoon";
import * as A from "./scenes11a";
import * as B from "./scenes11b";

export const FPS = 30;
export const TOTAL_FRAMES = sec(79.0);

const START = 12.82;
const END = 70.14;
const ERR = [11.74, 24.84, 40.6, 52.22];

/** Suivi discret des 4 erreurs, sur le bord gauche. */
const Tracker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + START;
  const op = interpolate(frame, [0, 8, sec(END) - sec(START) - 8, sec(END) - sec(START)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: op }}>
      <text x={55} y={690} textAnchor="middle" fontFamily={TITLE} fontSize={26} fill={C.white} stroke={INK} strokeWidth={6} paintOrder="stroke">
        ERREURS
      </text>
      {ERR.map((te, i) => {
        const y = 760 + i * 120;
        const cur = t >= te && (i === 3 || t < ERR[i + 1]);
        const k = spring({ frame: frame - (sec(te) - sec(START)), fps, config: { damping: 12, stiffness: 180 } });
        return (
          <g key={i} transform={`translate(55 ${y}) scale(${cur ? 1.25 : 1})`}>
            <circle r={36} fill={t >= te ? C.red : C.white} stroke={INK} strokeWidth={6} />
            <text y={14} textAnchor="middle" fontFamily={TITLE} fontSize={40} fill={t >= te ? C.white : INK}>
              {i + 1}
            </text>
            {t >= te && !cur && <BigX x={0} y={0} r={32} k={Math.min(1, k)} />}
          </g>
        );
      })}
    </svg>
  );
};

export const Video011: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.blue }}>
    <A.A01 />
    <A.A02 />
    <A.A03 />
    <A.A04 />
    <A.A05 />
    <A.A06 />
    <A.A07 />
    <A.E1 />
    <A.A09 />
    <A.A10 />
    <A.A11 />
    <A.A12 />
    <A.A13 />
    <A.A14 />
    <A.A15 />
    <A.A16 />
    <A.E2 />
    <A.A18 />
    <A.A19 />
    <A.A20 />
    <A.A21 />
    <A.A22 />
    <A.A23 />
    <A.A24 />
    <A.A25 />
    <A.A26 />
    <A.A27 />
    <A.A28 />
    <A.A29 />
    <A.A30 />
    <B.E3 />
    <B.A32 />
    <B.A33 />
    <B.A34 />
    <B.A35 />
    <B.A36 />
    <B.A37 />
    <B.A38 />
    <B.E4 />
    <B.A40 />
    <B.A41 />
    <B.A42 />
    <B.A43 />
    <B.A44 />
    <B.A45 />
    <B.A46 />
    <B.A47 />
    <B.A48 />
    <B.A49 />
    <B.A50 />
    <B.A51 />
    <B.A52 />
    <B.A53 />
    <B.A54 />
    <B.A55 />

    <Sequence from={sec(START)} durationInFrames={sec(END) - sec(START)} name="Suivi des erreurs">
      <Tracker />
    </Sequence>

    <Audio src={staticFile("011-quatre-erreurs/rushes/voix-off-v1.mp3")} volume={1} />
    <Audio
      src={staticFile("011-quatre-erreurs/assets/musique.wav")}
      volume={(f) => interpolate(f, [0, 10, TOTAL_FRAMES - 12, TOTAL_FRAMES], [0, 0.11, 0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  </AbsoluteFill>
);
