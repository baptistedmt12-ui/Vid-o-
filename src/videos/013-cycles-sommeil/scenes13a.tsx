import React from "react";
import { Easing, interpolate, lerp, rnd, useS } from "../010-marche-30-jours/cartoon";
import { Fx, mix } from "../011-quatre-erreurs/kit11";
import { P, sitPose } from "../012-test-assis-debout/kit12";
import { Alarm, Anvil, Battery, Bed, Brain, Bulb, Clock, CycleRing, HeartO, Hypno, Moon, No, Ok, Storm, Sun, levelAt } from "./objects";
import { Fig, Lbl, Pill, Scn, TSvg, Txt, useK } from "./theme";

// Vidéo 013 — de 0 à ~42 s. Scènes écrites une fois, dessinées dans les deux thèmes.

const CX = 480;

export const Floor: React.FC<{ y?: number }> = ({ y = 1300 }) => {
  const { cartoon } = useK();
  return cartoon ? <rect x={60} y={y} width={840} height={26} rx={13} fill="#1E1B2E" opacity={0.18} /> : <ellipse cx={CX} cy={y + 8} rx={420} ry={22} fill="#000" opacity={0.15} />;
};

const Zs: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const { f } = useS();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const e = ((f + i * 10) % 30) / 30;
        return (
          <Txt key={i} x={x + e * 70} y={y - e * 220} size={70 + i * 15} fill="#fff" outline opacity={Math.min(1, (1 - e) * 2)}>
            Z
          </Txt>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ Accroche

/** Dans le lit (début, et fin pour la boucle). */
export const InBed: React.FC<{ mood?: "sleep" | "tired" }> = ({ mood = "sleep" }) => (
  <TSvg>
    <Bed x={CX} y={1080} mood={mood} />
    {mood === "sleep" && <Zs x={CX - 200} y={880} />}
  </TSvg>
);

export const C01: React.FC = () => (
  <Scn from={0} to={1.08} tone="night" trans="none" name="01 t'as dormi">
    <InBed />
    <Lbl text="T'AS DORMI..." t={0} y={300} size={120} />
  </Scn>
);

export const C02: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const p = lin(1.1, 2.2, Easing.inOut(Easing.cubic));
    const k = pop(1.1, 9, 170);
    return (
      <TSvg>
        <g transform={`translate(${CX} 860) scale(${k}) translate(${-CX} -860)`}>
          <Clock x={CX} y={860} r={280} h={23 + p * 8} m={(p * 8 * 60) % 60} arc={p * (8 / 12)} label="8 H" />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={1.08} to={2.4} tone="night" trans="zoom" name="02 8 heures">
      <Inner />
      <Lbl text="8 HEURES" t={1.1} y={300} size={130} anim="slam" />
    </Scn>
  );
};

export const C03: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const lv = 0.9 - lin(2.8, 3.4) * 0.8;
    return (
      <TSvg>
        <Floor />
        <rect x={CX - 340} y={1120} width={420} height={110} rx={30} fill="#7a7f90" opacity={0.0} />
        <Bed x={CX + 120} y={1180} empty />
        <Fig pose={mix(P.sit, P.bent, 0.4)} x={CX - 120} y={1300} s={1.25} mood="tired" shirt="primary" />
        <Battery x={CX + 140} y={640} w={300} level={lv} mood="tired" />
      </TSvg>
    );
  };
  return (
    <Scn from={2.4} to={3.68} tone="calm" trans="wipeU" name="03 réveil crevé">
      <Inner />
      <Lbl text="ET TU TE RÉVEILLES" t={2.42} y={290} size={95} />
      <Lbl text="CREVÉ ?" t={3.04} y={400} size={120} hi anim="slam" />
      <Fx t={2.9} name="yawn" vol={0.2} />
    </Scn>
  );
};

export const C04: React.FC = () => {
  const Inner = () => {
    const { pop } = useS();
    return (
      <TSvg>
        <Clock x={CX} y={860} r={260} h={8} m={0} arc={0.66} label="DURÉE" />
        <No x={CX} y={860} r={300} k={pop(4.5, 9, 220)} />
      </TSvg>
    );
  };
  return (
    <Scn from={3.68} to={5.4} tone="cool" trans="wipeL" name="04 pas combien de temps">
      <Inner />
      <Lbl text="LE PROBLÈME, CE N'EST PAS" t={3.7} y={290} size={90} />
      <Lbl text="COMBIEN TU DORS" t={4.72} y={1250} size={100} hi anim="slide" />
    </Scn>
  );
};

export const C05: React.FC = () => {
  const Inner = () => {
    const { f, pop, lin } = useS();
    const ring = pop(6.42, 8, 200);
    return (
      <TSvg>
        <Hypno x0={140} x1={820} y={1080} h={230} cycles={2} prog={1} labels={false} marker={lerp(0.05, 0.6, lin(6.0, 7.2))} />
        <g transform={`translate(0 ${-30 * ring})`}>
          <Alarm x={CX} y={700} r={150} h={7} m={0} ring={ring} f={f} face={ring > 0.5 ? "wow" : "sleep"} />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={5.4} to={7.68} tone="warm" trans="circle" name="05 le moment">
      <Inner />
      <Lbl text="C'EST LE MOMENT" t={5.9} y={290} size={110} />
      <Lbl text="OÙ TU TE RÉVEILLES" t={6.78} y={1450 - 130} size={90} hi anim="slide" />
      <Fx t={6.45} name="ding" vol={0.15} />
    </Scn>
  );
};

export const C06: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const on = pop(8.5, 9, 180);
    return (
      <TSvg>
        <Floor />
        <Fig pose={mix(P.stand, P.point, 0.3)} x={CX - 40} y={1300} s={1.35} mood="wow" shirt="good" />
        <Bulb x={CX + 200} y={560} s={0.7 * on} on={on} f={f} />
      </TSvg>
    );
  };
  return (
    <Scn from={7.68} to={9.28} tone="dream" trans="spin" name="06 une fois compris">
      <Inner />
      <Lbl text="UNE FOIS QUE T'AURAS" t={8.0} y={290} size={95} />
      <Lbl text="COMPRIS ÇA" t={8.5} y={395} size={105} hi anim="slam" />
    </Scn>
  );
};

export const C07: React.FC = () => {
  const Inner = () => {
    const { f, lin } = useS();
    const up = lin(9.3, 10.4, Easing.out(Easing.cubic));
    const k = (Math.sin(f / 4) + 1) / 2;
    return (
      <TSvg>
        <Sun x={CX + 200} y={lerp(1100, 620, up)} r={110} f={f} />
        <rect x={0} y={1100} width={1080} height={900} fill="#2F7D4F" opacity={0.0} />
        <Floor />
        <Fig pose={mix(P.stand, P.cheer, 0.5 + 0.5 * k)} x={CX - 100} y={1300} s={1.35} mood="happy" shirt="warm" />
      </TSvg>
    );
  };
  return (
    <Scn from={9.28} to={11.08} tone="sun" trans="wipeU" name="07 tes matins vont changer">
      <Inner />
      <Lbl text="TES MATINS" t={9.3} y={290} size={115} />
      <Lbl text="VONT CHANGER" t={10.22} y={400} size={115} hi anim="slam" />
    </Scn>
  );
};

// ------------------------------------------------------------------ Les cycles

export const C08: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const { c, o, sh } = useK();
    const k = pop(11.1, 10, 140);
    return (
      <TSvg>
        <Moon x={CX + 220} y={lerp(900, 600, k)} r={120} />
        <g filter={sh}>
          <path d={`M${CX - 300} 1000 L${CX - 80} 820 L${CX + 140} 1000 Z`} fill={c("danger")} {...(o() )} />
          <rect x={CX - 260} y={990} width={360} height={300} fill={c("paper")} {...(o() )} />
          <rect x={CX - 200} y={1050} width={100} height={100} fill={c("accent")} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 20))} {...(o(7) )} />
          <rect x={CX - 40} y={1170} width={90} height={120} fill={c("wood")} {...(o(7) )} />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={11.08} to={12.28} tone="night" trans="wipeD" name="08 pendant la nuit">
      <Inner />
      <Lbl text="PENDANT LA NUIT" t={11.1} y={300} size={115} />
    </Scn>
  );
};

export const C09: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <TSvg>
        <g transform={`translate(${CX} 860) scale(${pop(12.3, 9, 160)}) translate(${-CX} -860)`}>
          <CycleRing x={CX} y={860} r={260} rot={f * 4} label="CYCLES" />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={12.28} to={13.84} tone="dream" trans="circle" name="09 par cycles">
      <Inner />
      <Lbl text="TON SOMMEIL FONCTIONNE" t={12.3} y={290} size={90} />
      <Lbl text="PAR CYCLES" t={12.96} y={1250} size={120} hi anim="slam" />
    </Scn>
  );
};

export const C10: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const p = lin(13.9, 14.7, Easing.out(Easing.cubic));
    const { c } = useK();
    return (
      <TSvg>
        <g transform={`translate(${CX} 860) scale(${pop(13.86, 9, 180)}) translate(${-CX} -860)`}>
          <Clock x={CX} y={860} r={270} h={1 + p * 0.5} m={p * 30} arc={p * 0.125 + p * 0.0} arcCol={c("purple")} />
        </g>
        <Txt x={CX} y={1300} size={150} fill="#fff" outline>
          {`${Math.round(p * 90)} MIN`}
        </Txt>
      </TSvg>
    );
  };
  return (
    <Scn from={13.84} to={14.84} tone="cool" trans="zoom" name="10 1h30">
      <Inner />
      <Lbl text="ENVIRON 1 H 30" t={13.86} y={300} size={115} />
    </Scn>
  );
};

export const C11: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const p = lin(14.9, 16.7, Easing.inOut(Easing.quad)) * 0.24;
    return (
      <TSvg>
        <Hypno x0={140} x1={820} y={700} h={500} prog={p} marker={p} />
      </TSvg>
    );
  };
  return (
    <Scn from={14.84} to={17.14} tone="calm" trans="wipeR" name="11 sommeil léger">
      <Inner />
      <Lbl text="CHAQUE CYCLE COMMENCE" t={14.86} y={290} size={90} />
      <Lbl text="PAR UN SOMMEIL LÉGER" t={16.1} y={1340} size={95} hi anim="slide" />
    </Scn>
  );
};

export const C12: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const { c, cartoon } = useK();
    const d = lin(17.3, 19.6, Easing.inOut(Easing.cubic));
    const depth = Math.round(d * 100);
    return (
      <TSvg>
        <rect x={0} y={0} width={1080} height={1920} fill={cartoon ? "#0B1E4A" : "#000"} opacity={0.15 + d * 0.45} />
        {Array.from({ length: 12 }, (_, i) => {
          const e = ((f * 1.2 + i * 17) % 120) / 120;
          return <circle key={i} cx={260 + rnd(i) * 460 + Math.sin(f / 8 + i) * 15} cy={1400 - e * 900} r={8 + rnd(i * 3) * 16} fill="none" stroke="#fff" strokeWidth={4} opacity={(1 - e) * 0.7} />;
        })}
        <g transform={`translate(0 ${lerp(-250, 250, d)})`}>
          <Fig pose={P.stand} x={CX} y={980} s={1.05} rot={-90 + Math.sin(f / 10) * 5} mood="sleep" shirt="primary" />
        </g>
        <g transform="translate(870 600)">
          <rect x={-20} y={0} width={40} height={700} rx={20} fill="#fff" opacity={0.25} />
          <rect x={-20} y={0} width={40} height={700 * d} rx={20} fill={c("primary")} />
          <Txt x={0} y={-30} size={40} fill="#fff" outline>
            {`${depth}%`}
          </Txt>
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={17.14} to={20.0} tone="deep" trans="slideU" name="12 sommeil profond">
      <Inner />
      <Lbl text="TU DESCENDS DANS UN" t={17.16} y={290} size={90} />
      <Lbl text="SOMMEIL TRÈS PROFOND" t={18.92} y={395} size={95} hi anim="drop" />
      <Fx t={17.4} name="slide_down" vol={0.18} />
    </Scn>
  );
};

export const C13: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const { c, cartoon } = useK();
    const k = pop(20.5, 10, 140);
    const items = [c("accent"), c("pink"), c("primary"), c("good")];
    return (
      <TSvg>
        <InBedMini />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={CX - 160 + i * 70} cy={980 - i * 70} r={(14 + i * 10) * k} fill="#fff" opacity={0.85} />
        ))}
        <g transform={`translate(${CX + 80} 620) scale(${k})`}>
          <ellipse rx={320} ry={200} fill="#fff" opacity={cartoon ? 1 : 0.92} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={10} />
          {items.map((col, i) => {
            const a = (i / 4) * Math.PI * 2 + f / 15;
            return (
              <g key={i} transform={`translate(${Math.cos(a) * 170} ${Math.sin(a) * 90}) rotate(${f * 3})`}>
                <polygon points="0,-40 12,-12 40,-10 18,8 26,38 0,22 -26,38 -18,8 -40,-10 -12,-12" fill={col} />
              </g>
            );
          })}
          <Txt x={0} y={20} size={70} fill={c("purple")}>
            RÊVES
          </Txt>
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={20.0} to={21.5} tone="dream" trans="circle" name="13 sommeil des rêves">
      <Inner />
      <Lbl text="PUIS LE SOMMEIL" t={20.02} y={290} size={100} />
      <Lbl text="DES RÊVES" t={20.98} y={1300} size={120} hi anim="stretch" />
      <Fx t={20.6} name="sparkle" vol={0.15} />
    </Scn>
  );
};

const InBedMini: React.FC = () => <Bed x={CX + 40} y={1150} mood="sleep" />;

export const C14: React.FC = () => {
  const Inner = () => {
    const { lin } = useS();
    const p = lin(21.5, 23.1, Easing.inOut(Easing.quad));
    const g = 0.24 + p * 0.76;
    return (
      <TSvg>
        <Hypno x0={140} x1={820} y={700} h={500} prog={g} marker={g} />
      </TSvg>
    );
  };
  return (
    <Scn from={21.5} to={23.36} tone="calm" trans="wipeL" name="14 remonter doucement">
      <Inner />
      <Lbl text="AVANT DE REMONTER" t={21.52} y={290} size={100} />
      <Lbl text="DOUCEMENT" t={22.5} y={1340} size={110} hi anim="slide" />
    </Scn>
  );
};

export const C15: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const p = lin(23.4, 25.8, Easing.inOut(Easing.quad));
    const n = Math.min(5, 1 + Math.floor(p * 5));
    return (
      <TSvg>
        <Hypno x0={120} x1={840} y={720} h={420} cycles={5} prog={p} labels={false} marker={p} />
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} transform={`translate(${190 + i * 145} 1330) scale(${i < n ? 1 : 0.6})`} opacity={i < n ? 1 : 0.35}>
            <circle r={44} fill="#fff" />
            <Txt x={0} y={16} size={50}>
              {i + 1}
            </Txt>
          </g>
        ))}
        <rect x={0} y={0} width={0} height={0} opacity={f * 0} />
      </TSvg>
    );
  };
  return (
    <Scn from={23.36} to={26.08} tone="night" trans="zoom" name="15 4 à 6 cycles">
      <Inner />
      <Lbl text="UNE NUIT NORMALE" t={23.38} y={290} size={105} />
      <Lbl text="4 À 6 CYCLES" t={24.74} y={400} size={110} hi anim="slam" />
    </Scn>
  );
};

// ------------------------------------------------------------------ Le réveil au mauvais moment

export const C16: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const k = pop(26.4, 10, 160);
    const { c, cartoon } = useK();
    return (
      <TSvg>
        <Floor />
        <Fig pose={mix(P.stand, P.heart, 0.4)} x={CX - 120} y={1300} s={1.3} mood="calm" shirt="purple" />
        {[0, 1].map((i) => (
          <circle key={i} cx={CX + 20 + i * 50} cy={820 - i * 50} r={(16 + i * 8) * k} fill="#fff" />
        ))}
        <g transform={`translate(${CX + 200} 640) scale(${k})`}>
          <ellipse rx={190} ry={130} fill="#fff" stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={10} />
          <Alarm x={0} y={0} r={70} f={f} ring={0} />
          <rect width={0} height={0} fill={c("dark")} />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={26.08} to={27.42} tone="cool" trans="wipeR" name="16 imagine">
      <Inner />
      <Lbl text="MAINTENANT, IMAGINE..." t={26.1} y={300} size={100} />
    </Scn>
  );
};

export const C17: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const k = pop(27.44, 7, 220);
    return (
      <TSvg>
        <g transform={`translate(${CX} 880) scale(${k * 1.5}) translate(${-CX} -880)`}>
          <Alarm x={CX} y={880} r={210} h={7} m={0} ring={1} f={f} face="angry" />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={27.42} to={28.68} tone="alert" trans="zoom" name="17 ton réveil sonne">
      <Inner />
      <Lbl text="TON RÉVEIL SONNE" t={27.44} y={290} size={110} anim="slam" />
      <Fx t={27.6} name="buzz" vol={0.18} />
      <Fx t={27.9} name="buzz" vol={0.18} />
    </Scn>
  );
};

export const C18: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const p = lin(28.7, 29.7, Easing.out(Easing.cubic)) * 0.42;
    const { c } = useK();
    return (
      <TSvg>
        <Hypno x0={140} x1={820} y={700} h={500} prog={Math.max(0.01, p)} marker={p} markerCol={c("danger")} />
        <g transform={`translate(${140 + 0.42 * 680} ${1200 + 120}) scale(${pop(29.7, 8, 200)})`}>
          <path d="M0 -70 L-40 -10 L40 -10 Z" fill={c("danger")} />
          <Txt x={0} y={50} size={70} fill="#fff" outline>
            ICI !
          </Txt>
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={28.68} to={30.96} tone="deep" trans="wipeD" name="18 au fond du sommeil profond">
      <Inner />
      <Lbl text="PILE AU FOND DU" t={28.7} y={290} size={100} />
      <Lbl text="SOMMEIL PROFOND" t={29.9} y={395} size={105} hi anim="slam" />
    </Scn>
  );
};

export const C19: React.FC = () => {
  const Inner = () => {
    const { lin, f, at } = useS();
    const { c, cartoon } = useK();
    const y = 900 - lin(32.0, 32.5, Easing.in(Easing.back(2))) * 500;
    const shake = f < at(32.0) ? Math.sin(f * 2) * 6 : 0;
    return (
      <TSvg>
        <line x1={CX + shake} y1={0} x2={CX + shake} y2={y - 230} stroke={c("mid")} strokeWidth={14} />
        <path d={`M${CX - 40 + shake} ${y - 260} q0 60 40 60 q40 0 40 -40`} stroke={c("mid")} strokeWidth={18} fill="none" strokeLinecap="round" />
        <g transform={`translate(${shake} 0)`}>
          <Brain x={CX} y={y} s={1.3} mood="wow" />
        </g>
        {!cartoon && <rect width={0} height={0} />}
      </TSvg>
    );
  };
  return (
    <Scn from={30.96} to={32.6} tone="alert" trans="slideL" name="19 cerveau arraché">
      <Inner />
      <Lbl text="TON CERVEAU" t={30.98} y={1180} size={110} />
      <Lbl text="EST ARRACHÉ" t={32.06} y={1290} size={115} hi anim="slam" />
      <Fx t={32.06} name="slide_up" vol={0.18} />
    </Scn>
  );
};

export const C20: React.FC = () => {
  const Inner = () => {
    const { lin, f } = useS();
    const { c, cartoon } = useK();
    const p = Math.min(0.62, lin(32.7, 33.6));
    return (
      <TSvg>
        <Brain x={CX} y={800} s={1.25} mood="tired" />
        <g transform={`translate(${CX - 260} 600) rotate(${Math.sin(f / 2) * 25})`}>
          <rect x={-18} y={0} width={36} height={170} rx={16} fill={c("mid")} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={8} />
          <path d="M-50 0 Q-50 -50 0 -50 Q50 -50 50 0 L22 0 L22 -30 L-22 -30 L-22 0 Z" fill={c("mid")} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={8} />
        </g>
        <path d={`M${CX + 230} 1060 L${CX + 290} 900 L${CX + 350} 1060 Z`} fill={c("warm")} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={8} />
        <g transform={`translate(${CX} 1240)`}>
          <rect x={-320} y={-40} width={640} height={80} rx={40} fill="#fff" stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={10} />
          <rect x={-300} y={-22} width={600 * p} height={44} rx={22} fill={c("good")} />
          <Txt x={0} y={115} size={60} fill="#fff" outline>
            {`RÉPARATION ${Math.round(p * 100)} %`}
          </Txt>
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={32.6} to={34.56} tone="calm" trans="circle" name="20 en pleine réparation">
      <Inner />
      <Lbl text="EN PLEINE RÉPARATION" t={32.62} y={290} size={95} />
    </Scn>
  );
};

export const C21: React.FC = () => {
  const Inner = () => {
    const { f, pop, at } = useS();
    const anvil = pop(35.44, 8, 180);
    const lost = f >= at(35.96);
    return (
      <TSvg>
        <Floor />
        <Fig pose={mix(P.stand, P.bent, 0.3 + anvil * 0.5)} x={CX} y={1300} s={1.35} mood={lost ? "wow" : "tired"} shirt="primary" />
        <g transform={`translate(0 ${(1 - anvil) * -600})`}>
          <Anvil x={CX + 50} y={1300 - 1.35 * 330 - 120} s={0.9} />
        </g>
        {lost &&
          [0, 1, 2].map((i) => {
            const a = f / 6 + (i * Math.PI * 2) / 3;
            return (
              <Txt key={i} x={CX + 40 + Math.cos(a) * 180} y={640 + Math.sin(a) * 50} size={90} fill="#fff" outline>
                ?
              </Txt>
            );
          })}
      </TSvg>
    );
  };
  return (
    <Scn from={34.56} to={36.38} tone="calm" trans="wipeU" name="21 lourd perdu">
      <Inner />
      <Lbl text="RÉSULTAT :" t={34.58} y={290} size={110} />
      <Pill text="lourd" t={35.44} x={300} y={1380} />
      <Pill text="perdu" t={35.96} x={620} y={1380} />
      <Fx t={35.5} name="stamp" vol={0.18} />
    </Scn>
  );
};

export const C22: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    return (
      <TSvg>
        <Floor />
        <Fig pose={P.stand} x={CX} y={1300} s={1.35} mood="angry" shirt="primary" />
        <g transform={`scale(1)`}>
          <Storm x={CX + Math.sin(f / 8) * 30} y={560} s={1.3 * pop(36.4, 9, 160)} f={f} />
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={36.38} to={37.86} tone="alert" trans="diag" name="22 mauvaise humeur">
      <Inner />
      <Lbl text="DE MAUVAISE HUMEUR" t={36.72} y={1350} size={95} hi anim="slide" />
    </Scn>
  );
};

export const C23: React.FC = () => {
  const Inner = () => {
    const { lin, pop } = useS();
    const p = lin(37.9, 39.2, Easing.out(Easing.cubic));
    const { c } = useK();
    return (
      <TSvg>
        <g transform={`translate(${CX} 860) scale(${pop(37.88, 9, 180)}) translate(${-CX} -860)`}>
          <Clock x={CX} y={860} r={280} h={7} m={p * 30} arc={p * 0.5} arcCol={c("danger")} />
        </g>
        <Txt x={CX} y={1300} size={140} fill="#fff" outline>
          {`${Math.round(p * 30)} MIN`}
        </Txt>
      </TSvg>
    );
  };
  return (
    <Scn from={37.86} to={39.56} tone="warm" trans="spin" name="23 demi-heure">
      <Inner />
      <Lbl text="PARFOIS PENDANT" t={37.88} y={290} size={105} />
      <Lbl text="UNE DEMI-HEURE" t={38.82} y={400} size={105} hi anim="slam" />
    </Scn>
  );
};

export const C24: React.FC = () => {
  const Inner = () => {
    const { f, pop } = useS();
    const { c, cartoon } = useK();
    const k = pop(39.9, 9, 180);
    return (
      <TSvg>
        <Floor />
        <Fig pose={P.point} x={CX - 120} y={1300} s={1.3} mood="determined" shirt="paper" />
        <g transform={`translate(${CX + 240} 860) scale(${k}) rotate(${Math.sin(f / 4) * 6})`}>
          <path d="M-40 -180 L40 -180 L40 -60 L140 140 Q150 180 110 180 L-110 180 Q-150 180 -140 140 L-40 -60 Z" fill="#fff" opacity={0.9} stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={10} />
          <path d="M-95 60 L95 60 L140 140 Q150 180 110 180 L-110 180 Q-150 180 -140 140 Z" fill={c("good")} />
          {[0, 1, 2].map((i) => {
            const e = ((f + i * 8) % 24) / 24;
            return <circle key={i} cx={-20 + i * 20} cy={40 - e * 260} r={14 - i * 3} fill={c("good")} opacity={1 - e} />;
          })}
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={39.56} to={41.0} tone="cool" trans="wipeL" name="24 les scientifiques">
      <Inner />
      <Lbl text="LES SCIENTIFIQUES" t={39.58} y={290} size={110} />
      <Lbl text="APPELLENT ÇA..." t={40.14} y={400} size={100} hi anim="slide" />
    </Scn>
  );
};

export const C25: React.FC = () => {
  const Inner = () => {
    const { pop, f } = useS();
    const { c, cartoon } = useK();
    const k = pop(41.0, 8, 170);
    return (
      <TSvg>
        <g transform={`translate(${CX} 820) scale(${k}) rotate(${cartoon ? -3 : 0})`}>
          <rect x={-380} y={-230} width={760} height={460} rx={40} fill="#fff" stroke={cartoon ? "#1E1B2E" : "none"} strokeWidth={14} filter={cartoon ? undefined : "url(#ombre)"} />
          <rect x={-380} y={-230} width={760} height={110} rx={40} fill={c("purple")} />
          <rect x={-380} y={-160} width={760} height={40} fill={c("purple")} />
          <Txt x={0} y={-150} size={60} fill="#fff">
            DÉFINITION
          </Txt>
          <Txt x={0} y={20} size={95}>
            INERTIE
          </Txt>
          <Txt x={0} y={130} size={80} fill={c("purple")}>
            DU SOMMEIL
          </Txt>
        </g>
        <g opacity={0.9}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${CX - 300 + i * 300} 1180 q-20 40 0 80 q20 40 0 80`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(f / 4 + i)} />
          ))}
        </g>
      </TSvg>
    );
  };
  return (
    <Scn from={41.0} to={42.5} tone="dream" trans="zoom" name="25 inertie du sommeil">
      <Inner />
      <Fx t={41.05} name="pop" vol={0.15} />
    </Scn>
  );
};
