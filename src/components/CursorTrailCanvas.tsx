import { useEffect, useRef } from 'react';

const GRID_SPACING = 12;
const FADE_SPEED = 0.025;

export default function CursorTrailCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridCellsRef = useRef<{ x: number; y: number; r: number }[]>([]);
  const trailHueRef = useRef(0);
  const colsRef = useRef(0);
  const rowsRef = useRef(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maxRadius = GRID_SPACING * 1.2;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const pad = GRID_SPACING;

      canvas!.width = (w + pad * 2) * dpr;
      canvas!.height = (h + pad * 2) * dpr;
      canvas!.style.width = w + pad * 2 + 'px';
      canvas!.style.height = h + pad * 2 + 'px';
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      colsRef.current = Math.ceil((w + pad * 2) / GRID_SPACING);
      rowsRef.current = Math.ceil((h + pad * 2) / GRID_SPACING);
      const total = colsRef.current * rowsRef.current;

      gridCellsRef.current = [];
      for (let i = 0; i < total; i++) {
        gridCellsRef.current.push({ x: 0, y: 0, r: 0 });
      }
    }

    function tick() {
      const cols = colsRef.current;
      const cells = gridCellsRef.current;
      const pad = GRID_SPACING;

      ctx!.fillStyle = 'rgba(10, 10, 15, 0.025)';
      ctx!.fillRect(0, 0, canvas!.width, canvas!.height);

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        cell.x = col * GRID_SPACING - pad;
        cell.y = row * GRID_SPACING - pad;

        if (cell.r > 0.1) {
          ctx!.beginPath();
          ctx!.arc(cell.x, cell.y, cell.r, 0, Math.PI * 2);
          ctx!.fillStyle = `hsl(${trailHueRef.current}, 100%, 50%)`;
          ctx!.fill();
        }

        cell.r = Math.max(0, cell.r - FADE_SPEED);
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    const handleMouseMove = (e: MouseEvent) => {
      const pad = GRID_SPACING;
      const col = Math.floor((e.clientX + pad) / GRID_SPACING);
      const row = Math.floor((e.clientY + pad) / GRID_SPACING);
      const index = row * colsRef.current + col;

      if (index >= 0 && index < gridCellsRef.current.length) {
        gridCellsRef.current[index].r = maxRadius;
        trailHueRef.current = (trailHueRef.current + 0.5) % 360;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', resize);
    resize();
    tick();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: -GRID_SPACING,
        left: -GRID_SPACING,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
