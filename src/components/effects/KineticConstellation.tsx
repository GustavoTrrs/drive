import { useEffect, useRef, type CSSProperties } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

type ConstellationPattern = "square" | "hex" | "triangulated";

type Node = {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
};

type Link = [number, number];

type Field = {
  nodes: Node[];
  links: Link[];
};

type KineticConstellationProps = {
  density?: number;
  color?: string;
  lineColor?: string;
  interactive?: boolean;
  showReadouts?: boolean;
  pattern?: ConstellationPattern;
  className?: string;
  style?: CSSProperties;
};

const LIGHT_COLOR = "rgba(0, 71, 255, 0.55)";
const LIGHT_LINE = "rgba(0, 71, 255, 0.15)";
const DARK_COLOR = "rgba(172, 7, 230, 0.55)";
const DARK_LINE = "rgba(106, 44, 235, 0.2)";

const REPULSE_RADIUS = 180;
const SPRING = 0.03;
const DAMPING = 0.86;
const MAX_SPEED = 7;

function createSquareField(
  width: number,
  height: number,
  spacing: number
): Field {
  const columns = Math.max(2, Math.ceil(width / spacing));
  const rows = Math.max(2, Math.ceil(height / spacing));
  const cellWidth = width / (columns - 1);
  const cellHeight = height / (rows - 1);
  const nodes: Node[] = [];
  const links: Link[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const x = col * cellWidth;
      const y = row * cellHeight;
      const seed = (col * 7 + row * 13) % 9;

      nodes.push({
        originX: x,
        originY: y,
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 1.35 + seed * 0.09,
      });
    }
  }

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const index = row * columns + col;
      if (col < columns - 1) links.push([index, index + 1]);
      if (row < rows - 1) links.push([index, index + columns]);
    }
  }

  return { nodes, links };
}

function createHexField(
  width: number,
  height: number,
  spacing: number
): Field {
  const size = spacing / Math.sqrt(3);
  const columnStep = Math.sqrt(3) * size;
  const rowStep = 1.5 * size;
  const minRow = -2;
  const maxRow = Math.ceil(height / rowStep) + 2;
  const minColumn = -2;
  const maxColumn = Math.ceil(width / columnStep) + 2;
  const nodes: Node[] = [];
  const links: Link[] = [];
  const indexByCoordinate = new Map<string, number>();

  for (let row = minRow; row <= maxRow; row += 1) {
    for (let column = minColumn; column <= maxColumn; column += 1) {
      const x = columnStep * (column + row / 2);
      const y = rowStep * row;
      const seed = ((column * 7 + row * 13) % 9 + 9) % 9;

      indexByCoordinate.set(`${column},${row}`, nodes.length);
      nodes.push({
        originX: x,
        originY: y,
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 1.35 + seed * 0.09,
      });
    }
  }

  const directions = [
    [1, 0],
    [1, -1],
    [0, -1],
    [-1, 0],
    [-1, 1],
    [0, 1],
  ];

  for (let row = minRow; row <= maxRow; row += 1) {
    for (let column = minColumn; column <= maxColumn; column += 1) {
      const from = indexByCoordinate.get(`${column},${row}`);
      if (from === undefined) continue;

      for (const [dx, dy] of directions) {
        const to = indexByCoordinate.get(`${column + dx},${row + dy}`);
        if (to !== undefined && from < to) {
          links.push([from, to]);
        }
      }
    }
  }

  return { nodes, links };
}

function createTriangulatedField(
  width: number,
  height: number,
  spacing: number
): Field {
  const columns = Math.max(2, Math.ceil(width / spacing));
  const rows = Math.max(2, Math.ceil(height / spacing));
  const cellWidth = width / (columns - 1);
  const cellHeight = height / (rows - 1);
  const nodes: Node[] = [];
  const links: Link[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const x = col * cellWidth;
      const y = row * cellHeight;
      const seed = (col * 7 + row * 13) % 9;

      nodes.push({
        originX: x,
        originY: y,
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 1.35 + seed * 0.09,
      });
    }
  }

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const index = row * columns + col;

      if (col < columns - 1) links.push([index, index + 1]);
      if (row < rows - 1) links.push([index, index + columns]);

      if (row < rows - 1 && col < columns - 1) {
        if ((row + col) % 2 === 0) {
          links.push([index, index + columns + 1]);
        } else {
          links.push([index + 1, index + columns]);
        }
      }
    }
  }

  return { nodes, links };
}

function createField(
  pattern: ConstellationPattern,
  width: number,
  height: number,
  spacing: number
): Field {
  if (pattern === "hex") {
    return createHexField(width, height, spacing);
  }
  if (pattern === "triangulated") {
    return createTriangulatedField(width, height, spacing);
  }
  return createSquareField(width, height, spacing);
}

function draw(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  nodes: Node[],
  links: Link[],
  color: string,
  lineColor: string
) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;
  ctx.strokeStyle = lineColor;
  ctx.beginPath();

  for (const [from, to] of links) {
    const start = nodes[from];
    const end = nodes[to];
    if (!start || !end) continue;
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
  }

  ctx.stroke();
  ctx.fillStyle = color;

  for (const node of nodes) {
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function repel(
  node: Node,
  focusX: number,
  focusY: number,
  strength: number
) {
  const dx = node.x - focusX;
  const dy = node.y - focusY;
  const distance = Math.hypot(dx, dy);

  if (distance >= REPULSE_RADIUS || distance <= 0.001) return;

  const falloff = 1 - distance / REPULSE_RADIUS;
  const eased = 1 - Math.pow(1 - falloff, 4);
  const force = eased * 1.15 * strength;
  node.vx += (dx / distance) * force;
  node.vy += (dy / distance) * force;
}

function step(
  nodes: Node[],
  focusX: number,
  focusY: number,
  active: boolean,
  motionScale: number,
  shock: number
) {
  let moving = false;

  for (const node of nodes) {
    if (active) {
      repel(node, focusX, focusY, motionScale * (1 + shock * 2.2));
    }

    node.vx += (node.originX - node.x) * SPRING;
    node.vy += (node.originY - node.y) * SPRING;
    node.vx *= DAMPING;
    node.vy *= DAMPING;

    const speed = Math.hypot(node.vx, node.vy);
    const maxSpeed = MAX_SPEED * motionScale * (1 + shock * 0.4);
    if (speed > maxSpeed) {
      node.vx = (node.vx / speed) * maxSpeed;
      node.vy = (node.vy / speed) * maxSpeed;
    }

    node.x += node.vx;
    node.y += node.vy;

    if (
      Math.abs(node.vx) > 0.02 ||
      Math.abs(node.vy) > 0.02 ||
      Math.abs(node.originX - node.x) > 0.1 ||
      Math.abs(node.originY - node.y) > 0.1
    ) {
      moving = true;
    }
  }

  return moving;
}

function drawReadouts(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  focusX: number,
  focusY: number,
  pointerSpeed: number,
  isDark: boolean
) {
  const readoutColor = isDark
    ? "rgba(233, 213, 255, 0.96)"
    : "rgba(0, 51, 204, 0.96)";
  const background = isDark
    ? "rgba(2, 11, 59, 0.82)"
    : "rgba(255, 255, 255, 0.92)";
  const textX =
    focusX > width / 2
      ? Math.max(12, focusX - 128)
      : Math.min(width - 124, focusX + 16);
  const textY = Math.min(height - 36, Math.max(18, focusY - 16));

  ctx.save();
  ctx.strokeStyle = readoutColor;
  ctx.fillStyle = readoutColor;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.8;

  ctx.beginPath();
  ctx.moveTo(focusX - 9, focusY);
  ctx.lineTo(focusX + 9, focusY);
  ctx.moveTo(focusX, focusY - 9);
  ctx.lineTo(focusX, focusY + 9);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(focusX, focusY, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
  ctx.fillStyle = background;
  ctx.fillRect(textX - 5, textY - 11, 120, 29);

  ctx.fillStyle = readoutColor;
  ctx.font = "11px Inter, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `X ${Math.round(focusX)}  Y ${Math.round(focusY)}`,
    textX,
    textY
  );
  ctx.globalAlpha = 0.7;
  ctx.fillText(`V ${Math.round(pointerSpeed * 1000)}`, textX, textY + 13);
  ctx.restore();
}

function drawShockwave(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  isDark: boolean
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = isDark
    ? "rgba(216, 180, 254, 0.8)"
    : "rgba(0, 71, 255, 0.8)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function KineticConstellation({
  density = 1,
  color,
  lineColor,
  interactive = true,
  showReadouts = false,
  pattern = "square",
  className,
  style,
}: KineticConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isDark } = useTheme();
  const colorRef = useRef(color ?? (isDark ? DARK_COLOR : LIGHT_COLOR));
  const lineColorRef = useRef(
    lineColor ?? (isDark ? DARK_LINE : LIGHT_LINE)
  );
  const nodesRef = useRef<Node[]>([]);
  const redrawRef = useRef<(() => void) | null>(null);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const motionScale = reduce ? 0.35 : 1;
    const readoutsEnabled = showReadouts && !mobile;

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let links: Link[] = [];
    let raf = 0;
    let running = false;
    let active = false;
    let hovering = false;
    let focusX = 0;
    let focusY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;
    let pointerSpeed = 0;
    let shock = 0;
    let waveRadius = 0;
    let waveAlpha = 0;
    let waveX = 0;
    let waveY = 0;
    let lastWave = 0;

    redrawRef.current = () => {
      draw(
        ctx,
        width,
        height,
        nodes,
        links,
        colorRef.current,
        lineColorRef.current
      );
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const baseSpacing = mobile ? 48 : 60;
      const spacing = baseSpacing / Math.sqrt(Math.max(density, 0.2));
      const field = createField(pattern, width, height, spacing);
      nodes = field.nodes;
      links = field.links;
      nodesRef.current = nodes;
      redrawRef.current?.();
    };

    resize();

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => resize())
        : null;
    observer?.observe(parent);

    if (!interactive) {
      redrawRef.current?.();
      return () => {
        observer?.disconnect();
        redrawRef.current = null;
        nodesRef.current = [];
      };
    }

    const frame = () => {
      const moving = step(
        nodes,
        focusX,
        focusY,
        active,
        motionScale,
        shock
      );

      draw(
        ctx,
        width,
        height,
        nodes,
        links,
        colorRef.current,
        lineColorRef.current
      );

      if (readoutsEnabled && hovering) {
        drawReadouts(
          ctx,
          width,
          height,
          focusX,
          focusY,
          pointerSpeed,
          isDarkRef.current
        );
      }

      if (waveAlpha > 0.01) {
        drawShockwave(
          ctx,
          waveX,
          waveY,
          waveRadius,
          waveAlpha,
          isDarkRef.current
        );
        waveRadius += 5;
        waveAlpha *= 0.9;
      }

      shock *= 0.9;
      pointerSpeed *= 0.9;

      if (active || moving || waveAlpha > 0.01) {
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

    const onMove = (event: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      const now = performance.now();
      const nextX = event.clientX - rect.left;
      const nextY = event.clientY - rect.top;
      const dt = lastTime ? Math.max(12, now - lastTime) : 16;
      const dx = nextX - lastX;
      const dy = nextY - lastY;
      const speed = Math.hypot(dx, dy) / dt;

      focusX = nextX;
      focusY = nextY;
      lastX = nextX;
      lastY = nextY;
      lastTime = now;
      pointerSpeed = pointerSpeed * 0.6 + speed * 0.4;
      shock = Math.max(shock, Math.min(1, speed / 1.8));

      if (speed > 0.35 && now - lastWave > 90) {
        waveRadius = 0;
        waveAlpha = Math.min(0.42, speed * 0.16);
        waveX = nextX;
        waveY = nextY;
        lastWave = now;
      }

      active = true;
      hovering = true;
      start();
    };

    const onLeave = () => {
      active = false;
      hovering = false;
      start();
    };

    parent.addEventListener("pointermove", onMove);
    parent.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      redrawRef.current = null;
      nodesRef.current = [];
    };
  }, [density, interactive, showReadouts, pattern]);

  useEffect(() => {
    isDarkRef.current = isDark;
    colorRef.current = color ?? (isDark ? DARK_COLOR : LIGHT_COLOR);
    lineColorRef.current =
      lineColor ?? (isDark ? DARK_LINE : LIGHT_LINE);

    const nodes = nodesRef.current;
    if (!nodes.length) return;
    redrawRef.current?.();
  }, [color, lineColor, isDark]);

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
