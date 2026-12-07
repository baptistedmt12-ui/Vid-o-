import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// Boîte à outils « cartoon » de la vidéo 010 : contours épais, couleurs franches,
// ressorts rebondissants, ombres pleines décalées.

export const FPS = 30;
export const INK = "#1E1B2E";
export const CREAM = "#FFF4DC";
export const C = {
  yellow: "#FFD23F",
  orange: "#FF9F1C",
  red: "#FF5A5F",
  pink: "#FF7EB6",
  purple: "#8E6CEF",
  blue: "#3A86FF",
  sky: "#5CC8FF",
  green: "#2EC4B6",
  lime: "#8AC926",
  white: "#FFFFFF",
};
export const TITLE_FONT = "'Luckiest Guy', Impact, sans-serif";
export const ROUND_FONT = "Fredoka, Inter, sans-serif";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Centre horizontal de la zone sûre TikTok (x 80 → 900). */
export const CX = 490;

export const BeatCtx = createContext({ start: 0, dur: 45 });

/** Horloge locale d'un plan : frame locale, ressorts et interpolations. */
export const useB = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { start, dur } = useContext(BeatCtx);
  const sp = (delay = 0, damping = 10, stiffness = 170, mass = 1) =>
    spring({ frame: f - delay, fps, config: { damping, stiffness, mass } });
  const lin = (a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
    interpolate(f, [a, b], [0, 1], { ...clamp, easing });
  return { f, fps, dur, start, t: start + f / fps, sp, lin };
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------- fonds

export type BgKind = "rays" | "dots" | "stripes" | "grid" | "plain";

export const Bg: React.FC<{ color: string; kind?: BgKind; alt?: string }> = ({ color, kind = "rays", alt }) => {
  const { f } = useB();
  const light = alt ?? "rgba(255,255,255,0.16)";
  let pattern: React.CSSProperties = {};
  if (kind === "rays")
    pattern = {
      background: `repeating-conic-gradient(from ${f * 0.6}deg at 50% 48%, ${light} 0deg 9deg, transparent 9deg 18deg)`,
    };
  if (kind === "dots")
    pattern = {
      backgroundImage: `radial-gradient(${light} 9px, transparent 10px)`,
      backgroundSize: "56px 56px",
      backgroundPosition: `${f * 1.2}px ${f * 1.2}px`,
    };
  if (kind === "stripes")
    pattern = {
      background: `repeating-linear-gradient(135deg, ${light} 0 34px, transparent 34px 68px)`,
      backgroundPosition: `${f * 2}px 0`,
    };
  if (kind === "grid")
    pattern = {
      backgroundImage: `linear-gradient(${light} 4px, transparent 4px), linear-gradient(90deg, ${light} 4px, transparent 4px)`,
      backgroundSize: "90px 90px",
      backgroundPosition: `0 ${f * 1.5}px`,
    };
  return (
    <AbsoluteFill style={{ background: color }}>
      <AbsoluteFill style={pattern} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, transparent 55%, rgba(30,27,46,0.28) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- textes

/** Titre cartoon : lettres qui rebondissent une à une, contour encre + ombre pleine. */
export const Title: React.FC<{
  text: string;
  top?: number;
  size?: number;
  color?: string;
  delay?: number;
  rotate?: number;
  left?: number;
  width?: number;
  accent?: string[];
  accentColor?: string;
}> = ({ text, top = 300, size = 92, color = "#fff", delay = 0, rotate = -2, left = 80, width = 820, accent = [], accentColor = C.yellow }) => {
  const { f, sp } = useB();
  let i = 0;
  const words = text.split(" ");
  const step = Math.min(1.1, 11 / Math.max(1, text.replace(/ /g, "").length));
  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        width,
        textAlign: "center",
        transform: `rotate(${rotate + Math.sin(f / 9) * 0.8}deg)`,
        fontFamily: TITLE_FONT,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: "0.02em",
      }}
    >
      {words.map((w, wi) => {
        const isAccent = accent.includes(w);
        return (
          <span key={wi} style={{ display: "inline-block", whiteSpace: "nowrap", margin: `0 ${size * 0.14}px` }}>
            {[...w].map((ch, ci) => {
              const k = sp(delay + i++ * step, 9, 220);
              return (
                <span
                  key={ci}
                  style={{
                    display: "inline-block",
                    color: isAccent ? accentColor : color,
                    WebkitTextStroke: `${size * 0.1}px ${INK}`,
                    paintOrder: "stroke fill",
                    textShadow: `0 ${size * 0.09}px 0 ${INK}`,
                    transform: `translateY(${(1 - k) * 50}px) scale(${k}) rotate(${(1 - k) * -25 + Math.sin(f / 7 + i) * 1.2}deg)`,
                    opacity: k > 0.02 ? 1 : 0,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        );
      })}
    </div>
  );
};

/** Petite étiquette arrondie (blanche, contour encre). */
export const Chip: React.FC<{
  text: string;
  x: number;
  y: number;
  delay?: number;
  bg?: string;
  color?: string;
  size?: number;
  rotate?: number;
  anchor?: "left" | "center";
}> = ({ text, x, y, delay = 0, bg = "#fff", color = INK, size = 44, rotate = 3, anchor = "center" }) => {
  const { sp } = useB();
  const k = sp(delay, 8, 200);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${anchor === "center" ? "-50%" : "0"}, -50%) rotate(${rotate}deg) scale(${k})`,
        background: bg,
        color,
        border: `6px solid ${INK}`,
        borderRadius: 999,
        padding: `${size * 0.18}px ${size * 0.55}px`,
        fontFamily: ROUND_FONT,
        fontWeight: 700,
        fontSize: size,
        whiteSpace: "nowrap",
        boxShadow: `0 8px 0 ${INK}`,
      }}
    >
      {text}
    </div>
  );
};

// ---------------------------------------------------------------- objets

/** Conteneur positionné avec entrée « pop » élastique et ombre pleine. */
export const Pop: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  delay?: number;
  children: React.ReactNode;
  from?: "scale" | "drop" | "spin" | "left" | "right" | "up";
  shadow?: boolean;
  style?: React.CSSProperties;
}> = ({ x, y, w, h, delay = 0, children, from = "scale", shadow = true, style }) => {
  const { sp } = useB();
  const k = sp(delay, 9, 160);
  let tr = "";
  if (from === "scale") tr = `scale(${k})`;
  if (from === "drop") tr = `translateY(${(1 - k) * -900}px) scaleY(${1 + (1 - k) * 0.3})`;
  if (from === "spin") tr = `rotate(${(1 - k) * -540}deg) scale(${k})`;
  if (from === "left") tr = `translateX(${(1 - k) * -1100}px) rotate(${(1 - k) * -20}deg)`;
  if (from === "right") tr = `translateX(${(1 - k) * 1100}px) rotate(${(1 - k) * 20}deg)`;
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
        filter: shadow ? `drop-shadow(0 12px 0 ${INK})` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const S = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Yeux cartoon (pupilles mobiles, clignement). */
export const Eyes: React.FC<{ x: number; y: number; r?: number; gap?: number; look?: [number, number]; mood?: "happy" | "scared" | "neutral" | "sad"; blink?: number }> = ({
  x,
  y,
  r = 22,
  gap = 52,
  look = [0, 0],
  mood = "neutral",
  blink = 0,
}) => {
  const big = mood === "scared" ? 1.25 : 1;
  const ey = (1 - blink) * r * big;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={x + (s * gap) / 2} cy={y} rx={r * big} ry={Math.max(2, ey)} fill="#fff" {...S} strokeWidth={6} />
          {blink < 0.7 && <circle cx={x + (s * gap) / 2 + look[0] * r * 0.45} cy={y + look[1] * r * 0.45} r={r * (mood === "scared" ? 0.32 : 0.48)} fill={INK} />}
          {mood === "sad" && <path d={`M${x + (s * gap) / 2 - r} ${y - r * 1.25 - s * 6} L${x + (s * gap) / 2 + r} ${y - r * 1.25 + s * 6}`} {...S} strokeWidth={6} />}
        </g>
      ))}
    </g>
  );
};

/** Voiture vue de profil (regarde vers la droite), avec yeux dans le pare-brise. */
export const CarSide: React.FC<{
  color?: string;
  wheel?: number;
  mood?: "happy" | "scared" | "neutral" | "sad";
  look?: [number, number];
  blink?: number;
  squash?: number;
  blinker?: boolean;
  eyes?: boolean;
  ink?: string;
}> = ({ color = C.red, wheel = 0, mood = "happy", look = [0.4, 0], blink = 0, squash = 0, blinker = false, eyes = true }) => (
  <svg viewBox="-20 -20 360 210" width="100%" height="100%" style={{ overflow: "visible" }}>
    <g transform={`translate(160 170) scale(${1 + squash * 0.12} ${1 - squash * 0.12}) translate(-160 -170)`}>
      <path d="M20 120 Q18 80 60 76 L95 74 Q120 22 175 20 L215 20 Q250 22 270 70 L300 76 Q325 82 322 118 L320 140 L22 140 Z" fill={color} {...S} />
      <path d="M112 74 Q130 36 172 34 L186 34 L186 74 Z" fill="#CFEFFF" {...S} strokeWidth={6} />
      <path d="M200 34 L214 34 Q244 36 258 74 L200 74 Z" fill="#CFEFFF" {...S} strokeWidth={6} />
      {eyes && <Eyes x={230} y={54} r={13} gap={30} look={look} mood={mood} blink={blink} />}
      <rect x="300" y="88" width="20" height="16" rx="6" fill={C.yellow} {...S} strokeWidth={5} />
      <rect x="20" y="88" width="16" height="16" rx="5" fill={blinker ? C.orange : "#C0392B"} {...S} strokeWidth={5} />
      <path d="M140 92 L176 92" {...S} strokeWidth={6} />
      {eyes && <path d={mood === "scared" ? "M262 112 Q275 104 288 112" : mood === "sad" ? "M262 116 Q275 106 288 116" : "M260 108 Q275 122 290 108"} fill="none" {...S} strokeWidth={6} />}
    </g>
    {[80, 260].map((wx) => (
      <g key={wx} transform={`translate(${wx} 142) rotate(${wheel})`}>
        <circle r="34" fill={INK} />
        <circle r="16" fill="#D9D9E3" stroke={INK} strokeWidth={5} />
        <path d="M0 -16 L0 16 M-16 0 L16 0" stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </svg>
);

/** Voiture vue de dessus, centrée sur (0,0), avant vers le haut. L=220, l=110. */
export const CarTop: React.FC<{
  color: string;
  steer?: number;
  blink?: boolean;
  glow?: string;
  eyes?: boolean;
}> = ({ color, steer = 0, blink = false, glow, eyes = false }) => (
  <g>
    {glow && <rect x={-70} y={-125} width={140} height={250} rx={42} fill="none" stroke={glow} strokeWidth={14} opacity={0.9} />}
    {[
      [-58, -70, steer],
      [58, -70, steer],
      [-58, 70, 0],
      [58, 70, 0],
    ].map(([wx, wy, a], i) => (
      <rect key={i} x={-11} y={-22} width={22} height={44} rx={7} fill={INK} transform={`translate(${wx} ${wy}) rotate(${a})`} />
    ))}
    <rect x={-55} y={-110} width={110} height={220} rx={34} fill={color} {...S} strokeWidth={7} />
    <path d="M-42 -52 Q0 -70 42 -52 L38 -20 Q0 -30 -38 -20 Z" fill="#CFEFFF" {...S} strokeWidth={5} />
    <path d="M-38 58 Q0 50 38 58 L42 84 Q0 96 -42 84 Z" fill="#CFEFFF" {...S} strokeWidth={5} />
    <rect x={-36} y={-16} width={72} height={70} rx={14} fill="rgba(255,255,255,0.22)" />
    <rect x={-46} y={-108} width={22} height={12} rx={5} fill={C.yellow} stroke={INK} strokeWidth={4} />
    <rect x={24} y={-108} width={22} height={12} rx={5} fill={C.yellow} stroke={INK} strokeWidth={4} />
    <rect x={-46} y={96} width={22} height={12} rx={5} fill="#C0392B" stroke={INK} strokeWidth={4} />
    <rect x={24} y={96} width={22} height={12} rx={5} fill={blink ? C.orange : "#C0392B"} stroke={INK} strokeWidth={4} />
    {blink && (
      <g>
        <rect x={40} y={-110} width={14} height={14} rx={4} fill={C.orange} />
        <circle cx={48} cy={104} r={30} fill={C.orange} opacity={0.45} />
        <circle cx={48} cy={-104} r={26} fill={C.orange} opacity={0.4} />
      </g>
    )}
    {eyes && <Eyes x={0} y={-44} r={12} gap={36} look={[0, -0.6]} mood="happy" />}
  </g>
);

/** Volant cartoon. */
export const SteeringWheel: React.FC<{ angle: number; color?: string }> = ({ angle, color = C.red }) => (
  <svg viewBox="-170 -170 340 340" width="100%" height="100%" style={{ overflow: "visible" }}>
    <g transform={`rotate(${angle})`}>
      <circle r="140" fill="none" stroke={INK} strokeWidth={52} />
      <circle r="140" fill="none" stroke="#3B3753" strokeWidth={34} />
      <path d="M-128 -8 L-40 -8 L-30 60 L30 60 L40 -8 L128 -8" fill="none" stroke={INK} strokeWidth={34} strokeLinejoin="round" />
      <path d="M0 40 L0 130" stroke={INK} strokeWidth={30} />
      <circle r="52" fill={color} {...S} strokeWidth={8} />
      <circle r="18" fill="#fff" {...S} strokeWidth={6} />
      <rect x={-10} y={-160} width={20} height={36} rx={6} fill={C.yellow} {...S} strokeWidth={5} />
    </g>
  </svg>
);

/** Flèche courbe autour d'un cercle (rotation). */
export const ArcArrow: React.FC<{ r: number; from: number; to: number; color?: string; width?: number }> = ({ r, from, to, color = "#fff", width = 18 }) => {
  const pt = (a: number) => [Math.cos(((a - 90) * Math.PI) / 180) * r, Math.sin(((a - 90) * Math.PI) / 180) * r];
  const [x0, y0] = pt(from);
  const [x1, y1] = pt(to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  const sweep = to > from ? 1 : 0;
  const dir = to > from ? 1 : -1;
  const [hx, hy] = pt(to + dir * 14);
  const nx = (hx - x1) * 1, ny = (hy - y1) * 1;
  const px = -ny * 0.9, py = nx * 0.9;
  return (
    <g>
      <path d={`M${x0} ${y0} A${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`} fill="none" stroke={INK} strokeWidth={width + 14} strokeLinecap="round" />
      <path d={`M${x0} ${y0} A${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={`M${x1 + nx * 1.6} ${y1 + ny * 1.6} L${x1 + px} ${y1 + py} L${x1 - px} ${y1 - py} Z`} fill={color} {...S} strokeWidth={7} />
    </g>
  );
};

/** Étincelles (petites étoiles) autour d'un point. */
export const Sparkles: React.FC<{ x: number; y: number; r?: number; n?: number; delay?: number; color?: string }> = ({ x, y, r = 220, n = 8, delay = 0, color = "#fff" }) => {
  const { f } = useB();
  const l = f - delay;
  if (l < 0) return null;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const d = r * (0.7 + 0.3 * ((i * 37) % 10) / 10) * Math.min(1, l / 10);
        const s = Math.max(0, Math.sin(Math.min(Math.PI, (l + i * 2) / 8))) * (14 + (i % 3) * 8);
        const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
        return (
          <path
            key={i}
            d={`M${cx} ${cy - s * 2} Q${cx} ${cy} ${cx + s * 2} ${cy} Q${cx} ${cy} ${cx} ${cy + s * 2} Q${cx} ${cy} ${cx - s * 2} ${cy} Q${cx} ${cy} ${cx} ${cy - s * 2} Z`}
            fill={i % 2 ? color : C.yellow}
            stroke={INK}
            strokeWidth={4}
          />
        );
      })}
    </svg>
  );
};

/** Lignes de vitesse horizontales. */
export const SpeedLines: React.FC<{ y: number; h?: number; dir?: 1 | -1; color?: string }> = ({ y, h = 300, dir = -1, color = "rgba(255,255,255,0.8)" }) => {
  const { f } = useB();
  return (
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
      {Array.from({ length: 7 }).map((_, i) => {
        const yy = y + (i / 6) * h;
        const len = 120 + ((i * 53) % 90);
        const x = ((f * 40 * -dir + i * 230) % 1400 + 1400) % 1400 - 200;
        return <line key={i} x1={x} y1={yy} x2={x + len} y2={yy} stroke={color} strokeWidth={10} strokeLinecap="round" />;
      })}
    </svg>
  );
};

export const Shake: React.FC<{ at: number; amp?: number; len?: number; children: React.ReactNode }> = ({ at, amp = 22, len = 10, children }) => {
  const { f } = useB();
  const l = f - at;
  const k = l >= 0 && l < len ? (1 - l / len) * amp : 0;
  return <AbsoluteFill style={{ transform: `translate(${Math.sin(l * 2.7) * k}px, ${Math.cos(l * 3.3) * k}px)` }}>{children}</AbsoluteFill>;
};

export const ease = Easing;
export { interpolate };
