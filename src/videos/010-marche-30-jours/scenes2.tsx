import React from "react";
import {
  BigX,
  Blob,
  Boil,
  BoilG,
  Burst,
  C,
  CX,
  CalPage,
  Check,
  Confetti,
  Easing,
  Face,
  Gauge,
  Guy,
  Heart,
  INK,
  Label,
  Scene,
  Sfx,
  Star,
  Svg,
  TITLE,
  BODY,
  Tag,
  interpolate,
  lerp,
  rnd,
  useS,
} from "./cartoon";
import { Brain, ChronoContent, Stomach } from "./scenes1";

// Scènes de ~35 s à la fin.

// ------------------------------------------------------------------ Jour 14

export const S28: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const v = lin(35.9, 36.6, Easing.out(Easing.back(1.6)));
    const k = pop(35.68, 9, 170);
    const mood = v < 0.35 ? "sad" : v < 0.7 ? "calm" : "happy";
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 900) scale(${k}) translate(${-CX} -900)`}>
            <Gauge x={CX} y={1050} r={340} v={v} colors={[C.red, C.orange, C.yellow, C.green]} />
            <g transform={`translate(${CX} 620)`}>
              <circle r={120} fill={C.yellow} stroke={INK} strokeWidth={10} />
              <Face x={0} y={0} s={1.6} mood={mood} />
            </g>
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={35.66} to={37.04} bg={C.blue} pattern="rays" trans="spin" name="28 humeur">
      <Inner />
      <Label text="TON HUMEUR" t={35.7} y={290} size={110} />
      <Label text="REMONTE" t={36.34} y={1180} size={120} color={C.yellow} rotate={-3} anim="slam" />
      <Sfx t={35.95} name="slide_up" vol={0.45} />
    </Scene>
  );
};

const Storm: React.FC<{ x: number; y: number; s: number; k: number; f: number }> = ({ x, y, s, k, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s * k})`}>
    <Blob circles={[[-120, 0, 90], [0, -50, 110], [120, 0, 90], [0, 30, 100]]} fill="#5E6475" sw={8} />
    <Face x={0} y={0} s={1} mood="angry" blink={false} />
    {f % 10 < 5 && <path d="M-20 100 L-60 190 L-10 180 L-40 270 L40 150 L-5 160 L20 100 Z" fill={C.yellow} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
  </g>
);

export const S29: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(37.06, 9, 160);
    return (
      <Boil>
        <Svg>
          <Guy x={CX} y={1320} s={1.15} walk={f * 0.4} mood="sad" shirt={C.teal} />
          <Storm x={CX + Math.sin(f / 8) * 30} y={560} s={1.4} k={k} f={f} />
          {Array.from({ length: 8 }, (_, i) => {
            const e = ((f * 1.3 + i * 7) % 20) / 20;
            return <line key={i} x1={CX - 160 + i * 45} y1={720 + e * 260} x2={CX - 170 + i * 45} y2={760 + e * 260} stroke={C.blue} strokeWidth={8} strokeLinecap="round" opacity={(1 - e) * k} />;
          })}
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={37.04} to={38.3} bg="#8C93A8" pattern="stripes" trans="wipeD" name="29 la marche aide">
      <Inner />
      <Label text="LA MARCHE AIDE" t={37.1} y={290} size={95} />
      <Sfx t={37.1} name="buzz" vol={0.25} />
    </Scene>
  );
};

export const S30: React.FC = () => {
  const Inner = () => {
    const { f, pop, lin } = useS();
    const shrink = 1 - lin(38.4, 38.9, Easing.in(Easing.back(2)));
    const sun = pop(38.85, 9, 160);
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX + 30} 560) scale(${sun}) rotate(${f * 2})`}>
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={-12} y={-220} width={24} height={64} rx={12} fill={C.yellow} stroke={INK} strokeWidth={6} transform={`rotate(${i * 36})`} />
            ))}
            <circle r={140} fill={C.yellow} stroke={INK} strokeWidth={10} />
            <g transform={`rotate(${-f * 2})`}>
              <Face x={0} y={0} s={1.3} mood="happy" />
            </g>
          </g>
          {shrink > 0.02 && <Storm x={CX} y={560} s={1.4} k={shrink} f={f} />}
          <Burst x={CX} y={560} r0={120} r1={330} k={lin(38.85, 39.3)} n={12} />
          <Guy x={CX} y={1320} s={1.15} mood={sun > 0.5 ? "happy" : "sad"} shirt={C.teal} armsUp={sun * 0.8} />
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={38.3} to={39.48} bg={C.sky} pattern="rays" trans="circle" sfx="swish" name="30 baisser le stress">
      <Inner />
      <Label text="MOINS DE STRESS" t={38.88} y={290} size={105} anim="stretch" />
      <Sfx t={38.85} name="pop" />
      <Sfx t={38.9} name="sparkle" vol={0.4} />
    </Scene>
  );
};

export const S31: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const cols = [C.orange, C.blue, C.pink, C.green, C.purple, C.red, C.yellow];
    return (
      <Svg>
        {cols.map((col, i) => {
          const k = pop(39.5 + i * 0.08, 8, 200);
          const row = i % 2;
          const x = 120 + i * 115;
          const y = 1080 + row * 160;
          return (
            <g key={i} transform={`translate(0 ${(1 - k) * 600})`}>
              <Guy x={x} y={y} s={0.62} mood="happy" shirt={col} armsUp={0.4 + 0.3 * Math.sin(f / 4 + i)} flip={i % 2 === 1} />
            </g>
          );
        })}
      </Svg>
    );
  };
  return (
    <Scene from={39.48} to={40.56} bg={C.teal} pattern="checker" trans="slideL" name="31 beaucoup de gens">
      <Inner />
      <Label text="BEAUCOUP DE GENS" t={39.5} y={330} size={100} />
      <Label text="SE SENTENT..." t={40.1} y={445} size={80} color={C.yellow} rotate={2} anim="slide" />
      <Sfx t={39.5} name="pop2" />
      <Sfx t={39.7} name="pop2" />
      <Sfx t={39.9} name="pop2" />
    </Scene>
  );
};

export const S32: React.FC = () => {
  const Inner = () => {
    const { pop, f, lin } = useS();
    const a = pop(40.56, 9, 190);
    const b = pop(41.2, 9, 190);
    const sand = lin(41.25, 41.9, Easing.linear);
    return (
      <Svg>
        {/* calme : visage zen qui flotte */}
        <g transform={`translate(270 ${850 + Math.sin(f / 7) * 18}) scale(${a})`}>
          <circle r={190} fill={C.white} stroke={INK} strokeWidth={10} opacity={0.35} />
          <circle r={150} fill={C.skin} stroke={INK} strokeWidth={10} />
          <Face x={0} y={0} s={1.6} mood="calm" blink={false} />
          <text y={270} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={C.white} stroke={INK} strokeWidth={9} paintOrder="stroke">
            CALMES
          </text>
        </g>
        {/* patient : sablier */}
        <g transform={`translate(700 850) scale(${b}) rotate(${Math.sin(f / 9) * 6})`}>
          <rect x={-120} y={-200} width={240} height={34} rx={14} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
          <rect x={-120} y={166} width={240} height={34} rx={14} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
          <path d="M-95 -166 L95 -166 L15 0 L95 166 L-95 166 L-15 0 Z" fill="#E8F4FF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M${-80 * (1 - sand)} ${-150 + sand * 135} L${80 * (1 - sand)} ${-150 + sand * 135} L10 -10 L-10 -10 Z`} fill={C.yellow} />
          <path d={`M-80 150 L80 150 L${80 - sand * 50} ${150 - sand * 110} L${-80 + sand * 50} ${150 - sand * 110} Z`} fill={C.yellow} />
          <line x1={0} y1={-10} x2={0} y2={150} stroke={C.yellow} strokeWidth={6} />
          <text y={290} textAnchor="middle" fontFamily={TITLE} fontSize={78} fill={C.white} stroke={INK} strokeWidth={9} paintOrder="stroke" transform={`rotate(${-Math.sin(f / 9) * 6})`}>
            PATIENTS
          </text>
        </g>
      </Svg>
    );
  };
  return (
    <Scene from={40.56} to={41.82} bg={C.green} pattern="dots" trans="wipeU" name="32 calmes patients">
      <Inner />
      <Label text="PLUS..." t={40.4} y={330} size={110} />
      <Sfx t={40.56} name="pop" />
      <Sfx t={41.2} name="pop" />
    </Scene>
  );
};

export const S33: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(41.84, 8, 160);
    const m = pop(42.3, 8, 200);
    return (
      <Svg>
        {Array.from({ length: 9 }, (_, i) => {
          const x = CX - 360 + i * 90;
          const h = (180 + 80 * Math.sin(f / 2 + i * 1.7)) * k;
          return (
            <path
              key={i}
              d={`M${x - 55} 1320 Q${x - 40} ${1320 - h * 0.6} ${x} ${1320 - h} Q${x + 40} ${1320 - h * 0.6} ${x + 55} 1320 Z`}
              fill={i % 2 ? C.yellow : C.red}
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
          );
        })}
        <BoilG>
          
            <g transform={`translate(0 ${(1 - k) * 500})`}>
              <Guy x={CX} y={1300} s={1.3} mood="determined" shirt={C.purple} armsUp={0.5 + m * 0.5} />
            </g>
          
        </BoilG>
        <Burst x={CX} y={780} r0={300} r1={420} k={Math.min(0.99, Math.max(0, (f - 14) / 14))} n={14} sw={12} />
      </Svg>
    );
  };
  return (
    <Scene from={41.82} to={43.0} bg={C.orange} pattern="rays" trans="zoom" name="33 motivés">
      <Inner />
      <Label text="MOTIVÉS !" t={42.3} y={300} size={150} color={C.yellow} anim="slam" />
      <Sfx t={42.3} name="stamp" vol={0.7} />
      <Sfx t={42.35} name="tada" vol={0.45} />
    </Scene>
  );
};

// ------------------------------------------------------------------ Jour 21

export const S35: React.FC = () => {
  const Inner = () => {
    const { pop, lin, f } = useS();
    const mus = pop(44.96, 7, 200);
    const bars = lin(44.3, 45.0, Easing.out(Easing.cubic));
    const flex = 1 + mus * 0.35;
    return (
      <Boil>
        <Svg>
          {/* jambe stylisée (cuisse + mollet) vue de côté */}
          <g transform={`translate(${CX - 120} 560)`}>
            <path d="M-70 0 L70 0 L60 330 L-40 330 Z" fill={C.skin} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <ellipse cx={45} cy={150} rx={45 * flex} ry={110} fill={C.skin} stroke={INK} strokeWidth={8} />
            <path d="M-40 330 L60 330 L40 640 L-30 640 Z" fill={C.skin} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <ellipse cx={-35} cy={450} rx={40 * flex} ry={95} fill={C.skin} stroke={INK} strokeWidth={8} />
            <rect x={-80} y={-40} width={170} height={110} rx={30} fill="#3B4A8C" stroke={INK} strokeWidth={10} />
            <path d="M-45 640 L45 640 Q150 650 160 700 L160 730 L-55 730 Z" fill={C.white} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <path d="M-55 712 L160 712" stroke={C.red} strokeWidth={10} />
            {mus > 0.3 &&
              [0, 1, 2].map((i) => (
                <line key={i} x1={110 + i * 10} y1={80 + i * 60} x2={150 + i * 10} y2={70 + i * 60} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.7 + 0.3 * Math.sin(f + i)} />
              ))}
          </g>
          {/* jauge de force */}
          <g transform={`translate(${CX + 230} 1180)`}>
            <rect x={-60} y={-560} width={120} height={580} rx={30} fill={C.white} stroke={INK} strokeWidth={10} />
            {Array.from({ length: 5 }, (_, i) => (
              <rect key={i} x={-40} y={-90 - i * 108} width={80} height={90} rx={14} fill={[C.red, C.orange, C.yellow, C.green, C.green][i]} stroke={INK} strokeWidth={6} opacity={bars * 5 > i ? 1 : 0.12} />
            ))}
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={43.98} to={45.46} bg={C.blue} pattern="stripes" trans="wipeU" name="35 jambes solides">
      <Inner />
      <Label text="TES JAMBES" t={44.0} y={300} size={110} anim="slide" />
      <Label text="PLUS SOLIDES" t={44.96} y={1250} size={100} color={C.yellow} rotate={-2} anim="slam" />
      <Sfx t={44.35} name="slide_up" vol={0.4} />
      <Sfx t={44.96} name="boing" vol={0.45} />
    </Scene>
  );
};

export const S36: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const soft = lin(46.0, 46.4);
    const n = 9;
    return (
      <Boil>
        <Svg>
          {Array.from({ length: n }, (_, i) => {
            const u = i / (n - 1);
            const y = 540 + u * 680;
            const sway = soft * Math.sin(f / 5 + u * 3) * 60 * Math.sin(u * Math.PI);
            const stiff = (1 - soft) * (i % 2 ? 6 : -6) * (f % 4 < 2 ? 1 : -1);
            const x = CX + sway + stiff;
            const ang = soft * Math.cos(f / 5 + u * 3) * 14;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`}>
                <rect x={-95} y={-30} width={190} height={60} rx={30} fill={C.white} stroke={INK} strokeWidth={9} />
                <rect x={-30} y={-48} width={60} height={22} rx={8} fill={soft > 0.5 ? C.green : C.red} stroke={INK} strokeWidth={5} />
              </g>
            );
          })}
          {soft < 0.6 &&
            [0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${CX + (i % 2 ? 160 : -160)} ${650 + i * 150} l${i % 2 ? 40 : -40} -20 l${i % 2 ? -20 : 20} 30 l${i % 2 ? 40 : -40} -10`} stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={1 - soft} />
            ))}
          {soft > 0.6 && (
            <g transform={`translate(${CX + 260} 640) scale(${soft})`}>
              <circle r={90} fill={C.green} stroke={INK} strokeWidth={10} />
              <Check x={0} y={4} r={46} k={soft} color={C.white} />
            </g>
          )}
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={45.46} to={46.74} bg={C.pink} pattern="dots" trans="diag" name="36 dos moins raide">
      <Inner />
      <Label text="TON DOS" t={45.5} y={300} size={110} />
      <Label text="MOINS RAIDE" t={46.06} y={1270} size={100} color={C.yellow} rotate={2} anim="stretch" />
      <Sfx t={46.06} name="whoosh" vol={0.4} />
    </Scene>
  );
};

export const S37: React.FC = () => {
  const Inner = () => {
    const { f, pop, lin } = useS();
    const k = pop(46.76, 9, 170);
    const bend = Math.sin(f / 6) * 35;
    const oil = lin(47.0, 47.6);
    const gear = (r: number, teeth: number, rot: number, col: string) => (
      <g transform={`rotate(${rot})`}>
        {Array.from({ length: teeth }, (_, i) => (
          <rect key={i} x={-14} y={-r - 26} width={28} height={40} rx={6} fill={col} stroke={INK} strokeWidth={6} transform={`rotate(${(i * 360) / teeth})`} />
        ))}
        <circle r={r} fill={col} stroke={INK} strokeWidth={8} />
        <circle r={r * 0.35} fill={C.white} stroke={INK} strokeWidth={6} />
      </g>
    );
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 860) scale(${k})`}>
            {/* os du haut */}
            <g transform="rotate(-10)">
              <rect x={-30} y={-420} width={60} height={360} rx={26} fill={C.cream} stroke={INK} strokeWidth={9} />
              <circle cx={-30} cy={-420} r={36} fill={C.cream} stroke={INK} strokeWidth={9} />
              <circle cx={30} cy={-420} r={36} fill={C.cream} stroke={INK} strokeWidth={9} />
            </g>
            {/* os du bas qui plie */}
            <g transform={`rotate(${bend})`}>
              <rect x={-30} y={60} width={60} height={360} rx={26} fill={C.cream} stroke={INK} strokeWidth={9} />
              <circle cx={-30} cy={420} r={36} fill={C.cream} stroke={INK} strokeWidth={9} />
              <circle cx={30} cy={420} r={36} fill={C.cream} stroke={INK} strokeWidth={9} />
            </g>
            {gear(95, 10, f * 8, C.yellow)}
            <g transform="translate(150 -120)">{gear(50, 7, -f * 15, C.orange)}</g>
          </g>
          {/* burette d'huile */}
          <g transform={`translate(${lerp(1100, 790, k)} 560) rotate(-30)`}>
            <path d="M-70 -50 L70 -50 L80 60 L-80 60 Z" fill={C.red} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <path d="M-60 -50 L-200 -110" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          </g>
          {[0, 1, 2].map((i) => {
            const e = ((f + i * 6) % 18) / 18;
            return oil > 0 ? <path key={i} d={`M${640 - e * 120} ${520 + e * 200} q-12 22 0 30 q12 -8 0 -30 Z`} fill="#F2B705" stroke={INK} strokeWidth={4} opacity={oil * (1 - e)} /> : null;
          })}
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={46.74} to={48.52} bg={C.purple} pattern="rays" trans="circle" name="37 articulations">
      <Inner />
      <Label text="TES ARTICULATIONS" t={46.8} y={290} size={95} />
      <Label text="BOUGENT MIEUX" t={47.66} y={1290} size={100} color={C.yellow} rotate={-2} anim="slide" />
      <Sfx t={47.0} name="click" />
      <Sfx t={47.2} name="click" />
      <Sfx t={47.66} name="sparkle" vol={0.4} />
    </Scene>
  );
};

export const S38: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const steps = 5;
    const sw = 140;
    const sh = 110;
    const x0 = 90;
    const yb = 1330;
    const p = lin(48.6, 50.4, Easing.linear) * (steps - 0.6);
    const i = Math.floor(p);
    const fr = p - i;
    const gx = x0 + (i + 1) * sw + 30 + fr * 60;
    const gy = yb - (i + Math.min(1, fr * 2)) * sh;
    return (
      <Svg>
        {Array.from({ length: steps + 1 }, (_, s) => (
          <rect key={s} x={x0 + s * sw} y={yb - s * sh} width={1080} height={sh + 2} fill={s % 2 ? "#E9D8C4" : "#F3E6D6"} stroke={INK} strokeWidth={8} />
        ))}
        <BoilG>
          
            <Guy x={gx} y={gy} s={0.95} walk={f * 0.45} mood="happy" shirt={C.orange} />
          
        </BoilG>
        <g transform={`translate(${gx + 120} ${gy - 420})`}>
          <Blob circles={[[0, 0, 40], [40, -10, 34], [-35, 8, 30]]} fill={C.white} sw={6} />
          <Check x={2} y={2} r={22} k={1} />
        </g>
      </Svg>
    );
  };
  return (
    <Scene from={48.52} to={50.5} bg={C.sky} pattern="dots" trans="slideU" name="38 escaliers">
      <Inner />
      <Label text="LES ESCALIERS" t={48.9} y={290} size={105} />
      <Label text="SANS T'ESSOUFFLER" t={49.62} y={400} size={85} color={C.yellow} rotate={2} anim="slide" />
      {[48.8, 49.2, 49.6, 50.0].map((t) => (
        <Sfx key={t} t={t} name="tick" vol={0.45} />
      ))}
    </Scene>
  );
};

// ------------------------------------------------------------------ Jour 30 (grand final)

export const S39: React.FC = () => {
  const Inner = () => {
    const { pop, f, lin, at } = useS();
    const k = pop(51.74, 7, 160);
    const shake = f < at(51.74) ? Math.sin(f * 2.2) * 6 : 0;
    const spot = lin(50.5, 50.8);
    return (
      <Svg>
        <rect width={1080} height={1920} fill={INK} opacity={0.55 * spot * (1 - k)} />
        <g transform={`translate(${CX + shake} 860)`}>
          <g transform={`rotate(${f * 1.5})`} opacity={k}>
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M0 0 L-60 -520 L60 -520 Z" fill={C.yellow} opacity={0.6} transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <g transform={`scale(${0.35 + 0.65 * k}) rotate(${(1 - k) * -20})`}>
            <CalPage x={0} y={0} w={480} num={k > 0.05 ? "30" : "?"} top="JOUR" color="#E5A100" />
          </g>
        </g>
        {Array.from({ length: 4 }, (_, i) => (
          <Star key={i} x={CX + Math.cos(i * 1.6 + f / 8) * 330} y={860 + Math.sin(i * 1.6 + f / 8) * 380} r={44 * k} stroke rot={f * 5} />
        ))}
        <Confetti t={51.74} />
      </Svg>
    );
  };
  return (
    <Scene from={50.5} to={52.34} bg={C.purple} pattern="rays" trans="zoom" sfx="whoosh_long" name="39 jour 30">
      <Inner />
      <Label text="ET MAINTENANT..." t={50.6} y={300} size={100} />
      <Sfx t={50.75} name="drumroll" vol={0.6} />
      <Sfx t={51.74} name="tada" vol={0.55} />
    </Scene>
  );
};

export const S40: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const beat = 1 + 0.04 * Math.abs(Math.sin(f * 0.15));
    const k = pop(52.36, 9, 160);
    const glasses = pop(52.9, 9, 200);
    return (
      <Boil>
        <Svg>
          {/* transat */}
          <path d={`M${CX - 300} 1250 L${CX + 260} 1250 M${CX - 250} 1250 L${CX + 160} 900 M${CX + 200} 1250 L${CX - 80} 1060`} stroke="#8B5A3C" strokeWidth={22} strokeLinecap="round" />
          <path d={`M${CX - 230} 1180 L${CX + 140} 880 L${CX + 200} 930 L${CX - 160} 1230 Z`} fill={C.blue} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <g transform={`translate(0 ${(1 - k) * -700})`}>
            <Heart x={CX} y={860} r={210} beat={beat} mood="calm" />
            <g transform={`translate(${CX} ${lerp(600, 820, glasses)})`} opacity={glasses}>
              <rect x={-130} y={-30} width={110} height={70} rx={20} fill={INK} />
              <rect x={20} y={-30} width={110} height={70} rx={20} fill={INK} />
              <rect x={-30} y={-18} width={60} height={14} fill={INK} />
              <rect x={-110} y={-20} width={30} height={14} rx={7} fill="#fff" opacity={0.5} />
            </g>
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={52.34} to={53.48} bg={C.pink} pattern="rays" trans="circle" name="40 cœur travaille moins">
      <Inner />
      <Label text="TON CŒUR" t={52.36} y={290} size={110} />
      <Label text="TRAVAILLE MOINS" t={53.16} y={400} size={95} color={C.yellow} rotate={2} anim="slide" />
      <Sfx t={52.9} name="pop2" />
    </Scene>
  );
};

export const S41: React.FC = () => {
  const Inner = () => {
    const { f, lin, pop } = useS();
    const p = lin(53.7, 54.7, Easing.out(Easing.cubic));
    const bpm = Math.round(lerp(140, 110, p));
    const k = pop(53.5, 9, 170);
    const x0 = 140;
    const x1 = 820;
    const yb = 860;
    let d = `M${x0} ${yb}`;
    for (let x = x0; x <= x1; x += 6) {
      const u = ((x - x0 + f * 14) % (lerp(150, 230, p))) / lerp(150, 230, p);
      let y = yb;
      if (u > 0.4 && u < 0.45) y = yb - 30;
      else if (u >= 0.45 && u < 0.5) y = yb - 170;
      else if (u >= 0.5 && u < 0.55) y = yb + 90;
      d += ` L${x} ${y}`;
    }
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 900) scale(${k}) translate(${-CX} -900)`}>
            <rect x={100 + 14} y={600 + 16} width={760} height={600} rx={50} fill={INK} opacity={0.3} />
            <rect x={100} y={600} width={760} height={600} rx={50} fill="#14213D" stroke={INK} strokeWidth={14} />
            <path d={d} stroke={C.green} strokeWidth={10} fill="none" strokeLinejoin="round" />
            <text x={CX} y={1140} textAnchor="middle" fontFamily={TITLE} fontSize={150} fill={C.green}>
              {bpm}
            </text>
            <text x={CX + 170} y={1140} fontFamily={TITLE} fontSize={56} fill={C.green}>
              BPM
            </text>
            <path d={heartPathSmall(CX - 220, 1090, 40)} fill={C.red} transform={`translate(${CX - 220} 1090) scale(${1 + 0.15 * Math.abs(Math.sin(f / 4))}) translate(${-(CX - 220)} -1090)`} />
          </g>
          <g transform={`translate(${CX + 300} 640) scale(${pop(54.0, 9, 200)})`}>
            <circle r={70} fill={C.yellow} stroke={INK} strokeWidth={8} />
            <path d="M0 -36 L0 30 M-28 4 L0 34 L28 4" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={53.48} to={54.98} bg={C.teal} pattern="zigzag" trans="wipeR" name="41 même effort">
      <Inner />
      <Label text="POUR LE MÊME" t={53.5} y={300} size={100} />
      <Label text="EFFORT" t={54.46} y={1260} size={120} color={C.yellow} rotate={-3} anim="slam" />
      <Sfx t={53.6} name="heart" vol={0.6} />
      <Sfx t={54.3} name="heart" vol={0.5} />
    </Scene>
  );
};

const heartPathSmall = (x: number, y: number, r: number) =>
  `M${x} ${y + r * 0.9} C${x - r * 1.4} ${y - r * 0.1}, ${x - r * 0.9} ${y - r * 1.3}, ${x} ${y - r * 0.45} C${x + r * 0.9} ${y - r * 1.3}, ${x + r * 1.4} ${y - r * 0.1}, ${x} ${y + r * 0.9} Z`;

export const S42: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const v = 0.9 - lin(55.4, 56.0, Easing.out(Easing.back(1.4))) * 0.7;
    const k = pop(55.0, 9, 170);
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 900) scale(${k}) translate(${-CX} -900)`}>
            <Gauge x={CX} y={980} r={330} v={v} />
            {/* poire du tensiomètre */}
            <path d={`M${CX + 120} 1010 Q${CX + 260} 1060 ${CX + 300} 1180`} stroke={INK} strokeWidth={14} fill="none" />
            <ellipse cx={CX + 320} cy={1230} rx={70} ry={90} fill={C.night} stroke={INK} strokeWidth={9} />
            <text x={CX} y={1130} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={INK}>
              TENSION
            </text>
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={54.98} to={56.14} bg={C.green} pattern="checker" trans="blinds" name="42 tension baisse">
      <Inner />
      <Label text="TA TENSION" t={55.0} y={300} size={110} />
      <Label text="PEUT BAISSER" t={55.52} y={410} size={95} color={C.yellow} rotate={2} anim="drop" />
      <Sfx t={55.45} name="slide_down" vol={0.45} />
    </Scene>
  );
};

export const S43: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(56.4, 7, 200);
    return (
      <Svg>
        <rect width={1080} height={1920} fill={INK} opacity={0.6} />
        <ellipse cx={CX} cy={1000} rx={330} ry={560} fill={C.yellow} opacity={0.35} />
        <path d={`M${CX - 90} -50 L${CX + 90} -50 L${CX + 330} 1300 L${CX - 330} 1300 Z`} fill={C.yellow} opacity={0.18} />
        <ellipse cx={CX} cy={1300} rx={300} ry={50} fill={C.yellow} opacity={0.4} />
        <BoilG>
          
            <Guy x={CX} y={1300} s={1.3} mood="wow" shirt={C.orange} armsUp={k * 0.6} />
          
        </BoilG>
        {[-1, 1].map((d) => (
          <text key={d} x={CX + d * 300} y={720} textAnchor="middle" fontFamily={TITLE} fontSize={200 * k} fill={C.yellow} stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(${d * 12 + Math.sin(f / 3) * 4} ${CX + d * 300} 720)`}>
            !
          </text>
        ))}
      </Svg>
    );
  };
  return (
    <Scene from={56.14} to={57.56} bg={C.purple} pattern="plain" trans="spin" name="43 et surtout">
      <Inner />
      <Label text="ET SURTOUT" t={56.3} y={300} size={130} color={C.yellow} anim="slam" />
      <Sfx t={56.35} name="stamp" vol={0.7} />
    </Scene>
  );
};

export const S44: React.FC = () => {
  const Inner = () => {
    const { pop, at, f } = useS();
    const cols = 6;
    const sz = 120;
    const gx = CX - (cols * sz) / 2;
    const gy = 560;
    return (
      <Svg>
        <rect x={gx - 30 + 12} y={gy - 30 + 14} width={cols * sz + 60} height={5 * sz + 60} rx={36} fill={INK} opacity={0.25} />
        <rect x={gx - 30} y={gy - 30} width={cols * sz + 60} height={5 * sz + 60} rx={36} fill={C.white} stroke={INK} strokeWidth={10} />
        {Array.from({ length: 30 }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const t = 57.6 + i * 0.04;
          const k = pop(t, 9, 220);
          const on = f >= at(t);
          return (
            <g key={i}>
              <rect x={gx + c * sz + 8} y={gy + r * sz + 8} width={sz - 16} height={sz - 16} rx={18} fill={on ? C.green : "#EEE"} stroke={INK} strokeWidth={5} />
              {on && <Check x={gx + c * sz + sz / 2} y={gy + r * sz + sz / 2} r={28} k={k} color={C.white} />}
            </g>
          );
        })}
      </Svg>
    );
  };
  return (
    <Scene from={57.56} to={59.0} bg={C.blue} pattern="dots" trans="wipeL" name="44 une habitude">
      <Inner />
      <Label text="UNE HABITUDE" t={57.6} y={300} size={120} anim="stretch" />
      {[57.6, 57.8, 58.0, 58.2, 58.4, 58.6, 58.8].map((t) => (
        <Sfx key={t} t={t} name="tick" vol={0.5} />
      ))}
      <Sfx t={58.82} name="ding" vol={0.45} />
    </Scene>
  );
};

export const Sneaker: React.FC<{ x: number; y: number; s: number; rot?: number; flip?: boolean; color?: string }> = ({ x, y, s, rot = 0, flip = false, color = C.red }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-150 -40 Q-150 -110 -80 -110 L-20 -110 Q10 -60 60 -50 L130 -30 Q170 -20 170 20 L170 40 L-150 40 Z" fill={color} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-160} y={30} width={340} height={40} rx={20} fill={C.white} stroke={INK} strokeWidth={10} />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={-50 + i * 30} y1={-95 + i * 12} x2={-10 + i * 30} y2={-85 + i * 12} stroke={C.white} strokeWidth={9} strokeLinecap="round" />
    ))}
    <path d="M-150 -10 Q-100 -20 -60 0" stroke={C.white} strokeWidth={10} fill="none" />
  </g>
);

export const S45: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(59.02, 9, 170);
    const squeeze = 1 + 0.04 * Math.sin(f / 2.5);
    return (
      <Svg>
        {Array.from({ length: 6 }, (_, i) => {
          const e = ((f + i * 6) % 36) / 36;
          const x = 160 + rnd(i) * 650;
          return (
            <path key={i} d={heartPathSmall(x, 1250 - e * 800, 34)} fill={C.red} stroke={INK} strokeWidth={5} opacity={Math.min(1, (1 - e) * 2)} />
          );
        })}
        <BoilG>
          
            <g transform={`translate(${CX} 900) scale(${k * squeeze} ${k / squeeze}) translate(${-CX} -900)`}>
              <Sneaker x={CX} y={1030} s={1.5} rot={-8} />
              <Guy x={CX - 20} y={1330} s={1.05} mood="love" shirt={C.green} armsUp={0.15} />
            </g>
          
        </BoilG>
      </Svg>
    );
  };
  return (
    <Scene from={59.0} to={60.04} bg={C.pink} pattern="rays" trans="circle" name="45 ne veut plus lâcher">
      <Inner />
      <Label text="QU'IL NE VEUT" t={59.02} y={290} size={100} />
      <Label text="PLUS LÂCHER" t={59.3} y={395} size={110} color={C.yellow} rotate={2} anim="slam" />
      <Sfx t={59.3} name="boing" vol={0.45} />
    </Scene>
  );
};

// ------------------------------------------------------------------ Pas de… pas de… pas de…

const NoItem: React.FC<{ from: number; to: number; xAt: number; bg: string; label: string; trans: "slideL" | "wipeU" | "diag"; children: React.ReactNode; pattern: "stripes" | "dots" | "checker" }> = ({
  from,
  to,
  xAt,
  bg,
  label,
  trans,
  children,
  pattern,
}) => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(from + 0.02, 8, 180);
    const x = pop(xAt, 9, 230);
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 860) scale(${k}) rotate(${Math.sin(f / 5) * 4})`}>{children}</g>
          <BigX x={CX} y={860} r={300} k={x} />
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={from} to={to} bg={bg} pattern={pattern} trans={trans} name={`pas de ${label}`}>
      <Inner />
      <Label text="PAS DE" t={from + 0.02} y={300} size={100} />
      <Tag text={label} t={xAt - 0.15} x={CX} y={1250} bg={C.white} size={56} rotate={-3} />
      <Sfx t={xAt} name="buzz" vol={0.4} />
      <Sfx t={xAt} name="stamp" vol={0.5} />
    </Scene>
  );
};

export const S46: React.FC = () => (
  <NoItem from={60.04} to={60.94} xAt={60.5} bg={C.red} label="salle de sport" trans="slideL" pattern="stripes">
    {/* haltère */}
    <rect x={-260} y={-22} width={520} height={44} rx={20} fill="#C8CCD6" stroke={INK} strokeWidth={9} />
    {[-1, 1].map((d) => (
      <g key={d}>
        <rect x={d * 200 - 40} y={-150} width={80} height={300} rx={26} fill={INK} />
        <rect x={d * 270 - 30} y={-110} width={60} height={220} rx={22} fill="#3B3F52" stroke={INK} strokeWidth={8} />
      </g>
    ))}
  </NoItem>
);

export const S47: React.FC = () => (
  <NoItem from={60.94} to={61.9} xAt={61.5} bg={C.blue} label="matériel" trans="wipeU" pattern="dots">
    {/* kettlebell */}
    <path d="M-110 -120 Q-110 -250 0 -250 Q110 -250 110 -120" stroke={INK} strokeWidth={60} fill="none" />
    <path d="M-110 -120 Q-110 -250 0 -250 Q110 -250 110 -120" stroke="#3B3F52" strokeWidth={36} fill="none" />
    <circle cx={0} cy={40} r={210} fill="#3B3F52" stroke={INK} strokeWidth={12} />
    <ellipse cx={-80} cy={-40} rx={40} ry={24} fill="#fff" opacity={0.25} transform="rotate(-30 -80 -40)" />
    <text y={90} textAnchor="middle" fontFamily={TITLE} fontSize={120} fill={C.white}>
      16
    </text>
  </NoItem>
);

export const S48: React.FC = () => (
  <NoItem from={61.9} to={62.8} xAt={62.18} bg={C.purple} label="abonnement" trans="diag" pattern="checker">
    {/* carte d'abonnement */}
    <rect x={-300 + 14} y={-190 + 16} width={600} height={380} rx={40} fill={INK} opacity={0.3} />
    <rect x={-300} y={-190} width={600} height={380} rx={40} fill={C.yellow} stroke={INK} strokeWidth={12} />
    <rect x={-300} y={-120} width={600} height={70} fill={INK} />
    <rect x={-240} y={10} width={110} height={80} rx={14} fill={C.orange} stroke={INK} strokeWidth={6} />
    <text x={240} y={120} textAnchor="end" fontFamily={TITLE} fontSize={70} fill={INK}>
      49 €/MOIS
    </text>
  </NoItem>
);

export const S49: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(62.82, 9, 170);
    const step = (ph: number) => Math.max(0, Math.sin(ph)) * 80;
    return (
      <Svg>
        {Array.from({ length: 6 }, (_, i) => {
          const y = 1300 - i * 120 + ((f * 6) % 240);
          const x = CX + (i % 2 ? 90 : -90);
          return <ellipse key={i} cx={x} cy={y} rx={34} ry={56} fill={INK} opacity={0.15} />;
        })}
        <BoilG>
          
            <g transform={`translate(0 ${(1 - k) * 800})`}>
              <Sneaker x={CX - 170} y={1000 - step(f / 4)} s={1.05} rot={-6 - step(f / 4) / 8} color={C.orange} />
              <Sneaker x={CX + 180} y={1000 - step(f / 4 + Math.PI)} s={1.05} rot={6 - step(f / 4 + Math.PI) / 8} color={C.orange} />
            </g>
          
        </BoilG>
      </Svg>
    );
  };
  return (
    <Scene from={62.8} to={64.0} bg={C.green} pattern="rays" trans="circle" name="49 tes deux pieds">
      <Inner />
      <Label text="JUSTE" t={62.82} y={290} size={100} />
      <Label text="TES DEUX PIEDS" t={63.4} y={400} size={110} color={C.yellow} rotate={2} anim="slam" />
      <Sfx t={63.0} name="tick" />
      <Sfx t={63.4} name="tick" />
      <Sfx t={63.8} name="tick" />
    </Scene>
  );
};

export const S50: React.FC = () => {
  const Inner = () => {
    const { pop, f, lin } = useS();
    const k = pop(64.02, 9, 160);
    const turn = lin(64.1, 64.4, Easing.inOut(Easing.cubic)) * 180;
    const sand = lin(64.4, 65.08, Easing.linear);
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 860) scale(${k * 1.6}) rotate(${turn + 180})`}>
            <g transform="rotate(180)">
              <rect x={-120} y={-200} width={240} height={34} rx={14} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
              <rect x={-120} y={166} width={240} height={34} rx={14} fill="#8B5A3C" stroke={INK} strokeWidth={8} />
              <path d="M-95 -166 L95 -166 L15 0 L95 166 L-95 166 L-15 0 Z" fill="#E8F4FF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              <path d={`M${-80 * (1 - sand)} ${-150 + sand * 135} L${80 * (1 - sand)} ${-150 + sand * 135} L10 -10 L-10 -10 Z`} fill={C.orange} />
              <path d={`M-80 150 L80 150 L${80 - sand * 50} ${150 - sand * 110} L${-80 + sand * 50} ${150 - sand * 110} Z`} fill={C.orange} />
              {sand > 0 && <line x1={0} y1={-10} x2={0} y2={150} stroke={C.orange} strokeWidth={6} strokeDasharray="10 10" strokeDashoffset={-f * 4} />}
            </g>
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={64.0} to={65.08} bg={C.sky} pattern="stripes" trans="spin" name="50 un peu de temps">
      <Inner />
      <Label text="ET UN PEU" t={64.02} y={290} size={100} />
      <Label text="DE TEMPS" t={64.44} y={1270} size={120} color={C.yellow} rotate={-2} anim="drop" />
      <Sfx t={64.1} name="swish" vol={0.4} />
    </Scene>
  );
};

// ------------------------------------------------------------------ Appel à commenter + boucle

export const S51: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(65.1, 8, 170);
    const arrow = pop(65.6, 9, 200);
    return (
      <Svg>
        <BoilG>
          
            <g transform={`translate(${CX - 20} 860) scale(${k})`}>
              <path d="M-330 -200 Q-330 -260 -270 -260 L270 -260 Q330 -260 330 -200 L330 140 Q330 200 270 200 L-60 200 L-180 310 L-160 200 L-270 200 Q-330 200 -330 140 Z" fill={INK} opacity={0.3} transform="translate(14 16)" />
              <path d="M-330 -200 Q-330 -260 -270 -260 L270 -260 Q330 -260 330 -200 L330 140 Q330 200 270 200 L-60 200 L-180 310 L-160 200 L-270 200 Q-330 200 -330 140 Z" fill={C.white} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={-130 + i * 130} cy={-30 - Math.max(0, Math.sin(f / 3 - i * 0.9)) * 40} r={44} fill={[C.orange, C.pink, C.blue][i]} stroke={INK} strokeWidth={8} />
              ))}
            </g>
          
        </BoilG>
        {/* flèche vers le bouton commentaire de TikTok */}
        <g transform={`translate(${lerp(600, 760, arrow)} 1210) rotate(-25) scale(${arrow})`} opacity={arrow}>
          <path d="M-80 0 L60 0 M20 -45 L70 0 L20 45" stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-80 0 L60 0 M20 -45 L70 0 L20 45" stroke={C.yellow} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
    );
  };
  return (
    <Scene from={65.08} to={66.1} bg={C.orange} pattern="dots" trans="zoom" name="51 dis-moi en commentaire">
      <Inner />
      <Label text="DIS-MOI" t={65.12} y={290} size={120} anim="slam" />
      <Label text="EN COMMENTAIRE" t={65.6} y={1250} size={90} color={C.yellow} rotate={-2} anim="slide" />
      <Sfx t={65.2} name="pop" />
      <Sfx t={65.5} name="click" />
      <Sfx t={65.7} name="click" />
    </Scene>
  );
};

export const S52: React.FC = () => {
  const Inner = () => {
    const { f, pop, lin } = useS();
    const k = pop(66.12, 9, 170);
    const opts = ["10", "15", "20", "30", "45", "60", "?"];
    const spin = lin(66.3, 67.9, Easing.out(Easing.cubic));
    const pos = spin * (opts.length - 1) * 3;
    const idx = Math.floor(pos);
    const fr = pos - idx;
    const cur = spin >= 1 ? "?" : opts[idx % opts.length];
    const nxt = opts[(idx + 1) % opts.length];
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 880) scale(${k})`}>
            <rect x={-340 + 14} y={-260 + 16} width={680} height={520} rx={50} fill={INK} opacity={0.3} />
            <rect x={-340} y={-260} width={680} height={520} rx={50} fill={C.red} stroke={INK} strokeWidth={12} />
            <rect x={-260} y={-180} width={520} height={300} rx={30} fill={C.white} stroke={INK} strokeWidth={10} />
            <clipPath id="reel">
              <rect x={-260} y={-180} width={520} height={300} rx={30} />
            </clipPath>
            <g clipPath="url(#reel)">
              <text x={-40} y={spin >= 1 ? 50 : 50 - fr * 300} textAnchor="middle" fontFamily={TITLE} fontSize={200} fill={INK}>
                {cur}
              </text>
              {spin < 1 && (
                <text x={-40} y={350 - fr * 300} textAnchor="middle" fontFamily={TITLE} fontSize={200} fill={INK}>
                  {nxt}
                </text>
              )}
              <text x={150} y={40} textAnchor="middle" fontFamily={TITLE} fontSize={90} fill={C.red}>
                MIN
              </text>
            </g>
            {[-1, 0, 1].map((i) => (
              <circle key={i} cx={i * 120} cy={190} r={22} fill={(Math.floor(f / 4) + i) % 2 ? C.yellow : C.white} stroke={INK} strokeWidth={6} />
            ))}
            {/* manette */}
            <rect x={340} y={-120} width={40} height={180} rx={18} fill="#C8CCD6" stroke={INK} strokeWidth={8} />
            <circle cx={360} cy={-140 + (spin < 0.2 ? spin * 400 : 0)} r={44} fill={C.yellow} stroke={INK} strokeWidth={8} />
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={66.1} to={68.16} bg={C.yellow} pattern="checker" trans="wipeL" name="52 combien de minutes">
      <Inner />
      <Label text="COMBIEN DE MINUTES" t={66.12} y={290} size={95} />
      <Tag text="tu marches chaque jour ?" t={66.94} x={CX} y={1250} bg={C.white} size={46} rotate={-3} />
      {Array.from({ length: 12 }, (_, i) => (
        <Sfx key={i} t={66.35 + i * 0.12 * (1 + i * 0.08)} name="tick" vol={0.4} />
      ))}
      <Sfx t={67.95} name="ding" vol={0.45} />
    </Scene>
  );
};

export const S53: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const items: { t: number; draw: (k: number) => React.ReactNode }[] = [
      { t: 68.2, draw: (k) => <Heart x={0} y={0} r={80 * k} mood="happy" /> },
      { t: 68.4, draw: (k) => <g transform={`scale(${k * 0.45})`}><Brain x={0} y={0} s={1} /></g> },
      { t: 68.6, draw: (k) => <g transform={`scale(${k * 0.42})`}><Stomach x={-20} y={0} s={1} mood="happy" /></g> },
      { t: 68.8, draw: (k) => <g transform={`scale(${k})`}><path d="M30 -90 A95 95 0 1 0 30 90 A75 75 0 1 1 30 -90 Z" fill={C.yellow} stroke={INK} strokeWidth={8} /></g> },
      { t: 69.0, draw: (k) => <g transform={`scale(${k})`}><circle r={80} fill={C.yellow} stroke={INK} strokeWidth={8} /><Face x={0} y={0} s={0.9} mood="happy" /></g> },
      { t: 69.2, draw: (k) => <g transform={`scale(${k * 0.5})`}><Sneaker x={0} y={0} s={1} /></g> },
    ];
    const rot = f * 3;
    return (
      <Svg>
        <g transform={`translate(${CX} 860)`}>
          <circle r={330} fill="none" stroke={C.white} strokeWidth={10} strokeDasharray="30 26" opacity={0.6} transform={`rotate(${-rot})`} />
          {items.map((it, i) => {
            const k = pop(it.t, 8, 220);
            const a = ((i / items.length) * 360 + rot) * (Math.PI / 180);
            return (
              <g key={i} transform={`translate(${330 * Math.cos(a)} ${330 * Math.sin(a)})`}>
                {it.draw(k)}
              </g>
            );
          })}
          {/* retour arrière */}
          <g transform={`scale(${pop(68.2, 9, 170)})`}>
            <circle r={150} fill={C.white} stroke={INK} strokeWidth={12} />
            <path d="M10 -70 L-70 0 L10 70 Z M90 -70 L10 0 L90 70 Z" fill={C.purple} stroke={INK} strokeWidth={8} strokeLinejoin="round" transform="translate(-10 0)" />
          </g>
        </g>
      </Svg>
    );
  };
  return (
    <Scene from={68.16} to={69.66} bg={C.purple} pattern="rays" trans="circle" name="53 tout ce que je viens de dire">
      <Inner />
      <Label text="TOUT ÇA..." t={68.5} y={300} size={130} />
      {[68.2, 68.4, 68.6, 68.8, 69.0, 69.2].map((t) => (
        <Sfx key={t} t={t} name="pop2" vol={0.45} />
      ))}
    </Scene>
  );
};

export const S54: React.FC = () => (
  <Scene from={69.66} to={71.5} bg={C.yellow} pattern="rays" trans="zoom" name="54 commence avec seulement">
    <ChronoContent t={69.7} fill0={0} />
    <Label text="ÇA COMMENCE AVEC" t={69.7} y={300} size={95} />
    <Label text="SEULEMENT..." t={70.84} y={1230} size={110} color={C.orange} rotate={3} anim="stretch" />
    <Sfx t={69.75} name="boing" vol={0.4} />
  </Scene>
);
