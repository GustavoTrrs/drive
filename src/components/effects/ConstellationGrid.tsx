import { useEffect, useRef } from "react";
import { useTheme } from "@/contexts/ThemeContext";

type Node = {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  col: number;
  row: number;
};

type ConstellationGridProps = {
  density?: number;
  color?: string;
  lineColor?: string;
  interactive?: boolean;
  className?: string;
};

const LIGHT_COLOR = "rgba(0, 71, 255, 0.62)";
const LIGHT_LINE = "rgba(0, 71, 255, 0.16)";
const DARK_COLOR = "rgba(168, 85, 247, 0.58)";
const DARK_LINE = "rgba(168, 85, 247, 0.2)";

const REPULSE_RADIUS = 170;
const SPRING = 0.03;
const DAMPING = 0.86;
const MAX_SPEED = 6;

function createNodes(
  width: number,
  height: number,
  spacing: number
): { nodes: Node[]; columns: number } {
  const columns = Math.max(2, Math.ceil(width / spacing));
  const rows = Math.max(2, Math.ceil(height / spacing));
  const cellWidth = width / (columns - 1);
  const cellHeight = height / (rows - 1);
  const nodes: Node[] = [];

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
        radius: 1.4 + seed * 0.09,
        col,
        row,
      });
    }
  }

  return { nodes, columns };
}

function draw(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  nodes: Node[],
  columns: number,
  color: string,
  lineColor: string
) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;
  ctx.strokeStyle = lineColor;
  ctx.beginPath();

  for (const node of nodes) {
    const right = nodes[node.row * columns + node.col + 1];
    const below = nodes[(node.row + 1) * columns + node.col];

    if (node.col < columns - 1 && right) {
      ctx.moveTo(node.x, node.y);
      ctx.lineTo(right.x, right.y);
    }
    if (node.row * columns + columns < nodes.length && below) {
      ctx.moveTo(node.x, node.y);
      ctx.lineTo(below.x, below.y);
    }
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
  const force = eased * 1.1 * strength;
  node.vx += (dx / distance) * force;
  node.vy += (dy / distance) * force;
}

function step(
  nodes: Node[],
  focusX: number,
  focusY: number,
  active: boolean,
  strength: number
) {
  let moving = false;

  for (const node of nodes) {
    if (active) {
      repel(node, focusX, focusY, strength);
    }

    node.vx += (node.originX - node.x) * SPRING;
    node.vy += (node.originY - node.y) * SPRING;
    node.vx *= DAMPING;
    node.vy *= DAMPING;

    const speed = Math.hypot(node.vx, node.vy);
    const maxSpeed = MAX_SPEED * strength;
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

export function ConstellationGrid({
  density = 1,
  color,
  lineColor,
  interactive = true,
  className,
}: ConstellationGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isDark } = useTheme();
  const colorRef = useRef(color ?? (isDark ? DARK_COLOR : LIGHT_COLOR));
  const lineColorRef = useRef(
    lineColor ?? (isDark ? DARK_LINE : LIGHT_LINE)
  );
  const nodesRef = useRef<Node[]>([]);
  const redrawRef = useRef<(() => void) | null>(null);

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

    let width = 0;
    let height = 0;
    let columns = 0;
    let nodes: Node[] = [];
    let raf = 0;
    let running = false;
    let active = false;
    let focusX = 0;
    let focusY = 0;

    redrawRef.current = () => {
      draw(
        ctx,
        width,
        height,
        nodes,
        columns,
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

      const baseSpacing = mobile ? 46 : 58;
      const spacing = baseSpacing / Math.sqrt(Math.max(density, 0.2));
      const next = createNodes(width, height, spacing);
      nodes = next.nodes;
      columns = next.columns;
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
      const moving = step(nodes, focusX, focusY, active, motionScale);
      draw(
        ctx,
        width,
        height,
        nodes,
        columns,
        colorRef.current,
        lineColorRef.current
      );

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
  }, [density, interactive]);

  useEffect(() => {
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
      className={
        className ??
        "pointer-events-none absolute inset-0 z-0 h-full w-full"
      }
    />
  );
}
