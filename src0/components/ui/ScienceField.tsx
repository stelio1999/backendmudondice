import { useEffect, useRef } from 'react';

/**
 * ScienceField
 * Fundo de partículas inspirado no "Antigravity" do compilado: ícones espalhados em pontos
 * aleatórios que, quando o cursor passa, são atraídos e formam um anel à volta dele.
 * Quando o cursor está parado (>2s) o centro do anel passeia sozinho pelo ecrã.
 * Em vez de cápsulas, desenha tubos de ensaio, livros, redes neurais, balões e átomos.
 *
 * Uso: dentro de um contentor `relative overflow-hidden`:
 *   <ScienceField className="absolute inset-0 -z-10" />
 */

type Kind = 'tube' | 'book' | 'neural' | 'flask' | 'atom';

interface Particle {
  kind: Kind;
  t: number; // fase
  speed: number;
  mx: number; // posição base (unidades do mundo)
  my: number;
  mz: number;
  cx: number; // posição actual
  cy: number;
  cz: number;
  off: number; // desvio aleatório do raio do anel
  rot: number; // rotação base
  seed: number;
}

/* parâmetros (equivalentes aos props do compilado) */
const CAM_Z = 50;
const FOV = 45;
const MAGNET = 22; // raio de atracção
const RING = 9; // raio do anel
const WAVE_SPEED = 0.8;
const WAVE_AMP = 0.6;
const LERP = 0.08;
const PULSE = 1.5;
const FIELD = 4; // quanto menor, mais espesso é o anel
const AMBIENT = 0.45; // escala dos ícones fora do anel (0 = só aparecem junto ao cursor)
const AMBIENT_ALPHA = 0.16;
const RING_ALPHA = 0.6;

const KINDS: Kind[] = ['tube', 'tube', 'tube', 'book', 'book', 'book', 'neural', 'neural', 'neural', 'flask', 'atom'];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ---------- desenho dos ícones (caixa de ~40 x 40, centrada em 0,0) ---------- */

function drawIcon(ctx: CanvasRenderingContext2D, kind: Kind, t: number, seed: number) {
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'tube') {
    // tubo de ensaio com líquido e bolhas
    const w = 6;
    const top = -20;
    const bot = 12;
    ctx.beginPath();
    ctx.moveTo(-w - 2.5, top);
    ctx.lineTo(w + 2.5, top);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w, top);
    ctx.lineTo(-w, bot);
    ctx.arc(0, bot, w, Math.PI, 0, true);
    ctx.lineTo(w, top);
    ctx.stroke();
    const lvl = -2 + Math.sin(t * 1.2 + seed) * 0.8;
    ctx.save();
    ctx.globalAlpha *= 0.4;
    ctx.beginPath();
    ctx.moveTo(-w + 1, lvl);
    ctx.quadraticCurveTo(-w / 2, lvl - 2, 0, lvl);
    ctx.quadraticCurveTo(w / 2, lvl + 2, w - 1, lvl);
    ctx.lineTo(w - 1, bot);
    ctx.arc(0, bot, w - 1, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(-1.5, 6 - ((t * 6 + seed * 9) % 8), 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(2, 9 - ((t * 5 + seed * 5) % 9), 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'book') {
    // livro aberto
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(-9, -15, -19, -12);
    ctx.lineTo(-19, 11);
    ctx.quadraticCurveTo(-9, 8, 0, 14);
    ctx.quadraticCurveTo(9, 8, 19, 11);
    ctx.lineTo(19, -12);
    ctx.quadraticCurveTo(9, -15, 0, -9);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha *= 0.55;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 3; i++) {
      const y = -5 + i * 4.5;
      ctx.beginPath();
      ctx.moveTo(-15, y - 1);
      ctx.quadraticCurveTo(-9, y - 3, -4, y + 0.5);
      ctx.moveTo(15, y - 1);
      ctx.quadraticCurveTo(9, y - 3, 4, y + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  } else if (kind === 'neural') {
    // rede neural 3-4-2
    const layers = [
      [-14, 3],
      [0, 4],
      [14, 2],
    ];
    const pts: [number, number][][] = layers.map(([x, n]) =>
      Array.from({ length: n }, (_, i) => [x, (i - (n - 1) / 2) * 11] as [number, number]),
    );
    ctx.save();
    ctx.globalAlpha *= 0.5;
    ctx.lineWidth = 1;
    for (let l = 0; l < pts.length - 1; l++)
      for (const a of pts[l])
        for (const b of pts[l + 1]) {
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
    ctx.restore();
    const hot = Math.floor(t * 1.4 + seed * 7) % pts.flat().length;
    pts.flat().forEach(([x, y], i) => {
      ctx.beginPath();
      ctx.arc(x, y, i === hot ? 3.8 : 2.8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (kind === 'flask') {
    // balão de Erlenmeyer
    ctx.beginPath();
    ctx.moveTo(-4, -19);
    ctx.lineTo(4, -19);
    ctx.moveTo(-3, -19);
    ctx.lineTo(-3, -7);
    ctx.lineTo(-14, 12);
    ctx.quadraticCurveTo(-16, 16, -11, 16);
    ctx.lineTo(11, 16);
    ctx.quadraticCurveTo(16, 16, 14, 12);
    ctx.lineTo(3, -7);
    ctx.lineTo(3, -19);
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha *= 0.4;
    ctx.beginPath();
    ctx.moveTo(-9.5, 4 + Math.sin(t + seed) * 0.6);
    ctx.lineTo(9.5, 4 + Math.sin(t + seed) * 0.6);
    ctx.lineTo(12.5, 12);
    ctx.quadraticCurveTo(13.5, 14, 11, 14);
    ctx.lineTo(-11, 14);
    ctx.quadraticCurveTo(-13.5, 14, -12.5, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // átomo
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3 + t * 0.4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ---------- componente ---------- */

const ScienceField = ({ className = '' }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let vw = 0; // tamanho do mundo (unidades)
    let vh = 0;
    let pxu = 1; // pixels por unidade
    let parts: Particle[] = [];
    let color = '#004E64';
    let visible = true;
    let raf = 0;
    let frame = 0;

    const pointer = { x: 0, y: 0 }; // normalizado -1..1 (y para cima)
    const lastPointer = { x: 0, y: 0 };
    let lastMove = 0;
    const smooth = { x: 0, y: 0 };

    const build = () => {
      vh = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360);
      vw = vh * (w / h);
      pxu = h / vh;
      const count = Math.round(clamp((w * h) / 11000, 28, 110));
      parts = Array.from({ length: count }, () => {
        const mx = (Math.random() - 0.5) * vw * 1.2;
        const my = (Math.random() - 0.5) * vh * 1.2;
        const mz = (Math.random() - 0.5) * 40;
        return {
          kind: KINDS[Math.floor(Math.random() * KINDS.length)],
          t: Math.random() * 100,
          speed: 0.01 + Math.random() / 200,
          mx,
          my,
          mz,
          cx: mx,
          cy: my,
          cz: mz,
          off: (Math.random() - 0.5) * 2,
          rot: (Math.random() - 0.5) * 0.9,
          seed: Math.random() * 10,
        };
      });
    };

    const resize = () => {
      const r = parent.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      build();
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };

    const render = (time: number) => {
      raf = requestAnimationFrame(render);
      if (!visible) return;
      const sec = time / 1000;
      if (frame++ % 30 === 0) color = getComputedStyle(canvas).color || color;

      if (Math.hypot(pointer.x - lastPointer.x, pointer.y - lastPointer.y) > 0.001) {
        lastMove = performance.now();
        lastPointer.x = pointer.x;
        lastPointer.y = pointer.y;
      }
      let tx = pointer.x * (vw / 2);
      let ty = pointer.y * (vh / 2);
      if (performance.now() - lastMove > 2000) {
        tx = Math.sin(sec * 0.5) * (vw / 4);
        ty = Math.cos(sec) * (vh / 4);
      }
      smooth.x += (tx - smooth.x) * 0.05;
      smooth.y += (ty - smooth.y) * 0.05;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;

      for (const p of parts) {
        p.t += p.speed / 2;
        const ee = 1 - p.cz / CAM_Z;
        const px = smooth.x * ee;
        const py = smooth.y * ee;
        const dx = p.mx - px;
        const dy = p.my - py;
        const dist = Math.hypot(dx, dy);

        let gx = p.mx + Math.sin(p.t * 2 + p.seed) * 0.6; // deriva suave quando está solto
        let gy = p.my + Math.cos(p.t * 1.7 + p.seed) * 0.6;
        let gz = p.mz;
        if (dist < MAGNET) {
          const ang = Math.atan2(dy, dx);
          const wave = Math.sin(p.t * WAVE_SPEED + ang) * (0.5 * WAVE_AMP);
          const rt = RING + wave + p.off * (5 / (FIELD + 0.1));
          gx = px + rt * Math.cos(ang);
          gy = py + rt * Math.sin(ang);
          gz = p.mz + Math.sin(p.t) * WAVE_AMP;
        }
        p.cx += (gx - p.cx) * LERP;
        p.cy += (gy - p.cy) * LERP;
        p.cz += (gz - p.cz) * LERP;

        const ge = Math.hypot(p.cx - px, p.cy - py);
        const ve = clamp(1 - Math.abs(ge - RING) / 10, 0, 1);
        const pulse = 0.8 + Math.sin(p.t * PULSE) * 0.2 * 0.5;
        const scale = Math.max(AMBIENT, ve) * pulse;
        const persp = 1 / (1 - p.cz / CAM_Z);
        const sx = w / 2 + p.cx * persp * pxu;
        const sy = h / 2 - p.cy * persp * pxu;
        if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

        const size = scale * clamp(persp, 0.75, 1.3) * 0.95;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(p.rot + Math.sin(p.t * 0.7) * 0.18 + (p.kind === 'atom' ? 0 : ve * 0.25 * Math.sin(p.seed)));
        ctx.scale(size, size);
        ctx.globalAlpha = AMBIENT_ALPHA + (RING_ALPHA - AMBIENT_ALPHA) * ve;
        drawIcon(ctx, p.kind, p.t, p.seed);
        ctx.restore();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });

    if (reduce) {
      // sem movimento: uma imagem estática com os ícones espalhados
      render(0);
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none text-fg ${className}`} />;
};

export default ScienceField;
