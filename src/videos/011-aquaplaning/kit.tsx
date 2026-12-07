import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Bg, C, Chip, INK, TITLE_FONT, clamp, lerp, useB } from "../010-voix-off-cartoon/cartoon";

/*
 * Vidéo 011 — deux habillages pour le même découpage :
 *  - « cartoon » : comme la vidéo 010 (couleurs franches, contours épais, yeux, lettres qui rebondissent) ;
 *  - « nuit »    : style de la référence (fond noir, route 3D de nuit, voiture jaune,
 *                  étiquettes jaunes, gros titre blanc et jaune en Montserrat Black).
 * Les scènes lisent le thème pour choisir couleurs et détails.
 */

export type Style = "cartoon" | "nuit";
export type Theme = {
  style: Style;
  main: string; // objet principal (voiture, volant…)
  accent: string; // mise en valeur
  alt: string; // objet secondaire
  danger: string;
  ok: string;
  water: string;
  metal: string;
  card: string;
  cardText: string;
  ink: string;
  eyes: boolean;
  font: string;
};

export const THEMES: Record<Style, Theme> = {
  cartoon: {
    style: "cartoon",
    main: C.red,
    accent: C.yellow,
    alt: C.blue,
    danger: C.red,
    ok: C.green,
    water: "#5CC8FF",
    metal: "#A9A9B8",
    card: "#FFFFFF",
    cardText: INK,
    ink: INK,
    eyes: true,
    font: TITLE_FONT,
  },
  nuit: {
    style: "nuit",
    main: "#FFC93C",
    accent: "#FFC93C",
    alt: "#F2F2F2",
    danger: "#FF4D4D",
    ok: "#3DDC97",
    water: "#4FC3F7",
    metal: "#4A4A57",
    card: "#1C1C24",
    cardText: "#FFFFFF",
    ink: "#0B0B0F",
    eyes: false,
    font: "Montserrat, Inter, sans-serif",
  },
};

export const ThemeCtx = createContext<Theme>(THEMES.cartoon);
export const useT = () => useContext(ThemeCtx);
export const NIGHT_BG = "#07070A";
export const YELLOW = "#FFC93C";

/** Ombre / halo des objets selon le style. */
export const objFilter = (t: Theme) =>
  t.style === "cartoon" ? `drop-shadow(0 12px 0 ${INK})` : `drop-shadow(0 18px 30px rgba(0,0,0,0.8)) drop-shadow(0 0 34px rgba(255,201,60,0.28))`;

// ---------------------------------------------------------------- fond « nuit »

export const NightBg: React.FC<{ glow?: string }> = ({ glow = "rgba(60,120,100,0.35)" }) => {
  const { f } = useB();
  return (
    <AbsoluteFill style={{ background: NIGHT_BG }}>
      {[
        [880, 520, 260],
        [150, 1450, 220],
        [920, 1650, 200],
        [80, 380, 160],
      ].map(([x, y, r], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - r + Math.sin(f / 40 + i) * 20,
            top: y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${glow}, transparent 68%)`,
            filter: "blur(18px)",
          }}
        />
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,201,60,0.07), transparent 55%)" }} />
    </AbsoluteFill>
  );
};

/** Pluie en surimpression (traits fins la nuit, gouttes bleues en cartoon). */
export const Rain: React.FC<{ n?: number; speed?: number; opacity?: number; angle?: number }> = ({ n = 70, speed = 55, opacity = 1, angle = 12 }) => {
  const { f } = useB();
  const t = useT();
  const tan = Math.tan((angle * Math.PI) / 180);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity }} width={1080} height={1920}>
      {Array.from({ length: n }).map((_, i) => {
        const x0 = (i * 397) % 1300 - 100;
        const ph = (i * 613) % 2200;
        const y = ((ph + f * speed * (0.8 + (i % 5) * 0.1)) % 2200) - 150;
        const x = x0 - y * tan;
        if (t.style === "nuit") {
          const len = 50 + (i % 4) * 18;
          return <line key={i} x1={x} y1={y} x2={x - len * tan} y2={y + len} stroke="rgba(220,235,255,0.42)" strokeWidth={2.5 + (i % 3)} strokeLinecap="round" />;
        }
        return (
          <path
            key={i}
            d="M0 -26 Q14 0 0 12 Q-14 0 0 -26 Z"
            transform={`translate(${x} ${y}) rotate(${angle}) scale(${0.7 + (i % 3) * 0.2})`}
            fill="#9ED8FF"
            stroke={INK}
            strokeWidth={4}
          />
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- titres & étiquettes

export const NightTitle: React.FC<{ text: string; top?: number; size?: number; accent?: string[] }> = ({ text, top = 300, size = 76, accent = [] }) => {
  const { f } = useB();
  const k = interpolate(f, [0, 6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 80,
        width: 820,
        textAlign: "center",
        fontFamily: "Montserrat, Inter, sans-serif",
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: "-0.01em",
        textTransform: "uppercase",
        opacity: k,
        transform: `translateY(${(1 - k) * 24}px)`,
        textShadow: "0 6px 24px rgba(0,0,0,0.9), 0 2px 0 rgba(0,0,0,0.6)",
      }}
    >
      {text.split(" ").map((w, i) => (
        <span key={i} style={{ display: "inline-block", margin: `0 ${size * 0.13}px`, color: accent.includes(w) ? YELLOW : "#fff" }}>
          {w}
        </span>
      ))}
    </div>
  );
};

/** Titre cartoon stable : le bloc entier rebondit (pas de lettres qui changent la mise en page). */
export const CartoonTitleStable: React.FC<{ text: string; size?: number; accent?: string[]; accentColor?: string }> = ({ text, size = 92, accent = [], accentColor = C.yellow }) => {
  const { sp } = useB();
  const k = sp(0, 11, 210);
  return (
    <div
      style={{
        position: "absolute",
        top: 300,
        left: 80,
        width: 820,
        textAlign: "center",
        transform: `translateY(${(1 - k) * 40}px) scale(${lerp(0.7, 1, k)}) rotate(-2deg)`,
        opacity: Math.min(1, k * 2.5),
        fontFamily: TITLE_FONT,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: "0.02em",
      }}
    >
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "nowrap",
            margin: `0 ${size * 0.14}px`,
            color: accent.includes(w) ? accentColor : "#fff",
            WebkitTextStroke: `${size * 0.1}px ${INK}`,
            paintOrder: "stroke fill",
            textShadow: `0 ${size * 0.09}px 0 ${INK}`,
          }}
        >
          {w}
        </span>
      ))}
    </div>
  );
};

export const ThemedTitle: React.FC<{ text: string; size?: number; accent?: string[]; accentColor?: string }> = ({ text, size, accent, accentColor }) => {
  const t = useT();
  if (t.style === "nuit") return <NightTitle text={text} size={size ? size * 0.84 : 76} accent={accent} />;
  return <CartoonTitleStable text={text} size={size ?? 92} accent={accent} accentColor={accentColor} />;
};

/** Étiquette : pastille blanche cartoon, ou rectangle jaune arrondi la nuit (comme « TOI » / « CYCLISTE »). */
export const Label: React.FC<{ text: string; x: number; y: number; delay?: number; bg?: string; color?: string; size?: number; rotate?: number }> = ({
  text,
  x,
  y,
  delay = 0,
  bg,
  color,
  size = 44,
  rotate,
}) => {
  const t = useT();
  const { sp } = useB();
  if (t.style === "cartoon") return <Chip text={text} x={x} y={y} delay={delay} bg={bg ?? "#fff"} color={color ?? INK} size={size} rotate={rotate ?? 3} />;
  const k = sp(delay, 12, 220);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${lerp(0.6, 1, k)})`,
        opacity: Math.min(1, k * 2),
        background: bg ?? YELLOW,
        color: color ?? "#111",
        borderRadius: 16,
        padding: `${size * 0.16}px ${size * 0.42}px`,
        fontFamily: "Montserrat, Inter, sans-serif",
        fontWeight: 900,
        fontSize: size,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        boxShadow: "0 10px 30px rgba(0,0,0,0.7), 0 0 0 4px rgba(0,0,0,0.25)",
      }}
    >
      {text}
    </div>
  );
};

/** Fond du plan selon le style. */
export const ThemedBg: React.FC<{ color: string; kind?: "rays" | "dots" | "stripes" | "grid" | "plain" }> = ({ color, kind }) => {
  const t = useT();
  if (t.style === "nuit") return <NightBg />;
  return <Bg color={color} kind={kind ?? "plain"} />;
};

/** Conteneur positionné, entrée élastique (cartoon) ou douce (nuit), avec ombre/halo. */
export const Obj: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  delay?: number;
  from?: "scale" | "drop" | "spin" | "left" | "right" | "up";
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ x, y, w, h, delay = 0, from = "scale", children, style }) => {
  const t = useT();
  const { sp } = useB();
  const k = t.style === "cartoon" ? sp(delay, 9, 160) : sp(delay, 16, 120);
  let tr = "";
  if (from === "scale") tr = `scale(${t.style === "nuit" ? lerp(0.75, 1, k) : k})`;
  if (from === "drop") tr = `translateY(${(1 - k) * -900}px)`;
  if (from === "spin") tr = `rotate(${(1 - k) * (t.style === "nuit" ? -90 : -540)}deg) scale(${t.style === "nuit" ? lerp(0.7, 1, k) : k})`;
  if (from === "left") tr = `translateX(${(1 - k) * -1100}px)`;
  if (from === "right") tr = `translateX(${(1 - k) * 1100}px)`;
  if (from === "up") tr = `translateY(${(1 - k) * 1100}px)`;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: tr,
        opacity: t.style === "nuit" ? Math.min(1, k * 1.6) : 1,
        filter: objFilter(t),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Contour SVG selon le style. */
export const useS = () => {
  const t = useT();
  return { stroke: t.ink, strokeWidth: t.style === "cartoon" ? 8 : 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
};

export { C, INK, clamp, lerp, useB };
