import {
  useEffect,
  useRef,
  type CSSProperties,
  type RefObject,
} from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

type Particle = {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
};

type ParticleFieldProps = {
  color?: string;
  density?: number;
  minCount?: number;
  className?: string;
  style?: CSSProperties;
  interactionRef?: RefObject<HTMLElement | null>;
};

const LIGHT_COLOR = "rgba(0, 71, 255, 0.62)";
const DARK_COLOR = "rgba(172, 7, 230, 0.55)";

const REPULSE_RADIUS = 180;
const SPRING = 0.025;
const DAMPING = 0.86;
const MAX_SPEED = 6;

function createParticles(
  count: number,
  width: number,
  height: number,
  color: string
): Particle[] {
  // Distribui as partículas em uma malha regular, com colunas e linhas
  // alinhadas. A quantidade de colunas/linhas mantém células quase quadradas.
  const columns = Math.max(
    2,
    Math.round(Math.sqrt((count * width) / Math.max(height, 1)))
  );
  const rows = Math.max(2, Math.round(count / columns));
  const cellWidth = width / columns;
  const cellHeight = height / rows;
  const particles: Particle[] = [];

  for (let row = 0; row < rows; row += 1) {
    const y = (row + 0.5) * cellHeight;

    for (let column = 0; column < columns; column += 1) {
      const x = (column + 0.5) * cellWidth;

      // Índice espelhado: garante o mesmo tamanho para colunas gêmeas.
      const mirroredColumn = Math.min(column, columns - 1 - column);
      const seed = mirroredColumn * 3 + row * 5;
      const radius = 2 + (seed % 5) * 0.35;

      particles.push({
        originX: x,
        originY: y,
        x,
        y,
        vx: 0,
        vy: 0,
        radius,
        color,
      });
    }
  }

  return particles;
}

function draw(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  particles: Particle[]
) {
  ctx.clearRect(0, 0, width, height);

  for (const p of particles) {
    const side = p.radius * 2;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.radius, p.y - p.radius, side, side);
  }
}

function repel(p: Particle, focusX: number, focusY: number) {
  const dx = p.x - focusX;
  const dy = p.y - focusY;
  const dist = Math.hypot(dx, dy);

  if (dist >= REPULSE_RADIUS || dist <= 0.001) return;

  const t = 1 - dist / REPULSE_RADIUS;
  const eased = 1 - Math.pow(1 - t, 4);
  const force = eased * 1.2;
  p.vx += (dx / dist) * force;
  p.vy += (dy / dist) * force;
}

function step(
  particles: Particle[],
  focusX: number,
  focusY: number,
  mirrorFocusX: number,
  active: boolean
) {
  let moving = false;

  for (const p of particles) {
    if (active) {
      // O mesmo cursor empurra os dois lados do campo, espelhado.
      repel(p, focusX, focusY);
      repel(p, mirrorFocusX, focusY);
    }

    // Volta suavemente para a posição original.
    p.vx += (p.originX - p.x) * SPRING;
    p.vy += (p.originY - p.y) * SPRING;
    p.vx *= DAMPING;
    p.vy *= DAMPING;

    const speed = Math.hypot(p.vx, p.vy);
    if (speed > MAX_SPEED) {
      p.vx = (p.vx / speed) * MAX_SPEED;
      p.vy = (p.vy / speed) * MAX_SPEED;
    }

    p.x += p.vx;
    p.y += p.vy;

    if (
      Math.abs(p.vx) > 0.02 ||
      Math.abs(p.vy) > 0.02 ||
      Math.abs(p.originX - p.x) > 0.1 ||
      Math.abs(p.originY - p.y) > 0.1
    ) {
      moving = true;
    }
  }

  return moving;
}

export function ParticleField({
  color,
  density = 1,
  minCount = 120,
  className,
  style,
  interactionRef,
}: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isDark } = useTheme();
  const colorRef = useRef(color ?? (isDark ? DARK_COLOR : LIGHT_COLOR));
  const particlesRef = useRef<Particle[]>([]);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let running = false;
    let active = false;
    let focusX = 0;
    let focusY = 0;

    redrawRef.current = () => draw(ctx, width, height, particles);

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const areaCount = Math.round((width * height) / 858);
      const baseCount = mobile
        ? Math.min(420, Math.max(minCount, areaCount))
        : Math.min(1600, Math.max(minCount, areaCount));
      const count = Math.max(minCount, Math.round(baseCount * density));

      particles = createParticles(count, width, height, colorRef.current);
      particlesRef.current = particles;
      draw(ctx, width, height, particles);
    };

    resize();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
          })
        : null;

    ro?.observe(parent);

    const frame = () => {
      const moving = step(
        particles,
        focusX,
        focusY,
        width - focusX,
        active
      );
      draw(ctx, width, height, particles);

      if (active || moving) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
        raf = 0;
      }
    };

    const start = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    const interactionTarget = interactionRef?.current ?? parent;

    const onMove = (event: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      focusX = event.clientX - rect.left;
      focusY = event.clientY - rect.top;
      active = true;
      start();
    };

    const onLeave = () => {
      active = false;
      start();
    };

    interactionTarget.addEventListener("pointermove", onMove);
    interactionTarget.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      interactionTarget.removeEventListener("pointermove", onMove);
      interactionTarget.removeEventListener("pointerleave", onLeave);
      redrawRef.current = null;
      particlesRef.current = [];
    };
  }, [density, minCount, interactionRef]);

  useEffect(() => {
    const nextColor = color ?? (isDark ? DARK_COLOR : LIGHT_COLOR);
    colorRef.current = nextColor;

    const particles = particlesRef.current;
    if (!particles.length) return;

    for (const particle of particles) {
      // The canvas particles are a mutable buffer; recolor them in place.
      // eslint-disable-next-line react-hooks/immutability
      particle.color = nextColor;
    }
    redrawRef.current?.();
  }, [color, isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-0 h-full w-full",
        className
      )}
      style={style}
    />
  );
}
