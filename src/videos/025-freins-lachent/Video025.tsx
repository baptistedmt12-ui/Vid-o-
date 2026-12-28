import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import SUBS from "../../../videos/025-freins-lachent/assets/sous-titres.json";
import { Chip, Hud, Label, lin, Subs, Word, YELLOW } from "../_shared/conduite";

// Vidéo 025 — « Tes freins lâchent en descente » : même style que la 024 (plans Blender dans scripts/3d-conduite/plans_freins.py).
export const TOTAL_FRAMES = 1872; // 62,4 s
const DIR = "025-freins-lachent";
const RED = "#FF4A4A";
const GRN = "#35D07F";

const LABELS: Label[] = [
  { a: 2.94, b: 5.96, tone: "red", icon: "!", text: "PLUS DE FREINS" },
  { a: 6.9, b: 7.94, tone: "white", text: "COUPER LE CONTACT ?" },
  { a: 7.99, b: 11.16, tone: "red", icon: "x", text: "FAUX" },
  { a: 12.05, b: 13.61, tone: "white", text: "FREIN À MAIN À FOND ?" },
  { a: 13.66, b: 16.81, tone: "red", icon: "x", text: "FAUX" },
  { a: 17.68, b: 18.58, tone: "white", text: "POINT MORT ?" },
  { a: 18.63, b: 22.66, tone: "red", icon: "x", text: "ENCORE PIRE" },
  { a: 23.95, b: 25.91, tone: "yellow", text: "5 GESTES" },
  { a: 26.7, b: 30.56, tone: "green", icon: "1", text: "POMPE LA PÉDALE" },
  { a: 31.1, b: 34.81, tone: "green", icon: "2", text: "RÉTROGRADE" },
  { a: 35.55, b: 38.51, tone: "green", icon: "3", text: "FREIN À MAIN DOUCEMENT" },
  { a: 39.3, b: 43.11, tone: "green", icon: "4", text: "WARNINGS + KLAXON" },
  { a: 44.35, b: 51.81, tone: "green", icon: "5", text: "VOIE DE DÉTRESSE" },
  { a: 53.25, b: 54.71, tone: "red", icon: "x", text: "PIED SUR LE FREIN" },
  { a: 55.1, b: 58.11, tone: "red", icon: "!", text: "FREINS BRÛLANTS" },
  { a: 58.27, b: 62.4, tone: "yellow", icon: ">", text: "ENVOIE ÇA" },
];

const VITESSE = (a: number, b: number, u: number, v: number, col: string, fin = b) => (
  <Hud a={a} b={b} title="VITESSE" unit="km/h" val={(t) => Math.round(lin(t, a, fin, u, v))} bar={(t) => lin(t, a, fin, u, v) / 130} color={() => col} />
);
// le numéro du rapport change en même temps que le levier (plan p15)
const rapport = (t: number) => (t < 31.42 ? 4 : t < 32.45 ? 3 : 2);

const Rapport: React.FC = () => {
  useCurrentFrame();
  return <Hud a={30.9} b={32.93} title="RAPPORT" val={rapport} bar={(t) => rapport(t) / 5} color={() => GRN} />;
};

export const Video025: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B0B0D" }}>
    <OffthreadVideo src={staticFile(`${DIR}/rushes/original/plans3d.mp4`)} muted style={{ width: "100%", height: "100%" }} />
    {VITESSE(19.4, 22.66, 92, 128, RED)}
    <Hud a={28.8} b={30.56} title="PRESSION FREINS" unit="%" val={(t) => Math.round(lin(t, 28.9, 30.35, 5, 60))} bar={(t) => lin(t, 28.9, 30.35, 0.05, 0.6)} color={(t) => (t < 29.6 ? RED : GRN)} />
    <Rapport />
    {VITESSE(33.05, 34.81, 96, 71, YELLOW)}
    {VITESSE(50.15, 51.81, 58, 0, GRN, 51.6)}
    {LABELS.map((l) => <Chip key={l.a} {...l} />)}
    <Subs groups={SUBS as Word[][]} end={61.9} />
    <Audio src={staticFile(`${DIR}/assets/voix.mp3`)} volume={1} />
    <Audio src={staticFile(`${DIR}/assets/bruitages.wav`)} volume={1} />
  </AbsoluteFill>
);
