import React from "react";
import { Easing, interpolate, lerp, useS } from "../010-marche-30-jours/cartoon";
import { Fx, mix } from "../011-quatre-erreurs/kit11";
import { P, sitPose } from "../012-test-assis-debout/kit12";
import { Alarm, Bed, Brain, Bubble, Clock, CycleRing, Digital, HeartO, Hypno, Moon, No, Ok, PhoneAlarm, Sun, Win } from "./objects";
import { Floor, InBed } from "./scenes13a";
import { Fig, Lbl, Pill, Scn, TSvg, Txt, useK } from "./theme";

// Vidéo 013 — de ~42 s à la fin.

const CX = 480;

/** Pastille numérotée des conseils. */
const Step: React.FC<{ n: number; t: number; x?: number; y?: number }> = ({ n, t, x = 140, y = 560 }) => {
  const { pop } = useS();
  const { c, cartoon } = useK();
  const k = pop(t, 8, 200);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${cartoon ? -8 : 0})`} filter={cartoon ? undefined : "url(#ombre)"}>
      <circle r={80} fill={c("accent")} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={10} />
      <Txt x={0} y={34} size={100}>
        {n}
      </Txt>
    </g>
  );
};

// ------------------------------------------------------------------ Nuit courte / nuit longue

const Night: React.FC<{ y: number; cycles: number; prog: number; label: string; good: boolean; showMark: number }> = ({ y, cycles, prog, label, good, showMark }) => {
  const { c } = useK();
  return (
    <g>
      <Hypno x0={170} x1={170 + 130 * cycles} y={y} h={200} cycles={cycles} prog={prog} labels={false} marker={prog} markerCol={good ? c("good") : c("danger")} />
      <Txt x={170} y={y - 90} size={52} anchor="start" fill="#fff" outline>
        {label}
      </Txt>
      {showMark > 0 && (good ? <Ok x={170 + 130 * cycles + 90} y={y + 100} r={60} k={showMark} /> : <No x={170 + 130 * cycles + 60} y={y + 100} r={70} k={showMark} />)}
    </g>
  );
};

export const C26: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    return (
      <TSvg>
        <Night y={760} cycles={4} prog={lin(42.6, 44.3)} label="NUIT COURTE : 6 H" good showMark={pop(44.4, 8, 200)} />
      </TSvg>
    );
  };
  return (
    <Scn from={42.5} to={44.8} tone="night" trans="wipeL" name="26 nuit plus courte">
      <Inner />
      <Lbl text="PARFOIS, UNE NUIT" t={42.52} y={290} size={100} />
      <Lbl text="PLUS COURTE" t={44.06} y={1250} size={115} hi anim="slam" />
      <Fx t={44.4} name="ding" vol={0.15} />
    </Scn>
  );
};

export const C27: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    return (
      <TSvg>
        <Night y={620} cycles={4} prog={1} label="6 H" good showMark={1} />
        <Night y={1080} cycles={5} prog={lin(44.9, 46.2) * 0.84} label="7 H 15" good={false} showMark={pop(46.2, 8, 200)} />
      </TSvg>
    );
  };
  return (
    <Scn from={44.8} to={46.9} tone="night" trans="wipeU" name="27 mieux qu'une plus longue">
      <Inner />
      <Lbl text="TE REPOSE MIEUX" t={45.02} y={290} size={110} hi />
      <Pill text="qu'une nuit plus longue" t={45.74} y={1420} />
    </Scn>
  );
};

export const C28: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <TSvg>
        <Floor />
        <Fig pose={mix(P.stand, P.shrug, 0.7 + 0.3 * Math.sin(f / 3))} x={CX - 60} y={1300} s={1.4} mood="wow" shirt="purple" />
        <g transform={`translate(${CX + 250} 680) scale(${pop(46.95, 7, 200)}) rotate(${Math.sin(f / 4) * 10})`}>
          <Txt x={0} y={80} size={260} fill="#fff" outline>
            ?
          </Txt>
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={46.9} to={47.84} tone="pink" trans="zoom" name="28 comment faire">
      <Inner />
      <Lbl text="ALORS, COMMENT FAIRE ?" t={46.92} y={300} size={95} />
    </Scn>
  );
};

// ------------------------------------------------------------------ Conseil 1 : compter en cycles

export const C29: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <TSvg>
        <Step n={1} t={47.86} />
        <g transform={`translate(${CX} 900) scale(${pop(48.0, 9, 170)}) translate(${-CX} -900)`}>
          <CycleRing x={CX} y={900} r={250} rot={f * 5} label="× 5" />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={47.84} to={49.22} tone="calm" trans="circle" name="29 compte en cycles">
      <Inner />
      <Lbl text="COMPTE EN CYCLES" t={48.0} y={300} size={110} anim="slam" />
    </Scn>
  );
};

export const C30: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <TSvg>
        <g transform={`translate(${CX} 860) scale(${pop(49.24, 9, 180)}) translate(${-CX} -860)`}>
          <Alarm x={CX} y={800} r={190} h={7} m={0} ring={0.4} f={f} face="happy" />
          <Digital x={CX} y={1200} w={420} text="07:00" />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={49.22} to={50.52} tone="sun" trans="wipeR" name="30 lever à 7h">
      <Inner />
      <Lbl text="SI TU TE LÈVES À 7 H" t={49.24} y={300} size={105} />
    </Scn>
  );
};

export const C31: React.FC = () => {
  const Inner = () => {
    const { lin, f, at } = useS();
    const { c, cartoon } = useK();
    const second = f >= at(52.16);
    const start = second ? 23.5 : 22;
    const n = second ? 5 : 6;
    const p = second ? lin(52.2, 53.0) : lin(50.6, 51.9);
    const x0 = 120;
    const x1 = 840;
    const toX = (h: number) => x0 + ((h - 22) / 9) * (x1 - x0);
    const y = 1000;
    return (
      <TSvg>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        {Array.from({ length: n }, (_, i) => {
          const a = toX(start + i * 1.5);
          const b = toX(start + (i + 1) * 1.5);
          const k = interpolate(p * n - i, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          if (k <= 0) return null;
          const m = (a + b) / 2;
          const r = (b - a) / 2;
          return <path key={`${second}${i}`} d={`M${a} ${y} A${r} ${r * 1.4} 0 0 1 ${lerp(a, b, k)} ${y - Math.sin(k * Math.PI) * r * 1.4 * (k < 1 ? 1 : 0)}`} stroke={[c("primary"), c("purple")][i % 2]} strokeWidth={16} fill="none" strokeLinecap="round" />;
        })}
        {[
          [start, second ? "23 H 30" : "22 H", c("night")],
          [31, "7 H", c("accent")],
        ].map(([h, t, col], i) => (
          <g key={i} transform={`translate(${toX(h as number)} ${y + 90})`}>
            <rect x={-110} y={-45} width={220} height={90} rx={45} fill={col as string} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={8} />
            <Txt x={0} y={20} size={56} fill="#fff">
              {t as string}
            </Txt>
          </g>
        ))}
        <Moon x={toX(start)} y={760} r={70} />
        <Sun x={toX(31) - 40} y={760} r={60} f={f} />
        <Txt x={CX} y={1300} size={70} fill="#fff" outline>
          {`${n} CYCLES`}
        </Txt>
      </TSvg>
    );
  };
  return (
    <Scn from={50.52} to={53.46} tone="night" trans="wipeL" name="31 22h ou 23h30">
      <Inner />
      <Lbl text="ENDORS-TOI VERS" t={50.54} y={290} size={105} />
      <Lbl text="22 H OU 23 H 30" t={51.56} y={400} size={110} hi anim="slam" />
    </Scn>
  );
};

export const C32: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const { c } = useK();
    const p = lin(53.8, 54.5);
    return (
      <TSvg>
        <Bed x={CX} y={1150} mood="calm" />
        <g transform={`translate(${CX + 200} 640) scale(${pop(53.6, 9, 180)})`}>
          <Clock x={0} y={0} r={150} h={21} m={45} arc={p * 0.25} arcCol={c("good")} />
          <Txt x={0} y={240} size={80} fill="#fff" outline>
            − 15 MIN
          </Txt>
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={53.46} to={54.72} tone="calm" trans="spin" name="32 quart d'heure avant">
      <Inner />
      <Lbl text="COUCHE-TOI 15 MIN AVANT" t={53.48} y={290} size={90} />
    </Scn>
  );
};

// ------------------------------------------------------------------ Conseil 2 : pas de « répéter »

export const C33: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <TSvg>
        <Step n={2} t={54.74} />
        <g transform={`translate(0 ${(1 - pop(55.0, 9, 170)) * 700})`}>
          <PhoneAlarm x={CX + 40} y={900} s={1.0} press={0} f={f} />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={54.72} to={56.32} tone="cool" trans="slideU" name="33 arrête le bouton">
      <Inner />
      <Lbl text="ARRÊTE LE BOUTON" t={56.0} y={290} size={110} anim="slam" />
    </Scn>
  );
};

export const C34: React.FC = () => {
  const Inner = () => {
    const { f, lin, pop } = useS();
    const press = lin(56.6, 56.9) * (1 - lin(57.1, 57.3));
    const fy = lerp(1250, 930, lin(56.4, 56.9, Easing.out(Easing.cubic)));
    const { c, cartoon } = useK();
    return (
      <TSvg>
        <PhoneAlarm x={CX + 40} y={900} s={1.0} press={press} f={f} />
        <g transform={`translate(${CX + 60} ${fy})`}>
          <rect x={-30} y={0} width={60} height={260} rx={30} fill={c("skin")} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={9} />
          {!cartoon && <rect x={-30} y={0} width={60} height={260} rx={30} fill="url(#boule)" />}
        </g>
        <No x={CX + 40} y={930} r={170} k={pop(57.8, 9, 220)} />
      </TSvg>
    );
  };
  return (
    <Scn from={56.32} to={58.48} tone="cool" trans="wipeR" name="34 répéter">
      <Inner />
      <Lbl text="QUI FAIT SONNER" t={56.34} y={290} size={105} />
      <Lbl text="LE RÉVEIL PLUS TARD" t={57.46} y={1380} size={90} hi anim="slide" />
      <Fx t={57.8} name="stamp" vol={0.18} />
    </Scn>
  );
};

export const C35: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const { c } = useK();
    return (
      <TSvg>
        <InBedOnly />
        <g transform={`translate(${CX + 220} 620) scale(${pop(59.1, 9, 180)})`}>
          <Clock x={0} y={0} r={140} h={7} m={lin(59.2, 60.0) * 5} arc={lin(59.2, 60.0) * (5 / 60)} arcCol={c("warm")} />
          <Txt x={0} y={230} size={80} fill="#fff" outline>
            + 5 MIN
          </Txt>
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={58.48} to={60.02} tone="night" trans="circle" name="35 tu te rendors">
      <Inner />
      <Lbl text="TU TE RENDORS 5 MIN ?" t={58.5} y={290} size={95} />
    </Scn>
  );
};

const InBedOnly: React.FC = () => <Bed x={CX} y={1150} mood="sleep" />;

export const C36: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    return (
      <TSvg>
        <Hypno x0={140} x1={820} y={700} h={500} prog={lin(60.1, 61.4) * 0.3} marker={lin(60.1, 61.4) * 0.3} />
      </TSvg>
    );
  };
  return (
    <Scn from={60.02} to={61.64} tone="calm" trans="wipeL" name="36 nouveau sommeil">
      <Inner />
      <Lbl text="UN NOUVEAU CYCLE" t={60.84} y={290} size={110} />
      <Lbl text="COMMENCE..." t={60.12} y={1340} size={100} hi anim="slide" />
    </Scn>
  );
};

export const C37: React.FC = () => {
  const Inner = () => {
    const { f, pop, at } = useS();
    const brk = f >= at(62.06);
    const k = pop(62.06, 7, 220);
    return (
      <TSvg>
        <g transform={`translate(${brk ? Math.sin(f * 2) * 6 * (1 - k * 0.8) : 0} 0)`}>
          <Hypno x0={140} x1={820} y={760} h={480} prog={0.34} breakAt={brk ? 0.34 : null} />
        </g>
        <g transform={`translate(${CX + 230} 560) scale(${pop(61.7, 9, 200) * 0.7})`}>
          <Alarm x={0} y={0} r={150} ring={brk ? 1 : 0} f={f} face={brk ? "angry" : "sleep"} />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={61.64} to={63.22} tone="alert" trans="zoom" name="37 cassé juste après">
      <Inner />
      <Lbl text="QUE TU CASSES" t={62.06} y={290} size={115} anim="slam" />
      <Lbl text="JUSTE APRÈS" t={62.36} y={1340} size={110} hi anim="slide" />
      <Fx t={62.08} name="stamp" vol={0.2} />
    </Scn>
  );
};

// ------------------------------------------------------------------ Conseil 3 : la lumière

export const C38: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const k = 1 - lin(63.4, 64.2, Easing.inOut(Easing.cubic));
    return (
      <TSvg>
        <Step n={3} t={63.24} />
        <Floor />
        <Fig pose={sitPose(k)} x={CX + 40} y={1300} s={1.45} mood="happy" shirt="good" />
      </TSvg>
    );
  };
  return (
    <Scn from={63.22} to={64.36} tone="warm" trans="wipeU" name="38 dès que tu te lèves">
      <Inner />
      <Lbl text="DÈS QUE TU TE LÈVES" t={63.24} y={290} size={100} />
    </Scn>
  );
};

export const C39: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    return (
      <TSvg>
        <Win x={CX} y={820} w={520} h={560} open={lin(64.4, 65.0, Easing.inOut(Easing.cubic))} f={f} />
      </TSvg>
    );
  };
  return (
    <Scn from={64.36} to={65.14} tone="day" trans="slideL" name="39 ouvre les volets">
      <Inner />
      <Lbl text="OUVRE LES VOLETS" t={64.38} y={290} size={110} anim="slam" />
      <Fx t={64.45} name="slide_up" vol={0.18} />
    </Scn>
  );
};

export const C40: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const { c } = useK();
    const p = lin(65.3, 66.3);
    return (
      <TSvg>
        <Sun x={230} y={560} r={110} f={f} />
        {Array.from({ length: 5 }, (_, i) => {
          const e = ((f + i * 6) % 30) / 30;
          return <line key={i} x1={lerp(300, 560, e)} y1={lerp(620, 900, e) + (i - 2) * 30} x2={lerp(340, 600, e)} y2={lerp(660, 940, e) + (i - 2) * 30} stroke={c("accent")} strokeWidth={14} strokeLinecap="round" opacity={p * (1 - e)} />;
        })}
        <Brain x={CX + 120} y={1000} s={1.0} mood={p > 0.6 ? "happy" : "sleep"} />
      </TSvg>
    );
  };
  return (
    <Scn from={65.14} to={66.56} tone="sun" trans="circle" name="40 la lumière du jour">
      <Inner />
      <Lbl text="LA LUMIÈRE DU JOUR" t={65.16} y={290} size={105} />
      <Lbl text="PARLE À TON CERVEAU" t={66.04} y={1350} size={90} hi anim="slide" />
    </Scn>
  );
};

export const C41: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const { c, cartoon } = useK();
    const p = lin(66.9, 67.4, Easing.inOut(Easing.cubic));
    return (
      <TSvg>
        <g transform={`translate(${CX} 860)`} filter={cartoon ? undefined : "url(#ombre)"}>
          <rect x={-300} y={-130} width={600} height={260} rx={130} fill={p > 0.5 ? c("accent") : c("night")} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={14} />
          <g transform={`translate(${lerp(-170, 170, p)} 0)`}>
            <circle r={110} fill="#fff" stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={10} />
          </g>
          <g opacity={1 - p}>
            <Moon x={150} y={0} r={60} />
          </g>
          <g opacity={p}>
            <Sun x={-150} y={0} r={50} f={f} />
          </g>
        </g>
        <Txt x={CX} y={1200} size={110} fill="#fff" outline>
          {p > 0.5 ? "JOUR" : "NUIT"}
        </Txt>
      </TSvg>
    );
  };
  return (
    <Scn from={66.56} to={67.92} tone="day" trans="wipeR" name="41 la nuit est finie">
      <Inner />
      <Lbl text="LA NUIT EST FINIE" t={66.9} y={300} size={110} />
      <Fx t={67.1} name="click" vol={0.25} />
    </Scn>
  );
};

// ------------------------------------------------------------------ Conseil 4 : régularité

export const C42: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const { c } = useK();
    const k = pop(68.0, 7, 170);
    return (
      <TSvg>
        <g transform={`translate(${CX} 860) scale(${k * 2.6})`}>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={-6} y={-150} width={12} height={40} rx={6} fill="#fff" opacity={0.6} transform={`rotate(${i * 36 + f * 2})`} />
          ))}
        </g>
        <Step n={4} t={68.0} x={CX} y={860} />
        <rect width={0} height={0} fill={c("dark")} />
      </TSvg>
    );
  };
  return (
    <Scn from={67.92} to={69.3} tone="sun" trans="zoom" name="42 le plus important">
      <Inner />
      <Lbl text="LE PLUS IMPORTANT" t={68.22} y={300} size={110} anim="slam" />
    </Scn>
  );
};

const WeekTimes: React.FC<{ hiWeekend: number }> = ({ hiWeekend }) => {
  const { pop, f } = useS();
  const { c, cartoon } = useK();
  const days = ["L", "M", "M", "J", "V", "S", "D"];
  const w = 112;
  const x0 = CX - (7 * w) / 2;
  return (
    <g>
      <rect x={x0 - 20} y={560} width={7 * w + 40} height={620} rx={36} fill="#fff" stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={10} filter={cartoon ? undefined : "url(#ombre)"} opacity={0.95} />
      {days.map((d, i) => {
        const we = i >= 5;
        const k = pop(69.4 + i * 0.1, 9, 200);
        const bump = we ? 1 + hiWeekend * 0.15 * Math.abs(Math.sin(f / 3)) : 1;
        return (
          <g key={i} transform={`translate(${x0 + i * w + w / 2} 0)`}>
            {we && hiWeekend > 0 && <rect x={-w / 2 + 6} y={580} width={w - 12} height={580} rx={20} fill={c("accent")} opacity={0.45 * hiWeekend} />}
            <Txt x={0} y={640} size={50}>
              {d}
            </Txt>
            <g transform={`translate(0 760) scale(${k * bump})`}>
              <Moon x={8} y={0} r={36} mood="sleep" />
            </g>
            <Txt x={0} y={850} size={34} fill={c("night")}>
              23H
            </Txt>
            <g transform={`translate(0 980) scale(${k * bump})`}>
              <circle r={34} fill={c("accent")} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={6} />
            </g>
            <Txt x={0} y={1075} size={34} fill={c("warm")}>
              7H
            </Txt>
          </g>
        );
      })}
    </g>
  );
};

export const C43: React.FC = () => (
  <Scn from={69.3} to={71.72} tone="cool" trans="wipeL" name="43 même heure">
    <TSvg>
      <WeekTimes hiWeekend={0} />
    </TSvg>
    <Lbl text="COUCHE-TOI ET LÈVE-TOI" t={69.32} y={290} size={90} />
    <Lbl text="À LA MÊME HEURE" t={70.9} y={1300} size={105} hi anim="slam" />
  </Scn>
);

export const C44: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    return (
      <TSvg>
        <WeekTimes hiWeekend={lin(71.75, 72.0)} />
      </TSvg>
    );
  };
  return (
    <Scn from={71.72} to={72.64} tone="pink" trans="none" name="44 même le week-end">
      <Inner />
      <Lbl text="MÊME LE WEEK-END" t={71.74} y={290} size={110} anim="slam" />
    </Scn>
  );
};

export const C45: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const { c } = useK();
    const k = pop(73.2, 8, 180);
    let d = "M120 1250";
    for (let x = 120; x <= 840; x += 10) d += ` L${x} ${1250 + Math.sin((x - f * 8) / 45) * 40}`;
    return (
      <TSvg>
        <Floor y={1120} />
        <Fig pose={mix(P.stand, P.heart, 1)} x={CX - 80} y={1120} s={1.2} mood="love" shirt="good" />
        <g transform={`translate(${CX + 220} 640) scale(${k * (1 + 0.06 * Math.abs(Math.sin(f / 4)))})`}>
          <HeartO x={0} y={0} r={130} />
        </g>
        <path d={d} stroke={c("good")} strokeWidth={14} fill="none" strokeLinecap="round" />
      </TSvg>
    );
  };
  return (
    <Scn from={72.64} to={75.0} tone="pink" trans="circle" name="45 adore la régularité">
      <Inner />
      <Lbl text="TON CORPS ADORE" t={72.66} y={290} size={110} />
      <Lbl text="LA RÉGULARITÉ" t={74.0} y={1360} size={100} hi anim="slam" />
      <Fx t={74.05} name="ding" vol={0.15} />
    </Scn>
  );
};

// ------------------------------------------------------------------ Fin + boucle

export const C46: React.FC = () => {
  const Inner = () => {
    const { pop, f, at } = useS();
    const { c } = useK();
    const arrow = pop(75.4, 9, 200);
    return (
      <TSvg>
        <Bubble x={CX - 20} y={860} s={pop(75.02, 8, 170)} f={f} text={f >= at(76.0) ? "23 H ?" : undefined} />
        <g transform={`translate(${lerp(600, 760, arrow)} 1230) rotate(-25) scale(${arrow})`} opacity={arrow}>
          <path d="M-80 0 L60 0 M20 -45 L70 0 L20 45" stroke={c("dark")} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-80 0 L60 0 M20 -45 L70 0 L20 45" stroke={c("accent")} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={75.0} to={77.0} tone="warm" trans="zoom" name="46 dis-moi en commentaire">
      <Inner />
      <Lbl text="DIS-MOI EN COMMENTAIRE" t={75.02} y={290} size={95} />
      <Pill text="à quelle heure tu te couches" t={76.0} y={1400} />
    </Scn>
  );
};

export const C47: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <TSvg>
        <Moon x={CX + 60} y={720} r={170} />
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} transform={`translate(${190 + i * 145} 1150) scale(${pop(77.7 + i * 0.1, 8, 220)})`}>
            <circle r={50} fill="#fff" />
            <Txt x={0} y={18} size={56}>
              {i + 1}
            </Txt>
          </g>
        ))}
      </TSvg>
    );
  };
  return (
    <Scn from={77.0} to={78.4} tone="night" trans="wipeD" name="47 compte tes cycles">
      <Inner />
      <Lbl text="CE SOIR," t={77.02} y={290} size={110} />
      <Lbl text="COMPTE TES CYCLES" t={77.68} y={400} size={100} hi anim="slam" />
    </Scn>
  );
};

export const C48: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <TSvg>
        <Bed x={CX} y={1150} mood="tired" />
        <g transform={`translate(${CX + 230} 620) scale(${pop(78.98, 8, 200) * 0.75})`}>
          <Alarm x={0} y={0} r={150} ring={1} f={f} face="angry" />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={78.4} to={80.5} tone="warm" trans="wipeU" name="48 demain matin">
      <Inner />
      <Lbl text="SINON, DEMAIN MATIN..." t={78.42} y={290} size={95} />
    </Scn>
  );
};
