import { useEffect, useState } from 'react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';

interface LineCoords {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

/**
 * Subtle real-DOM-measured SVG connector linking the active highlighted source phrase
 * in the Source Document directly to its selected requirement row in the Explorer.
 */
export function EvidenceConnectorOverlay({
  containerRef,
  revision,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  revision: number;
}) {
  const selectedId = useScopeZeroStore((s) => s.selectedRequirementId);
  const hoveredId = useScopeZeroStore((s) => s.hoveredRequirementId);
  const analysis = useScopeZeroStore((s) => s.analysis);
  const activeTab = useScopeZeroStore((s) => s.activeTab);

  const [coords, setCoords] = useState<LineCoords | null>(null);

  useEffect(() => {
    const reqId = hoveredId ?? selectedId;
    if (!reqId || !analysis || activeTab !== 'requirements') {
      setCoords(null);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const req = analysis.requirements.find((r) => r.id === reqId);
    if (!req || req.status === 'missing') {
      setCoords(null);
      return;
    }

    const measure = () => {
      const containerRect = container.getBoundingClientRect();
      const sourceEl = container.querySelector(`[data-evidence-req="${reqId}"]`);
      const rowEl = container.querySelector(`[data-req-row="${reqId}"]`);
      if (!sourceEl || !rowEl) {
        setCoords(null);
        return;
      }

      const sRect = sourceEl.getBoundingClientRect();
      const rRect = rowEl.getBoundingClientRect();

      // Hide gracefully if either end is clipped outside the workspace vertically
      if (
        sRect.bottom < containerRect.top + 36 ||
        sRect.top > containerRect.bottom - 20 ||
        rRect.bottom < containerRect.top + 36 ||
        rRect.top > containerRect.bottom - 20
      ) {
        setCoords(null);
        return;
      }

      setCoords({
        x1: sRect.right - containerRect.left,
        y1: sRect.top + sRect.height / 2 - containerRect.top,
        x2: rRect.left - containerRect.left,
        y2: rRect.top + rRect.height / 2 - containerRect.top,
        color: req.status === 'confirmed' ? '#36C98F' : '#E9B44C',
      });
    };

    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [selectedId, hoveredId, analysis, activeTab, containerRef, revision]);

  if (!coords || coords.x2 - coords.x1 < 12) return null;

  const midX = (coords.x1 + coords.x2) / 2;
  const path = `M ${coords.x1} ${coords.y1} C ${midX} ${coords.y1}, ${midX} ${coords.y2}, ${coords.x2} ${coords.y2}`;

  return (
    <svg
      aria-hidden="true"
      className="no-print pointer-events-none hidden lg:block absolute inset-0 h-full w-full z-20 overflow-visible"
    >
      <path
        d={path}
        fill="none"
        stroke={coords.color}
        strokeWidth="1.25"
        strokeOpacity="0.58"
        strokeDasharray="3 3"
      />
      <rect
        x={coords.x1 - 2.5}
        y={coords.y1 - 2.5}
        width="5"
        height="5"
        transform={`rotate(45 ${coords.x1} ${coords.y1})`}
        fill={coords.color}
        fillOpacity="0.9"
      />
      <rect
        x={coords.x2 - 2.5}
        y={coords.y2 - 2.5}
        width="5"
        height="5"
        transform={`rotate(45 ${coords.x2} ${coords.y2})`}
        fill={coords.color}
        fillOpacity="0.9"
      />
    </svg>
  );
}
