import React from "react";
import { Easing } from "remotion";
import { ArcArrow, CarSide, Eyes, Shake, Sparkles, SteeringWheel } from "../010-voix-off-cartoon/cartoon";
import { Label, Obj, Rain, YELLOW, clamp, lerp, useB, useS, useT } from "./kit";
import { interpolate } from "remotion";

// Illustrations communes aux deux styles (couleurs, contours et yeux selon le thème).

const CX = 490;
const CY = 960;
const abs: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible" };
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={abs} width={1080} height={1920}>
    {children}
  </svg>
);

/** Grand texte (chiffre, symbole) dans le style du thème. */
const Big: React.FC<{ text: string; x?: number; y: number; size: number; color?: string; k?: number; rotate?: number }> = ({ text, x = CX, y, size, color, k = 1, rotate = 0 }) => {
  const t = useT();
  const cartoon = t.style === "cartoon";
  return (
    <div
      style={{
        position: "absolute",
        left: x - 500,
        top: y - size * 0.6,
        width: 1000,
        textAlign: "center",
        fontFamily: cartoon ? t.font : "Montserrat, Inter, sans-serif",
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.1,
        color: color ?? t.accent,
        WebkitTextStroke: cartoon ? `${size * 0.07}px ${t.ink}` : undefined,
        paintOrder: "stroke fill",
        textShadow: cartoon ? `0 ${size * 0.06}px 0 ${t.ink}` : `0 0 40px rgba(255,201,60,0.45), 0 10px 30px rgba(0,0,0,0.9)`,
        transform: `scale(${k}) rotate(${rotate}deg)`,
      }}
    >
      {text}
    </div>
  );
};

/** Croix rouge tamponnée. */
const XStamp: React.FC<{ at: number; x?: number; y?: number; r?: number }> = ({ at, x = CX, y = CY, r = 220 }) => {
  const { f, sp } = useB();
  const t = useT();
  const k = sp(at, 7, 260);
  if (f < at) return null;
  return (
    <svg style={abs} width={1080} height={1920}>
      <g transform={`translate(${x} ${y}) scale(${lerp(2, 1, k)})`} opacity={Math.min(1, (f - at) / 3)}>
        <path d={`M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}`} stroke={t.ink} strokeWidth={t.style === "cartoon" ? 78 : 0} strokeLinecap="round" />
        <path d={`M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}`} stroke={t.danger} strokeWidth={54} strokeLinecap="round" />
      </g>
    </svg>
  );
};

const Check: React.FC<{ at: number; x?: number; y?: number; r?: number }> = ({ at, x = CX, y = CY, r = 120 }) => {
  const { sp } = useB();
  const t = useT();
  const S = useS();
  const k = sp(at, 7, 220);
  return (
    <svg style={abs} width={1080} height={1920}>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <circle r={r} fill={t.ok} {...S} />
        <path d={`M${-r * 0.45} 0 L${-r * 0.1} ${r * 0.35} L${r * 0.5} ${-r * 0.35}`} fill="none" stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- volant / pédales

export const VolantLeger: React.FC = () => {
  const { f } = useB();
  const t = useT();
  const S = useS();
  const fy = 900 + Math.sin(f / 7) * 40;
  return (
    <>
      <Obj x={CX} y={fy} w={520} h={520} from="drop">
        <div style={{ width: "100%", height: "100%", transform: `rotate(${Math.sin(f / 5) * 25}deg)` }}>
          <SteeringWheel angle={0} color={t.main} />
        </div>
      </Obj>
      <Svg>
        <g transform={`translate(${CX + 260 + Math.sin(f / 6) * 40} ${720 + (f * 4) % 200}) rotate(${Math.sin(f / 5) * 30})`}>
          <path d="M0 -110 Q70 -40 0 110 Q-70 -40 0 -110 Z" fill={t.style === "cartoon" ? "#fff" : "#EDEDED"} {...S} />
          <line x1={0} y1={-90} x2={0} y2={150} {...S} />
        </g>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${CX - 200 + i * 200} ${1230 + ((f * 3 + i * 20) % 60)} q20 -20 40 0`} fill="none" stroke={t.style === "cartoon" ? "#fff" : "rgba(255,255,255,0.6)"} strokeWidth={10} strokeLinecap="round" />
        ))}
      </Svg>
    </>
  );
};

export const VolantLibre: React.FC = () => {
  const { f } = useB();
  const t = useT();
  return (
    <>
      <Obj x={CX} y={CY} w={540} h={540}>
        <div style={{ width: "100%", height: "100%", transform: `rotate(${f * 22}deg)` }}>
          <SteeringWheel angle={0} color={t.main} />
        </div>
      </Obj>
      <Svg>
        <g transform={`translate(${CX} ${CY}) rotate(${f * 8})`}>
          <ArcArrow r={330} from={-40} to={60} color={t.accent} />
          <ArcArrow r={330} from={140} to={240} color={t.accent} />
        </g>
      </Svg>
      <Label text="0 résistance" x={CX} y={1340} delay={10} />
    </>
  );
};

export const VolantDroit: React.FC<{ hands?: boolean }> = ({ hands = false }) => {
  const { f, lin, sp } = useB();
  const t = useT();
  const S = useS();
  const a = lerp(18, 0, lin(2, 14, Easing.out(Easing.back(2))));
  return (
    <>
      <Obj x={CX} y={CY} w={540} h={540}>
        <SteeringWheel angle={a} color={t.main} />
      </Obj>
      <Svg>
        {!hands && (
          <g>
            <line x1={CX} y1={600} x2={CX} y2={680} stroke={t.ok} strokeWidth={14} strokeLinecap="round" strokeDasharray="20 14" />
            <path d={`M${CX - 30} 640 L${CX} 590 L${CX + 30} 640`} fill="none" stroke={t.ok} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {hands &&
          [-1, 1].map((s, i) => {
            const k = sp(6 + i * 5, 8, 200);
            return (
              <g key={s} transform={`translate(${CX + s * 260} ${CY - 10}) scale(${k}) rotate(${s * -20})`}>
                <ellipse rx={62} ry={78} fill={t.style === "cartoon" ? "#FFD7A8" : "#E8C49A"} {...S} />
                <ellipse cx={s * -48} cy={-30} rx={26} ry={40} fill={t.style === "cartoon" ? "#FFD7A8" : "#E8C49A"} {...S} transform={`rotate(${s * 30} ${s * -48} -30)`} />
                <rect x={-50} y={60} width={100} height={60} rx={20} fill={t.alt} {...S} />
              </g>
            );
          })}
      </Svg>
      {f > 18 && !hands && <Check at={18} x={CX + 260} y={CY - 240} r={70} />}
    </>
  );
};

export const PasDeCoups: React.FC = () => {
  const { f } = useB();
  const t = useT();
  const a = f < 20 ? Math.sin(f * 0.9) * 45 : 0;
  return (
    <>
      <Obj x={CX} y={CY} w={520} h={520}>
        <SteeringWheel angle={a} color={t.main} />
      </Obj>
      <XStamp at={18} r={240} />
    </>
  );
};

export const VolantRetrouve: React.FC = () => {
  const { f, sp } = useB();
  const t = useT();
  const k = sp(6, 12, 120);
  return (
    <>
      <svg style={abs} width={1080} height={1920}>
        <circle cx={CX} cy={CY} r={300 + Math.sin(f / 3) * 8} fill="none" stroke={t.ok} strokeWidth={18} opacity={k} />
        <circle cx={CX} cy={CY} r={340 + Math.sin(f / 3) * 12} fill="none" stroke={t.ok} strokeWidth={6} opacity={k * 0.5} />
      </svg>
      <Obj x={CX} y={CY} w={520} h={520}>
        <SteeringWheel angle={Math.sin(f / 8) * 4} color={t.main} />
      </Obj>
      <Check at={14} x={CX + 230} y={CY - 230} r={70} />
    </>
  );
};

/** Pédale (frein = large, accélérateur = haute). */
const Pedal: React.FC<{ kind: "brake" | "gas"; press?: number; glow?: string }> = ({ kind, press = 0, glow }) => {
  const t = useT();
  const S = useS();
  const w = kind === "brake" ? 300 : 170;
  const h = kind === "brake" ? 220 : 380;
  return (
    <svg viewBox="-220 -300 440 600" width="100%" height="100%" style={{ overflow: "visible" }}>
      {glow && <ellipse cx={0} cy={0} rx={w * 0.85} ry={h * 0.85} fill={glow} opacity={0.35} />}
      <rect x={-20} y={-300} width={40} height={140 + press * 40} fill={t.metal} {...S} />
      <g transform={`translate(0 ${press * 70}) scale(1 ${1 - press * 0.15})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill={t.style === "cartoon" ? "#3B3753" : "#2C2C36"} {...S} strokeWidth={S.strokeWidth + 2} />
        {Array.from({ length: kind === "brake" ? 4 : 7 }).map((_, i) => (
          <rect key={i} x={-w / 2 + 30} y={-h / 2 + 30 + i * (kind === "brake" ? 44 : 46)} width={w - 60} height={14} rx={7} fill={t.style === "cartoon" ? "#5A5670" : "#4A4A57"} />
        ))}
      </g>
    </svg>
  );
};

export const FreinTentation: React.FC = () => {
  const { f } = useB();
  const t = useT();
  return (
    <>
      <Obj x={CX} y={1000} w={440} h={600}>
        <div style={{ width: "100%", height: "100%", transform: `scale(${1 + Math.max(0, Math.sin(f / 3)) * 0.05})` }}>
          <Pedal kind="brake" glow={t.danger} />
        </div>
      </Obj>
      <Label text="Frein" x={CX} y={1350} delay={4} />
    </>
  );
};

export const FreinInterdit: React.FC = () => (
  <>
    <Obj x={CX} y={1000} w={440} h={600}>
      <Pedal kind="brake" />
    </Obj>
    <XStamp at={3} y={1000} r={230} />
  </>
);

export const FreinFort: React.FC = () => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const p = lin(4, 9, Easing.in(Easing.quad));
  return (
    <Shake at={9} amp={20}>
      <Obj x={CX} y={1040} w={440} h={600}>
        <Pedal kind="brake" press={p} />
      </Obj>
      <Svg>
        <g transform={`translate(${CX + 30} ${lerp(560, 760, p)}) rotate(20)`}>
          <path d="M-90 -180 L40 -180 L60 40 Q140 60 150 110 L-80 110 Z" fill={t.style === "cartoon" ? "#3A86FF" : "#5A5A68"} {...S} />
          <rect x={-90} y={100} width={250} height={30} rx={12} fill={t.ink} />
        </g>
        {p >= 1 &&
          [0, 1, 2, 3].map((i) => <line key={i} x1={CX - 270 + i * 180} y1={1340} x2={CX - 300 + i * 200} y2={1400} stroke={t.accent} strokeWidth={14} strokeLinecap="round" />)}
      </Svg>
    </Shake>
  );
};

export const PiedLeve: React.FC = () => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const up = lin(6, 34, Easing.inOut(Easing.sin));
  return (
    <>
      <Obj x={CX - 40} y={1050} w={440} h={600}>
        <Pedal kind="gas" press={lerp(0.8, 0, up)} />
      </Obj>
      <Svg>
        <g transform={`translate(${CX} ${lerp(800, 600, up)}) rotate(14)`}>
          <path d="M-80 -200 L40 -200 L60 30 Q130 50 140 100 L-70 100 Z" fill={t.style === "cartoon" ? "#3A86FF" : "#5A5A68"} {...S} />
          <rect x={-80} y={92} width={230} height={28} rx={12} fill={t.ink} />
        </g>
        <g transform={`translate(${CX + 290} ${880 - up * 60})`} opacity={up}>
          <path d="M-36 40 L0 -10 L36 40" fill="none" stroke={t.ok} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-36 100 L0 50 L36 100" fill="none" stroke={t.ok} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
        </g>
      </Svg>
      <Label text="Accélérateur" x={CX + 150} y={1300} delay={8} />
    </>
  );
};

// ---------------------------------------------------------------- jauges et graphiques

const Gauge: React.FC<{ v: number; max: number; red?: number; unit: string; label?: (v: number) => string }> = ({ v, max, red, unit, label }) => {
  const t = useT();
  const S = useS();
  const ang = -120 + (Math.min(v, max) / max) * 240;
  const pt = (a: number, r: number) => [Math.cos(((a - 90) * Math.PI) / 180) * r, Math.sin(((a - 90) * Math.PI) / 180) * r];
  const [rx0, ry0] = pt(-120 + ((red ?? max) / max) * 240, 225);
  const [rx1, ry1] = pt(120, 225);
  return (
    <svg viewBox="-300 -300 600 600" width="100%" height="100%" style={{ overflow: "visible" }}>
      <circle r={270} fill={t.style === "cartoon" ? "#fff" : "#16161C"} {...S} strokeWidth={S.strokeWidth + 4} />
      {red !== undefined && <path d={`M${rx0} ${ry0} A225 225 0 0 1 ${rx1} ${ry1}`} fill="none" stroke={t.danger} strokeWidth={34} />}
      {Array.from({ length: 13 }).map((_, i) => (
        <line key={i} x1={0} y1={-245} x2={0} y2={i % 2 ? -220 : -200} stroke={t.style === "cartoon" ? t.ink : "#ddd"} strokeWidth={i % 2 ? 6 : 10} transform={`rotate(${-120 + (i / 12) * 240})`} />
      ))}
      <g transform={`rotate(${ang})`}>
        <path d="M-16 0 L0 -215 L16 0 Z" fill={t.style === "cartoon" ? t.danger : YELLOW} {...S} strokeWidth={5} />
      </g>
      <circle r={30} fill={t.style === "cartoon" ? t.ink : "#333"} />
      <text x={0} y={140} textAnchor="middle" fontFamily={t.style === "cartoon" ? "'Luckiest Guy'" : "Montserrat"} fontWeight={900} fontSize={84} fill={t.style === "cartoon" ? t.ink : "#fff"}>
        {label ? label(v) : Math.round(v)}
      </text>
      <text x={0} y={190} textAnchor="middle" fontFamily="Montserrat, Fredoka" fontWeight={800} fontSize={36} fill={t.style === "cartoon" ? t.ink : "#aaa"}>
        {unit}
      </text>
    </svg>
  );
};

export const CompteTours: React.FC = () => {
  const { f, lin } = useB();
  const v = lerp(2.5, 7.4, lin(2, 14, Easing.out(Easing.quad))) + Math.sin(f * 1.3) * 0.25;
  return (
    <Shake at={14} amp={10} len={30}>
      <Obj x={CX} y={CY} w={600} h={600}>
        <Gauge v={v} max={8} red={6} unit="x1000 tr/min" label={(x) => x.toFixed(1)} />
      </Obj>
    </Shake>
  );
};

export const VitesseBaisse: React.FC<{ from: number; to: number; unit?: string }> = ({ from, to }) => {
  const { lin } = useB();
  const v = lerp(from, to, lin(4, 40, Easing.inOut(Easing.sin)));
  return (
    <Obj x={CX} y={CY} w={600} h={600}>
      <Gauge v={v} max={160} unit="km/h" />
    </Obj>
  );
};

/** Courbe : vitesse qui chute d'un coup (rouge) ou baisse doucement (verte). */
export const Courbe: React.FC<{ smooth: boolean }> = ({ smooth }) => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const d = lin(3, 22);
  const X0 = 150, X1 = 840, Y0 = 760, Y1 = 1220;
  const pts: string[] = [];
  for (let i = 0; i <= 60 * d; i++) {
    const u = i / 60;
    const y = smooth ? Y0 + (Y1 - Y0) * (1 - Math.cos(u * Math.PI)) / 2 : u < 0.35 ? Y0 : u < 0.4 ? Y0 + (Y1 - Y0) * ((u - 0.35) / 0.05) : Y1;
    pts.push(`${X0 + (X1 - X0) * u},${y}`);
  }
  return (
    <>
      <Svg>
        <rect x={100} y={700} width={790} height={580} rx={40} fill={t.style === "cartoon" ? "#fff" : "#14141A"} {...S} />
        <line x1={X0} y1={1240} x2={X1} y2={1240} stroke={t.style === "cartoon" ? t.ink : "#666"} strokeWidth={6} />
        <line x1={X0} y1={740} x2={X0} y2={1240} stroke={t.style === "cartoon" ? t.ink : "#666"} strokeWidth={6} />
        <polyline points={pts.join(" ")} fill="none" stroke={smooth ? t.ok : t.danger} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      {!smooth && <XStamp at={24} r={170} y={990} />}
      {smooth && <Check at={24} x={760} y={800} r={70} />}
      <Label text="Vitesse" x={250} y={700} delay={2} size={36} />
    </>
  );
};

// ---------------------------------------------------------------- temps

export const Chrono: React.FC<{ seconds?: number }> = ({ seconds = 2 }) => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const k = lin(3, 30, Easing.linear);
  const a = k * seconds * 36 * 2;
  return (
    <>
      <Obj x={CX} y={CY + 30} w={520} h={600}>
        <svg viewBox="-260 -300 520 600" width="100%" height="100%" style={{ overflow: "visible" }}>
          <rect x={-40} y={-290} width={80} height={60} rx={14} fill={t.metal} {...S} />
          <circle r={230} fill={t.style === "cartoon" ? "#fff" : "#16161C"} {...S} strokeWidth={S.strokeWidth + 4} />
          <path d={`M0 0 L0 -200 A200 200 0 ${a > 180 ? 1 : 0} 1 ${Math.sin((a * Math.PI) / 180) * 200} ${-Math.cos((a * Math.PI) / 180) * 200} Z`} fill={t.accent} opacity={0.6} />
          <line x1={0} y1={0} x2={0} y2={-190} stroke={t.danger} strokeWidth={12} strokeLinecap="round" transform={`rotate(${a})`} />
          <circle r={18} fill={t.style === "cartoon" ? t.ink : "#fff"} />
        </svg>
      </Obj>
      <Label text={`${(k * seconds).toFixed(1).replace(".", ",")} s`} x={CX} y={1340} delay={0} size={60} />
    </>
  );
};

export const Sablier: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const flip = lin(2, 12, Easing.out(Easing.back(2)));
  const sand = lin(12, 40, Easing.linear);
  return (
    <Obj x={CX} y={CY} w={380} h={600}>
      <svg viewBox="-190 -300 380 600" width="100%" height="100%" style={{ overflow: "visible", transform: `rotate(${180 - flip * 180}deg)` }}>
        <rect x={-170} y={-290} width={340} height={50} rx={20} fill={t.style === "cartoon" ? "#B5651D" : "#3A3A46"} {...S} />
        <rect x={-170} y={240} width={340} height={50} rx={20} fill={t.style === "cartoon" ? "#B5651D" : "#3A3A46"} {...S} />
        <path d="M-130 -240 L130 -240 Q130 -100 20 0 Q130 100 130 240 L-130 240 Q-130 100 -20 0 Q-130 -100 -130 -240 Z" fill="rgba(220,240,255,0.25)" {...S} />
        <path d={`M${-120 + sand * 100} ${-230 + sand * 200} L${120 - sand * 100} ${-230 + sand * 200} L0 -10 Z`} fill={t.accent} />
        <path d={`M-120 230 L120 230 L${120 - (1 - sand) * 80} ${230 - sand * 140} L${-120 + (1 - sand) * 80} ${230 - sand * 140} Z`} fill={t.accent} />
        {f > 12 && <line x1={0} y1={0} x2={0} y2={225} stroke={t.accent} strokeWidth={8} strokeDasharray="10 8" strokeDashoffset={-f * 4} />}
      </svg>
    </Obj>
  );
};

export const Compte123: React.FC = () => {
  const { f, sp } = useB();
  const n = Math.min(3, 1 + Math.floor(f / 10));
  const k = sp((n - 1) * 10, 7, 240);
  return (
    <>
      <Big text={String(n)} y={950} size={520} k={k} />
      <Label text="secondes…" x={CX} y={1330} delay={4} />
    </>
  );
};

export const Eternite: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const d = lin(4, 30);
  return (
    <>
      <Obj x={CX} y={900} w={460} h={460}>
        <svg viewBox="-230 -230 460 460" width="100%" height="100%" style={{ overflow: "visible" }}>
          <circle r={210} fill={t.style === "cartoon" ? "#fff" : "#16161C"} {...S} strokeWidth={S.strokeWidth + 4} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={0} y1={-185} x2={0} y2={-160} stroke={t.style === "cartoon" ? t.ink : "#ccc"} strokeWidth={8} transform={`rotate(${i * 30})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-150} stroke={t.danger} strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 40})`} />
          <line x1={0} y1={0} x2={0} y2={-100} stroke={t.style === "cartoon" ? t.ink : "#fff"} strokeWidth={14} strokeLinecap="round" transform={`rotate(${f * 4})`} />
        </svg>
      </Obj>
      <Svg>
        <path
          d="M490 1300 C430 1220 300 1220 300 1300 C300 1380 430 1380 490 1300 C550 1220 680 1220 680 1300 C680 1380 550 1380 490 1300 Z"
          fill="none"
          stroke={t.accent}
          strokeWidth={26}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - d}
          strokeLinecap="round"
        />
      </Svg>
    </>
  );
};

// ---------------------------------------------------------------- météo, eau, pneus

export const Nuage: React.FC<{ heavy?: boolean }> = ({ heavy = true }) => {
  const { f } = useB();
  const t = useT();
  const S = useS();
  return (
    <>
      <Rain n={heavy ? 90 : 50} speed={60} />
      <Obj x={CX} y={760} w={700} h={380} from="drop">
        <svg viewBox="0 0 700 380" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path
            d="M120 330 Q20 330 30 250 Q40 170 140 180 Q150 60 290 70 Q380 0 470 80 Q600 60 610 180 Q690 200 680 270 Q670 330 590 330 Z"
            fill={t.style === "cartoon" ? "#8E9CC0" : "#4A5068"}
            {...S}
            strokeWidth={S.strokeWidth + 2}
          />
          {t.eyes && <Eyes x={350} y={230} r={22} gap={80} mood="sad" />}
        </svg>
      </Obj>
      <Svg>
        {[0, 1, 2].map((i) => {
          const l = ((f + i * 10) % 30) / 30;
          return <ellipse key={i} cx={CX + (i - 1) * 200} cy={1300} rx={40 + l * 120} ry={10 + l * 30} fill="none" stroke={t.water} strokeWidth={8} opacity={1 - l} />;
        })}
      </Svg>
    </>
  );
};

export const Vague: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const k = lin(0, 16, Easing.out(Easing.back(1.4)));
  const pts = Array.from({ length: 21 }).map((_, i) => `${i * 54},${Math.sin(i / 2 + f / 4) * 24}`).join(" ");
  return (
    <>
      <Svg>
        <g transform={`translate(-40 ${lerp(1500, 1120, k)})`}>
          <polygon points={`0,600 ${pts} 1160,600`} fill={t.water} {...S} />
          <polyline points={pts} fill="none" stroke="#fff" strokeWidth={10} opacity={0.6} transform="translate(0 30)" />
        </g>
        <g transform={`translate(${CX} ${lerp(1500, 980, k)})`}>
          <path d="M-260 140 Q-260 -120 -20 -160 Q220 -170 260 40 Q160 -60 40 -10 Q-80 40 -60 160 Z" fill={t.water} {...S} />
          <path d="M-200 100 Q-190 -80 -20 -110" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.7} />
        </g>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = -Math.PI / 2 + (i - 4.5) * 0.25;
          const l = Math.max(0, f - 8);
          return <circle key={i} cx={CX + Math.cos(a) * l * 18} cy={900 + Math.sin(a) * l * 22 + l * l * 0.6} r={16} fill={t.water} {...S} strokeWidth={4} />;
        })}
      </Svg>
    </>
  );
};

/** Pneu vu en coupe : l'eau remplit les rainures. */
export const Rainures: React.FC<{ drain?: boolean }> = ({ drain = false }) => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const w = drain ? 1 - lin(4, 26) : lin(4, 26);
  return (
    <Obj x={CX} y={CY} w={760} h={560}>
      <svg viewBox="-380 -280 760 560" width="100%" height="100%" style={{ overflow: "visible" }}>
        <rect x={-330} y={-240} width={660} height={300} rx={50} fill={t.style === "cartoon" ? "#3B3753" : "#24242C"} {...S} />
        {[-220, -80, 60, 200].map((x) => (
          <rect key={x} x={x} y={-20} width={40} height={90} fill={t.style === "cartoon" ? "#1E1B2E" : "#0E0E12"} />
        ))}
        {[-220, -80, 60, 200].map((x) => (
          <rect key={"w" + x} x={x} y={70 - 90 * w} width={40} height={90 * w} fill={t.water} />
        ))}
        <rect x={-380} y={70} width={760} height={lerp(10, 60, w)} fill={t.water} opacity={0.85} />
        <rect x={-380} y={70 + lerp(10, 60, w)} width={760} height={140} fill={t.style === "cartoon" ? "#6C6F8A" : "#2E2F38"} {...S} />
        {!drain && w > 0.8 &&
          [-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * 300} -80)`}>
              <path d={`M0 0 L${s * 60} -60`} stroke={t.danger} strokeWidth={14} strokeLinecap="round" />
              <path d={`M${s * 60} -60 l${-s * 40} 0 M${s * 60} -60 l0 40`} stroke={t.danger} strokeWidth={14} strokeLinecap="round" />
            </g>
          ))}
      </svg>
    </Obj>
  );
};

/** Pneu de profil qui monte sur un coin d'eau (aquaplaning). */
export const CoinEau: React.FC<{ land?: boolean }> = ({ land = false }) => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const k = land ? 1 - lin(4, 22, Easing.out(Easing.bounce)) : lin(2, 18);
  const lift = k * 50;
  return (
    <>
      <Svg>
        <rect x={0} y={1200} width={1080} height={260} fill={t.style === "cartoon" ? "#6C6F8A" : "#1E1F26"} {...S} />
        <path d={`M${CX - 420} 1200 L${CX + 40} 1200 Q${CX - 60} ${1200 - lift * 1.6} ${CX - 420} ${1200 - lift * 0.8} Z`} fill={t.water} opacity={0.95} />
        <rect x={0} y={1186} width={1080} height={14 + k * 8} fill={t.water} opacity={0.7} />
        <g transform={`translate(${CX} ${1200 - 180 - lift}) rotate(${f * (land ? 6 : 14)})`}>
          <circle r={180} fill={t.style === "cartoon" ? "#2B2840" : "#121216"} {...S} strokeWidth={S.strokeWidth + 2} />
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={-12} y={-180} width={24} height={26} fill={t.style === "cartoon" ? "#4A4660" : "#2A2A32"} transform={`rotate(${i * 22.5})`} />
          ))}
          <circle r={95} fill={t.metal} {...S} />
          {Array.from({ length: 5 }).map((_, i) => (
            <circle key={i} cx={0} cy={-55} r={12} fill={t.style === "cartoon" ? t.ink : "#222"} transform={`rotate(${i * 72})`} />
          ))}
        </g>
        {!land &&
          Array.from({ length: 12 }).map((_, i) => {
            const l = (f * 1.4 + i * 5) % 28;
            return <circle key={i} cx={CX + 160 + l * 12} cy={1170 - Math.sin((l / 28) * Math.PI) * 180} r={12 - l * 0.3} fill={t.water} stroke={t.ink} strokeWidth={3} />;
          })}
        {land &&
          [-1, 1].map((s) =>
            [0, 1, 2].map((i) => {
              const l = Math.max(0, f - 8 - i * 3);
              return <circle key={`${s}${i}`} cx={CX + s * (190 + l * 14)} cy={1180 - Math.sin(Math.min(Math.PI, l / 8)) * 90} r={14} fill={t.water} stroke={t.ink} strokeWidth={3} opacity={l > 24 ? 0 : 1} />;
            }),
          )}
      </Svg>
      {!land && <Label text="Film d'eau" x={CX - 260} y={1090} delay={14} size={38} />}
      {land && <Label text="Adhérence !" x={CX} y={1380} delay={18} bg={t.style === "nuit" ? undefined : "#2EC4B6"} color={t.style === "nuit" ? undefined : "#fff"} />}
    </>
  );
};

export const Ski: React.FC = () => {
  const { f } = useB();
  const t = useT();
  const S = useS();
  const pts = Array.from({ length: 24 }).map((_, i) => `${i * 50 - 50},${Math.sin(i / 1.6 - f / 3) * 16}`).join(" ");
  return (
    <>
      <Svg>
        <g transform="translate(0 1180)">
          <polygon points={`-50,700 ${pts} 1200,700`} fill={t.water} {...S} />
        </g>
        <g transform={`translate(${CX} ${1150 + Math.sin(f / 3) * 10}) rotate(${-4 + Math.sin(f / 5) * 3})`}>
          <path d="M-330 0 L300 0 Q380 0 390 -60" fill="none" stroke={t.ink} strokeWidth={46} strokeLinecap="round" />
          <path d="M-330 0 L300 0 Q380 0 390 -60" fill="none" stroke={t.main} strokeWidth={30} strokeLinecap="round" />
        </g>
        {Array.from({ length: 6 }).map((_, i) => {
          const l = (f * 2 + i * 9) % 50;
          return <line key={i} x1={CX - 340 - l * 8} y1={1150 - i * 14} x2={CX - 420 - l * 8} y2={1150 - i * 14} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={1 - l / 50} />;
        })}
      </Svg>
      <Obj x={CX + 20} y={1010} w={420} h={240}>
        {t.style === "cartoon" ? <CarSide color={t.main} mood="scared" /> : <CarSide color={t.main} eyes={false} />}
      </Obj>
    </>
  );
};

export const PneuLoupe: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const m = lin(4, 24);
  return (
    <>
      <Obj x={CX} y={CY} w={560} h={560}>
        <svg viewBox="-280 -280 560 560" width="100%" height="100%" style={{ overflow: "visible" }}>
          <circle r={260} fill={t.style === "cartoon" ? "#2B2840" : "#121216"} {...S} />
          {Array.from({ length: 24 }).map((_, i) => (
            <rect key={i} x={-14} y={-262} width={28} height={50} fill={t.style === "cartoon" ? "#4A4660" : "#2A2A32"} transform={`rotate(${i * 15 + f * 0.5})`} />
          ))}
          <circle r={140} fill={t.metal} {...S} />
        </svg>
      </Obj>
      <Svg>
        <g transform={`translate(${lerp(CX - 200, CX + 120, m)} ${lerp(800, 760, m)})`}>
          <circle r={120} fill="rgba(255,255,255,0.25)" stroke={t.ink} strokeWidth={22} />
          <circle r={120} fill="none" stroke={t.accent} strokeWidth={10} />
          <line x1={85} y1={85} x2={190} y2={190} stroke={t.ink} strokeWidth={40} strokeLinecap="round" />
        </g>
      </Svg>
      <Label text="Usure : 1,6 mm min." x={CX} y={1340} delay={14} size={42} />
    </>
  );
};

export const PneuUse: React.FC = () => {
  const { sp } = useB();
  const t = useT();
  const S = useS();
  const tire = (x: number, worn: boolean, d: number) => {
    const k = sp(d, 9, 180);
    return (
      <g transform={`translate(${x} ${CY}) scale(${k})`}>
        <rect x={-150} y={-260} width={300} height={520} rx={70} fill={t.style === "cartoon" ? "#2B2840" : "#16161A"} {...S} />
        {!worn && Array.from({ length: 4 }).map((_, i) => <rect key={i} x={-110 + i * 62} y={-230} width={34} height={460} rx={10} fill={t.style === "cartoon" ? "#1E1B2E" : "#050507"} />)}
        {!worn && Array.from({ length: 9 }).map((_, i) => <rect key={"h" + i} x={-140} y={-220 + i * 52} width={280} height={12} fill={t.style === "cartoon" ? "#1E1B2E" : "#050507"} />)}
        {worn && Array.from({ length: 4 }).map((_, i) => <rect key={i} x={-110 + i * 62} y={-230} width={20} height={460} rx={8} fill={t.style === "cartoon" ? "#3E3A56" : "#24242A"} />)}
      </g>
    );
  };
  return (
    <>
      <Svg>
        {tire(CX - 200, false, 0)}
        {tire(CX + 200, true, 6)}
      </Svg>
      <Label text="Neuf" x={CX - 200} y={1290} delay={4} bg={t.ok} color="#fff" />
      <Label text="Usé" x={CX + 200} y={1290} delay={10} bg={t.danger} color="#fff" />
    </>
  );
};

export const Piege: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const snap = lin(14, 18, Easing.in(Easing.quad));
  const a = lerp(-75, 0, snap);
  return (
    <Shake at={18} amp={22}>
      <Svg>
        <g transform={`translate(${CX} 1150)`}>
          <rect x={-300} y={0} width={600} height={70} rx={20} fill={t.style === "cartoon" ? "#B5651D" : "#3A3A46"} {...S} />
          {[-1, 1].map((s) => (
            <g key={s} transform={`rotate(${s * -a})`}>
              <path d={`M0 0 A260 260 0 0 ${s > 0 ? 0 : 1} ${s * 260} 0`} fill="none" stroke={t.metal} strokeWidth={22} transform="scale(1 -1)" />
              {Array.from({ length: 7 }).map((_, i) => {
                const ang = (i + 1) * (180 / 8) * (Math.PI / 180);
                const x = s * (130 - Math.cos(ang) * 130), y = -Math.sin(ang) * 130;
                return <path key={i} d={`M${x - 14} ${y} L${x} ${y - 34} L${x + 14} ${y} Z`} fill={t.metal} stroke={t.ink} strokeWidth={3} />;
              })}
            </g>
          ))}
        </g>
        <g transform={`translate(${CX} ${1110 - Math.max(0, 14 - f) * 0})`}>
          <ellipse rx={120} ry={60} fill={t.style === "cartoon" ? "#2B2840" : "#16161A"} {...S} />
          <ellipse rx={50} ry={24} fill={t.metal} />
        </g>
      </Svg>
    </Shake>
  );
};

// ---------------------------------------------------------------- tête, idées

export const Foule: React.FC = () => {
  const { f, sp } = useB();
  const t = useT();
  const S = useS();
  return (
    <Svg>
      {Array.from({ length: 10 }).map((_, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        const x = 130 + col * 180, y = 830 + row * 260;
        const k = sp(i * 1.5, 8, 220);
        const wrong = [0, 1, 3, 4, 5, 6, 8, 9].includes(i) && f > 12 + i * 1.5;
        const head = t.style === "cartoon" ? (wrong ? t.danger : "#fff") : wrong ? t.danger : "#D9D9D9";
        return (
          <g key={i} transform={`translate(${x} ${y + Math.sin(f / 4 + i) * 5}) scale(${k})`}>
            <path d="M-70 120 Q-70 40 0 40 Q70 40 70 120 Z" fill={t.style === "cartoon" ? "#fff" : "#3A3A46"} {...S} />
            <circle r={62} fill={head} {...S} />
            {t.eyes && <Eyes x={0} y={-8} r={11} gap={40} mood={wrong ? "sad" : "happy"} />}
          </g>
        );
      })}
    </Svg>
  );
};

export const Ampoule: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const on = lin(6, 10, Easing.linear);
  return (
    <>
      <div style={{ position: "absolute", left: CX - 400, top: 480, width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,210,63,0.8), transparent 65%)", opacity: on, transform: `scale(${1 + Math.sin(f / 5) * 0.04})` }} />
      <Obj x={CX} y={920} w={420} h={600} from="drop">
        <svg viewBox="-210 -300 420 600" width="100%" height="100%" style={{ overflow: "visible" }}>
          {on > 0.5 && Array.from({ length: 9 }).map((_, i) => <line key={i} x1={0} y1={-220} x2={0} y2={-290} {...S} stroke={t.accent} strokeWidth={14} transform={`rotate(${-100 + i * 25} 0 -40)`} />)}
          <path d="M-150 -60 A150 150 0 1 1 150 -60 Q150 30 80 100 L80 150 L-80 150 L-80 100 Q-150 30 -150 -60 Z" fill={on > 0.5 ? t.accent : "#555"} {...S} strokeWidth={S.strokeWidth + 4} />
          <path d="M-40 140 L-40 40 Q0 0 40 40 L40 140" fill="none" {...S} />
          <rect x={-90} y={150} width={180} height={50} rx={14} fill={t.metal} {...S} />
          <rect x={-70} y={200} width={140} height={44} rx={14} fill={t.metal} {...S} />
          {t.eyes && <Eyes x={0} y={-80} r={18} gap={70} mood="happy" look={[0, 0]} blink={on > 0.5 ? 0 : 1} />}
        </svg>
      </Obj>
    </>
  );
};

/** Deux flèches qui s'opposent : instinct contre bon réflexe. */
export const Instinct: React.FC = () => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const k = lin(2, 14, Easing.out(Easing.back(1.5)));
  const arrow = (dir: 1 | -1, color: string, y: number) => (
    <g transform={`translate(${CX + dir * lerp(-700, 0, k)} ${y}) scale(${dir} 1)`}>
      <path d="M-380 -50 L120 -50 L120 -110 L300 0 L120 110 L120 50 L-380 50 Z" fill={color} {...S} />
    </g>
  );
  return (
    <>
      <Svg>
        {arrow(1, t.danger, 860)}
        {arrow(-1, t.ok, 1140)}
      </Svg>
      <Label text="Instinct" x={260} y={760} delay={10} bg={t.danger} color="#fff" />
      <Label text="Bon réflexe" x={720} y={1260} delay={14} bg={t.ok} color="#fff" />
    </>
  );
};

export const Pensee: React.FC = () => {
  const { sp } = useB();
  const t = useT();
  const S = useS();
  return (
    <>
      <Svg>
        {[
          [CX - 260, 1350, 26, 0],
          [CX - 200, 1270, 40, 3],
        ].map(([x, y, r, d], i) => (
          <circle key={i} cx={x} cy={y} r={r * sp(d, 8, 200)} fill={t.style === "cartoon" ? "#fff" : "#1F1F28"} {...S} />
        ))}
        <g transform={`translate(${CX} 900) scale(${sp(6, 9, 140)})`}>
          <path d="M-330 160 Q-420 160 -400 70 Q-430 -40 -320 -60 Q-320 -190 -170 -180 Q-100 -280 40 -230 Q160 -300 260 -190 Q400 -190 390 -60 Q460 40 380 130 Q360 200 260 180 Q140 260 0 200 Q-150 260 -330 160 Z" fill={t.style === "cartoon" ? "#fff" : "#1F1F28"} {...S} />
          <clipPath id="pensee-clip">
            <ellipse rx={300} ry={160} />
          </clipPath>
          <g clipPath="url(#pensee-clip)">
            <rect x={-320} y={-180} width={640} height={360} fill={t.style === "cartoon" ? "#AFC3E6" : "#0B0B10"} />
            <rect x={-320} y={60} width={640} height={120} fill={t.style === "cartoon" ? "#4A4E69" : "#22232A"} />
            <rect x={-320} y={110} width={640} height={8} fill="#fff" opacity={0.7} />
          </g>
        </g>
      </Svg>
      <Rain n={30} speed={50} opacity={0.6} />
    </>
  );
};

export const CerveauCrie: React.FC<{ shout?: boolean }> = ({ shout = true }) => {
  const { f } = useB();
  const t = useT();
  const S = useS();
  const pulse = 1 + Math.sin(f / 2.5) * 0.04;
  return (
    <Shake at={shout ? 4 : -100} amp={8} len={30}>
      <Obj x={CX - (shout ? 80 : 0)} y={950} w={520} h={420}>
        <svg viewBox="-260 -210 520 420" width="100%" height="100%" style={{ overflow: "visible", transform: `scale(${pulse})` }}>
          <path d="M-220 40 Q-260 -80 -160 -140 Q-120 -210 -20 -180 Q60 -220 140 -170 Q240 -150 230 -50 Q270 40 200 100 Q180 170 80 160 Q0 200 -80 160 Q-200 170 -220 40 Z" fill={t.style === "cartoon" ? "#FF9EC0" : "#E07A9A"} {...S} />
          <path d="M-140 -60 Q-80 -110 -20 -60 Q40 -10 100 -60 M-160 40 Q-90 0 -30 50 Q40 90 120 30 M0 -170 Q-20 -100 20 -40" fill="none" {...S} strokeWidth={S.strokeWidth - 2} />
          {t.eyes && <Eyes x={0} y={10} r={24} gap={90} mood="scared" />}
        </svg>
      </Obj>
      {shout && (
        <Svg>
          <g transform={`translate(${CX + 240} 950)`}>
            {[0, 1, 2].map((i) => {
              const l = ((f + i * 6) % 18) / 18;
              return <path key={i} d={`M${40 + l * 120} -80 Q${80 + l * 150} 0 ${40 + l * 120} 80`} fill="none" stroke={t.accent} strokeWidth={14} strokeLinecap="round" opacity={1 - l} />;
            })}
          </g>
        </Svg>
      )}
    </Shake>
  );
};

export const Coffre: React.FC = () => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const open = lin(8, 18, Easing.out(Easing.back(3)));
  return (
    <>
      <div style={{ position: "absolute", left: CX - 300, top: 600, width: 600, height: 500, background: "radial-gradient(circle at 50% 70%, rgba(255,210,63,0.9), transparent 60%)", opacity: open }} />
      <Obj x={CX} y={1000} w={560} h={460} from="drop">
        <svg viewBox="-280 -230 560 460" width="100%" height="100%" style={{ overflow: "visible" }}>
          <rect x={-240} y={-40} width={480} height={250} rx={30} fill={t.style === "cartoon" ? "#B5651D" : "#3B2A1C"} {...S} />
          <rect x={-240} y={30} width={480} height={30} fill={t.accent} {...S} />
          <rect x={-40} y={-20} width={80} height={100} rx={14} fill={t.accent} {...S} />
          <g transform={`translate(0 -40) rotate(${-open * 35} -240 0)`}>
            <path d="M-240 0 L-240 -60 Q0 -170 240 -60 L240 0 Z" fill={t.style === "cartoon" ? "#C97B2E" : "#4A3524"} {...S} />
          </g>
        </svg>
      </Obj>
      <Sparkles x={CX} y={880} r={260} n={10} delay={14} color={t.style === "cartoon" ? "#fff" : YELLOW} />
    </>
  );
};

export const Bouclier: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const d = lin(4, 16);
  return (
    <>
      <Rain n={60} speed={60} opacity={0.8} />
      <Obj x={CX} y={980} w={460} h={520}>
        <svg viewBox="-230 -260 460 520" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path d="M0 -230 L190 -160 Q200 80 0 240 Q-200 80 -190 -160 Z" fill={t.ok} {...S} strokeWidth={S.strokeWidth + 4} />
          <path d="M-80 0 L-20 60 L90 -70" fill="none" stroke="#fff" strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
        </svg>
      </Obj>
      <Svg>
        {Array.from({ length: 8 }).map((_, i) => {
          const l = (f + i * 4) % 16;
          const x = CX - 180 + i * 50;
          return <circle key={i} cx={x + (i % 2 ? 1 : -1) * l * 6} cy={720 - Math.sin((l / 16) * Math.PI) * 50} r={8} fill={t.water} opacity={1 - l / 16} />;
        })}
      </Svg>
    </>
  );
};

/** Panneau de limitation : 130 qui se retourne en 110. */
export const Panneau: React.FC = () => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const flip = lin(8, 18, Easing.inOut(Easing.cubic));
  const showNew = flip > 0.5;
  return (
    <>
      <Svg>
        <rect x={CX - 16} y={1150} width={32} height={400} fill={t.metal} {...S} />
      </Svg>
      <Obj x={CX} y={930} w={520} h={520}>
        <div style={{ width: "100%", height: "100%", transform: `perspective(1200px) rotateY(${flip * 180 + (showNew ? 180 : 0)}deg)` }}>
          <svg viewBox="-260 -260 520 520" width="100%" height="100%" style={{ overflow: "visible" }}>
            <circle r={250} fill="#fff" {...S} strokeWidth={S.strokeWidth + 4} />
            <circle r={210} fill="#fff" stroke="#E53935" strokeWidth={60} />
            <text x={0} y={62} textAnchor="middle" fontFamily="Montserrat, Inter, sans-serif" fontWeight={900} fontSize={175} fill="#111" letterSpacing={-8}>
              {showNew ? "110" : "130"}
            </text>
          </svg>
        </div>
      </Obj>
      <Label text={showNew ? "Sous la pluie" : "Par temps sec"} x={CX} y={1300} delay={showNew ? 18 : 2} />
    </>
  );
};

export const Loi: React.FC = () => {
  const { lin } = useB();
  const t = useT();
  const S = useS();
  const hit = lin(4, 10, Easing.in(Easing.quad));
  return (
    <Shake at={10} amp={18}>
      <Svg>
        <g transform={`translate(${CX} 1180)`}>
          <rect x={-260} y={-60} width={520} height={110} rx={20} fill={t.style === "cartoon" ? "#B5651D" : "#3B2A1C"} {...S} />
          <rect x={-200} y={-120} width={400} height={70} rx={16} fill={t.style === "cartoon" ? "#C97B2E" : "#4A3524"} {...S} />
        </g>
        <g transform={`translate(${CX + 60} 1040) rotate(${lerp(-60, 0, hit)} 220 40)`}>
          <rect x={-140} y={-70} width={260} height={130} rx={30} fill={t.style === "cartoon" ? "#B5651D" : "#5A4130"} {...S} />
          <rect x={110} y={-10} width={330} height={40} rx={18} fill={t.style === "cartoon" ? "#C97B2E" : "#6B4E39"} {...S} />
        </g>
        {hit >= 1 &&
          [0, 1, 2, 3, 4].map((i) => {
            const a = Math.PI + (i / 4) * Math.PI;
            return <line key={i} x1={CX + Math.cos(a) * 300} y1={1120 + Math.sin(a) * 120} x2={CX + Math.cos(a) * 380} y2={1120 + Math.sin(a) * 160} stroke={t.accent} strokeWidth={14} strokeLinecap="round" />;
          })}
      </Svg>
      <Label text="Code de la route" x={CX} y={760} delay={12} />
    </Shake>
  );
};

export const Spot: React.FC = () => {
  const { f, sp } = useB();
  const k = sp(0, 10, 120);
  return (
    <>
      <svg style={abs} width={1080} height={1920}>
        <path d={`M${CX - 60} 560 L${CX + 60} 560 L${CX + 330} 1330 L${CX - 330} 1330 Z`} fill="rgba(255,244,220,0.3)" opacity={k} />
        <ellipse cx={CX} cy={1330} rx={330 * k} ry={60 * k} fill="rgba(255,244,220,0.45)" />
      </svg>
      <Big text="?" y={1000} size={520} k={sp(6, 5, 200)} rotate={Math.sin(f / 4) * 8} />
    </>
  );
};

export const Commentaire: React.FC = () => {
  const { f } = useB();
  const t = useT();
  const S = useS();
  return (
    <>
      <Obj x={CX} y={980} w={600} h={460} from="spin">
        <svg viewBox="-300 -230 600 460" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path d="M-260 -180 Q-260 -210 -230 -210 L230 -210 Q260 -210 260 -180 L260 100 Q260 130 230 130 L-60 130 L-150 210 L-130 130 L-230 130 Q-260 130 -260 100 Z" fill={t.style === "cartoon" ? "#fff" : "#1F1F28"} {...S} strokeWidth={S.strokeWidth + 4} />
          {[-120, 0, 120].map((x, i) => (
            <circle key={x} cx={x} cy={-40 - Math.max(0, Math.sin((f - i * 4) / 3.5)) * 30} r={36} fill={t.style === "cartoon" ? ["#FF7EB6", "#3A86FF", "#FFD23F"][i] : YELLOW} {...S} />
          ))}
        </svg>
      </Obj>
      <Svg>
        {[0, 1, 2, 3].map((i) => {
          const l = (f + i * 11) % 40;
          return (
            <path key={i} d="M0 12 C-30 -10 -24 -38 0 -22 C24 -38 30 -10 0 12 Z" transform={`translate(${CX + 200 + Math.sin(l / 4 + i) * 30 - i * 40} ${760 - l * 9}) scale(1.6)`} fill={t.danger} {...S} strokeWidth={4} opacity={1 - l / 40} />
          );
        })}
      </Svg>
    </>
  );
};

export const Calendrier: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const S = useS();
  const flip = lin(4, 16);
  return (
    <>
      <Rain n={40} speed={50} opacity={0.7} />
      <Obj x={CX} y={980} w={480} h={520}>
        <svg viewBox="-240 -260 480 520" width="100%" height="100%" style={{ overflow: "visible" }}>
          <rect x={-220} y={-200} width={440} height={440} rx={40} fill={t.style === "cartoon" ? "#fff" : "#1F1F28"} {...S} strokeWidth={S.strokeWidth + 2} />
          <rect x={-220} y={-200} width={440} height={110} rx={40} fill={t.danger} {...S} />
          {[-120, 120].map((x) => (
            <rect key={x} x={x - 14} y={-240} width={28} height={80} rx={12} fill={t.metal} {...S} />
          ))}
          <text x={0} y={130} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={200} fill={t.style === "cartoon" ? "#1E1B2E" : "#fff"}>
            ?
          </text>
          <g transform={`translate(0 -90) scale(1 ${1 - flip})`} opacity={1 - flip}>
            <rect x={-220} y={0} width={440} height={330} fill={t.style === "cartoon" ? "#fff" : "#1F1F28"} {...S} />
            <text x={0} y={220} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={180} fill={t.style === "cartoon" ? "#1E1B2E" : "#fff"}>
              {(Math.floor(f / 3) % 28) + 1}
            </text>
          </g>
        </svg>
      </Obj>
    </>
  );
};

export const Eclair: React.FC = () => {
  const { f } = useB();
  const t = useT();
  const S = useS();
  const flash = f < 12 ? Math.max(0, 1 - Math.abs(f - 4) / 4) : 0;
  return (
    <>
      <Rain n={90} speed={65} />
      <Obj x={CX} y={900} w={420} h={700} from="drop">
        <svg viewBox="-210 -350 420 700" width="100%" height="100%" style={{ overflow: "visible" }}>
          <path d="M40 -330 L-150 40 L-10 40 L-80 330 L160 -60 L20 -60 L110 -330 Z" fill={t.accent} {...S} strokeWidth={S.strokeWidth + 4} />
        </svg>
      </Obj>
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash * 0.8 }} />
    </>
  );
};

export const BigText: React.FC<{ text: string; size?: number; color?: string }> = ({ text, size = 300, color }) => {
  const { f, sp } = useB();
  return <Big text={text} y={960} size={size} color={color} k={sp(0, 7, 160)} rotate={Math.sin(f / 6) * 2} />;
};

/** Carte « RÉFLEXE n ». */
export const ReflexeCard: React.FC<{ n: number; entry: "slam" | "spin" | "zoom" }> = ({ n, entry }) => {
  const { f, sp } = useB();
  const t = useT();
  if (t.style === "nuit") {
    const k = sp(0, 16, 120);
    const line = interpolate(f, [4, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    return (
      <>
        <div style={{ position: "absolute", left: 0, top: 700, width: 1080, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#fff", letterSpacing: "0.25em", opacity: k }}>RÉFLEXE</div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 770,
            width: 1080,
            textAlign: "center",
            fontFamily: "Montserrat",
            fontWeight: 900,
            fontSize: 460,
            lineHeight: 1,
            color: YELLOW,
            textShadow: "0 0 60px rgba(255,201,60,0.5)",
            transform: `scale(${lerp(1.4, 1, k)})`,
            opacity: k,
            filter: `blur(${(1 - k) * 10}px)`,
          }}
        >
          {n}
        </div>
        <div style={{ position: "absolute", left: 540 - 220 * line, top: 1290, width: 440 * line, height: 10, borderRadius: 5, background: YELLOW }} />
        <div style={{ position: "absolute", left: 0, top: 1320, width: 1080, display: "flex", justifyContent: "center", gap: 20 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ width: 26, height: 26, borderRadius: 13, background: i <= n ? YELLOW : "#333" }} />
          ))}
        </div>
      </>
    );
  }
  const k = sp(0, entry === "slam" ? 9 : 8, 150);
  const tr = entry === "slam" ? `translateY(${(1 - k) * -1300}px)` : entry === "spin" ? `rotate(${(1 - k) * 720}deg) scale(${k})` : `scale(${0.05 + k * 0.95})`;
  return (
    <div style={{ position: "absolute", left: CX - 330, top: 560, width: 660, height: 720, transform: tr, filter: `drop-shadow(0 22px 0 ${t.ink})` }}>
      <div style={{ width: "100%", height: "100%", background: "#fff", border: `12px solid ${t.ink}`, borderRadius: 70, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin(f / 8) * 2 - 2}deg)` }}>
        <div style={{ fontFamily: t.font, fontSize: 110, color: t.ink }}>RÉFLEXE</div>
        <div style={{ fontFamily: t.font, fontSize: 320, lineHeight: 0.9, marginTop: 30, color: ["#FF5A5F", "#3A86FF", "#2EC4B6"][n - 1], WebkitTextStroke: `26px ${t.ink}`, paintOrder: "stroke fill", textShadow: `0 22px 0 ${t.ink}`, transform: `scale(${sp(8, 6, 260)})` }}>{n}</div>
        <div style={{ display: "flex", gap: 18, marginTop: 30 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ width: 44, height: 44, borderRadius: 22, border: `7px solid ${t.ink}`, background: i <= n ? "#FFD23F" : "#EEE" }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const BarreProgression: React.FC = () => {
  const { f, lin } = useB();
  const t = useT();
  const k = lin(0, 34, Easing.inOut(Easing.quad));
  const cartoon = t.style === "cartoon";
  return (
    <>
      <div style={{ position: "absolute", left: 90, top: 1150, width: 800, height: 60, background: cartoon ? "#fff" : "#1F1F28", border: `${cartoon ? 8 : 4}px solid ${cartoon ? t.ink : "#444"}`, borderRadius: 40, overflow: "hidden" }}>
        <div style={{ width: `${k * 100}%`, height: "100%", background: cartoon ? `repeating-linear-gradient(135deg, #2EC4B6 0 30px, #8AC926 30px 60px)` : YELLOW, backgroundPosition: `${f * 3}px 0` }} />
      </div>
      <div style={{ position: "absolute", left: lerp(40, 560, k), top: 930 + Math.abs(Math.sin(f / 2.5)) * -10, width: 300, height: 180, filter: cartoon ? undefined : "drop-shadow(0 0 30px rgba(255,201,60,0.4))" }}>
        <CarSide color={t.main} wheel={f * 30} mood="happy" eyes={t.eyes} />
      </div>
      <Label text="Fin de la vidéo" x={820} y={1270} delay={20} size={34} />
    </>
  );
};

export const Fini: React.FC = () => {
  const t = useT();
  return (
    <>
      <Check at={2} y={950} r={220} />
      <Sparkles x={CX} y={950} r={320} n={12} delay={10} color={t.style === "cartoon" ? "#fff" : YELLOW} />
    </>
  );
};

/** Panneau « sens interdit / interdiction ». */
export const Interdit: React.FC = () => {
  const { f } = useB();
  const t = useT();
  const S = useS();
  return (
    <Obj x={CX} y={CY} w={520} h={520} from="spin">
      <svg viewBox="-260 -260 520 520" width="100%" height="100%" style={{ overflow: "visible", transform: `rotate(${Math.sin(f / 5) * 4}deg)` }}>
        <circle r={240} fill={t.danger} {...S} strokeWidth={S.strokeWidth + 4} />
        <rect x={-170} y={-45} width={340} height={90} rx={14} fill="#fff" {...S} />
      </svg>
    </Obj>
  );
};

/** Triangle « attention ». */
export const Attention: React.FC = () => {
  const { f } = useB();
  const t = useT();
  const S = useS();
  return (
    <Shake at={4} amp={14}>
      <Obj x={CX} y={CY} w={600} h={540}>
        <svg viewBox="-300 -270 600 540" width="100%" height="100%" style={{ overflow: "visible", transform: `scale(${1 + Math.max(0, Math.sin(f / 3)) * 0.04})` }}>
          <path d="M0 -240 L270 220 L-270 220 Z" fill={t.accent} {...S} strokeWidth={S.strokeWidth + 6} strokeLinejoin="round" />
          <path d="M0 -150 L190 170 L-190 170 Z" fill="none" stroke={t.danger} strokeWidth={22} strokeLinejoin="round" />
          <rect x={-18} y={-70} width={36} height={150} rx={18} fill={t.ink} />
          <circle cy={125} r={22} fill={t.ink} />
        </svg>
      </Obj>
    </Shake>
  );
};

/** Roue bloquée : elle ne tourne plus, cadenas + traces de glisse. */
export const RoueBloquee: React.FC = () => {
  const { f, sp } = useB();
  const t = useT();
  const S = useS();
  const slide = Math.min(f, 30) * 6;
  return (
    <>
      <Svg>
        <rect x={0} y={1200} width={1080} height={260} fill={t.style === "cartoon" ? "#6C6F8A" : "#1E1F26"} {...S} />
        <rect x={CX - 40 - slide} y={1196} width={slide + 80} height={16} rx={8} fill={t.ink} opacity={0.8} />
        <g transform={`translate(${CX + 60 + slide * 0.4} 1020)`}>
          <circle r={180} fill={t.style === "cartoon" ? "#2B2840" : "#121216"} {...S} strokeWidth={S.strokeWidth + 2} />
          {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-12} y={-180} width={24} height={26} fill={t.style === "cartoon" ? "#4A4660" : "#2A2A32"} transform={`rotate(${i * 22.5})`} />)}
          <circle r={95} fill={t.metal} {...S} />
          <g transform={`scale(${sp(6, 7, 220)})`}>
            <path d="M-45 -20 L-45 -60 A45 45 0 0 1 45 -60 L45 -20" fill="none" stroke={t.ink} strokeWidth={20} />
            <rect x={-70} y={-25} width={140} height={110} rx={20} fill={t.accent} {...S} />
            <circle cy={20} r={14} fill={t.ink} />
          </g>
        </g>
        {Array.from({ length: 8 }).map((_, i) => {
          const l = (f * 1.5 + i * 4) % 20;
          return <circle key={i} cx={CX - 120 - l * 8} cy={1180 - l * 4 + i * 3} r={16 + l} fill={t.style === "cartoon" ? "#ddd" : "rgba(200,200,210,0.5)"} opacity={1 - l / 20} />;
        })}
      </Svg>
    </>
  );
};

export { Shake };
