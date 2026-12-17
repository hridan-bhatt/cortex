import React from 'react';
import { useCortexStore, ComplexityMode } from '../state/store';
import { MagneticItem } from './useMagnetic';

export const ComplexityDial: React.FC = () => {
  const mode = useCortexStore((state) => state.mode);
  const complexityMode = useCortexStore((state) => state.complexityMode);
  const setComplexityMode = useCortexStore((state) => state.setComplexityMode);
  const selectedNodeId = useCortexStore((state) => state.selectedNodeId);
  const isRulesDrawerOpen = useCortexStore((state) => state.isRulesDrawerOpen);
  const queryMode = useCortexStore((state) => state.queryMode);
  const impactData = useCortexStore((state) => state.impactData);
  const impactError = useCortexStore((state) => state.impactError);
  const traceData = useCortexStore((state) => state.traceData);
  const traceError = useCortexStore((state) => state.traceError);
  const reverseDepsData = useCortexStore((state) => state.reverseDepsData);
  const reverseDepsError = useCortexStore((state) => state.reverseDepsError);
  const depsTargetId = useCortexStore((state) => state.depsTargetId);
  const cyclesData = useCortexStore((state) => state.cyclesData);
  const cyclesError = useCortexStore((state) => state.cyclesError);
  const whatIfData = useCortexStore((state) => state.whatIfData);
  const whatIfError = useCortexStore((state) => state.whatIfError);
  const simStatus = useCortexStore((state) => state.simStatus);
  const simEvents = useCortexStore((state) => state.simEvents);

  if (mode !== 'instrument') {
    return null;
  }

  // Avoid overlap when Simulate console, bottom HUDs, or right-side Inspector/Rules drawers are open
  const isRightDrawerOpen =
    isRulesDrawerOpen ||
    (Boolean(selectedNodeId) && (queryMode === 'explore' || queryMode === 'impact'));
  const isSimConsoleOpen =
    queryMode === 'simulate' && (simStatus !== 'idle' || simEvents.length > 0);
  const isBottomHudOpen =
    (queryMode === 'impact' && Boolean(impactData || impactError)) ||
    (queryMode === 'trace' && Boolean(traceData || traceError)) ||
    (queryMode === 'dependencies' && Boolean(depsTargetId || reverseDepsData || reverseDepsError)) ||
    (queryMode === 'cycles' && Boolean(cyclesData || cyclesError)) ||
    (queryMode === 'whatif' && Boolean(whatIfData || whatIfError));

  if (isSimConsoleOpen) {
    return null;
  }

  const modes: { id: ComplexityMode; label: string; desc: string }[] = [
    {
      id: 'min',
      label: 'min',
      desc: 'minimal — orbs & strata only, quiet focus',
    },
    {
      id: 'std',
      label: 'std',
      desc: 'standard — resting threads & dynamic bloom',
    },
    {
      id: 'max',
      label: 'max',
      desc: 'detail — ambient river & top hub labels',
    },
  ];

  const positionClass = isBottomHudOpen
    ? `top-12 lg:top-auto lg:bottom-8 ${isRightDrawerOpen ? 'right-[376px]' : 'right-4'}`
    : `bottom-8 ${isRightDrawerOpen ? 'right-[376px]' : 'right-4'}`;

  return (
    <div
      className={`fixed z-30 flex items-center bg-surface border border-hairline p-0.5 rounded-[2px] select-none pointer-events-auto shadow-lg transition-all duration-200 ${positionClass}`}
      title="View Complexity Mode (V to cycle)"
      role="radiogroup"
      aria-label="View complexity modes"
    >
      <span className="font-mono text-[10px] text-faint uppercase px-1.5 tracking-[0.18em]">
        view
      </span>

      <div className="flex items-center gap-0.5">
        {modes.map((m) => {
          const isActive = complexityMode === m.id;
          return (
            <MagneticItem key={m.id} maxDistance={2}>
              <button
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setComplexityMode(m.id)}
                className={`font-mono text-[11px] px-2 py-0.5 rounded-[2px] transition-all cursor-pointer relative ${
                  isActive
                    ? 'bg-surface2 text-ink font-medium shadow-sm border border-hairline/60'
                    : 'text-muted hover:text-ink hover:bg-surface2/50 border border-transparent'
                }`}
                title={m.desc}
              >
                {m.label}
              </button>
            </MagneticItem>
          );
        })}
      </div>
    </div>
  );
};
