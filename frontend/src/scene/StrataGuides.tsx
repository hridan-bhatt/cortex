import React, { useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { useCortexStore } from '../state/store';
import { getStratumColor, formatStratumLabel } from '../domain/strata';
import { CORTEX_BEZIER } from '../ui/motion';

export const StrataGuides: React.FC = () => {
  const mode = useCortexStore((state) => state.mode);
  const strataMeta = useCortexStore((state) => state.strataMeta);
  const positions = useCortexStore((state) => state.positions);
  const radii = useCortexStore((state) => state.radii);
  const toggleSoloStratum = useCortexStore((state) => state.toggleSoloStratum);
  const complexityMode = useCortexStore((state) => state.complexityMode);
  const hoveredStratumIndex = useCortexStore((state) => state.hoveredStratumIndex);

  const [hasEntered, setHasEntered] = useState(false);
  const [entranceDone, setEntranceDone] = useState(false);

  // Align all category badges in one clean vertical column strictly left of the widest stratum
  const anchorX = useMemo(() => {
    let minWorldX = Infinity;
    positions.forEach((pos, id) => {
      const r = radii.get(id) || 1.2;
      if (pos.x - r < minWorldX) {
        minWorldX = pos.x - r;
      }
    });
    if (Number.isFinite(minWorldX)) {
      return minWorldX - 4;
    }
    let maxHalf = 26;
    for (const meta of strataMeta) {
      if (meta.bandWidth / 2 > maxHalf) maxHalf = meta.bandWidth / 2;
    }
    return -(maxHalf + 4);
  }, [positions, radii, strataMeta]);

  // Compute bottom-to-top rank (lowest y in 3D = rank 0)
  const bottomToTopRankMap = useMemo(() => {
    const sorted = [...strataMeta].sort((a, b) => a.y - b.y);
    const map = new Map<number, number>();
    sorted.forEach((item, index) => {
      map.set(item.stratumIndex, index);
    });
    return map;
  }, [strataMeta]);

  useEffect(() => {
    setHasEntered(false);
    setEntranceDone(false);
    const t1 = setTimeout(() => {
      setHasEntered(true);
    }, 20);
    const maxDelay = (strataMeta.length + 1) * 60 + 240;
    const t2 = setTimeout(() => {
      setEntranceDone(true);
    }, maxDelay);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [strataMeta]);

  // Hide background guides entirely during scroll descent so intro stages stay clean;
  // only mount in instrument mode and non-minimal view mode.
  if (mode !== 'instrument' || complexityMode === 'min') {
    return null;
  }

  return (
    <group>
      {/* Hairline lineSegments geometry completely removed per Fix B */}

      {/* Screen-space HTML labels aligned strictly left of the widest stratum */}
      {strataMeta.map((meta) => {
        const color = getStratumColor(meta.stratumIndex);
        const isHoveredBand = hoveredStratumIndex === meta.stratumIndex;
        const rank = bottomToTopRankMap.get(meta.stratumIndex) ?? 0;
        const delayMs = entranceDone ? 0 : rank * 60;

        const baseOpacity = isHoveredBand ? 1.0 : 0.88;
        const opacityVal = hasEntered ? baseOpacity : 0;
        const transformY = hasEntered ? '-50%' : 'calc(-50% + 8px)';

        return (
          <Html
            key={meta.stratumIndex}
            position={[anchorX, meta.y, 0]}
            transform={false}
            zIndexRange={[10, 0]}
            style={{
              transform: `translate(-100%, ${transformY})`,
              pointerEvents: 'auto',
              opacity: opacityVal,
              transition: `opacity 240ms ${CORTEX_BEZIER} ${delayMs}ms, transform 240ms ${CORTEX_BEZIER} ${delayMs}ms`,
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleSoloStratum(meta.stratumIndex);
              }}
              className={`font-mono text-[10px] tracking-[0.18em] whitespace-nowrap select-none lowercase flex items-center gap-1.5 transition-all rounded-[2px] ${
                isHoveredBand
                  ? 'text-ink cursor-pointer bg-surface border border-accent/60 px-1.5 py-0.5 shadow-md scale-105 rounded-[2px] underline decoration-accent decoration-2 underline-offset-2'
                  : 'text-muted hover:text-ink cursor-pointer bg-surface hover:bg-surface2 px-1.5 py-0.5 border border-hairline hover:border-accent hover:underline hover:decoration-accent hover:decoration-2 hover:underline-offset-2 rounded-[2px]'
              }`}
            >
              <span className="w-[14px] h-[1px] bg-current opacity-70 shrink-0 inline-block mr-0.5" />
              <span
                className="w-1.5 h-1.5 rounded-full inline-block shrink-0"
                style={{ backgroundColor: color }}
              />
              <span>{formatStratumLabel(meta.stratumIndex, meta.label, meta.nodeCount)}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
};
