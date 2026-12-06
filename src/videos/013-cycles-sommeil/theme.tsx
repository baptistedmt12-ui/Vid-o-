import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame } from "remotion";
import { BODY, C, Ctx, Face, INK, Label, Mood, Scene, TITLE, Tag, Trans, Pattern, heartPath, rnd, sec, useS } from "../010-marche-30-jours/cartoon";
import { Body, Pose } from "../011-quatre-erreurs/kit11";
import { P } from "../012-test-assis-debout/kit12";

// Vidéo 013 : un seul jeu de scènes, deux habillages.
//  - "cartoon" : style habituel (contours épais, couleurs vives, visages).
//  - "blanc"   : bonhommes blancs façon mannequins 3D, sans contour, dégradés doux, typo sobre.

export type ThemeName = "cartoon" | "blanc";
export const ThemeCtx = createContext<ThemeName>("cartoon");
export const useTheme = () => useContext(ThemeCtx);

export type Col = "primary" | "warm" | "danger" | "good" | "accent" | "purple" | "pink" | "night" | "paper" | "light" | "mid" | "dark" | "wood" | "skin" | "sky";

const PAL: Record<ThemeName, Record<Col, string>> = {
  cartoon: {
    primary: C.blue,
    warm: C.orange,
    danger: C.red,
    good: C.green,
    accent: C.yellow,
    purple: C.purple,
    pink: C.pink,
    night: C.night,
    paper: C.white,
    light: "#EEF0F4",
    mid: "#C8CCD6",
    dark: INK,
    wood: "#8B5A3C",
    skin: C.skin,
    sky: C.sky,
  },
  blanc: {
    primary: "#5B8DEF",
    warm: "#F2994A",
    danger: "#E5484D",
    good: "#3DBE8B",
    accent: "#FFC94D",
    purple: "#8E7CC3",
    pink: "#E88BA8",
    night: "#1B2140",
    paper: "#F7F8FA",
    light: "#E4E7EC",
    mid: "#B9C0CC",
    dark: "#2A2F3A",
    wood: "#9A7B63",
    skin: "#F1F2F5",
    sky: "#A9CCEB",
  },
};

/** Outils de style pour dessiner un objet dans les deux thèmes. */
export const useK = () => {
  const th = useTheme();
  const pal = PAL[th];
  const cartoon = th === "cartoon";
  return {
    th,
    cartoon,
    c: (k: Col) => pal[k],
    /** contour : épais et noir en cartoon, absent en blanc */
    o: (w = 10): { stroke?: string; strokeWidth?: number; strokeLinejoin?: "round" } => (cartoon ? { stroke: INK, strokeWidth: w, strokeLinejoin: "round" } : {}),
    /** ombre portée douce (blanc) */
    sh: cartoon ? undefined : "url(#ombre)",
    font: cartoon ? TITLE : BODY,
    fw: cartoon ? 400 : 800,
    ink: cartoon ? INK : pal.dark,
  };
};

// ---------------------------------------------------------------- Scène

export type Tone = "night" | "deep" | "day" | "warm" | "alert" | "calm" | "dream" | "cool" | "sun" | "pink";

const CARTOON_BG: Record<Tone, [string, Pattern]> = {
  night: [C.night, "stars"],
  deep: ["#16306B", "dots"],
  day: [C.sky, "rays"],
  warm: [C.orange, "rays"],
  alert: [C.red, "zigzag"],
  calm: [C.teal, "dots"],
  dream: [C.purple, "stars"],
  cool: [C.blue, "stripes"],
  sun: [C.yellow, "rays"],
  pink: [C.pink, "checker"],
};

const BLANC_BG: Record<Tone, [string, string]> = {
  night: ["#121836", "#26305E"],
  deep: ["#04101F", "#0D3056"],
  day: ["#5E9BD6", "#B7D6F0"],
  warm: ["#E9894A", "#F6CB8A"],
  alert: ["#3A0F1A", "#8A2333"],
  calm: ["#2C394D", "#55698A"],
  dream: ["#24184A", "#62479A"],
  cool: ["#1D4F6B", "#3F8AA8"],
  sun: ["#F0B23F", "#FBE3A3"],
  pink: ["#7E3B63", "#C97A9C"],
};

const BlancBg: React.FC<{ tone: Tone }> = ({ tone }) => {
  const f = useCurrentFrame();
  const [a, b] = BLANC_BG[tone];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} 100%)`, overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="bokeh">
            <stop offset="0%" stopColor="#fff" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({ length: 14 }, (_, i) => {
          const x = rnd(i * 2.3) * 1080 + Math.sin(f / 60 + i) * 30;
          const y = ((rnd(i * 5.1) * 2100 - f * (0.4 + rnd(i) * 0.6)) % 2100 + 2100) % 2100 - 100;
          const r = 30 + rnd(i * 9) * 90;
          return <circle key={i} cx={x} cy={y} r={r} fill="url(#bokeh)" opacity={0.5} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
    </AbsoluteFill>
  );
};

const OVERLAP = 10;

export const Scn: React.FC<{ from: number; to: number; tone: Tone; trans?: Trans; name: string; children: React.ReactNode }> = ({ from, to, tone, trans = "circle", name, children }) => {
  const th = useTheme();
  if (th === "cartoon") {
    const [bg, pattern] = CARTOON_BG[tone];
    return (
      <Scene from={from} to={to} bg={bg} pattern={pattern} trans={trans} sfx={null} name={name}>
        {children}
      </Scene>
    );
  }
  return (
    <Sequence from={sec(from)} durationInFrames={sec(to) - sec(from) + OVERLAP} name={name}>
      <Ctx.Provider value={{ from }}>
        <BlancWrap>
          <BlancBg tone={tone} />
          {children}
        </BlancWrap>
      </Ctx.Provider>
    </Sequence>
  );
};

const BlancWrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: p, transform: `scale(${1.06 - 0.06 * p})`, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined }}>{children}</AbsoluteFill>;
};

/** Plein écran SVG avec les définitions du thème blanc (ombres, dégradés du mannequin). */
export const TSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 4);
  const boil = useTheme() === "cartoon" ? `translate(${(rnd(k + 9) - 0.5) * 3} 0) rotate(${(rnd(k) - 0.5) * 1.4} 480 860)` : undefined;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <filter id="ombre" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx={0} dy={14} stdDeviation={14} floodColor="#000" floodOpacity={0.3} />
        </filter>
        <filter id="flou" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={12} />
        </filter>
        <radialGradient id="tete" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E6E9EF" />
          <stop offset="100%" stopColor="#AEB5C2" />
        </radialGradient>
        <radialGradient id="boule" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={boil}>{children}</g>
    </svg>
  );
};

// ---------------------------------------------------------------- Textes

const BlancLabel: React.FC<{ text: string; t: number; y: number; size: number; hi?: boolean; x?: number }> = ({ text, t, y, size, hi, x = 480 }) => {
  const { f, at, fps } = useS();
  const words = text.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        left: x - 470,
        top: y,
        width: 940,
        textAlign: "center",
        fontFamily: BODY,
        fontWeight: 800,
        fontSize: size * 0.78,
        lineHeight: 1.08,
        letterSpacing: -1,
        color: hi ? "#FFD27A" : "#FFFFFF",
        textShadow: "0 6px 24px rgba(0,0,0,0.35)",
      }}
    >
      {words.map((w, i) => {
        const e = (f - at(t + i * 0.06)) / fps;
        const p = interpolate(e, [0, 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

/** Titre : autocollant cartoon, ou texte sobre en thème blanc. */
export const Lbl: React.FC<{ text: string; t: number; y: number; size?: number; hi?: boolean; anim?: "letters" | "slam" | "slide" | "drop" | "stretch"; rotate?: number }> = ({
  text,
  t,
  y,
  size = 105,
  hi = false,
  anim = "letters",
  rotate,
}) => {
  const th = useTheme();
  if (th === "cartoon") return <Label text={text} t={t} y={y} size={size} color={hi ? C.yellow : C.white} anim={anim} rotate={rotate ?? (hi ? 2 : -3)} />;
  return <BlancLabel text={text} t={t} y={y} size={size} hi={hi} />;
};

/** Petite étiquette. */
export const Pill: React.FC<{ text: string; t: number; x?: number; y: number; size?: number }> = ({ text, t, x = 480, y, size = 46 }) => {
  const th = useTheme();
  const { pop, f, at } = useS();
  if (th === "cartoon") return <Tag text={text} t={t} x={x} y={y} bg={C.white} size={size} rotate={-3} />;
  if (f < at(t)) return null;
  const k = pop(t, 14, 160);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * k})`,
        opacity: Math.min(1, k * 1.5),
        background: "rgba(255,255,255,0.92)",
        color: "#2A2F3A",
        fontFamily: BODY,
        fontWeight: 700,
        fontSize: size * 0.9,
        padding: "12px 30px",
        borderRadius: 999,
        boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// ---------------------------------------------------------------- Personnage

const shade = (pts: [number, number][], w: number) => {
  const d = `M${pts.map((p) => `${p[0]} ${p[1]}`).join(" L")}`;
  return (
    <g>
      <path d={d} stroke="#A9B0BD" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(3 4)" />
      <path d={d} stroke="#E3E6EC" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke="#FFFFFF" strokeWidth={w * 0.42} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${-w * 0.16} ${-w * 0.16})`} opacity={0.9} />
    </g>
  );
};

/** Mannequin blanc (sans visage) à partir d'une pose. */
export const Mannequin: React.FC<{ pose: Pose; x: number; y: number; s?: number; flip?: boolean }> = ({ pose: p, x, y, s = 1, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={110} ry={18} fill="#000" opacity={0.22} filter="url(#flou)" />
    {shade([p.neck, p.le, p.lh], 26)}
    {shade([p.hip, p.lk, p.lf], 34)}
    {shade([p.hip, p.rk, p.rf], 34)}
    {shade([p.neck, p.hip], 82)}
    {shade([p.neck, p.re, p.rh], 26)}
    <circle cx={p.head[0] + 3} cy={p.head[1] + 5} r={58} fill="#9EA6B4" />
    <circle cx={p.head[0]} cy={p.head[1]} r={58} fill="url(#tete)" />
  </g>
);

/** Personnage du thème courant. `rot` fait pivoter tout le corps autour de ses pieds. */
export const Fig: React.FC<{ pose: Pose | keyof typeof P; x: number; y: number; s?: number; mood?: Mood; shirt?: Col; flip?: boolean; rot?: number; hair?: string }> = ({
  pose,
  x,
  y,
  s = 1,
  mood = "happy",
  shirt = "warm",
  flip,
  rot = 0,
  hair,
}) => {
  const { cartoon, c } = useK();
  const ps = typeof pose === "string" ? P[pose] : pose;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      {cartoon ? <Body pose={ps} x={x} y={y} s={s} shirt={c(shirt)} mood={mood} flip={flip} hair={hair} /> : <Mannequin pose={ps} x={x} y={y} s={s} flip={flip} />}
    </g>
  );
};

/** Visage (seulement en cartoon). */
export const Fc: React.FC<{ x: number; y: number; s?: number; mood?: Mood }> = (p) => (useTheme() === "cartoon" ? <Face blink={false} {...p} /> : null);

/** Texte SVG dans la police du thème. */
export const Txt: React.FC<{ x: number; y: number; size: number; fill?: string; children: React.ReactNode; anchor?: "middle" | "start" | "end"; outline?: boolean; opacity?: number }> = ({
  x,
  y,
  size,
  fill,
  children,
  anchor = "middle",
  outline,
  opacity,
}) => {
  const { font, fw, cartoon, ink } = useK();
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={font}
      fontWeight={fw}
      fontSize={cartoon ? size : size * 0.82}
      fill={fill ?? ink}
      stroke={outline && cartoon ? INK : "none"}
      strokeWidth={outline && cartoon ? size * 0.08 : 0}
      paintOrder="stroke"
      letterSpacing={cartoon ? 1 : -1}
      opacity={opacity}
    >
      {children}
    </text>
  );
};

export { heartPath };
