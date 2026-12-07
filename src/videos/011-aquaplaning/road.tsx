import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { CarSide, CarTop, Eyes } from "../010-voix-off-cartoon/cartoon";
import { C, INK, Label, Rain, YELLOW, clamp, lerp, useB, useT } from "./kit";

/*
 * Scènes de route. Un même « état » (position de la voiture, cap, flaques, camion…)
 * est dessiné de deux façons : en cartoon (vue de dessus ou de profil, à plat)
 * et en « nuit » (route en 3D CSS, voiture jaune en volumes, comme la référence).
 */

export type RoadVariant =
  | "nobey"
  | "highway"
  | "drift"
  | "truck"
  | "puddle"
  | "slide"
  | "spin"
  | "deviate"
  | "slowdown"
  | "rainhighway"
  | "avoid"
  | "question";

type Obj = { x: number; y: number };
type State = {
  carX: number;
  yaw: number;
  lift: number;
  dist: number;
  spray: number;
  truck?: Obj;
  puddles: (Obj & { w: number; l: number })[];
  skid?: boolean;
  others?: Obj[];
  path?: boolean;
};

const e = (f: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });

const stateAt = (v: RoadVariant, f: number): State => {
  const base: State = { carX: 170, yaw: 0, lift: 0, dist: f * 45, spray: 0, puddles: [] };
  switch (v) {
    case "nobey":
      return { ...base, carX: 170 + Math.sin(f / 6) * 45, yaw: Math.sin(f / 5) * 16, spray: 1, puddles: [{ x: 170, y: 0, w: 260, l: 900 }] };
    case "highway":
      return { ...base, dist: f * 60, others: [{ x: 0, y: -620 + f * 6 }, { x: -170, y: -1100 + f * 14 }] };
    case "drift":
      return { ...base, carX: 170 - f * 2, yaw: -12 - Math.sin(f / 6) * 9, spray: 1, puddles: [{ x: 120, y: 0, w: 300, l: 900 }] };
    case "truck":
      return { ...base, carX: 0, truck: { x: 170, y: -260 + f * 9 } };
    case "puddle":
      return { ...base, carX: 0, puddles: [{ x: 0, y: -1100 + f * 22, w: 260, l: 420 }] };
    case "slide":
      return { ...base, carX: 0, lift: 10 + Math.sin(f / 3) * 4, yaw: Math.sin(f / 7) * 5, spray: 1, puddles: [{ x: 0, y: 0, w: 300, l: 900 }] };
    case "spin": {
      const k = e(f, 4, 40, Easing.out(Easing.cubic));
      return { ...base, carX: lerp(0, 90, k), yaw: lerp(0, 78, k), dist: 1200 * Math.min(1, f / 45) - (f > 45 ? 0 : 0), spray: 0.4, skid: true };
    }
    case "deviate": {
      const k = e(f, 6, 30);
      return { ...base, carX: lerp(0, 26, k), yaw: lerp(0, 7, k), spray: 0.6, path: true };
    }
    case "slowdown": {
      const v0 = 50, v1 = 8;
      const dist = v0 * f - ((v0 - v1) / 2) * Math.min(f, 45) ** 2 / 45;
      return { ...base, carX: 170, dist, spray: Math.max(0, 1 - f / 30), puddles: [{ x: 170, y: -dist + 700 + 300, w: 260, l: 700 }] };
    }
    case "rainhighway":
      return { ...base, dist: f * 30, others: [{ x: 0, y: -700 + f * 4 }] };
    case "avoid": {
      const k = e(f, 4, 26);
      return { ...base, carX: lerp(0, 170, k), yaw: Math.sin(k * Math.PI) * 14, puddles: [{ x: 0, y: -700 + f * 30, w: 220, l: 300 }] };
    }
    case "question":
      return { ...base, carX: 170 };
  }
};

// =============================================================== 3D (nuit)

type Cam = { tilt: number; yaw: number; z: number; x?: number; y?: number; sy?: number };
const CAMS: Record<RoadVariant, [Cam, Cam]> = {
  nobey: [{ tilt: 58, yaw: -32, z: 1.05 }, { tilt: 60, yaw: -24, z: 1.15 }],
  highway: [{ tilt: 62, yaw: 0, z: 0.7, y: -200 }, { tilt: 66, yaw: -8, z: 0.78, y: -200 }],
  drift: [{ tilt: 56, yaw: 28, z: 1.1 }, { tilt: 58, yaw: 18, z: 1.2 }],
  truck: [{ tilt: 60, yaw: -38, z: 0.82, x: 80 }, { tilt: 62, yaw: -30, z: 0.9, x: 80 }],
  puddle: [{ tilt: 62, yaw: -18, z: 0.82, y: -250 }, { tilt: 64, yaw: -24, z: 0.9, y: -200 }],
  slide: [{ tilt: 74, yaw: -78, z: 1.6, sy: 1080 }, { tilt: 76, yaw: -86, z: 1.75, sy: 1080 }],
  spin: [{ tilt: 48, yaw: 0, z: 1.0, y: -100 }, { tilt: 52, yaw: 8, z: 1.05, y: -100 }],
  deviate: [{ tilt: 58, yaw: -36, z: 1.0, y: -150 }, { tilt: 60, yaw: -30, z: 1.08, y: -150 }],
  slowdown: [{ tilt: 70, yaw: 14, z: 1.25 }, { tilt: 68, yaw: 4, z: 1.15 }],
  rainhighway: [{ tilt: 66, yaw: -30, z: 0.78, y: -150 }, { tilt: 64, yaw: -36, z: 0.85, y: -150 }],
  avoid: [{ tilt: 60, yaw: -24, z: 0.82, y: -200 }, { tilt: 62, yaw: -30, z: 0.88, y: -200 }],
  question: [{ tilt: 60, yaw: -38, z: 1.0, x: 170 }, { tilt: 61, yaw: -33, z: 1.08, x: 170 }],
};

const P3: React.CSSProperties = { position: "absolute", transformStyle: "preserve-3d" };

/** Pavé 3D posé au sol (x, y = centre ; z = altitude de la base). */
const Box: React.FC<{ w: number; l: number; h: number; z?: number; x?: number; y?: number; top: string; side: string; front: string; back: string; edge?: string; children?: React.ReactNode }> = ({
  w,
  l,
  h,
  z = 0,
  x = 0,
  y = 0,
  top,
  side,
  front,
  back,
  edge = "rgba(0,0,0,0.55)",
  children,
}) => {
  const face = (extra: React.CSSProperties): React.CSSProperties => ({ position: "absolute", border: `2px solid ${edge}`, boxSizing: "border-box", backfaceVisibility: "visible", ...extra });
  return (
    <div style={{ ...P3, left: x - w / 2, top: y - l / 2, width: w, height: l, transform: `translateZ(${z}px)` }}>
      {/* avant (y = 0, vers -y) */}
      <div style={face({ left: 0, top: 0, width: w, height: h, background: front, transformOrigin: "50% 0", transform: "rotateX(-90deg)" })} />
      <div style={face({ left: 0, top: l, width: w, height: h, background: back, transformOrigin: "50% 0", transform: "rotateX(-90deg)" })} />
      <div style={face({ left: 0, top: 0, width: h, height: l, background: side, transformOrigin: "0 50%", transform: "rotateY(90deg)" })} />
      <div style={face({ left: w, top: 0, width: h, height: l, background: side, transformOrigin: "0 50%", transform: "rotateY(90deg)" })} />
      <div style={face({ left: 0, top: 0, width: w, height: l, background: top, transform: `translateZ(${h}px)` })}>{children}</div>
    </div>
  );
};

/** Voiture jaune « low poly » (avant vers -y). */
export const Car3D: React.FC<{ color?: "yellow" | "grey" | "red" | "blue"; lights?: boolean }> = ({ color = "yellow", lights = true }) => {
  const pal = {
    yellow: ["#FFD966", "#E0A800", "#F5BE1B", "#C99300", "#FFE59A"],
    grey: ["#9AA0AE", "#5E6370", "#7D8290", "#535865", "#B7BCC8"],
    red: ["#FF7B6E", "#C0392B", "#E2574A", "#A93226", "#FF9D93"],
    blue: ["#7DB4FF", "#2F6FD1", "#4F8BEA", "#285DB0", "#A6CBFF"],
  }[color];
  return (
    <div style={{ ...P3, left: 0, top: 0 }}>
      {lights && (
        <div style={{ position: "absolute", left: -150, top: -620, width: 300, height: 520, background: "radial-gradient(ellipse at 50% 100%, rgba(255,240,200,0.32), transparent 70%)", transform: "translateZ(1px)" }} />
      )}
      <div style={{ position: "absolute", left: -78, top: -125, width: 156, height: 250, borderRadius: 40, background: "rgba(0,0,0,0.55)", filter: "blur(10px)" }} />
      {[
        [-50, -70],
        [50, -70],
        [-50, 72],
        [50, 72],
      ].map(([x, y], i) => (
        <Box key={i} x={x} y={y} w={26} l={48} h={34} top="#15151a" side="#1f1f26" front="#101014" back="#101014" />
      ))}
      <Box w={116} l={232} h={44} z={14} top={pal[0]} side={pal[1]} front={pal[2]} back={pal[3]}>
        <div style={{ position: "absolute", left: 10, top: 6, width: 24, height: 10, borderRadius: 4, background: "#FFF6D0" }} />
        <div style={{ position: "absolute", right: 10, top: 6, width: 24, height: 10, borderRadius: 4, background: "#FFF6D0" }} />
        <div style={{ position: "absolute", left: 10, bottom: 6, width: 24, height: 10, borderRadius: 4, background: "#FF4040" }} />
        <div style={{ position: "absolute", right: 10, bottom: 6, width: 24, height: 10, borderRadius: 4, background: "#FF4040" }} />
      </Box>
      <Box w={100} l={118} h={40} z={58} y={14} top={pal[4]} side="#2B2F3A" front="#3A4150" back="#2B2F3A" />
    </div>
  );
};

const Truck3D: React.FC = () => (
  <div style={{ ...P3 }}>
    <div style={{ position: "absolute", left: -80, top: -300, width: 160, height: 600, background: "rgba(0,0,0,0.55)", filter: "blur(12px)" }} />
    {[-220, -120, 150, 220].map((y, i) =>
      [-55, 55].map((x) => <Box key={`${i}${x}`} x={x} y={y} w={26} l={50} h={40} top="#15151a" side="#1f1f26" front="#101014" back="#101014" />),
    )}
    <Box w={140} l={420} h={170} z={22} y={40} top="#E9EBF0" side="#B9BDC8" front="#CFD3DC" back="#A4A9B5" />
    <Box w={136} l={110} h={130} z={22} y={-235} top="#5E8BD6" side="#3E68AE" front="#4C79C6" back="#36609E">
      <div style={{ position: "absolute", left: 10, top: 6, width: 116, height: 40, background: "#1E2430" }} />
    </Box>
  </div>
);

/** Objet tourné vers la caméra (étiquettes, gerbes d'eau, arbres). */
const Bill: React.FC<{ x: number; y: number; z: number; cam: Cam; children: React.ReactNode }> = ({ x, y, z, cam, children }) => (
  <div style={{ ...P3, left: x, top: y, transform: `translateZ(${z}px) rotateZ(${-cam.yaw}deg) rotateX(${-cam.tilt}deg)` }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -100%)" }}>{children}</div>
  </div>
);

const NightLabel: React.FC<{ text: string; delay?: number; scale?: number }> = ({ text, delay = 0, scale = 1 }) => {
  const { sp } = useB();
  const k = sp(delay, 12, 220);
  return (
    <div
      style={{
        transform: `scale(${lerp(0.5, 1, k) * scale})`,
        opacity: Math.min(1, k * 2),
        background: YELLOW,
        color: "#111",
        borderRadius: 16,
        padding: "8px 22px",
        fontFamily: "Montserrat, Inter, sans-serif",
        fontWeight: 900,
        fontSize: 46,
        whiteSpace: "nowrap",
        boxShadow: "0 10px 30px rgba(0,0,0,0.7)",
      }}
    >
      {text}
    </div>
  );
};

export const Road3D: React.FC<{ v: RoadVariant; labels?: { text: string; on: "car" | "truck" | "puddle"; delay?: number }[]; rain?: number; mirror?: boolean }> = ({ v, labels = [], rain = 1, mirror = false }) => {
  const { f, dur } = useB();
  const s = stateAt(v, f);
  const kc = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const [c0, c1] = CAMS[v].map((c) => (mirror ? { ...c, yaw: -c.yaw - 20, z: c.z * 1.25 } : c));
  const cam: Cam = { tilt: lerp(c0.tilt, c1.tilt, kc), yaw: lerp(c0.yaw, c1.yaw, kc), z: lerp(c0.z, c1.z, kc), x: lerp(c0.x ?? s.carX, c1.x ?? s.carX, kc), y: lerp(c0.y ?? 0, c1.y ?? 0, kc) };
  const sy = c0.sy ?? 1060;
  const dashOff = s.dist % 160;
  const treeOff = s.dist % 700;
  return (
    <AbsoluteFill style={{ background: "#060608", perspective: "1500px", perspectiveOrigin: `540px ${sy - 380}px`, overflow: "hidden" }}>
      <div style={{ ...P3, left: 540, top: sy, transform: `rotateX(${cam.tilt}deg) rotateZ(${cam.yaw}deg) scale(${cam.z * 1.25}) translate(${-(cam.x ?? 0)}px, ${-(cam.y ?? 0)}px)` }}>
        {/* sol */}
        <div style={{ position: "absolute", left: -3000, top: -4000, width: 6000, height: 8000, background: "#0A0B0D" }} />
        {/* route : 3 voies de 170 px */}
        <div
          style={{
            position: "absolute",
            left: -275,
            top: -4000,
            width: 550,
            height: 8000,
            background: "#1A1B21",
            boxShadow: "0 0 0 6px #e8e8e8, 0 0 0 46px #141519",
          }}
        />
        {[-85, 85].map((x) => (
          <div
            key={x}
            style={{
              position: "absolute",
              left: x - 5,
              top: -4000,
              width: 10,
              height: 8000,
              background: `repeating-linear-gradient(180deg, #e8e8e8 0 70px, transparent 70px 160px)`,
              backgroundPosition: `0 ${dashOff}px`,
            }}
          />
        ))}
        {/* reflets d'eau sur la chaussée */}
        <div style={{ position: "absolute", left: -275, top: -4000, width: 550, height: 8000, background: `repeating-linear-gradient(180deg, transparent 0 260px, rgba(120,170,220,0.07) 260px 300px, transparent 300px 560px)`, backgroundPosition: `0 ${s.dist % 560}px` }} />
        {s.puddles.map((p, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x - p.w / 2,
              top: p.y - p.l / 2,
              width: p.w,
              height: p.l,
              borderRadius: "45%",
              background: "radial-gradient(ellipse, rgba(90,170,235,0.55), rgba(60,120,190,0.25) 60%, transparent 72%)",
              transform: "translateZ(1px)",
            }}
          >
            <div style={{ position: "absolute", inset: "20%", borderRadius: "45%", background: `linear-gradient(${f * 4}deg, transparent 30%, rgba(255,255,255,0.35) 50%, transparent 70%)` }} />
          </div>
        ))}
        {s.skid &&
          [-50, 50].map((x) => (
            <div key={x} style={{ position: "absolute", left: x - 8 + s.carX, top: 60, width: 16, height: Math.min(900, f * 30), background: "linear-gradient(180deg, rgba(0,0,0,0.85), transparent)", transform: "translateZ(1px)" }} />
          ))}
        {s.path && <div style={{ position: "absolute", left: -4, top: -900, width: 8, height: 1000, background: "repeating-linear-gradient(180deg, rgba(255,201,60,0.9) 0 30px, transparent 30px 55px)", transform: "translateZ(1px)" }} />}
        {/* arbres flous de part et d'autre */}
        {Array.from({ length: 12 }).map((_, i) => {
          const side = i % 2 ? 1 : -1;
          const y = -3000 + Math.floor(i / 2) * 700 + treeOff;
          return (
            <Bill key={"t" + i} x={side * (480 + (i % 3) * 60)} y={y} z={0} cam={cam}>
              <div style={{ width: 260, height: 300, borderRadius: "50%", background: "radial-gradient(circle at 50% 40%, rgba(70,140,110,0.55), rgba(30,70,60,0.35) 55%, transparent 70%)", filter: "blur(6px)" }} />
            </Bill>
          );
        })}
        {s.others?.map((o, i) => (
          <div key={"o" + i} style={{ ...P3, left: o.x, top: o.y }}>
            <Car3D color={i % 2 ? "blue" : "grey"} lights={false} />
          </div>
        ))}
        {s.truck && (
          <div style={{ ...P3, left: s.truck.x, top: s.truck.y }}>
            <Truck3D />
          </div>
        )}
        <div style={{ ...P3, left: s.carX, top: 0, transform: `translateZ(${s.lift}px) rotateZ(${s.yaw}deg)` }}>
          <Car3D />
        </div>
        {/* gerbes d'eau derrière les roues */}
        {s.spray > 0 &&
          Array.from({ length: 16 }).map((_, i) => {
            const l = (f * 2 + i * 7) % 30;
            const side = i % 2 ? 1 : -1;
            return (
              <Bill key={"s" + i} x={s.carX + side * (60 + l * 2.2)} y={110 + l * 9} z={8 + Math.sin((l / 30) * Math.PI) * 60} cam={cam}>
                <div style={{ width: 16 + l, height: 16 + l, borderRadius: "50%", background: `rgba(200,225,255,${(0.65 * (1 - l / 30) * s.spray).toFixed(3)})` }} />
              </Bill>
            );
          })}
        {labels.map((lb, i) => {
          const at = lb.on === "car" ? { x: s.carX, y: 0, z: 190 } : lb.on === "truck" && s.truck ? { x: s.truck.x, y: s.truck.y, z: 300 } : { x: s.puddles[0]?.x ?? 0, y: s.puddles[0]?.y ?? 0, z: 60 };
          return (
            <Bill key={"l" + i} x={at.x} y={at.y} z={at.z} cam={cam}>
              <NightLabel text={lb.text} delay={lb.delay ?? 6} scale={1 / cam.z} />
            </Bill>
          );
        })}
        {v === "question" && (
          <Bill x={s.carX - 90} y={-40} z={120} cam={cam}>
            <div style={{ width: 90, height: 90, borderRadius: 45, background: "#fff", border: "6px solid #111", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "#111", transform: `scale(${Math.min(1, f / 8)})` }}>?</div>
          </Bill>
        )}
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,6,8,0.95) 0%, rgba(6,6,8,0) 26%, rgba(6,6,8,0) 80%, rgba(6,6,8,0.6) 100%)" }} />
      <Rain n={v === "rainhighway" ? 110 : 70} speed={60} opacity={rain} />
    </AbsoluteFill>
  );
};

// =============================================================== cartoon (à plat)

const SIDE: RoadVariant[] = ["nobey", "slide", "slowdown", "rainhighway", "question"];

const SideRoad: React.FC<{ v: RoadVariant; s: State }> = ({ v, s }) => {
  const { f } = useB();
  const scared = v === "nobey" || v === "slide";
  const tilt = v === "nobey" ? Math.sin(f / 4) * 7 : v === "slide" ? -3 : 0;
  const water = v === "nobey" || v === "slide" || (v === "slowdown" && s.spray > 0.1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #7C8DB5 0%, #AFC3E6 60%)" }} />
      {[
        [120, 560, 1.2],
        [700, 470, 1],
        [420, 650, 0.8],
      ].map(([x, y, sc], i) => (
        <svg key={i} style={{ position: "absolute", left: x - 150 - ((s.dist * 0.05 + i * 200) % 1300) + 300, top: y - 80 }} width={320} height={170} viewBox="0 0 320 170">
          <path d="M40 150 Q0 150 10 110 Q20 70 70 80 Q80 20 150 30 Q210 0 240 60 Q300 50 300 110 Q310 150 260 150 Z" fill="#E6EBF5" stroke={INK} strokeWidth={8} transform={`scale(${sc})`} />
        </svg>
      ))}
      <div style={{ position: "absolute", left: 0, top: 1200, width: 1080, height: 250, background: "#4A4E69", borderTop: `10px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 0, top: 1450, width: 1080, height: 470, background: "#7BC66A", borderTop: `10px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 0, top: 1300, width: 1080, height: 14, background: `repeating-linear-gradient(90deg, #fff 0 90px, transparent 90px 190px)`, backgroundPosition: `${-s.dist % 190}px 0` }} />
      {water && <div style={{ position: "absolute", left: 0, top: 1188, width: 1080, height: 34, background: "rgba(92,200,255,0.85)", borderTop: `6px solid ${INK}`, borderBottom: `4px solid ${INK}` }} />}
      <div
        style={{
          position: "absolute",
          left: 230,
          top: 920 - s.lift * 3 - (water ? 14 : 0),
          width: 520,
          height: 300,
          transform: `rotate(${tilt}deg) translateX(${v === "nobey" ? Math.sin(f / 6) * 40 : 0}px)`,
          transformOrigin: "50% 90%",
        }}
      >
        <CarSide color={C.red} wheel={s.dist * 1.2} mood={scared ? "scared" : v === "question" ? "neutral" : "happy"} look={v === "question" ? [0, -0.8] : [0.6, 0]} />
      </div>
      {water && (
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
          {Array.from({ length: 18 }).map((_, i) => {
            const l = (f * 1.5 + i * 5) % 26;
            const x = (i % 2 ? 300 : 620) - l * 9;
            const y = 1180 - Math.sin((l / 26) * Math.PI) * 160;
            return <circle key={i} cx={x} cy={y} r={14 - l * 0.4} fill="#9ED8FF" stroke={INK} strokeWidth={4} opacity={s.spray} />;
          })}
        </svg>
      )}
      {v === "question" && (
        <div style={{ position: "absolute", left: 600, top: 680, fontFamily: "'Luckiest Guy'", fontSize: 200, color: C.yellow, WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${Math.sin(f / 4) * 10}deg) scale(${Math.min(1, f / 8)})` }}>?</div>
      )}
      <Rain n={v === "rainhighway" ? 60 : 36} speed={50} />
    </AbsoluteFill>
  );
};

const TopRoad: React.FC<{ v: RoadVariant; s: State }> = ({ s }) => {
  const { f } = useB();
  const Y0 = 1060, K = 1.45;
  const camX = s.carX * 0.6;
  const sx = (x: number) => 490 + (x - camX) * K;
  const sy = (y: number) => Y0 + y * K;
  return (
    <AbsoluteFill style={{ background: "#7BC66A" }}>
      <svg width={1080} height={1920}>
        {Array.from({ length: 12 }).map((_, i) => {
          const y = ((i * 260 + s.dist * 0.999) % 3120) - 300;
          return (
            <g key={i}>
              <circle cx={i % 2 ? 90 : 960} cy={y} r={70} fill="#5FAE4E" stroke={INK} strokeWidth={8} />
              <circle cx={(i % 2 ? 90 : 960) - 20} cy={y - 20} r={28} fill="#8FD86F" />
            </g>
          );
        })}
        <g>
        <rect x={sx(-275)} y={-10} width={550 * K} height={1940} fill="#4A4E69" stroke={INK} strokeWidth={10} />
        {[-85, 85].map((x) =>
          Array.from({ length: 16 }).map((_, i) => <rect key={`${x}${i}`} x={sx(x) - 8} y={((i * 230 + s.dist * K) % 3680) - 460} width={16} height={100} rx={8} fill="#fff" />),
        )}
        </g>
        {s.puddles.map((p, i) => (
          <g key={i} transform={`translate(${sx(p.x)} ${sy(p.y)}) scale(${K})`}>
            <ellipse rx={p.w / 2} ry={p.l / 2} fill="#5CC8FF" stroke={INK} strokeWidth={8} />
            <ellipse rx={p.w / 4} ry={p.l / 6} cx={-p.w / 8} cy={-p.l / 8} fill="rgba(255,255,255,0.5)" transform={`rotate(${Math.sin(f / 5) * 6})`} />
          </g>
        ))}
        {s.skid &&
          [-40, 40].map((x) => <rect key={x} x={sx(x + s.carX * 0.6) - 12} y={sy(60)} width={24} height={Math.min(900, f * 30)} fill="rgba(30,27,46,0.75)" rx={8} />)}
        {s.path && <line x1={sx(0)} y1={sy(-700)} x2={sx(0)} y2={sy(100)} stroke={C.yellow} strokeWidth={12} strokeDasharray="30 24" />}
        {s.others?.map((o, i) => (
          <g key={i} transform={`translate(${sx(o.x)} ${sy(o.y)}) scale(${K})`}>
            <CarTop color={i % 2 ? C.blue : C.green} />
          </g>
        ))}
        {s.truck && (
          <g transform={`translate(${sx(s.truck.x)} ${sy(s.truck.y)}) scale(${K})`}>
            <rect x={-68} y={-120} width={136} height={420} rx={16} fill="#E6E8F0" stroke={INK} strokeWidth={8} />
            <rect x={-66} y={-240} width={132} height={110} rx={26} fill={C.blue} stroke={INK} strokeWidth={8} />
            <rect x={-50} y={-225} width={100} height={36} rx={10} fill="#CFEFFF" stroke={INK} strokeWidth={5} />
          </g>
        )}
        {(s.spray > 0 || s.puddles.some((p) => Math.abs(p.y) < p.l / 2)) &&
          Array.from({ length: 14 }).map((_, i) => {
            const l = (f * 1.6 + i * 6) % 30;
            const side = i % 2 ? 1 : -1;
            return <circle key={"w" + i} cx={sx(s.carX + side * (60 + l * 3))} cy={sy(110 + l * 9)} r={(14 - l * 0.35) * K} fill="#9ED8FF" stroke={INK} strokeWidth={4} />;
          })}
        <g transform={`translate(${sx(s.carX)} ${sy(0)}) rotate(${s.yaw}) scale(${K})`}>
          <CarTop color={C.red} eyes />
        </g>
      </svg>
      <Rain n={30} speed={45} />
    </AbsoluteFill>
  );
};

export const RoadCartoon: React.FC<{ v: RoadVariant; labels?: { text: string; on: "car" | "truck" | "puddle"; delay?: number }[]; mirror?: boolean }> = ({ v, labels = [] }) => {
  const { f } = useB();
  const s = stateAt(v, f);
  const side = SIDE.includes(v);
  return (
    <AbsoluteFill>
      {side ? <SideRoad v={v} s={s} /> : <TopRoad v={v} s={s} />}
      {labels.map((lb, i) => {
        const p = side
          ? { x: 490, y: 860 }
          : lb.on === "car"
            ? { x: 490 + s.carX * 0.4 * 1.45, y: 1060 - 230 }
            : lb.on === "truck" && s.truck
              ? { x: 490 + (s.truck.x - s.carX * 0.6) * 1.45, y: 1060 + s.truck.y * 1.45 - 400 }
              : { x: 490 + ((s.puddles[0]?.x ?? 0) - s.carX * 0.6) * 1.45, y: 1060 + (s.puddles[0]?.y ?? 0) * 1.45 - 130 };
        return <Label key={i} text={lb.text} x={Math.min(820, Math.max(160, p.x))} y={Math.max(560, Math.min(1380, p.y))} delay={lb.delay ?? 6} />;
      })}
    </AbsoluteFill>
  );
};

/** Route selon le thème. */
export const Road: React.FC<{ v: RoadVariant; labels?: { text: string; on: "car" | "truck" | "puddle"; delay?: number }[]; mirror?: boolean }> = (p) => {
  const t = useT();
  return t.style === "nuit" ? <Road3D {...p} /> : <RoadCartoon {...p} />;
};

export { Eyes };
