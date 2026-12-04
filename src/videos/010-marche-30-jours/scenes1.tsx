import React from "react";
import {
  Battery,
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
  Guy,
  Heart,
  INK,
  Label,
  Scene,
  Sfx,
  Star,
  Stopwatch,
  Svg,
  TITLE,
  Tag,
  Trans,
  Pattern,
  interpolate,
  lerp,
  rnd,
  useS,
} from "./cartoon";

// Scènes de 0 s à ~35 s. Chaque scène dure ~0,8 à 2 s et a sa propre animation.

const clampI = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ------------------------------------------------------------------ Intro

/** Le chrono « 30 MIN » (aussi utilisé à la fin pour boucler). */
export const ChronoContent: React.FC<{ t: number; fill0: number }> = ({ t, fill0 }) => {
  const { pop, lin, f } = useS();
  const k = pop(t, 8, 160);
  const prog = lerp(fill0, 0.5, lin(t + 0.05, t + 1.0, Easing.out(Easing.cubic)));
  const mins = Math.round(prog * 60);
  const sq = 1 + Math.sin(f / 4) * 0.015;
  return (
    <Boil>
      <Svg>
        <g transform={`translate(${CX} 860) scale(${k * sq} ${k / sq}) translate(${-CX} -860)`}>
          <Stopwatch x={CX} y={860} r={270} prog={prog} label={`${mins} MIN`} color={C.green} />
        </g>
        <Burst x={CX} y={860} r0={300} r1={420} k={lin(t, t + 0.5)} n={14} sw={12} />
      </Svg>
    </Boil>
  );
};

export const S01: React.FC = () => (
  <Scene from={0} to={1.44} bg={C.yellow} pattern="rays" trans="none" sfx={null} name="01 30 minutes">
    <ChronoContent t={0} fill0={0} />
    <Label text="30 MINUTES" t={0.02} y={330} size={120} color={C.white} />
    <Label text="DE MARCHE" t={0.98} y={1230} size={90} color={C.orange} rotate={3} anim="stretch" />
    <Sfx t={0} name="pop" />
    <Sfx t={0.98} name="boing" vol={0.4} />
  </Scene>
);

export const S02: React.FC = () => {
  const Inner = () => {
    const { pop, lin } = useS();
    const k = pop(1.5, 9, 150);
    const y = lerp(-600, 860, k);
    const ck = lin(2.45, 2.75);
    return (
      <Boil>
        <Svg>
          <CalPage x={CX} y={y} w={460} num="1" top="CHAQUE JOUR" color={C.blue} rot={(1 - k) * 20} />
          <g transform={`translate(${CX + 170} 1060)`}>
            <circle r={110 * pop(2.45, 9, 200)} fill={C.green} stroke={INK} strokeWidth={10} />
            <Check x={0} y={4} r={58} k={ck} color={C.white} />
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={1.44} to={3.1} bg={C.blue} pattern="dots" trans="wipeL" name="02 par jour">
      <Inner />
      <Label text="PAR JOUR" t={1.44} y={330} size={120} anim="slide" />
      <Tag text="C'est tout !" t={2.5} x={300} y={1240} bg={C.yellow} size={52} rotate={-5} />
      <Sfx t={1.5} name="slide_down" vol={0.4} />
      <Sfx t={2.45} name="ding" vol={0.5} />
    </Scene>
  );
};

export const S03: React.FC = () => {
  const Inner = () => {
    const { lin, pop, f } = useS();
    const puff = interpolate(f, [8, 14, 22, 30], [0, 1, 1, 0], clampI);
    const after = f > 18;
    const jump = after ? pop(3.7, 7, 200) : 0;
    return (
      <Boil>
        <Svg>
          <g transform={`translate(0 ${-jump * 60 + 60})`}>
            <Guy x={CX} y={1260} s={1.35} mood={after ? "happy" : "tired"} shirt={after ? C.orange : "#9AA0A6"} armsUp={after ? jump : 0} lean={after ? 0 : 8} />
          </g>
          {after &&
            [0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2 + f / 10;
              const r = 330 + 30 * Math.sin(f / 3 + i);
              return <Star key={i} x={CX + r * Math.cos(a)} y={900 + r * Math.sin(a)} r={36 * jump} stroke fill={C.yellow} rot={f * 4} />;
            })}
          <g opacity={puff} transform={`translate(${CX} 860) scale(${0.6 + puff * 0.6}) translate(${-CX} -860)`}>
            <Blob circles={[[CX - 160, 860, 160], [CX + 150, 880, 170], [CX, 760, 190], [CX, 980, 170], [CX - 60, 900, 150]]} fill={C.white} sw={9} />
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={3.1} to={4.34} bg={C.purple} pattern="rays" trans="spin" name="03 transformer">
      <Inner />
      <Label text="TRANSFORMER" t={3.12} y={300} size={110} />
      <Label text="TON CORPS" t={3.6} y={420} size={110} color={C.yellow} rotate={2} anim="slam" />
      <Sfx t={3.4} name="pop" />
      <Sfx t={3.72} name="sparkle" />
    </Scene>
  );
};

export const S04: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const cols = [C.orange, C.blue, C.green, C.purple, C.pink];
    return (
      <Svg>
        {cols.map((col, i) => {
          const t = 4.34 + i * 0.12;
          const k = pop(t, 8, 200);
          const x = 140 + i * 175;
          const y = 900 + (i % 2) * 120;
          const q = pop(t + 0.5, 8, 220);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${k}) rotate(${Math.sin(f / 6 + i) * 6})`}>
              <rect x={-60} y={40} width={120} height={150} rx={50} fill={col} stroke={INK} strokeWidth={9} />
              <circle r={70} fill={C.skin} stroke={INK} strokeWidth={9} />
              <Face x={0} y={6} s={0.8} mood="wow" />
              <text y={-100 - 20 * q} textAnchor="middle" fontFamily={TITLE} fontSize={110 * q} fill={C.white} stroke={INK} strokeWidth={8} paintOrder="stroke">
                ?
              </text>
            </g>
          );
        })}
      </Svg>
    );
  };
  return (
    <Scene from={4.34} to={5.68} bg={C.pink} pattern="stripes" trans="wipeU" name="04 personne ne le sait">
      <Inner />
      <Label text="PRESQUE PERSONNE" t={4.4} y={330} size={100} />
      <Label text="NE LE SAIT" t={5.1} y={450} size={100} color={C.yellow} rotate={2} anim="drop" />
      <Sfx t={4.4} name="pop2" />
      <Sfx t={4.64} name="pop2" />
      <Sfx t={4.88} name="pop2" />
    </Scene>
  );
};

export const S05: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const hy = 560;
    const z = lin(5.7, 7.2, Easing.in(Easing.quad));
    return (
      <Svg>
        <rect x={0} y={hy} width={1080} height={1400} fill="#5BC96B" />
        <path d={`M${CX - 40} ${hy} L${CX + 40} ${hy} L${CX + 600} 1920 L${CX - 600} 1920 Z`} fill="#6B6F80" stroke={INK} strokeWidth={10} />
        {Array.from({ length: 8 }, (_, i) => {
          const p = ((i / 8 + f * 0.03) % 1) ** 2;
          const y = hy + p * 1360;
          const w = 6 + p * 40;
          const h = 10 + p * 110;
          return <rect key={i} x={CX - w / 2} y={y} width={w} height={h} fill={C.white} />;
        })}
        <g transform={`translate(${CX} ${hy}) scale(${1 + z * 1.6}) translate(${-CX} ${-hy})`}>
          <line x1={CX} y1={hy} x2={CX} y2={hy - 200} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 5 }, (_, c) => {
              const wav = Math.sin(f / 4 + c * 0.8) * 8;
              return <rect key={`${r}${c}`} x={CX + c * 24} y={hy - 200 + r * 24 + wav * (c / 5)} width={24} height={24} fill={(r + c) % 2 ? INK : C.white} />;
            }),
          )}
          <rect x={CX} y={hy - 200} width={120} height={96} fill="none" stroke={INK} strokeWidth={6} />
        </g>
        <Guy x={CX - 10} y={1300} s={1.05} walk={f * 0.35} mood="determined" shirt={C.orange} />
      </Svg>
    );
  };
  return (
    <Scene from={5.68} to={7.2} bg={C.sky} pattern="plain" trans="diag" name="05 reste jusqu'au bout">
      <Inner />
      <Label text="RESTE" t={5.7} y={290} size={110} anim="slam" />
      <Label text="JUSQU'AU BOUT" t={6.0} y={400} size={100} color={C.yellow} rotate={2} />
    </Scene>
  );
};

export const S06: React.FC = () => {
  const Inner = () => {
    const { f, at, lin } = useS();
    const p = lin(7.3, 8.15, Easing.inOut(Easing.cubic));
    const n = Math.max(1, Math.round(1 + p * 29));
    const flips = Array.from({ length: 3 }, (_, i) => {
      const e = ((f - at(7.3)) % 6) / 6;
      return { e: (e + i / 3) % 1 };
    });
    return (
      <Boil>
        <Svg>
          <CalPage x={CX} y={880} w={480} num={`${n}`} top="JOUR" color={C.orange} />
          {p < 1 &&
            flips.map(({ e }, i) => (
              <g key={i} opacity={1 - e} transform={`translate(${e * 500} ${-e * 400}) rotate(${e * 60} ${CX} 880)`}>
                <CalPage x={CX} y={880} w={480} num={`${Math.max(1, n - 1)}`} top="JOUR" color={C.orange} />
              </g>
            ))}
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={7.2} to={8.32} bg={C.teal} pattern="checker" trans="slideL" name="06 au bout d'un mois">
      <Inner />
      <Label text="AU BOUT D'UN MOIS" t={7.25} y={320} size={100} anim="slide" />
      {[7.4, 7.6, 7.8, 8.0].map((t) => (
        <Sfx key={t} t={t} name="tick" vol={0.5} />
      ))}
    </Scene>
  );
};

export const S07: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const st = pop(9.1, 9, 230);
    const shake = Math.sin(f * 1.8) * 4 * (1 - st);
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${shake} 0)`}>
            <rect x={CX - 330 + 14} y={640 + 16} width={660} height={480} rx={30} fill={INK} opacity={0.3} />
            <path d={`M${CX - 330} 620 L${CX - 120} 620 L${CX - 80} 670 L${CX + 330} 670 L${CX + 330} 1120 L${CX - 330} 1120 Z`} fill="#E8B04B" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
            <rect x={CX - 330} y={700} width={660} height={420} rx={20} fill="#F5C76A" stroke={INK} strokeWidth={12} />
            <text x={CX} y={870} textAnchor="middle" fontFamily={TITLE} fontSize={70} fill={INK} opacity={0.5}>
              CE QU'ON NE TE DIT PAS
            </text>
            {/* cadenas */}
            <g transform={`translate(${CX} 1010)`}>
              <path d="M-50 -10 L-50 -60 A50 50 0 0 1 50 -60 L50 -10" fill="none" stroke={INK} strokeWidth={18} />
              <rect x={-75} y={-20} width={150} height={120} rx={22} fill={C.yellow} stroke={INK} strokeWidth={10} />
              <circle cx={0} cy={35} r={14} fill={INK} />
            </g>
          </g>
          {st > 0.01 && (
            <g transform={`translate(${CX} 880) rotate(-14) scale(${interpolate(st, [0, 1], [2.2, 1])})`} opacity={Math.min(1, st * 3)}>
              <rect x={-290} y={-80} width={580} height={160} rx={18} fill="none" stroke={C.red} strokeWidth={16} />
              <text y={50} textAnchor="middle" fontFamily={TITLE} fontSize={140} fill={C.red} letterSpacing={8}>
                JAMAIS DIT
              </text>
            </g>
          )}
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={8.32} to={10.02} bg={C.night} pattern="stars" trans="circle" name="07 on ne te le dit jamais">
      <Inner />
      <Label text="ON NE TE LE DIT" t={8.34} y={330} size={100} />
      <Sfx t={9.1} name="stamp" vol={0.8} />
    </Scene>
  );
};

// ------------------------------------------------------------------ Cartes « Jour N »

export type DayVariant = "slam" | "roll" | "flip" | "drop" | "spin";

export const DayCard: React.FC<{ from: number; to: number; num: number; bg: string; pattern: Pattern; trans: Trans; variant: DayVariant; color: string }> = ({
  from,
  to,
  num,
  bg,
  pattern,
  trans,
  variant,
  color,
}) => {
  const Inner = () => {
    const { pop, f, lin } = useS();
    const k = pop(from + 0.02, 8, 170);
    let tr = "";
    let shown = `${num}`;
    if (variant === "slam") tr = `scale(${interpolate(k, [0, 1], [2.4, 1])})`;
    if (variant === "drop") tr = `translate(0 ${(1 - k) * -1300})`;
    if (variant === "spin") tr = `rotate(${(1 - k) * 540}) scale(${k})`;
    if (variant === "flip") tr = `scale(1 ${Math.max(0.02, Math.abs(Math.cos((1 - lin(from, from + 0.35)) * Math.PI)))})`;
    if (variant === "roll") {
      const p = lin(from, from + 0.45, Easing.out(Easing.cubic));
      shown = p < 1 ? `${Math.floor(rnd(Math.floor(f / 2)) * 30) + 1}` : `${num}`;
      tr = `scale(${k})`;
    }
    const big = 1 + 0.05 * Math.sin(f / 3);
    return (
      <Boil amp={1.5}>
        <Svg>
          <g transform={`translate(${CX} 860)`}>
            <g transform={`scale(${lin(from, from + 0.25) * 1.1})`}>
              <Blob
                circles={Array.from({ length: 9 }, (_, i) => {
                  const a = (i / 9) * Math.PI * 2;
                  const r = 250 + rnd(i + num) * 60;
                  return [r * Math.cos(a), r * Math.sin(a), 120 + rnd(i * 2 + num) * 40] as [number, number, number];
                }).concat([[0, 0, 300]])}
                fill={color}
                sw={10}
              />
            </g>
            <g transform={`${tr} scale(${big})`}>
              <CalPage x={0} y={0} w={420} num={shown} top="JOUR" color={C.red} rot={-4} />
            </g>
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={from} to={to} bg={bg} pattern={pattern} trans={trans} sfx="whoosh_long" name={`Jour ${num}`}>
      <Inner />
      <Sfx t={from + 0.08} name={variant === "drop" ? "slide_down" : variant === "spin" ? "boing" : "stamp"} vol={0.6} />
    </Scene>
  );
};

// ------------------------------------------------------------------ Jour 1

export const S09: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const p = lin(10.85, 11.8, Easing.out(Easing.cubic));
    const k = pop(10.78, 9, 180);
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 860) scale(${k}) translate(${-CX} -860)`}>
            <Stopwatch x={CX} y={860} r={250} prog={p / 6} label={`${Math.round(p * 10)} MIN`} color={C.orange} />
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={10.76} to={12.06} bg={C.green} pattern="rays" trans="wipeR" name="09 10 premières minutes">
      <Inner />
      <Label text="DÈS LES 10" t={10.78} y={300} size={110} />
      <Label text="PREMIÈRES MINUTES" t={11.28} y={415} size={80} color={C.yellow} rotate={2} anim="slide" />
      <Sfx t={11.0} name="tick" />
      <Sfx t={11.3} name="tick" />
      <Sfx t={11.6} name="tick" />
    </Scene>
  );
};

export const S10: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const beat = 1 + 0.1 * Math.abs(Math.sin(f * 0.45));
    return (
      <Boil>
        <Svg>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const y = 640 + i * 90;
            const off = ((f * 40 + i * 70) % 300) - 50;
            return <line key={i} x1={60 + off} y1={y} x2={200 + off} y2={y} stroke={C.white} strokeWidth={14} strokeLinecap="round" opacity={0.8} />;
          })}
          <Heart x={CX + 40} y={880} r={250} beat={beat} mood="wow" />
          <Burst x={CX + 40} y={860} r0={280} r1={380} k={(f % 14) / 14} n={12} sw={10} />
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={12.06} to={12.94} bg={C.pink} pattern="zigzag" trans="zoom" name="10 cœur accélère">
      <Inner />
      <Label text="TON CŒUR ACCÉLÈRE" t={12.08} y={320} size={100} anim="stretch" />
      <Sfx t={12.1} name="heart" vol={0.9} />
      <Sfx t={12.5} name="heart" vol={0.9} />
    </Scene>
  );
};

export const S11: React.FC = () => {
  const Inner = () => {
    const { f } = useS();
    const yAt = (x: number) => 860 + Math.sin(x / 170) * 150;
    let d = `M-40 ${yAt(-40)}`;
    for (let x = -40; x <= 1120; x += 20) d += ` L${x} ${yAt(x)}`;
    return (
      <Boil amp={0.6}>
        <Svg>
          <path d={d} stroke={INK} strokeWidth={250} fill="none" strokeLinecap="round" />
          <path d={d} stroke="#FF9BB0" strokeWidth={225} fill="none" strokeLinecap="round" />
          <path d={d} stroke="#FFC2CF" strokeWidth={120} fill="none" strokeLinecap="round" opacity={0.6} />
          {Array.from({ length: 9 }, (_, i) => {
            const x = ((i * 150 + f * 26) % 1350) - 120;
            const y = yAt(x) + (rnd(i) - 0.5) * 80;
            const rot = Math.cos(x / 170) * 40;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
                <ellipse rx={58} ry={40} fill={C.red} stroke={INK} strokeWidth={8} />
                <ellipse rx={26} ry={14} fill="#C81E3A" />
                {i % 3 === 0 && <Face x={0} y={-4} s={0.45} mood="happy" blink={false} />}
              </g>
            );
          })}
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={12.94} to={14.28} bg={C.orange} pattern="stripes" trans="diag" name="11 sang circule">
      <Inner />
      <Label text="TON SANG" t={13.0} y={320} size={110} />
      <Label text="CIRCULE MIEUX" t={13.34} y={1200} size={100} color={C.yellow} rotate={2} anim="slide" />
      <Sfx t={13.1} name="whoosh" vol={0.4} />
    </Scene>
  );
};

/** Cerveau cartoon. */
export const Brain: React.FC<{ x: number; y: number; s: number; mood?: "happy" | "wow" | "tired" }> = ({ x, y, s, mood = "happy" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Blob
      circles={[
        [-120, -40, 95],
        [-40, -100, 100],
        [70, -95, 100],
        [140, -20, 95],
        [100, 70, 95],
        [-10, 80, 100],
        [-120, 50, 90],
        [0, -10, 120],
      ]}
      fill="#FF9CC2"
      sw={9}
    />
    <path d="M-150 -30 Q-110 -80 -70 -40 M60 -140 Q40 -90 80 -60 M150 40 Q100 30 90 80 M-120 90 Q-80 60 -40 100" stroke="#D9578B" strokeWidth={12} fill="none" strokeLinecap="round" />
    <line x1={10} y1={-190} x2={10} y2={-120} stroke="#D9578B" strokeWidth={12} strokeLinecap="round" />
    <Face x={10} y={10} s={1.3} mood={mood} />
  </g>
);

export const S12: React.FC = () => {
  const Inner = () => {
    const { f, pop, at } = useS();
    const k = pop(14.3, 9, 170);
    const happy = f > at(15.5);
    return (
      <Boil>
        <Svg>
          {Array.from({ length: 10 }, (_, i) => {
            const e = ((f + i * 9) % 45) / 45;
            const x0 = 120 + rnd(i) * 720;
            const x = lerp(x0, CX, e * e);
            const y = lerp(1420, 820, e);
            const r = 46 * (1 - e * 0.6);
            return (
              <g key={i} opacity={e < 0.9 ? 1 : (1 - e) * 10}>
                <circle cx={x} cy={y} r={r} fill={C.white} stroke={INK} strokeWidth={6} opacity={0.95} />
                <text x={x} y={y + r * 0.35} textAnchor="middle" fontFamily={TITLE} fontSize={r * 0.9} fill={C.blue}>
                  O₂
                </text>
              </g>
            );
          })}
          <g transform={`translate(${CX} 800) scale(${k * (1 + 0.03 * Math.sin(f / 3))}) translate(${-CX} -800)`}>
            <Brain x={CX} y={800} s={1.5} mood={happy ? "happy" : "wow"} />
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={14.28} to={16.28} bg={C.blue} pattern="dots" trans="circle" name="12 cerveau oxygène">
      <Inner />
      <Label text="TON CERVEAU" t={14.4} y={300} size={110} />
      <Label text="+ D'OXYGÈNE" t={15.12} y={1180} size={110} color={C.yellow} rotate={3} anim="slam" />
      {[14.6, 14.9, 15.2, 15.5, 15.8].map((t) => (
        <Sfx key={t} t={t} name="bubble" vol={0.45} />
      ))}
    </Scene>
  );
};

export const S13: React.FC = () => {
  const Inner = () => {
    const { lin, f, pop } = useS();
    const clear = lin(16.9, 17.5, Easing.in(Easing.cubic));
    const sun = pop(17.3, 10, 150);
    return (
      <Svg>
        <g transform={`translate(${CX + 230} 600) scale(${sun}) rotate(${f * 2})`}>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={-12} y={-210} width={24} height={60} rx={12} fill={C.yellow} stroke={INK} strokeWidth={6} transform={`rotate(${i * 36})`} />
          ))}
          <circle r={130} fill={C.yellow} stroke={INK} strokeWidth={10} />
        </g>
        <BoilG>
          
            <Guy x={CX - 60} y={1330} s={1.45} mood={clear > 0.5 ? "happy" : "tired"} shirt={C.green} armsUp={clear * 0.5} />
          
        </BoilG>
        <g transform={`translate(${-clear * 900} 0)`} opacity={0.97}>
          <Blob circles={[[100, 700, 200], [300, 900, 220], [150, 1150, 230], [400, 650, 170]]} fill="#D7DCE3" sw={8} />
        </g>
        <g transform={`translate(${clear * 900} 0)`} opacity={0.97}>
          <Blob circles={[[700, 800, 210], [900, 1050, 220], [650, 1100, 190], [850, 640, 180]]} fill="#C9CFD8" sw={8} />
        </g>
      </Svg>
    );
  };
  return (
    <Scene from={16.28} to={17.84} bg={C.sky} pattern="plain" trans="wipeU" name="13 plus clair">
      <Inner />
      <Label text="RÉSULTAT :" t={16.3} y={300} size={100} />
      <Label text="PLUS CLAIR" t={17.36} y={410} size={120} color={C.yellow} rotate={2} anim="slam" />
      <Sfx t={16.9} name="whoosh_long" vol={0.5} />
      <Sfx t={17.36} name="sparkle" />
    </Scene>
  );
};

export const S14: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const up = lin(17.9, 18.7, Easing.inOut(Easing.quad));
    const y = 1300 - up * 260;
    const sway = Math.sin(f / 6) * 6;
    const balloons = [
      [CX - 150, 520, C.red],
      [CX - 20, 470, C.yellow],
      [CX + 110, 540, C.green],
    ] as const;
    return (
      <Svg>
        <g transform={`translate(0 ${y - 1300}) rotate(${sway} ${CX} 900)`}>
          {balloons.map(([x, by, col], i) => (
            <g key={i}>
              <path d={`M${x} ${by + 95} Q${x + 20} ${by + 250} ${CX - 30} 960`} stroke={INK} strokeWidth={5} fill="none" />
              <ellipse cx={x} cy={by} rx={80} ry={95} fill={col} stroke={INK} strokeWidth={9} />
              <ellipse cx={x - 28} cy={by - 35} rx={14} ry={22} fill="#fff" opacity={0.6} />
            </g>
          ))}
          <Guy x={CX} y={1300} s={1.0} mood="happy" shirt={C.purple} armsUp={0.8} />
        </g>
        {Array.from({ length: 4 }, (_, i) => {
          const x = 120 + i * 230 + ((f * 3) % 230) - 115;
          return <Blob key={i} circles={[[x, 1450 - i * 30, 50], [x + 50, 1440 - i * 30, 60], [x + 100, 1450 - i * 30, 45]]} fill="#fff" sw={6} />;
        })}
      </Svg>
    );
  };
  return (
    <Scene from={17.84} to={18.62} bg={C.sky} pattern="dots" trans="slideU" name="14 plus léger">
      <Inner />
      <Label text="PLUS LÉGER" t={17.9} y={300} size={120} anim="drop" />
      <Sfx t={17.9} name="slide_up" vol={0.45} />
    </Scene>
  );
};

// ------------------------------------------------------------------ Jour 3

export const Stomach: React.FC<{ x: number; y: number; s: number; mood: "happy" | "sad" | "love" }> = ({ x, y, s, mood }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M-40 -230 C-40 -180 -30 -150 -60 -120 C-170 -60 -190 90 -90 160 C10 230 170 190 200 80 C225 -10 170 -80 100 -70 C40 -60 30 -130 40 -230 Z"
      fill="#FF8FA3"
      stroke={INK}
      strokeWidth={12}
      strokeLinejoin="round"
    />
    <path d="M-120 40 Q-60 120 60 110" stroke="#E5607A" strokeWidth={12} fill="none" strokeLinecap="round" />
    <Face x={20} y={10} s={1.3} mood={mood} />
  </g>
);

export const S16: React.FC = () => {
  const Inner = () => {
    const { pop, at, f } = useS();
    const good = f >= at(20.26);
    const k = pop(19.38, 8, 160);
    const g = pop(20.26, 8, 200);
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 900) scale(${k * (good ? 1 + 0.04 * Math.sin(f / 2.5) : 1)}) rotate(${good ? Math.sin(f / 3) * 5 : 0}) translate(${-CX} -900)`}>
            <Stomach x={CX - 20} y={900} s={1.4} mood={good ? "happy" : "sad"} />
          </g>
          {good && (
            <g transform={`translate(${CX + 260} 640) scale(${g})`}>
              <circle r={100} fill={C.green} stroke={INK} strokeWidth={10} />
              <Check x={0} y={4} r={52} k={g} color={C.white} />
            </g>
          )}
          <Burst x={CX} y={900} r0={360} r1={470} k={good ? Math.min(0.99, (f - at(20.26)) / 12) : 0} n={12} />
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={19.36} to={20.9} bg={C.green} pattern="dots" trans="slideU" name="16 digestion">
      <Inner />
      <Label text="TA DIGESTION" t={19.4} y={300} size={110} />
      <Label text="S'AMÉLIORE" t={20.26} y={1220} size={110} color={C.yellow} rotate={-2} anim="slam" />
      <Sfx t={20.26} name="ding" vol={0.5} />
    </Scene>
  );
};

export const S17: React.FC = () => {
  const Inner = () => {
    const { lin, f, pop } = useS();
    const w = lin(21.0, 22.3, Easing.linear);
    const pk = pop(20.92, 9, 180);
    return (
      <Svg>
        <g transform={`translate(260 1110) scale(${pk})`}>
          <ellipse cx={12} cy={16} rx={210} ry={70} fill={INK} opacity={0.25} />
          <ellipse rx={210} ry={70} fill={C.white} stroke={INK} strokeWidth={10} />
          <ellipse rx={140} ry={42} fill="#EDEDED" stroke={INK} strokeWidth={5} />
          <path d="M-60 -10 Q0 -70 60 -10 Z" fill={C.orange} stroke={INK} strokeWidth={6} opacity={1 - w} />
          <ellipse cx={-10} cy={-12} rx={30} ry={16} fill={C.green} stroke={INK} strokeWidth={5} opacity={1 - w} />
        </g>
        <g transform={`translate(110 1040) rotate(-15) scale(${pk})`}>
          <rect x={-10} y={-180} width={20} height={200} rx={10} fill="#C8CCD6" stroke={INK} strokeWidth={6} />
        </g>
        {Array.from({ length: 5 }, (_, i) => {
          const px = 360 + i * 110;
          if (w * 6 < i + 1) return null;
          return <ellipse key={i} cx={px} cy={1260 + (i % 2) * 40} rx={34} ry={20} fill={INK} opacity={0.35} />;
        })}
        <BoilG>
          
            <Guy x={lerp(300, 820, w)} y={1240} s={0.95} walk={f * 0.4} mood="happy" shirt={C.blue} />
          
        </BoilG>
      </Svg>
    );
  };
  return (
    <Scene from={20.9} to={22.26} bg={C.yellow} pattern="rays" trans="circle" name="17 après un repas">
      <Inner />
      <Label text="MARCHER" t={20.92} y={300} size={110} />
      <Label text="APRÈS UN REPAS" t={21.4} y={420} size={95} color={C.orange} rotate={2} anim="slide" />
    </Scene>
  );
};

export const S18: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const k = pop(22.28, 9, 170);
    const a = lin(22.4, 23.0, Easing.inOut(Easing.quad));
    const b = lin(23.1, 23.8, Easing.inOut(Easing.quad));
    const x0 = 140;
    const x1 = 820;
    const base = 1180;
    const curve = (h: number, w: number) => {
      let d = `M${x0} ${base}`;
      for (let i = 0; i <= 40; i++) {
        const x = x0 + ((x1 - x0) * i) / 40;
        const u = (i / 40 - 0.38) / w;
        d += ` L${x} ${base - h * Math.exp(-u * u)}`;
      }
      return d;
    };
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} 900) scale(${k}) translate(${-CX} -900)`}>
            <rect x={90 + 14} y={560 + 16} width={790} height={700} rx={40} fill={INK} opacity={0.25} />
            <rect x={90} y={560} width={790} height={700} rx={40} fill={C.white} stroke={INK} strokeWidth={12} />
            <line x1={x0} y1={base} x2={x1} y2={base} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <line x1={x0} y1={base} x2={x0} y2={620} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <path d={curve(480, 0.12)} stroke={C.red} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} opacity={1 - b * 0.6} />
            <path d={curve(200, 0.3)} stroke={C.green} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - b} />
            {/* sucre */}
            <g transform={`translate(${x1 - 110} 700) rotate(${-10 + b * 20})`}>
              <rect x={-60} y={-60} width={120} height={120} rx={14} fill={C.white} stroke={INK} strokeWidth={8} />
              <Face x={0} y={0} s={0.6} mood={b > 0.5 ? "happy" : "wow"} />
            </g>
          </g>
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={22.26} to={24.24} bg={C.purple} pattern="stripes" trans="wipeL" name="18 sucre">
      <Inner />
      <Label text="MIEUX GÉRER" t={22.7} y={300} size={110} />
      <Label text="LE SUCRE" t={23.34} y={410} size={110} color={C.yellow} rotate={2} anim="slam" />
      <Tag text="dans le sang" t={23.86} x={CX} y={1330} bg={C.pink} rotate={-3} />
      <Sfx t={22.4} name="slide_up" vol={0.35} />
      <Sfx t={23.1} name="slide_down" vol={0.35} />
    </Scene>
  );
};

export const S19: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const nod = Math.sin(f / 8) * 8;
    const yawn = lin(24.8, 25.1) * (1 - lin(25.3, 25.48));
    return (
      <Svg>
        <BoilG>
          
            <g transform={`rotate(${nod} ${CX} 1000)`}>
              <circle cx={CX} cy={850} r={260} fill={C.skin} stroke={INK} strokeWidth={12} />
              <path d={`M${CX - 250} 780 Q${CX - 220} 560 ${CX} 580 Q${CX + 220} 560 ${CX + 250} 780 Q${CX + 160} 690 ${CX} 700 Q${CX - 160} 690 ${CX - 250} 780 Z`} fill="#5B3A29" stroke={INK} strokeWidth={10} />
              {[-1, 1].map((d) => (
                <g key={d}>
                  <ellipse cx={CX + d * 95} cy={850} rx={42} ry={30} fill={C.white} stroke={INK} strokeWidth={8} />
                  <path d={`M${CX + d * 95 - 46} 845 L${CX + d * 95 + 46} 845 L${CX + d * 95 + 46} 815 L${CX + d * 95 - 46} 815 Z`} fill={C.skin} stroke={INK} strokeWidth={8} />
                  <circle cx={CX + d * 95} cy={858} r={12} fill={INK} />
                  <path d={`M${CX + d * 95 - 40} 905 Q${CX + d * 95} 925 ${CX + d * 95 + 40} 905`} stroke="#9B7BB8" strokeWidth={8} fill="none" />
                </g>
              ))}
              <ellipse cx={CX} cy={990} rx={30 + yawn * 40} ry={14 + yawn * 70} fill={INK} />
            </g>
          
        </BoilG>
        <g transform={`translate(${CX + 270} 600)`}>
          <circle r={95} fill={C.white} stroke={INK} strokeWidth={10} />
          <line x1={0} y1={0} x2={0} y2={-60} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <line x1={0} y1={0} x2={50} y2={20} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <text y={150} textAnchor="middle" fontFamily={TITLE} fontSize={60} fill={C.white} stroke={INK} strokeWidth={8} paintOrder="stroke">
            15 H
          </text>
        </g>
        {[0, 1, 2].map((i) => {
          const e = ((f + i * 10) % 30) / 30;
          return (
            <text key={i} x={CX - 260 - e * 60} y={640 - e * 200} fontFamily={TITLE} fontSize={70 + i * 15} fill={C.white} stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={1 - e}>
              Z
            </text>
          );
        })}
      </Svg>
    );
  };
  return (
    <Scene from={24.24} to={25.48} bg="#7B8794" pattern="dots" trans="wipeD" name="19 coup de fatigue">
      <Inner />
      <Label text="LE GROS COUP" t={24.78} y={300} size={100} />
      <Label text="DE FATIGUE" t={25.26} y={1240} size={110} color={C.yellow} rotate={-2} anim="drop" />
      <Sfx t={24.8} name="yawn" vol={0.6} />
    </Scene>
  );
};

export const S20: React.FC = () => {
  const Inner = () => {
    const { pop, lin } = useS();
    const x1 = pop(25.5, 9, 230);
    const ch = lin(25.6, 26.3);
    return (
      <Boil>
        <Svg>
          <Battery x={CX} y={860} w={560} level={0.1 + ch * 0.9} mood={ch > 0.5 ? "happy" : "tired"} />
          <BigX x={CX} y={860} r={330} k={x1 * (1 - lin(25.9, 26.2))} />
          <Burst x={CX} y={860} r0={330} r1={450} k={lin(25.6, 26.1)} n={14} />
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={25.48} to={26.42} bg={C.green} pattern="rays" trans="spin" name="20 fini">
      <Inner />
      <Label text="FINI !" t={25.5} y={330} size={150} anim="slam" />
      <Tag text="l'après-midi" t={25.8} x={CX} y={1250} bg={C.yellow} rotate={3} />
      <Sfx t={25.5} name="stamp" vol={0.8} />
      <Sfx t={25.75} name="slide_up" vol={0.4} />
    </Scene>
  );
};

// ------------------------------------------------------------------ Jour 7

export const S22: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(27.22, 10, 120);
    const y = lerp(1500, 850, k);
    return (
      <Boil>
        <Svg>
          <g transform={`translate(${CX} ${y}) rotate(${Math.sin(f / 10) * 6})`}>
            <path d="M60 -260 A270 270 0 1 0 60 260 A210 210 0 1 1 60 -260 Z" fill={C.yellow} stroke={INK} strokeWidth={12} strokeLinejoin="round" transform="translate(-60 0)" />
            <g transform="translate(-130 30)">
              <Face x={0} y={0} s={1.2} mood="sleep" blink={false} />
            </g>
            <path d="M-40 -300 Q-20 -340 20 -330" stroke={INK} strokeWidth={0} />
          </g>
          {[0, 1, 2].map((i) => {
            const e = ((f + i * 12) % 36) / 36;
            return (
              <text key={i} x={CX + 150 + e * 80} y={700 - e * 260} fontFamily={TITLE} fontSize={70 + i * 20} fill={C.white} stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={Math.min(1, (1 - e) * 2)}>
                Z
              </text>
            );
          })}
        </Svg>
      </Boil>
    );
  };
  return (
    <Scene from={27.2} to={28.26} bg={C.night} pattern="stars" trans="wipeD" name="22 sommeil">
      <Inner />
      <Label text="TON SOMMEIL" t={27.24} y={300} size={110} />
      <Label text="CHANGE" t={27.88} y={1230} size={110} color={C.yellow} rotate={-3} anim="stretch" />
      <Sfx t={27.3} name="sparkle" vol={0.45} />
    </Scene>
  );
};

export const S23: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const spin = lin(28.3, 29.3) * 720 * 2;
    return (
      <Svg>
        <BoilG>
          
            {/* lit */}
            <rect x={110} y={1000} width={760} height={150} rx={30} fill="#8B5A3C" stroke={INK} strokeWidth={10} />
            <rect x={90} y={850} width={50} height={380} rx={20} fill="#8B5A3C" stroke={INK} strokeWidth={10} />
            <rect x={840} y={950} width={50} height={280} rx={20} fill="#8B5A3C" stroke={INK} strokeWidth={10} />
            <rect x={150} y={930} width={170} height={90} rx={40} fill={C.white} stroke={INK} strokeWidth={9} />
            <circle cx={240} cy={900} r={80} fill={C.skin} stroke={INK} strokeWidth={9} />
            <Face x={250} y={905} s={1} mood="sleep" blink={false} />
            <path d="M300 940 Q560 880 840 960 L840 1040 L300 1040 Z" fill={C.blue} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          
        </BoilG>
        <g transform={`translate(${CX + 140} 620)`}>
          <circle r={130} fill={C.white} stroke={INK} strokeWidth={12} />
          <line x1={0} y1={0} x2={0} y2={-90} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${spin})`} />
          <line x1={0} y1={0} x2={0} y2={-60} stroke={C.red} strokeWidth={12} strokeLinecap="round" transform={`rotate(${spin / 12})`} />
          <circle r={14} fill={INK} />
          {/* avance rapide */}
          <g transform="translate(-60 190)">
            {[0, 1].map((i) => (
              <path key={i} d={`M${i * 60} -40 L${i * 60 + 55} 0 L${i * 60} 40 Z`} fill={C.yellow} stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 3 + i))} />
            ))}
          </g>
        </g>
      </Svg>
    );
  };
  return (
    <Scene from={28.26} to={29.4} bg="#4A3F8C" pattern="dots" trans="zoom" name="23 endors plus vite">
      <Inner />
      <Label text="TU T'ENDORS" t={28.3} y={290} size={100} />
      <Label text="PLUS VITE" t={28.94} y={1250} size={110} color={C.yellow} anim="slide" />
      <Sfx t={28.5} name="slide_down" vol={0.45} />
    </Scene>
  );
};

export const S24: React.FC = () => {
  const Inner = () => {
    const { pop, lin, f } = useS();
    const x0 = 130;
    const x1 = 830;
    const y = 900;
    const marks = [0.18, 0.4, 0.62, 0.82];
    const smooth = lin(30.2, 30.8);
    return (
      <Svg>
        <rect x={90 + 12} y={680 + 14} width={780} height={420} rx={40} fill={INK} opacity={0.3} />
        <rect x={90} y={680} width={780} height={420} rx={40} fill="#1A1B4B" stroke={INK} strokeWidth={10} />
        <text x={x0} y={1060} fontFamily={TITLE} fontSize={54} fill={C.white}>
          23H
        </text>
        <text x={x1} y={1060} textAnchor="end" fontFamily={TITLE} fontSize={54} fill={C.white}>
          7H
        </text>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={smooth > 0.5 ? C.green : C.white} strokeWidth={16} strokeLinecap="round" opacity={0.9} />
        {marks.map((m, i) => {
          const k = pop(29.5 + i * 0.12, 8, 220);
          const gone = i !== 2 ? pop(30.15 + i * 0.08, 10, 220) : 0;
          const s = k * (1 - gone);
          if (s <= 0.01) return null;
          const x = lerp(x0, x1, m);
          return (
            <g key={i} transform={`translate(${x} ${y - 90}) scale(${s}) rotate(${Math.sin(f / 2 + i) * 8})`}>
              <circle r={60} fill={C.yellow} stroke={INK} strokeWidth={8} />
              <Face x={0} y={4} s={0.75} mood="wow" blink={false} />
              <line x1={0} y1={60} x2={0} y2={90} stroke={C.yellow} strokeWidth={8} />
            </g>
          );
        })}
      </Svg>
    );
  };
  return (
    <Scene from={29.4} to={31.22} bg={C.night} pattern="stars" trans="wipeL" name="24 moins de réveils">
      <Inner />
      <Label text="TU TE RÉVEILLES" t={29.56} y={300} size={100} />
      <Label text="MOINS SOUVENT" t={30.1} y={1210} size={110} color={C.yellow} rotate={-2} anim="slam" />
      <Sfx t={29.5} name="pop2" />
      <Sfx t={29.62} name="pop2" />
      <Sfx t={29.74} name="pop2" />
      <Sfx t={30.15} name="pop" />
    </Scene>
  );
};

export const S25: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const lv = 1 - lin(32.1, 33.0) * 0.85;
    return (
      <Svg>
        <BoilG>
          
            <Guy x={CX - 30} y={1300} s={1.15} walk={f * 0.6} mood="determined" shirt={C.red} />
            <Battery x={CX + 20} y={560} w={300} level={lv} />
          
        </BoilG>
        {Array.from({ length: 6 }, (_, i) => {
          const e = ((f + i * 5) % 30) / 30;
          const a = -Math.PI / 2 + (i - 2.5) * 0.5;
          const x = CX - 30 + Math.cos(a) * (150 + e * 350);
          const y = 950 + Math.sin(a) * (150 + e * 350);
          return (
            <path
              key={i}
              d="M0 -40 L-22 6 L-2 6 L-14 44 L24 -10 L4 -10 L16 -40 Z"
              transform={`translate(${x} ${y}) scale(${1.4 * (1 - e * 0.5)}) rotate(${a * 30})`}
              fill={C.yellow}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
              opacity={1 - e}
            />
          );
        })}
      </Svg>
    );
  };
  return (
    <Scene from={31.22} to={33.14} bg={C.orange} pattern="zigzag" trans="circle" name="25 énergie dépensée">
      <Inner />
      <Label text="TON CORPS A ENFIN" t={31.25} y={280} size={90} />
      <Label text="DÉPENSÉ" t={32.14} y={1210} size={90} color={C.yellow} rotate={-2} anim="slam" align="center" />
      <Tag text="de l'énergie" t={32.74} x={CX} y={1360} bg={C.white} rotate={3} />
      <Sfx t={32.2} name="slide_down" vol={0.4} />
    </Scene>
  );
};

export const S26: React.FC = () => {
  const Inner = () => {
    const { f, lin, pop } = useS();
    const ch = lin(33.3, 34.6, Easing.linear);
    const plug = pop(33.2, 10, 160);
    return (
      <Svg>
        <BoilG>
          
            {/* oreiller + tête endormie */}
            <ellipse cx={CX} cy={1120} rx={330} ry={110} fill={C.white} stroke={INK} strokeWidth={10} />
            <circle cx={CX - 30} cy={1010} r={120} fill={C.skin} stroke={INK} strokeWidth={10} />
            <path d={`M${CX - 148} 990 Q${CX - 140} 880 ${CX - 30} 885 Q${CX + 80} 880 ${CX + 88} 990 Q${CX + 40} 940 ${CX - 30} 945 Q${CX - 100} 940 ${CX - 148} 990 Z`} fill="#5B3A29" stroke={INK} strokeWidth={8} />
            <Face x={CX - 25} y={1030} s={1.2} mood="sleep" blink={false} />
            <Battery x={CX} y={640} w={380} level={0.15 + ch * 0.85} />
          
        </BoilG>
        {/* prise */}
        <g transform={`translate(${lerp(-200, 0, plug)} 0)`}>
          <path d={`M0 640 Q120 640 ${CX - 260} 640`} stroke={INK} strokeWidth={14} fill="none" />
          <rect x={CX - 290} y={610} width={70} height={60} rx={10} fill="#C8CCD6" stroke={INK} strokeWidth={8} />
        </g>
        {Array.from({ length: 3 }, (_, i) => {
          const e = ((f + i * 10) % 30) / 30;
          return (
            <text key={i} x={CX + 170 + i * 40} y={560 - e * 120} fontFamily={TITLE} fontSize={70} fill={C.green} stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - e}>
              +
            </text>
          );
        })}
      </Svg>
    );
  };
  return (
    <Scene from={33.14} to={34.88} bg="#3B4A8C" pattern="dots" trans="blinds" name="26 réclame du repos">
      <Inner />
      <Label text="IL RÉCLAME" t={33.3} y={290} size={100} />
      <Label text="DU REPOS" t={34.04} y={1260} size={110} color={C.yellow} rotate={2} anim="drop" />
      <Sfx t={33.25} name="click" vol={0.6} />
      <Sfx t={34.3} name="ding" vol={0.45} />
    </Scene>
  );
};
