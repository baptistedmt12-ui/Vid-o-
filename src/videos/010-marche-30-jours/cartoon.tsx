import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Kit « cartoon » de la vidéo 010 : tout est dessiné en SVG / CSS, aucun visuel extérieur.

export const FPS = 30;
export const sec = (t: number) => Math.round(t * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const INK = "#1E1B2E";
export const C = {
  yellow: "#FFD23F",
  blue: "#3DA5FF",
  sky: "#8FD3FF",
  pink: "#FF6B9A",
  green: "#3DDC97",
  orange: "#FF8C42",
  purple: "#8B5CF6",
  cream: "#FFF4E0",
  red: "#FF4D4D",
  night: "#2B2D6E",
  teal: "#16C2B5",
  skin: "#FFC8A2",
  white: "#FFFFFF",
};
export const TITLE = "Anton, Impact, sans-serif";
export const BODY = "Inter, Arial, sans-serif";

/** Centre de la zone utile (on évite l'interface TikTok à droite et en bas). */
export const CX = 480;
export const CY = 860;

// ---------------------------------------------------------------- Scène & temps

export const Ctx = createContext({ from: 0 });

/** Frame locale de la scène + outils de temps en secondes du rush. */
export const useS = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { from } = useContext(Ctx);
  const at = (t: number) => sec(t) - sec(from);
  const pop = (t: number, damping = 10, stiffness = 170) =>
    spring({ frame: frame - at(t), fps, config: { damping, stiffness } });
  const lin = (t0: number, t1: number, easing = Easing.inOut(Easing.quad)) =>
    interpolate(frame, [at(t0), at(t1)], [0, 1], { ...clamp, easing });
  /** temps écoulé en secondes depuis le début de la scène */
  const time = frame / fps;
  return { f: frame, fps, at, pop, lin, time, from };
};

export type Trans = "circle" | "wipeL" | "wipeR" | "wipeU" | "wipeD" | "diag" | "zoom" | "slideL" | "slideU" | "spin" | "blinds" | "none";
export type Pattern = "rays" | "dots" | "stripes" | "zigzag" | "plain" | "stars" | "checker";

const OVERLAP = 10; // la scène suivante recouvre la précédente pendant sa transition

/** Une scène = un fond coloré + une transition d'entrée + son contenu. */
export const Scene: React.FC<{
  from: number;
  to: number;
  bg: string;
  pattern?: Pattern;
  trans?: Trans;
  sfx?: string | null;
  name: string;
  children: React.ReactNode;
}> = ({ from, to, bg, pattern = "rays", trans = "circle", sfx = "whoosh", name, children }) => {
  const dur = sec(to) - sec(from) + OVERLAP;
  return (
    <Sequence from={sec(from)} durationInFrames={dur} name={name}>
      <Ctx.Provider value={{ from }}>
        <TransWrap trans={trans}>
          <Background color={bg} pattern={pattern} />
          {children}
        </TransWrap>
        {sfx && <Audio src={staticFile(`010-marche-30-jours/assets/sfx/${sfx}.wav`)} volume={0.35} />}
      </Ctx.Provider>
    </Sequence>
  );
};

const TransWrap: React.FC<{ trans: Trans; children: React.ReactNode }> = ({ trans, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  let style: React.CSSProperties = {};
  const q = (1 - p) * 100;
  switch (trans) {
    case "circle":
      style = { clipPath: `circle(${p * 125}% at 45% 46%)` };
      break;
    case "wipeL":
      style = { clipPath: `inset(0 ${q}% 0 0)` };
      break;
    case "wipeR":
      style = { clipPath: `inset(0 0 0 ${q}%)` };
      break;
    case "wipeU":
      style = { clipPath: `inset(${q}% 0 0 0)` };
      break;
    case "wipeD":
      style = { clipPath: `inset(0 0 ${q}% 0)` };
      break;
    case "diag": {
      const x = p * 260 - 80;
      style = { clipPath: `polygon(0% 0%, ${x}% 0%, ${x - 60}% 100%, 0% 100%)` };
      break;
    }
    case "zoom":
      style = { transform: `scale(${0.2 + 0.8 * p})`, opacity: Math.min(1, p * 2), borderRadius: (1 - p) * 300, overflow: "hidden" };
      break;
    case "slideL":
      style = { transform: `translateX(${(1 - p) * 1080}px)` };
      break;
    case "slideU":
      style = { transform: `translateY(${(1 - p) * 1920}px)` };
      break;
    case "spin":
      style = { transform: `rotate(${(1 - p) * -90}deg) scale(${0.3 + 0.7 * p})`, opacity: Math.min(1, p * 2) };
      break;
    case "blinds": {
      const n = 6;
      const pts: string[] = [];
      for (let i = 0; i < n; i++) {
        const y0 = (i * 100) / n;
        const h = (100 / n) * p;
        pts.push(`0% ${y0}%, 100% ${y0}%, 100% ${y0 + h}%, 0% ${y0 + h}%, 0% ${y0}%`);
      }
      style = { clipPath: `polygon(evenodd, ${pts.join(", ")})` };
      break;
    }
    default:
      break;
  }
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s: number) => {
    const v = (n >> s) & 255;
    return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k));
  };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
};

export const Background: React.FC<{ color: string; pattern: Pattern }> = ({ color, pattern }) => {
  const f = useCurrentFrame();
  const light = shade(color, 0.14);
  return (
    <AbsoluteFill style={{ background: color, overflow: "hidden" }}>
      {pattern === "rays" && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`rotate(${f * 0.4} ${CX} ${CY})`}>
            {Array.from({ length: 16 }, (_, i) => {
              const a0 = (i * 2 * Math.PI) / 16;
              const a1 = a0 + Math.PI / 16;
              const R = 2200;
              return (
                <path
                  key={i}
                  d={`M${CX} ${CY} L${CX + R * Math.cos(a0)} ${CY + R * Math.sin(a0)} L${CX + R * Math.cos(a1)} ${CY + R * Math.sin(a1)} Z`}
                  fill={light}
                />
              );
            })}
          </g>
        </svg>
      )}
      {pattern === "dots" && (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(${light} 11px, transparent 12px)`,
            backgroundSize: "70px 70px",
            backgroundPosition: `${f * 1.5}px ${f * 1.5}px`,
          }}
        />
      )}
      {pattern === "stripes" && (
        <AbsoluteFill
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, ${light} 0 40px, transparent 40px 80px)`,
            backgroundPosition: `${f * 2}px 0px`,
          }}
        />
      )}
      {pattern === "checker" && (
        <AbsoluteFill
          style={{
            backgroundImage: `conic-gradient(${light} 25%, transparent 0 50%, ${light} 0 75%, transparent 0)`,
            backgroundSize: "120px 120px",
            backgroundPosition: `0px ${f * 2}px`,
          }}
        />
      )}
      {pattern === "zigzag" && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {Array.from({ length: 14 }, (_, r) => {
            const y = r * 150 + ((f * 1.5) % 150) - 150;
            return <path key={r} d={zig(y)} stroke={light} strokeWidth={18} fill="none" strokeLinejoin="round" />;
          })}
        </svg>
      )}
      {pattern === "stars" && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {Array.from({ length: 40 }, (_, i) => {
            const x = rnd(i * 3.1) * 1080;
            const y = rnd(i * 7.7) * 1920;
            const tw = 0.4 + 0.6 * Math.abs(Math.sin(f / 9 + i));
            return <Star key={i} x={x} y={y} r={6 + rnd(i) * 10} fill={C.yellow} opacity={tw} />;
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

const zig = (y: number) => {
  let d = `M-60 ${y}`;
  for (let x = -60; x < 1140; x += 60) d += ` L${x + 30} ${y + 30} L${x + 60} ${y}`;
  return d;
};

export const rnd = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------- Effets

/** Tremblement « dessin animé » : le trait bouge légèrement toutes les 4 images. */
export const Boil: React.FC<{ children: React.ReactNode; amp?: number; style?: React.CSSProperties }> = ({ children, amp = 1, style }) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 4);
  const r = (rnd(k) - 0.5) * 1.4 * amp;
  const dx = (rnd(k + 9) - 0.5) * 3 * amp;
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px,0) rotate(${r}deg)`, ...style }}>{children}</div>;
};

/** Plein écran SVG 1080×1920. */
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/** Bruitage à la seconde t du rush. */
export const Sfx: React.FC<{ t: number; name: string; vol?: number }> = ({ t, name, vol = 0.55 }) => {
  const { at } = useS();
  return (
    <Sequence from={Math.max(0, at(t))} layout="none">
      <Audio src={staticFile(`010-marche-30-jours/assets/sfx/${name}.wav`)} volume={vol} />
    </Sequence>
  );
};

// ---------------------------------------------------------------- Texte cartoon

/** Texte « autocollant » : contour épais + ombre décalée, lettres qui rebondissent. */
export const Label: React.FC<{
  text: string;
  t: number;
  x?: number;
  y: number;
  size?: number;
  color?: string;
  stroke?: string;
  rotate?: number;
  anim?: "letters" | "slam" | "slide" | "drop" | "stretch";
  align?: "center" | "left";
}> = ({ text, t, x = CX, y, size = 110, color = C.white, stroke = INK, rotate = -3, anim = "letters", align = "center" }) => {
  const { pop, f, at } = useS();
  const sw = Math.max(10, size * 0.14);
  const letters = Array.from(text);
  const whole = pop(t, 9, 190);
  let tr = "";
  let op = 1;
  if (anim === "slam") {
    tr = `scale(${Math.max(0.9, interpolate(whole, [0, 1], [2.6, 1]))})`;
    op = Math.min(1, whole * 3);
  } else if (anim === "slide") {
    tr = `translateX(${(1 - whole) * -700}px) skewX(${(1 - whole) * 25}deg)`;
  } else if (anim === "drop") {
    tr = `translateY(${(1 - whole) * -500}px)`;
  } else if (anim === "stretch") {
    tr = `scaleX(${interpolate(whole, [0, 1], [0.1, 1])}) scaleY(${interpolate(whole, [0, 1], [1.8, 1])})`;
    op = Math.min(1, whole * 2);
  }
  if (f < at(t)) op = 0;
  const wob = Math.sin(f / 7) * 1.2;
  const inner = (s: boolean) =>
    letters.map((ch, i) => {
      const k = anim === "letters" ? pop(t + i * 0.025, 8, 220) : 1;
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            transform: `translateY(${(1 - k) * 80}px) scale(${k})`,
            opacity: Math.min(1, k * 2),
            WebkitTextStroke: s ? `${sw}px ${stroke}` : undefined,
            color: s ? stroke : color,
            whiteSpace: "pre",
          }}
        >
          {ch}
        </span>
      );
    });
  return (
    <div
      style={{
        position: "absolute",
        left: align === "center" ? x - 500 : x,
        top: y,
        width: 1000,
        textAlign: align,
        fontFamily: TITLE,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: 2,
        transform: `rotate(${rotate + wob}deg) ${tr}`,
        transformOrigin: align === "center" ? "50% 50%" : "0% 50%",
        opacity: op,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: "translate(7px, 9px)" }}>{inner(true)}</div>
      <div style={{ position: "absolute", inset: 0 }}>{inner(true)}</div>
      <div style={{ position: "relative" }}>{inner(false)}</div>
    </div>
  );
};

/** Petite étiquette (pastille). */
export const Tag: React.FC<{ text: string; t: number; x: number; y: number; bg?: string; color?: string; size?: number; rotate?: number }> = ({
  text,
  t,
  x,
  y,
  bg = C.white,
  color = INK,
  size = 44,
  rotate = 4,
}) => {
  const { pop, f, at } = useS();
  const k = pop(t, 9, 200);
  if (f < at(t)) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${k})`,
        background: bg,
        color,
        fontFamily: BODY,
        fontWeight: 800,
        fontSize: size,
        padding: "10px 26px",
        borderRadius: 999,
        border: `6px solid ${INK}`,
        boxShadow: `6px 8px 0 ${INK}`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// ---------------------------------------------------------------- Formes de base

export const Star: React.FC<{ x: number; y: number; r: number; fill?: string; opacity?: number; stroke?: boolean; rot?: number }> = ({
  x,
  y,
  r,
  fill = C.yellow,
  opacity = 1,
  stroke = false,
  rot = 0,
}) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2 + (rot * Math.PI) / 180;
    const rr = i % 2 ? r * 0.45 : r;
    return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`;
  }).join(" ");
  return <polygon points={pts} fill={fill} opacity={opacity} stroke={stroke ? INK : "none"} strokeWidth={stroke ? r * 0.18 : 0} strokeLinejoin="round" />;
};

/** Forme « nuage » : cercles fusionnés avec un seul contour. */
export const Blob: React.FC<{ circles: [number, number, number][]; fill: string; sw?: number }> = ({ circles, fill, sw = 10 }) => (
  <g>
    {circles.map(([x, y, r], i) => (
      <circle key={`s${i}`} cx={x} cy={y} r={r} fill={INK} stroke={INK} strokeWidth={sw * 2} />
    ))}
    {circles.map(([x, y, r], i) => (
      <circle key={`f${i}`} cx={x} cy={y} r={r} fill={fill} />
    ))}
  </g>
);

export type Mood = "happy" | "sad" | "sleep" | "wow" | "tired" | "love" | "calm" | "angry" | "determined";

/** Visage cartoon à poser sur n'importe quelle forme. */
export const Face: React.FC<{ x: number; y: number; s?: number; mood?: Mood; blink?: boolean; look?: number }> = ({
  x,
  y,
  s = 1,
  mood = "happy",
  blink = true,
  look = 0,
}) => {
  const f = useCurrentFrame();
  const closed = blink && f % 75 > 70;
  const ex = 22 * s;
  const eyeY = y - 8 * s;
  const eye = (cx: number) => {
    if (mood === "sleep" || mood === "calm")
      return <path d={`M${cx - 11 * s} ${eyeY} Q${cx} ${eyeY + 9 * s} ${cx + 11 * s} ${eyeY}`} stroke={INK} strokeWidth={5 * s} fill="none" strokeLinecap="round" />;
    if (mood === "love")
      return <path d={heartPath(cx, eyeY, 11 * s)} fill={C.red} stroke={INK} strokeWidth={3 * s} />;
    if (closed) return <line x1={cx - 9 * s} y1={eyeY} x2={cx + 9 * s} y2={eyeY} stroke={INK} strokeWidth={5 * s} strokeLinecap="round" />;
    const r = mood === "wow" ? 12 * s : 9 * s;
    return (
      <g>
        <ellipse cx={cx + look * 4 * s} cy={eyeY} rx={r * 0.8} ry={r * 1.15} fill={INK} />
        <circle cx={cx + look * 4 * s + 3 * s} cy={eyeY - 4 * s} r={3 * s} fill="#fff" />
        {mood === "tired" && <line x1={cx - 13 * s} y1={eyeY - 2 * s} x2={cx + 13 * s} y2={eyeY - 2 * s} stroke={INK} strokeWidth={5 * s} strokeLinecap="round" />}
        {mood === "angry" && <line x1={cx - 14 * s} y1={eyeY - 16 * s} x2={cx + 10 * s} y2={eyeY - 9 * s} stroke={INK} strokeWidth={5 * s} transform={cx < x ? "" : `scale(-1,1) translate(${-2 * cx},0)`} strokeLinecap="round" />}
        {mood === "determined" && <line x1={cx - 14 * s} y1={eyeY - 18 * s} x2={cx + 12 * s} y2={eyeY - 12 * s} stroke={INK} strokeWidth={5 * s} transform={cx < x ? "" : `scale(-1,1) translate(${-2 * cx},0)`} strokeLinecap="round" />}
      </g>
    );
  };
  const my = y + 16 * s;
  let mouth: React.ReactNode;
  switch (mood) {
    case "sad":
    case "angry":
      mouth = <path d={`M${x - 14 * s} ${my + 8 * s} Q${x} ${my - 6 * s} ${x + 14 * s} ${my + 8 * s}`} stroke={INK} strokeWidth={5 * s} fill="none" strokeLinecap="round" />;
      break;
    case "tired":
      mouth = <line x1={x - 10 * s} y1={my + 2 * s} x2={x + 10 * s} y2={my + 2 * s} stroke={INK} strokeWidth={5 * s} strokeLinecap="round" />;
      break;
    case "wow":
      mouth = <ellipse cx={x} cy={my + 4 * s} rx={9 * s} ry={12 * s} fill={INK} />;
      break;
    case "sleep":
      mouth = <ellipse cx={x} cy={my + 2 * s} rx={5 * s} ry={5 * s} fill={INK} />;
      break;
    case "calm":
      mouth = <path d={`M${x - 12 * s} ${my} Q${x} ${my + 10 * s} ${x + 12 * s} ${my}`} stroke={INK} strokeWidth={5 * s} fill="none" strokeLinecap="round" />;
      break;
    case "determined":
      mouth = <path d={`M${x - 14 * s} ${my} L${x + 14 * s} ${my} Q${x} ${my + 14 * s} ${x - 14 * s} ${my} Z`} fill={INK} />;
      break;
    default:
      mouth = <path d={`M${x - 18 * s} ${my - 4 * s} Q${x} ${my + 22 * s} ${x + 18 * s} ${my - 4 * s} Z`} fill={INK} />;
  }
  return (
    <g>
      {eye(x - ex)}
      {eye(x + ex)}
      <ellipse cx={x - 38 * s} cy={y + 10 * s} rx={10 * s} ry={6 * s} fill={C.pink} opacity={0.6} />
      <ellipse cx={x + 38 * s} cy={y + 10 * s} rx={10 * s} ry={6 * s} fill={C.pink} opacity={0.6} />
      {mouth}
    </g>
  );
};

export const heartPath = (x: number, y: number, r: number) =>
  `M${x} ${y + r * 0.9} C${x - r * 1.4} ${y - r * 0.1}, ${x - r * 0.9} ${y - r * 1.3}, ${x} ${y - r * 0.45} C${x + r * 0.9} ${y - r * 1.3}, ${x + r * 1.4} ${y - r * 0.1}, ${x} ${y + r * 0.9} Z`;

/** Cœur cartoon centré en (x, y). */
export const Heart: React.FC<{ x: number; y: number; r: number; beat?: number; mood?: Mood; color?: string }> = ({ x, y, r, beat = 1, mood = "happy", color = C.red }) => (
  <g transform={`translate(${x} ${y}) scale(${beat}) translate(${-x} ${-y})`}>
    <path d={heartPath(x, y + 6, r)} fill={INK} transform="translate(8 10)" opacity={0.25} />
    <path d={heartPath(x, y, r)} fill={color} stroke={INK} strokeWidth={r * 0.09} strokeLinejoin="round" />
    <ellipse cx={x - r * 0.55} cy={y - r * 0.55} rx={r * 0.16} ry={r * 0.1} fill="#fff" opacity={0.7} transform={`rotate(-35 ${x - r * 0.55} ${y - r * 0.55})`} />
    <Face x={x} y={y - r * 0.05} s={r / 110} mood={mood} />
  </g>
);

/** Bonhomme cartoon. `walk` = phase de marche (radians) ; null = immobile. */
export const Guy: React.FC<{
  x: number;
  y: number; // position des pieds
  s?: number;
  walk?: number | null;
  mood?: Mood;
  shirt?: string;
  armsUp?: number; // 0..1
  flip?: boolean;
  lean?: number;
}> = ({ x, y, s = 1, walk = null, mood = "happy", shirt = C.orange, armsUp = 0, flip = false, lean = 0 }) => {
  const p = walk ?? 0;
  const moving = walk !== null;
  const A = moving ? 0.55 : 0;
  const bob = moving ? Math.abs(Math.sin(p)) * 8 : 0;
  const leg = (ph: number) => {
    const th = A * Math.sin(ph);
    const kn = moving ? Math.max(0, Math.sin(ph + Math.PI / 2)) * 0.8 : 0;
    const hx = 0;
    const hy = 0;
    const kx = hx + 62 * Math.sin(th);
    const ky = hy + 62 * Math.cos(th);
    const sa = th - kn;
    const fx = kx + 62 * Math.sin(sa);
    const fy = ky + 62 * Math.cos(sa);
    return (
      <g>
        <path d={`M${hx} ${hy} L${kx} ${ky} L${fx} ${fy}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${hx} ${hy} L${kx} ${ky} L${fx} ${fy}`} stroke="#3B4A8C" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={fx + 14} cy={fy + 4} rx={26} ry={14} fill={C.white} stroke={INK} strokeWidth={7} />
      </g>
    );
  };
  const arm = (ph: number, side: number) => {
    const up = armsUp * (2.6 * side);
    const th = -A * 0.9 * Math.sin(ph) + up;
    const ex = 50 * Math.sin(th);
    const ey = 50 * Math.cos(th);
    const hx = ex + 46 * Math.sin(th + (moving ? -0.5 : 0) * side);
    const hy = ey + 46 * Math.cos(th + (moving ? -0.5 : 0) * side);
    return (
      <g>
        <path d={`M0 0 L${ex} ${ey} L${hx} ${hy}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M0 0 L${ex} ${ey} L${hx} ${hy}`} stroke={C.skin} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hx} cy={hy} r={14} fill={C.skin} stroke={INK} strokeWidth={6} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(0 ${-bob}) rotate(${lean})`}>
      <ellipse cx={0} cy={bob + 4} rx={70} ry={14} fill={INK} opacity={0.18} />
      <g transform="translate(-12 -128)">{arm(p + Math.PI, -1)}</g>
      <g transform="translate(-10 -128)">{leg(p + Math.PI)}</g>
      <g transform="translate(10 -128)">{leg(p)}</g>
      <rect x={-46} y={-250} width={92} height={135} rx={40} fill={shirt} stroke={INK} strokeWidth={9} />
      <g transform="translate(12 -225)">{arm(p, 1)}</g>
      <circle cx={0} cy={-312} r={64} fill={C.skin} stroke={INK} strokeWidth={9} />
      <path d="M-62 -330 Q-50 -392 0 -380 Q50 -392 62 -330 Q40 -358 0 -352 Q-40 -358 -62 -330 Z" fill="#5B3A29" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <g transform="translate(-14 -228)">
        {/* bras arrière caché derrière le corps pour la lisibilité */}
      </g>
      <Face x={10} y={-305} s={0.95} mood={mood} />
    </g>
  );
};

/** Grande croix rouge « tampon ». */
export const BigX: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => (
  <g transform={`translate(${x} ${y}) scale(${interpolate(k, [0, 1], [2, 1])}) rotate(${(1 - k) * 40})`} opacity={Math.min(1, k * 3)}>
    {[45, -45].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <rect x={-r} y={-r * 0.16} width={2 * r} height={r * 0.32} rx={r * 0.16} fill={C.red} stroke={INK} strokeWidth={10} />
      </g>
    ))}
  </g>
);

/** Coche verte. */
export const Check: React.FC<{ x: number; y: number; r: number; k: number; color?: string }> = ({ x, y, r, k, color = C.green }) => {
  const len = 3 * r;
  return (
    <g>
      <path d={`M${x - r} ${y} L${x - r * 0.3} ${y + r * 0.7} L${x + r} ${y - r * 0.8}`} stroke={INK} strokeWidth={r * 0.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} />
      <path d={`M${x - r} ${y} L${x - r * 0.3} ${y + r * 0.7} L${x + r} ${y - r * 0.8}`} stroke={color} strokeWidth={r * 0.3} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} />
    </g>
  );
};

/** Traits de vitesse / éclats autour d'un point. */
export const Burst: React.FC<{ x: number; y: number; r0: number; r1: number; k: number; n?: number; color?: string; sw?: number }> = ({
  x,
  y,
  r0,
  r1,
  k,
  n = 10,
  color = INK,
  sw = 10,
}) => {
  if (k <= 0 || k >= 1) return null;
  const a = interpolate(k, [0, 0.5, 1], [0, 1, 0]);
  return (
    <g opacity={a}>
      {Array.from({ length: n }, (_, i) => {
        const ang = (i * 2 * Math.PI) / n;
        const ra = r0 + (r1 - r0) * k * 0.6;
        const rb = r0 + (r1 - r0) * Math.min(1, k * 1.3);
        return <line key={i} x1={x + ra * Math.cos(ang)} y1={y + ra * Math.sin(ang)} x2={x + rb * Math.cos(ang)} y2={y + rb * Math.sin(ang)} stroke={color} strokeWidth={sw} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Confettis qui tombent. */
export const Confetti: React.FC<{ t: number; n?: number }> = ({ t, n = 60 }) => {
  const { f, at, fps } = useS();
  const e = (f - at(t)) / fps;
  if (e < 0) return null;
  const cols = [C.yellow, C.pink, C.blue, C.green, C.orange, C.purple, C.white];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const vx = (rnd(i) - 0.5) * 1400;
        const vy = -900 - rnd(i + 3) * 900;
        const x = CX + vx * e;
        const y = 1000 + vy * e + 1600 * e * e;
        const rot = e * 720 * (rnd(i + 5) - 0.5);
        return <rect key={i} x={x} y={y} width={22} height={34} fill={cols[i % cols.length]} stroke={INK} strokeWidth={4} transform={`rotate(${rot} ${x} ${y})`} />;
      })}
    </g>
  );
};

/** Chronomètre cartoon. */
export const Stopwatch: React.FC<{ x: number; y: number; r: number; prog: number; label?: string; color?: string; face?: Mood | null }> = ({
  x,
  y,
  r,
  prog,
  label,
  color = C.green,
  face = null,
}) => {
  const a = prog * 2 * Math.PI;
  const large = prog > 0.5 ? 1 : 0;
  const ri = r * 0.82;
  const ex = x + ri * Math.sin(a);
  const ey = y - ri * Math.cos(a);
  return (
    <g>
      <rect x={x - r * 0.18} y={y - r * 1.32} width={r * 0.36} height={r * 0.28} rx={10} fill={C.red} stroke={INK} strokeWidth={9} />
      <rect x={x - r * 0.08} y={y - r * 1.1} width={r * 0.16} height={r * 0.16} fill={INK} />
      <g transform={`rotate(40 ${x} ${y})`}>
        <rect x={x - r * 0.1} y={y - r * 1.2} width={r * 0.2} height={r * 0.2} rx={6} fill={C.red} stroke={INK} strokeWidth={7} />
      </g>
      <circle cx={x + 12} cy={y + 16} r={r} fill={INK} opacity={0.25} />
      <circle cx={x} cy={y} r={r} fill={C.white} stroke={INK} strokeWidth={14} />
      {prog > 0.001 && (
        <path
          d={prog >= 0.999 ? `M${x} ${y - ri} A${ri} ${ri} 0 1 1 ${x - 0.01} ${y - ri} Z` : `M${x} ${y} L${x} ${y - ri} A${ri} ${ri} 0 ${large} 1 ${ex} ${ey} Z`}
          fill={color}
          opacity={0.9}
        />
      )}
      {Array.from({ length: 12 }, (_, i) => {
        const b = (i * Math.PI) / 6;
        return <line key={i} x1={x + r * 0.86 * Math.sin(b)} y1={y - r * 0.86 * Math.cos(b)} x2={x + r * 0.74 * Math.sin(b)} y2={y - r * 0.74 * Math.cos(b)} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
      })}
      <line x1={x} y1={y} x2={x + r * 0.7 * Math.sin(a)} y2={y - r * 0.7 * Math.cos(a)} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <circle cx={x} cy={y} r={14} fill={INK} />
      {face && <Face x={x} y={y + r * 0.35} s={r / 200} mood={face} />}
      {label && (
        <text x={x} y={y + r * 0.62} textAnchor="middle" fontFamily={TITLE} fontSize={r * 0.42} fill={INK}>
          {label}
        </text>
      )}
    </g>
  );
};

/** Jauge en demi-cercle (aiguille de -90° à +90°). */
export const Gauge: React.FC<{ x: number; y: number; r: number; v: number; colors?: string[]; face?: boolean }> = ({ x, y, r, v, colors = [C.green, C.yellow, C.orange, C.red], face = false }) => {
  const n = colors.length;
  const a = -Math.PI / 2 + v * Math.PI;
  return (
    <g>
      <path d={`M${x - r - 20} ${y + 20} A${r + 20} ${r + 20} 0 0 1 ${x + r + 20} ${y + 20} Z`} fill={INK} opacity={0.25} transform="translate(10 12)" />
      <path d={`M${x - r - 20} ${y + 20} A${r + 20} ${r + 20} 0 0 1 ${x + r + 20} ${y + 20} Z`} fill={C.white} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      {colors.map((c, i) => {
        const a0 = Math.PI + (i * Math.PI) / n;
        const a1 = Math.PI + ((i + 1) * Math.PI) / n;
        const ro = r - 10;
        const rin = r * 0.55;
        return (
          <path
            key={i}
            d={`M${x + ro * Math.cos(a0)} ${y + ro * Math.sin(a0)} A${ro} ${ro} 0 0 1 ${x + ro * Math.cos(a1)} ${y + ro * Math.sin(a1)} L${x + rin * Math.cos(a1)} ${y + rin * Math.sin(a1)} A${rin} ${rin} 0 0 0 ${x + rin * Math.cos(a0)} ${y + rin * Math.sin(a0)} Z`}
            fill={c}
            stroke={INK}
            strokeWidth={6}
          />
        );
      })}
      <g transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`}>
        <path d={`M${x - 16} ${y} L${x} ${y - r * 0.85} L${x + 16} ${y} Z`} fill={INK} />
      </g>
      <circle cx={x} cy={y} r={24} fill={INK} />
      {face && null}
    </g>
  );
};

/** Batterie. */
export const Battery: React.FC<{ x: number; y: number; w: number; level: number; mood?: Mood }> = ({ x, y, w, level, mood }) => {
  const h = w * 0.5;
  const col = level < 0.25 ? C.red : level < 0.55 ? C.yellow : C.green;
  return (
    <g>
      <rect x={x - w / 2 + 12} y={y - h / 2 + 14} width={w} height={h} rx={28} fill={INK} opacity={0.25} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={28} fill={C.white} stroke={INK} strokeWidth={12} />
      <rect x={x + w / 2 + 2} y={y - h * 0.2} width={w * 0.07} height={h * 0.4} rx={8} fill={INK} />
      <rect x={x - w / 2 + 18} y={y - h / 2 + 18} width={Math.max(0, (w - 36) * level)} height={h - 36} rx={14} fill={col} />
      {mood && <Face x={x} y={y + 4} s={w / 420} mood={mood} />}
    </g>
  );
};

/** Calendrier (page). */
export const CalPage: React.FC<{ x: number; y: number; w: number; num: string; top?: string; color?: string; rot?: number }> = ({
  x,
  y,
  w,
  num,
  top = "JOUR",
  color = C.red,
  rot = 0,
}) => {
  const h = w * 1.05;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <rect x={x - w / 2 + 12} y={y - h / 2 + 14} width={w} height={h} rx={30} fill={INK} opacity={0.25} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={30} fill={C.white} stroke={INK} strokeWidth={12} />
      <path d={`M${x - w / 2} ${y - h / 2 + 30} Q${x - w / 2} ${y - h / 2} ${x - w / 2 + 30} ${y - h / 2} L${x + w / 2 - 30} ${y - h / 2} Q${x + w / 2} ${y - h / 2} ${x + w / 2} ${y - h / 2 + 30} L${x + w / 2} ${y - h / 2 + w * 0.28} L${x - w / 2} ${y - h / 2 + w * 0.28} Z`} fill={color} stroke={INK} strokeWidth={12} />
      {[-0.25, 0.25].map((d) => (
        <rect key={d} x={x + d * w - 12} y={y - h / 2 - 30} width={24} height={60} rx={12} fill={C.white} stroke={INK} strokeWidth={8} />
      ))}
      <text x={x} y={y - h / 2 + w * 0.21} textAnchor="middle" fontFamily={TITLE} fontSize={w * 0.16} fill={C.white} letterSpacing={4}>
        {top}
      </text>
      <text x={x} y={y + h * 0.3} textAnchor="middle" fontFamily={TITLE} fontSize={w * 0.5} fill={INK}>
        {num}
      </text>
    </g>
  );
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = Easing.out(Easing.cubic);
export { interpolate, Easing };

/** Version SVG de Boil (à utiliser à l'intérieur d'un <svg>). */
export const BoilG: React.FC<{ children: React.ReactNode; amp?: number }> = ({ children, amp = 1 }) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 4);
  const r = (rnd(k) - 0.5) * 1.4 * amp;
  const dx = (rnd(k + 9) - 0.5) * 3 * amp;
  return <g transform={`translate(${dx} 0) rotate(${r} ${CX} ${CY})`}>{children}</g>;
};
