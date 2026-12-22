import { useEffect, useRef } from 'react';

interface HexCell {
  cx: number;
  cy: number;
  heat: number;
  basePhase: number;
  isHotSeed: boolean;
}

/**
 * Custom interactive hexagonal honeycomb grid rendered via HTML5 Canvas.
 * Automatically adapts to both Obsidian Dark Mode and Light Mode:
 *  - Dark mode: matte obsidian plates with selective crimson edge illumination.
 *  - Light mode: matte ceramic/grey plates where cursor highlights cells with
 *    deep obsidian-black fills and bold crimson-red edges for matching depth.
 *
 * Respects prefers-reduced-motion and pauses when scrolled off-screen.
 */
export function HexGridCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const radius = 38;
    const dx = Math.sqrt(3) * radius;
    const dy = 1.5 * radius;

    let cells: HexCell[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let isDark = document.documentElement.classList.contains('dark');
    const pointer = { x: -9999, y: -9999, active: false };

    const drawHexPath = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    const rebuildGrid = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cells = [];
      const cols = Math.ceil(width / dx) + 2;
      const rows = Math.ceil(height / dy) + 2;

      for (let row = -1; row < rows; row++) {
        for (let col = -1; col < cols; col++) {
          const offsetX = row % 2 === 0 ? 0 : dx / 2;
          const cx = col * dx + offsetX;
          const cy = row * dy;
          const hash = Math.sin(row * 127.1 + col * 311.7) * 43758.5453;
          const frac = hash - Math.floor(hash);
          cells.push({
            cx,
            cy,
            heat: 0,
            basePhase: frac * Math.PI * 2,
            isHotSeed: frac > 0.915,
          });
        }
      }
    };

    const render = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric depth pocket
      const atmo = ctx.createRadialGradient(
        width * 0.72,
        height * 0.34,
        20,
        width * 0.72,
        height * 0.34,
        Math.max(width, height) * 0.62
      );
      if (isDark) {
        atmo.addColorStop(0, 'rgba(229, 9, 20, 0.11)');
        atmo.addColorStop(0.45, 'rgba(121, 8, 14, 0.045)');
        atmo.addColorStop(1, 'rgba(8, 8, 8, 0)');
      } else {
        atmo.addColorStop(0, 'rgba(201, 8, 18, 0.09)');
        atmo.addColorStop(0.45, 'rgba(17, 17, 20, 0.05)');
        atmo.addColorStop(1, 'rgba(242, 242, 244, 0)');
      }
      ctx.fillStyle = atmo;
      ctx.fillRect(0, 0, width, height);

      const t = timeMs * 0.00055;
      const glowRadius = 225;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        let targetHeat = 0;
        if (pointer.active && !reducedMotion) {
          const dist = Math.hypot(cell.cx - pointer.x, cell.cy - pointer.y);
          if (dist < glowRadius) {
            targetHeat = Math.pow(1 - dist / glowRadius, 1.7);
          }
        }
        cell.heat += (targetHeat - cell.heat) * (targetHeat > cell.heat ? 0.2 : 0.05);

        const seedGlow = cell.isHotSeed
          ? reducedMotion
            ? 0.2
            : 0.12 + 0.14 * Math.sin(t * 1.4 + cell.basePhase)
          : 0;

        const intensity = Math.min(1, cell.heat + seedGlow);

        drawHexPath(cell.cx, cell.cy, radius - 2.2);

        if (isDark) {
          // Dark Obsidian Red theme
          if (intensity > 0.02) {
            ctx.fillStyle = `rgba(229, 9, 20, ${(0.08 + intensity * 0.12).toFixed(3)})`;
          } else {
            ctx.fillStyle = 'rgba(16, 16, 16, 0.62)';
          }
          ctx.fill();

          ctx.lineWidth = intensity > 0.15 ? 1.15 : 0.8;
          ctx.strokeStyle =
            intensity > 0.04
              ? `rgba(229, 9, 20, ${(0.14 + intensity * 0.72).toFixed(3)})`
              : 'rgba(61, 61, 61, 0.30)';
          ctx.stroke();

          if (cell.heat > 0.42) {
            drawHexPath(cell.cx, cell.cy, radius - 5.5);
            ctx.lineWidth = 0.65;
            ctx.strokeStyle = `rgba(255, 38, 54, ${(cell.heat * 0.42).toFixed(3)})`;
            ctx.stroke();
          }
        } else {
          // Light mode: matte grey tiles illuminating into obsidian-black + crimson-red on cursor
          if (intensity > 0.02) {
            const darkFillAlpha = Math.min(0.86, 0.12 + cell.heat * 0.74 + seedGlow * 0.22);
            ctx.fillStyle = `rgba(14, 14, 17, ${darkFillAlpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = 'rgba(232, 232, 237, 0.72)';
          }
          ctx.fill();

          // Outer edge transitions from cool steel grey → obsidian charcoal → crimson red
          ctx.lineWidth = intensity > 0.12 ? 1.3 : 0.85;
          if (cell.heat > 0.22) {
            const redAlpha = Math.min(1, 0.35 + cell.heat * 0.65);
            ctx.strokeStyle = `rgba(229, 9, 20, ${redAlpha.toFixed(3)})`;
          } else if (intensity > 0.04) {
            const edgeRed = intensity * 0.55;
            ctx.strokeStyle = `rgba(180, 12, 22, ${edgeRed.toFixed(3)})`;
          } else {
            ctx.strokeStyle = 'rgba(150, 150, 162, 0.42)';
          }
          ctx.stroke();

          // Sharp inner crimson bevel on actively lit obsidian cells
          if (cell.heat > 0.32) {
            drawHexPath(cell.cx, cell.cy, radius - 5.6);
            ctx.lineWidth = 0.8;
            ctx.strokeStyle = `rgba(255, 38, 54, ${(cell.heat * 0.68).toFixed(3)})`;
            ctx.stroke();
          }
        }
      }

      // Soft bottom & left fades tailored to theme so hero text remains crisp & readable
      const bgRgb = isDark ? '8, 8, 8' : '242, 242, 244';

      const fadeBottom = ctx.createLinearGradient(0, height * 0.58, 0, height);
      fadeBottom.addColorStop(0, `rgba(${bgRgb}, 0)`);
      fadeBottom.addColorStop(1, `rgba(${bgRgb}, 0.96)`);
      ctx.fillStyle = fadeBottom;
      ctx.fillRect(0, height * 0.58, width, height * 0.42);

      const fadeLeft = ctx.createLinearGradient(0, 0, width * 0.46, 0);
      fadeLeft.addColorStop(0, `rgba(${bgRgb}, ${isDark ? 0.72 : 0.82})`);
      fadeLeft.addColorStop(0.7, `rgba(${bgRgb}, ${isDark ? 0.28 : 0.40})`);
      fadeLeft.addColorStop(1, `rgba(${bgRgb}, 0)`);
      ctx.fillStyle = fadeLeft;
      ctx.fillRect(0, 0, width * 0.46, height);
    };

    const loop = (time: number) => {
      if (isVisible) render(time);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= -120 &&
        pointer.y >= -120 &&
        pointer.x <= rect.width + 120 &&
        pointer.y <= rect.height + 120;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    const onResize = () => {
      rebuildGrid();
      render(performance.now());
    };

    // React instantly when toggling between Light and Obsidian Dark mode
    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains('dark');
      if (nextDark !== isDark) {
        isDark = nextDark;
        render(performance.now());
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    rebuildGrid();
    render(performance.now());

    const viewObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    viewObserver.observe(canvas);

    window.addEventListener('resize', onResize);
    if (!reducedMotion) {
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('mouseleave', onLeave);
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className ?? 'pointer-events-none absolute inset-0 h-full w-full'}
    />
  );
}
