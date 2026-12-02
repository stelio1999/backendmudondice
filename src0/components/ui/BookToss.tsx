import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * BookToss
 * Envolve a caixa de texto real (children). O professor, à direita, lança livros que
 * rolam pelo topo da caixa até ao estudante, à esquerda, que os apanha e guarda na mochila.
 * - A caixa não é alterada: a animação é um SVG decorativo por cima (pointer-events: none).
 * - Só aparece em ecrãs >= 1024px (lg) e respeita "reduzir movimento".
 */

type V = [number, number];

const SIDE = 130; // espaço lateral para as personagens (px)
const STAGE_H = 200; // altura do palco; o chão coincide com a base da caixa
const SP = 1.5; // intervalo entre livros (s)
const LIFE = SP * 3; // tempo de vida de cada livro (s) -> 3 livros em simultâneo
const T_THROW = 0.55; // fim do arremesso
const T_ROLL = 3.0; // fim da rolagem (chega à borda esquerda)
const T_CATCH = 3.3; // o estudante apanha
const T_GONE = 4.05; // o livro desaparece na mochila
const BOOK_W = 34;
const BOOK_H = 24;
const ROLL_R = 24;
const COVERS = ['#b83a2e', '#2f6db5', '#2e8a5c', '#d49a22'];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const mod = (a: number, n: number) => ((a % n) + n) % n;
const rotAround = (p: V, c: V, a: number): V => {
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  return [c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs];
};

/* ---------- braços ---------- */

// cinemática directa (professor): ângulos absolutos em graus, y para baixo
function fk(s: V, a1: number, a2: number, l1: number, l2: number) {
  const elbow: V = [s[0] + Math.cos(rad(a1)) * l1, s[1] + Math.sin(rad(a1)) * l1];
  const hand: V = [elbow[0] + Math.cos(rad(a2)) * l2, elbow[1] + Math.sin(rad(a2)) * l2];
  return { elbow, hand };
}

// cinemática inversa de dois segmentos (estudante); o cotovelo fica sempre para baixo
function ik(s: V, target: V, l1: number, l2: number) {
  const dx = target[0] - s[0];
  const dy = target[1] - s[1];
  const d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  const ang = Math.atan2(dy, dx);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  let px = -Math.sin(ang);
  let py = Math.cos(ang);
  if (py < 0) {
    px = -px;
    py = -py;
  }
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const elbow: V = [s[0] + ux * a + px * h, s[1] + uy * a + py * h];
  const hand: V = [s[0] + ux * d, s[1] + uy * d];
  return { elbow, hand };
}

/* ---------- professor ---------- */

const T_SH: V = [-16, -139]; // ombro que lança (esquerdo no ecrã)
// [u, ângulo braço, ângulo antebraço]
const THROW_POSES: [number, number, number][] = [
  [0, 150, 175], // largada
  [0.12, 115, 140], // seguimento
  [0.4, 98, 105], // repouso
  [0.58, 60, 20], // levanta
  [0.78, -35, -105], // arma o braço
  [0.88, -30, -110],
  [1, -210, -185], // largada (== 150/175)
];

function throwPose(u: number) {
  let i = 0;
  while (i < THROW_POSES.length - 2 && u > THROW_POSES[i + 1][0]) i++;
  const [u0, a0, b0] = THROW_POSES[i];
  const [u1, a1, b1] = THROW_POSES[i + 1];
  const k = clamp((u - u0) / (u1 - u0), 0, 1);
  const e = i === THROW_POSES.length - 2 ? k * k : ease(k); // o último troço acelera
  return fk(T_SH, lerp(a0, a1, e), lerp(b0, b1, e), 30, 28);
}

const A2_RELEASE = -185;

function heldBookLocal(u: number): { c: V; a: number } {
  const { hand, elbow } = throwPose(u);
  const dx = hand[0] - elbow[0];
  const dy = hand[1] - elbow[1];
  const l = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  return { c: [hand[0] + (dx / l) * 8, hand[1] + (dy / l) * 8], a: ang + 0.3 };
}

/* ---------- estudante ---------- */

const HIP: V = [0, -78];
const S_SH: V = [9, -126];
const PACK_L: V = [-20, -120];
const REST_L: V = [11, -90];
const LEAN_MAX = rad(14);

interface Geo {
  w: number;
  ch: number; // altura da caixa
  topY: number;
  left: number;
  right: number;
  SX: number;
  TX: number;
  catchRel: V; // ponto de apanhar, relativo aos pés do estudante
}

function geometry(w: number, h: number): Geo {
  const ch = clamp(h, 60, 170);
  const left = SIDE;
  const right = SIDE + w;
  const SX = SIDE - 56;
  const TX = right + 80;
  const catchY = -clamp(ch - 14, 72, 100);
  return { w, ch, topY: STAGE_H - ch, left, right, SX, TX, catchRel: [left - 14 - SX, catchY] };
}

function studentPose(c: number, g: Geo) {
  const amt = c < 0.5 ? 1 - ease(c / 0.5) : c < 0.7 ? 0 : ease((c - 0.7) / 0.3);
  const lean = LEAN_MAX * amt;
  const catchL = rotAround(g.catchRel, HIP, -lean);
  let target: V;
  if (c < 0.5) target = lerpV(catchL, PACK_L, ease(c / 0.5));
  else if (c < 0.58) target = PACK_L;
  else if (c < 0.72) target = lerpV(PACK_L, REST_L, ease((c - 0.58) / 0.14));
  else target = lerpV(REST_L, catchL, ease((c - 0.72) / 0.28));
  const { elbow, hand } = ik(S_SH, target, 28, 26);
  const handRel = rotAround(hand, HIP, lean); // relativo aos pés
  return { lean, elbow, hand, handWorld: [g.SX + handRel[0], STAGE_H + handRel[1]] as V };
}

/* ---------- peças ---------- */

function Book({ x, y, a, s = 1, fill, o = 1 }: { x: number; y: number; a: number; s?: number; fill: string; o?: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((a * 180) / Math.PI).toFixed(2)}) scale(${s.toFixed(3)})`} opacity={o}>
      <rect x={-BOOK_W / 2} y={-BOOK_H / 2} width={BOOK_W} height={BOOK_H} rx="2.5" fill={fill} />
      <rect x={-BOOK_W / 2 + 4} y={-BOOK_H / 2 + 2.2} width={BOOK_W - 5.5} height={BOOK_H - 4.4} rx="1" fill="#f4eedf" />
      <rect x={-BOOK_W / 2} y={-BOOK_H / 2} width="4.5" height={BOOK_H} rx="1.5" fill="#000" opacity=".25" />
      <line x1={-BOOK_W / 2 + 8} x2={BOOK_W / 2 - 5} y1="-4" y2="-4" stroke="#c9c0a8" strokeWidth="1.2" />
      <line x1={-BOOK_W / 2 + 8} x2={BOOK_W / 2 - 9} y1="1" y2="1" stroke="#c9c0a8" strokeWidth="1.2" />
      <line x1={-BOOK_W / 2 + 8} x2={BOOK_W / 2 - 5} y1="6" y2="6" stroke="#c9c0a8" strokeWidth="1.2" />
    </g>
  );
}

function Arm({ sh, el, ha, sleeve, skin, wu, wf }: { sh: V; el: V; ha: V; sleeve: string; skin: string; wu: number; wf: number }) {
  return (
    <>
      <line x1={el[0]} y1={el[1]} x2={ha[0]} y2={ha[1]} stroke={skin} strokeWidth={wf} strokeLinecap="round" />
      <circle cx={el[0]} cy={el[1]} r={wu / 2 + 0.4} fill={sleeve} />
      <line x1={sh[0]} y1={sh[1]} x2={el[0]} y2={el[1]} stroke={sleeve} strokeWidth={wu} strokeLinecap="round" />
      <circle cx={ha[0]} cy={ha[1]} r={wf * 0.62} fill={skin} />
    </>
  );
}

/* ---------- cena (pura: depende só de t e do tamanho) ---------- */

export function BookScene({ t, w, h }: { t: number; w: number; h: number }) {
  const g = geometry(w, h);
  const H = STAGE_H;
  const bob = Math.sin(t * 2.2) * 0.6;

  // professor
  const u = mod(t, SP) / SP;
  const tp = throwPose(u);
  const held = heldBookLocal(u);
  const release = heldBookLocal(0);
  const relWorld: V = [g.TX + release.c[0], H + release.c[1]];
  const relAngle = rad(A2_RELEASE) + 0.3 + Math.PI * 2;

  // estudante
  const c = mod(t - (T_CATCH % SP), SP) / SP;
  const sp = studentPose(c, g);
  const catchWorld = studentPose(0, g).handWorld;

  // livros
  const books = [0, 1, 2].map((i) => {
    const age = t - i * SP;
    if (age < 0) return null;
    const tau = mod(age, LIFE);
    const n = Math.floor(age / LIFE) * 3 + i;
    const fill = COVERS[mod(n, COVERS.length)];
    const xr = g.right - 26;
    const xl = g.left + 14;
    const support = (a: number) => (BOOK_W / 2) * Math.abs(Math.sin(a)) + (BOOK_H / 2) * Math.abs(Math.cos(a));

    if (tau < T_THROW) {
      const k = tau / T_THROW;
      const e = ease(k);
      const x = lerp(relWorld[0], xr, e);
      const y = lerp(relWorld[1], g.topY - BOOK_H / 2, k) - 38 * Math.sin(Math.PI * k);
      return <Book key={i} x={x} y={y} a={(1 - e) * relAngle} fill={fill} />;
    }
    if (tau < T_ROLL) {
      const k = (tau - T_THROW) / (T_ROLL - T_THROW);
      const x = lerp(xr, xl, k);
      const a = (x - xr) / ROLL_R;
      return <Book key={i} x={x} y={g.topY - support(a)} a={a} fill={fill} />;
    }
    if (tau < T_CATCH) {
      const k = (tau - T_ROLL) / (T_CATCH - T_ROLL);
      const aEnd = (xl - xr) / ROLL_R;
      const a0 = mod(aEnd + Math.PI, Math.PI * 2) - Math.PI;
      const y0 = g.topY - support(aEnd);
      const x = lerp(xl, catchWorld[0], k);
      const y = lerp(y0, catchWorld[1] - 6, k * k);
      return <Book key={i} x={x} y={y} a={lerp(a0, -0.15, ease(k))} fill={fill} />;
    }
    if (tau < T_GONE) {
      const cc = (tau - T_CATCH) / SP;
      const p = studentPose(cc, g).handWorld;
      const k = ease((cc - 0.38) / 0.12);
      return <Book key={i} x={p[0]} y={p[1] - 6} a={-0.15 + k * 0.4} s={1 - k * 0.75} o={1 - k} fill={fill} />;
    }
    return null;
  });

  const heldVisible = u >= 0.4;
  // o livro na mão do professor é o próximo a ser lançado
  const nextIdx = Math.ceil(t / SP - 1e-9);
  const heldCover = COVERS[mod(nextIdx, COVERS.length)];

  return (
    <svg width={w + SIDE * 2} height={H} viewBox={`0 0 ${w + SIDE * 2} ${H}`} className="pointer-events-none absolute bottom-0 overflow-visible" style={{ left: -SIDE }} aria-hidden="true">
      {/* ---------------- estudante ---------------- */}
      <g transform={`translate(${g.SX} ${H})`}>
        <ellipse cx="0" cy="0" rx="30" ry="4.5" className="fill-current text-fg" opacity=".12" />
        {/* pernas e sapatos */}
        <line x1="-6" y1="-80" x2="-8" y2="-8" stroke="#25354e" strokeWidth="12" />
        <line x1="6" y1="-80" x2="8" y2="-8" stroke="#25354e" strokeWidth="12" />
        <rect x="-14" y="-8" width="17" height="8" rx="4" fill="#17171c" />
        <rect x="3" y="-8" width="17" height="8" rx="4" fill="#17171c" />
        <rect x="-14" y="-84" width="28" height="12" rx="3" fill="#25354e" />
        {/* tronco inclinável */}
        <g transform={`rotate(${((sp.lean * 180) / Math.PI).toFixed(2)} ${HIP[0]} ${HIP[1]})`}>
          {/* mochila */}
          <rect x="-33" y="-128" width="21" height="46" rx="8" fill="#d9822b" />
          <rect x="-36" y="-106" width="10" height="22" rx="3.5" fill="#b9691a" />
          <path d="M-26 -128 q4 -6 8 0" fill="none" stroke="#9c5514" strokeWidth="2.5" strokeLinecap="round" />
          {/* camisa */}
          <path d="M-15 -123 Q-15 -131 -7 -132 L7 -132 Q15 -131 15 -123 L13 -76 L-13 -76 Z" fill="#93bddb" />
          <path d="M-5 -133 L0 -125 L-8 -128 Z M5 -133 L0 -125 L8 -128 Z" fill="#f2f6f9" />
          <line x1="6" y1="-130" x2="4" y2="-98" stroke="#9c5514" strokeWidth="3.5" strokeLinecap="round" />
          {/* pescoço e cabeça */}
          <rect x="-3.5" y="-140" width="7" height="9" rx="2" fill="#8a5936" />
          <ellipse cx="-6" cy="-148" rx="2" ry="3.2" fill="#8a5936" />
          <ellipse cx="2" cy="-148" rx="9" ry="10.5" fill="#a36c47" />
          <path d="M-8.5 -149 Q-10 -162 2 -162 Q14 -162 11.5 -149 Q9 -155 2 -156 Q-4 -156 -8.5 -149 Z" fill="#17120f" />
          <circle cx="3.5" cy="-149" r="1.1" fill="#1b1411" />
          <circle cx="9.5" cy="-149" r="1.1" fill="#1b1411" />
          <path d="M11 -148 q2.8 3.8 0 5" fill="none" stroke="#7a4c2d" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M5 -142 q3 2 6 0" fill="none" stroke="#5a3320" strokeWidth="1.1" strokeLinecap="round" />
          {/* braço activo */}
          <Arm sh={S_SH} el={sp.elbow} ha={sp.hand} sleeve="#93bddb" skin="#a36c47" wu={9.5} wf={7.5} />
        </g>
      </g>

      {/* ---------------- professor ---------------- */}
      <g transform={`translate(${g.TX} ${H})`}>
        <ellipse cx="0" cy="0" rx="34" ry="4.5" className="fill-current text-fg" opacity=".12" />
        <line x1="-8" y1="-92" x2="-10" y2="-8" stroke="#2f3947" strokeWidth="14" />
        <line x1="8" y1="-92" x2="10" y2="-8" stroke="#2f3947" strokeWidth="14" />
        <rect x="-23" y="-8" width="19" height="8" rx="4" fill="#1d1d22" />
        <rect x="-1" y="-8" width="19" height="8" rx="4" fill="#1d1d22" />
        <g transform={`translate(0 ${bob.toFixed(2)})`}>
          <rect x="-17" y="-98" width="34" height="14" rx="3" fill="#2f3947" />
          <rect x="-17" y="-98" width="34" height="4" fill="#4a3a2c" />
          {/* camisa */}
          <path d="M-20 -137 Q-20 -146 -10 -147 L10 -147 Q20 -146 20 -137 L17 -92 L-17 -92 Z" fill="#e9eef1" />
          <path d="M-6 -149 L0 -139 L-10 -143 Z M6 -149 L0 -139 L10 -143 Z" fill="#fff" stroke="#cfd8de" strokeWidth=".6" />
          <path d="M-2.6 -140 L2.6 -140 L3.6 -132 L2.6 -106 L0 -101 L-2.6 -106 L-3.6 -132 Z" fill="#0e5a6b" />
          {/* braço de repouso com pasta */}
          <line x1="17" y1="-137" x2="20" y2="-113" stroke="#e9eef1" strokeWidth="11" strokeLinecap="round" />
          <line x1="20" y1="-113" x2="13" y2="-98" stroke="#8b5a3c" strokeWidth="8.5" strokeLinecap="round" />
          <g transform="rotate(8 14 -98)">
            <rect x="3" y="-112" width="22" height="28" rx="2" fill="#3a5a8c" />
            <rect x="3" y="-112" width="3.5" height="28" fill="#000" opacity=".2" />
          </g>
          <circle cx="13" cy="-98" r="5.2" fill="#8b5a3c" />
          {/* cabeça */}
          <rect x="-4.5" y="-153" width="9" height="11" rx="2" fill="#744a30" />
          <ellipse cx="10" cy="-163" rx="2.2" ry="3.6" fill="#744a30" />
          <ellipse cx="-1" cy="-163" rx="10.5" ry="12.5" fill="#8b5a3c" />
          <path d="M-11.5 -164 Q-13 -179 -1 -178 Q12 -179 10.5 -164 Q9 -171 4 -172 Q-5 -174 -11.5 -164 Z" fill="#1c1613" />
          <path d="M-11.5 -164 Q-12 -168 -10 -171 L-9 -165 Z" fill="#6b6b70" />
          <ellipse cx="-6" cy="-164" rx="4.3" ry="3.2" fill="none" stroke="#202024" strokeWidth="1.1" />
          <ellipse cx="3" cy="-164" rx="4.3" ry="3.2" fill="none" stroke="#202024" strokeWidth="1.1" />
          <line x1="-1.7" y1="-164.5" x2="-1.1" y2="-164.5" stroke="#202024" strokeWidth="1.1" />
          <line x1="7.2" y1="-164.5" x2="10" y2="-164" stroke="#202024" strokeWidth="1" />
          <circle cx="-6" cy="-164" r="1" fill="#1b1411" />
          <circle cx="3" cy="-164" r="1" fill="#1b1411" />
          <path d="M-9 -162 q-3 5 0 6" fill="none" stroke="#5f3c25" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M-8 -156 q3.5 2.4 7 0" fill="none" stroke="#3d2216" strokeWidth="1.2" strokeLinecap="round" />
          {/* braço que lança */}
          <Arm sh={T_SH} el={tp.elbow} ha={tp.hand} sleeve="#e9eef1" skin="#8b5a3c" wu={11} wf={8.5} />
          {heldVisible && (
            <g transform={`translate(${held.c[0].toFixed(2)} ${held.c[1].toFixed(2)})`}>
              <Book x={0} y={0} a={held.a} s={Math.min(1, (u - 0.4) / 0.08)} fill={heldCover} />
            </g>
          )}
        </g>
      </g>

      {/* livros em voo, a rolar e a ser guardados */}
      {books}
    </svg>
  );
}

/* ---------- componente que envolve a caixa de texto ---------- */

const BookToss = ({ children }: { children: ReactNode }) => {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 672, h: 94 });
  const [wide, setWide] = useState(false);
  const [still, setStill] = useState(false);
  const [t, setT] = useState(LIFE);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setWide(mq.matches);
      setStill(rm.matches);
    };
    update();
    mq.addEventListener('change', update);
    rm.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      rm.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!wide || still) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setT(LIFE + (now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [wide, still]);

  return (
    <div ref={wrap} className="relative">
      {children}
      {wide && <BookScene t={still ? LIFE + 1.4 : t} w={size.w} h={size.h} />}
    </div>
  );
};

export default BookToss;
