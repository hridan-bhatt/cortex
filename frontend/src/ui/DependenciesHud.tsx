import React, { useEffect, useRef } from 'react';
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import { gsap, DURATION, CORTEX_EASE } from './motion';
import { useCortexStore } from '../state/store';
import { useTraceRunner } from './useTraceRunner';
import { PanelShell, PanelHeader } from './PanelShell';

export const DependenciesHud: React.FC = () => {
  const queryMode = useCortexStore((state) => state.queryMode);
  const depsTargetId = useCortexStore((state) => state.depsTargetId);
  const reverseDepsData = useCortexStore((state) => state.reverseDepsData);
  const reverseDepsError = useCortexStore((state) => state.reverseDepsError);
  const reverseDepsLoading = useCortexStore((state) => state.reverseDepsLoading);
  const depsDirection = useCortexStore((state) => state.depsDirection);
  const setTraceHoveredNodeId = useCortexStore((state) => state.setTraceHoveredNodeId);
  const clearDependencies = useCortexStore((state) => state.clearDependencies);
  const setPingNodeId = useCortexStore((state) => state.setPingNodeId);
  const nodes = useCortexStore((state) => state.nodes);

  const { runDependencies } = useTraceRunner();

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    gsap.fromTo(
      containerRef.current,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: DURATION.STANDARD,
        delay: 0.14,
        ease: CORTEX_EASE,
        overwrite: 'auto',
      }
    );

    if (bodyRef.current) {
      const rows = bodyRef.current.querySelectorAll('.hud-row');
      if (rows.length > 0) {
        gsap.fromTo(
          rows,
          { opacity: 0, y: 4 },
          {
            opacity: 1,
            y: 0,
            duration: DURATION.MICRO,
            stagger: 0.03,
            delay: 0.18,
            ease: CORTEX_EASE,
            overwrite: 'auto',
          }
        );
      }
    }
  }, [depsTargetId, reverseDepsData?.entity?.id, reverseDepsData?.direction]);

  const handleClose = () => {
    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        y: 6,
        duration: DURATION.MICRO,
        ease: CORTEX_EASE,
        overwrite: 'auto',
        onComplete: () => {
          clearDependencies();
        },
      });
    } else {
      clearDependencies();
    }
  };

  if (queryMode !== 'dependencies') {
    return null;
  }

  // Error banner
  if (reverseDepsError) {
    return (
      <PanelShell
        ref={containerRef}
        id="dependencies-error-hud"
        testId="dependencies-hud"
        ariaLabel="Dependencies Error HUD"
        variant="hud-bottom"
        isOpen={true}
        onClose={handleClose}
        escPriority={50}
        className="p-3"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-amber-500 tracking-tight truncate">
            {reverseDepsError}
          </span>
          <button
            type="button"
            onClick={clearDependencies}
            className="text-muted hover:text-ink transition-colors p-1 cursor-pointer rounded-[2px]"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </PanelShell>
    );
  }

  // Before a sphere is clicked: clean hint pill only (no forward/reverse choice yet)
  if (!depsTargetId && !reverseDepsData) {
    return (
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none">
        <div className="bg-surface border border-hairline px-3 py-1.5 shadow-lg rounded-[2px]">
          <span className="font-mono text-[11px] text-muted tracking-tight">
            dependencies — select an entity
          </span>
        </div>
      </div>
    );
  }

  const targetNode = nodes.find((n) => n.id === (reverseDepsData?.entity?.id || depsTargetId));
  const rootName = reverseDepsData?.entity?.entityName || targetNode?.entityName || 'Entity';
  const rootEntityId = reverseDepsData?.entity?.id || depsTargetId;

  // Loading initial direction choice before data arrives
  if (!reverseDepsData && reverseDepsLoading) {
    return (
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none">
        <div className="bg-surface border border-hairline px-3 py-1.5 shadow-lg rounded-[2px]">
          <span className="font-mono text-[11px] text-muted tracking-tight">
            querying {depsDirection} dependencies for {rootName}…
          </span>
        </div>
      </div>
    );
  }

  // Sphere clicked, awaiting user's Reverse vs Forward choice before running
  if (!reverseDepsData && rootEntityId) {
    return (
      <PanelShell
        ref={containerRef}
        id="dependencies-choice-hud"
        testId="dependencies-hud"
        ariaLabel="Choose Dependency Direction"
        variant="hud-bottom"
        isOpen={true}
        onClose={handleClose}
        escPriority={50}
      >
        <PanelHeader
          title={
            <div ref={headerRef} className="flex items-center min-w-0">
              <span className="header-letter text-muted whitespace-pre shrink-0">dependencies — </span>
              <span className="header-letter text-ink font-medium truncate">{rootName}</span>
            </div>
          }
          onClose={handleClose}
          closeTitle="Close dependencies HUD"
        />

        <div ref={bodyRef} className="p-3 space-y-2">
          <div className="font-mono text-[10px] text-muted uppercase tracking-[0.18em]">
            choose direction to analyze
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => runDependencies(rootEntityId, 'reverse')}
              className="flex flex-col items-start gap-1 p-2.5 bg-surface2 hover:bg-surface2/80 border border-hairline hover:border-accent text-left transition-colors cursor-pointer rounded-[2px]"
            >
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-ink font-medium uppercase tracking-wider">
                <ArrowDownLeft className="w-3.5 h-3.5 text-accent" />
                reverse deps
              </span>
              <span className="font-mono text-[10px] text-muted leading-snug">
                who depends on {rootName}
              </span>
            </button>

            <button
              type="button"
              onClick={() => runDependencies(rootEntityId, 'forward')}
              className="flex flex-col items-start gap-1 p-2.5 bg-surface2 hover:bg-surface2/80 border border-hairline hover:border-accent text-left transition-colors cursor-pointer rounded-[2px]"
            >
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-ink font-medium uppercase tracking-wider">
                <ArrowUpRight className="w-3.5 h-3.5 text-accent" />
                forward deps
              </span>
              <span className="font-mono text-[10px] text-muted leading-snug">
                what {rootName} relies on
              </span>
            </button>
          </div>
        </div>
      </PanelShell>
    );
  }

  if (!reverseDepsData) {
    return null;
  }

  const activeDirection = reverseDepsData.direction || depsDirection || 'reverse';
  const isForward = activeDirection === 'forward';

  return (
    <PanelShell
      ref={containerRef}
      id="dependencies-results-hud"
      testId="dependencies-hud"
      ariaLabel="Dependencies HUD"
      variant="hud-bottom"
      isOpen={true}
      onClose={handleClose}
      escPriority={50}
    >
      <PanelHeader
        title={
          <div ref={headerRef} className="flex items-center min-w-0">
            <span className="header-letter text-muted whitespace-pre shrink-0">dependencies — </span>
            <span className="header-letter text-ink font-medium truncate">{rootName}</span>
          </div>
        }
        onClose={handleClose}
        closeTitle="Close dependencies HUD"
      />

      <div ref={bodyRef} className="p-3">
        {/* Direction Toggle: Reverse (who uses X) vs Forward (what X uses) */}
        <div className="flex items-center justify-between gap-2 pb-2 mb-1 border-b border-hairline">
          <div
            className="inline-flex items-center bg-surface2 border border-hairline rounded-[2px] p-0.5"
            role="group"
            aria-label="Dependency direction"
          >
            <button
              type="button"
              disabled={reverseDepsLoading}
              onClick={() => rootEntityId && activeDirection !== 'reverse' && runDependencies(rootEntityId, 'reverse')}
              className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer ${
                !isForward
                  ? 'bg-surface text-ink border border-hairline shadow-sm'
                  : 'text-muted hover:text-ink border border-transparent'
              }`}
              title={`Entities that depend on ${rootName}`}
            >
              reverse
            </button>
            <button
              type="button"
              disabled={reverseDepsLoading}
              onClick={() => rootEntityId && activeDirection !== 'forward' && runDependencies(rootEntityId, 'forward')}
              className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer ${
                isForward
                  ? 'bg-surface text-ink border border-hairline shadow-sm'
                  : 'text-muted hover:text-ink border border-transparent'
              }`}
              title={`Entities and libraries that ${rootName} relies on`}
            >
              forward
            </button>
          </div>
          <span className="font-mono text-[10px] text-faint truncate">
            {reverseDepsLoading
              ? 'updating…'
              : isForward
              ? `what ${rootName} relies on`
              : `who depends on ${rootName}`}
          </span>
        </div>

        {/* Dependencies Stat Anatomy */}
        <div className="py-2">
          <div className="font-mono text-[28px] text-ink font-medium leading-none">
            {reverseDepsData.totalDependents}
          </div>
          <div className="font-mono text-[10px] text-muted uppercase tracking-[0.18em] mt-1">
            {isForward ? 'total dependencies' : 'total dependents'} (direct {reverseDepsData.directDependents} · indirect {reverseDepsData.indirectDependents})
          </div>
        </div>

        {reverseDepsData.totalDependents === 0 ? (
          <div className="py-4 text-center border-t border-hairline">
            <div className="font-mono text-[11px] text-muted tracking-tight">
              {isForward ? 'zero dependencies · leaf entity' : 'zero dependents · root entity'}
            </div>
          </div>
        ) : (
          <div className="max-h-[34vh] overflow-y-auto space-y-0.5 border-t border-hairline pt-1.5">
            {reverseDepsData.dependents.map((dep, idx) => {
              const matchedNode = nodes.find(
                (n) => n.id === dep.id || n.id === dep.nodeId || n.entityName === dep.entityName || n.entityId === dep.entityId
              );

              return (
                <div
                  key={`${dep.id}-${idx}`}
                  onMouseEnter={() => matchedNode && setTraceHoveredNodeId(matchedNode.id)}
                  onMouseLeave={() => setTraceHoveredNodeId(null)}
                  onClick={() => matchedNode && setPingNodeId(matchedNode.id)}
                  className="hud-row font-mono text-[11px] py-1.5 px-2 text-muted hover:text-ink hover:bg-surface2/80 transition-colors cursor-pointer border-b border-hairline last:border-b-0 rounded-[2px]"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="text-accent font-medium shrink-0">d{dep.depth || 1}</span>
                    <span className="text-faint">·</span>
                    <span className="text-ink truncate">{dep.entityName}</span>
                    <span className="text-faint">·</span>
                    <span className="text-muted shrink-0 lowercase">{dep.relationshipType?.toLowerCase()}</span>
                  </div>
                  {dep.evidenceRef && (
                    <div className="text-faint text-[10px] pl-5 truncate mt-0.5">
                      {dep.evidenceRef}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PanelShell>
  );
};
