import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import SUBS from "../../../videos/025-freins-lachent/assets/sous-titres.json";
import { Chip, Hud, Label, lin, Subs, Word, YELLOW } from "../_shared/conduite";

// Vidéo 025 — « Tes freins lâchent en descente » : même style que la 024 (plans Blender dans scripts/3d-conduite/plans_freins.py).
export const TOTAL_FRAMES = 1890; // 63 s
const DIR = "025-freins-lachent";
const RED = "#FF4A4A";
const GRN = "#35D07F";

const LABELS: Label[] = [
  { a: 2.94, b: 5.66, tone: "red", icon: "!", text: "PLUS DE FREINS" },
  { a: 6.5, b: 7.9, tone: "white", text: "COUPER LE CONTACT ?" },
  { a: 7.96, b: 11.02, tone: "red", icon: "x", text: "FAUX" },
  { a: 11.9, b: 14.16, tone: "white", text: "FREIN À MAIN À FOND ?" },
  { a: 14.2, b: 17.52, tone: "red", icon: "x", text: "FAUX" },
  { a: 18.5, b: 19.7, tone: "white", text: "POINT MORT ?" },
  { a: 19.74, b: 23.29, tone: "red", icon: "x", text: "ENCORE PIRE" },
  { a: 24.4, b: 26.32, tone: "yellow", text: "5 GESTES" },
  { a: 26.9, b: 30.4, tone: "green", icon: "1", text: "POMPE LA PÉDALE" },
  { a: 31.0, b: 35.0, tone: "green", icon: "2", text: "RÉTROGRADE" },
  { a: 35.75, b: 39.02, tone: "green", icon: "3", text: "FREIN À MAIN DOUCEMENT" },
  { a: 39.8, b: 43.58, tone: "green", icon: "4", text: "WARNINGS + KLAXON" },
  { a: 44.85, b: 52.24, tone: "green", icon: "5", text: "VOIE DE DÉTRESSE" },
  { a: 53.65, b: 54.9, tone: "red", icon: "x", text: "PIED SUR LE FREIN" },
  { a: 55.3, b: 58.6, tone: "red", icon: "!", text: "FREINS BRÛLANTS" },
  { a: 58.75, b: 63, tone: "yellow", icon: ">", text: "ENVOIE ÇA" },
];

const VITESSE = (a: number, b: number, u: number, v: number, col: string, fin = b) => (
  <Hud a={a} b={b} title="VITESSE" unit="km/h" val={(t) => Math.round(lin(t, a, fin, u, v))} bar={(t) => lin(t, a, fin, u, v) / 130} color={() => col} />
);
// le numéro du rapport change en même temps que le levier (plan p15)
const rapport = (t: number) => (t < 31.26 ? 4 : t < 32.29 ? 3 : 2);

const Rapport: React.FC = () => {
  useCurrentFrame();
  return <Hud a={30.75} b={33.0} title="RAPPORT" val={rapport} bar={(t) => rapport(t) / 5} color={() => GRN} />;
};

export const Video025: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B0B0D" }}>
    <OffthreadVideo src={staticFile(`${DIR}/rushes/original/plans3d.mp4`)} muted style={{ width: "100%", height: "100%" }} />
    {VITESSE(20.5, 23.29, 92, 128, RED)}
    <Hud a={28.5} b={30.4} title="PRESSION FREINS" unit="%" val={(t) => Math.round(lin(t, 28.6, 30.1, 5, 60))} bar={(t) => lin(t, 28.6, 30.1, 0.05, 0.6)} color={(t) => (t < 29.3 ? RED : GRN)} />
    <Rapport />
    {VITESSE(33.1, 35.0, 96, 71, YELLOW)}
    {VITESSE(50.65, 52.24, 58, 0, GRN, 52.0)}
    {LABELS.map((l) => <Chip key={l.a} {...l} />)}
    <Subs groups={SUBS as Word[][]} end={62.7} />
    <Audio src={staticFile(`${DIR}/assets/voix.mp3`)} volume={1} />
    <Audio src={staticFile(`${DIR}/assets/bruitages.wav`)} volume={1} />
  </AbsoluteFill>
);
