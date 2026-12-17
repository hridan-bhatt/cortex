import React, { useEffect, useRef } from 'react';
import { X, Zap } from 'lucide-react';
import { gsap, DURATION, CORTEX_EASE } from './motion';
import { useCortexStore } from '../state/store';
import { useTraceRunner } from './useTraceRunner';
import { PanelShell, PanelHeader } from './PanelShell';

export const TraceHud: React.FC = () => {
  const queryMode = useCortexStore((state) => state.queryMode);
  const traceSourceId = useCortexStore((state) => state.traceSourceId);
  const traceTargetId = useCortexStore((state) => state.traceTargetId);
  const traceData = useCortexStore((state) => state.traceData);
  const traceError = useCortexStore((state) => state.traceError);
  const traceLoading = useCortexStore((state) => state.traceLoading);
  const setTraceHoveredNodeId = useCortexStore((state) => state.setTraceHoveredNodeId);
  const clearTrace = useCortexStore((state) => state.clearTrace);
  const setPingNodeId = useCortexStore((state) => state.setPingNodeId);
  const nodes = useCortexStore((state) => state.nodes);

  const { runDependencies } = useTraceRunner();

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Entrance choreography: HUD mount (240ms at 200ms delay, staggered rows 30ms)
  useEffect(() => {
    if (!containerRef.current) return;

    gsap.fromTo(
      containerRef.current,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: DURATION.STANDARD,
        delay: 0.20,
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
            stagger: 0.03, // 30ms stagger
            delay: 0.24,
            ease: CORTEX_EASE,
            overwrite: 'auto',
          }
        );
      }
    }
  }, [traceData?.from, traceData?.to]);

  const handleClose = () => {
    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        y: 6,
        duration: DURATION.MICRO, // 140ms exit
        ease: CORTEX_EASE,
        overwrite: 'auto',
        onComplete: () => {
          clearTrace();
        },
      });
    } else {
      clearTrace();
    }
  };

  if (queryMode !== 'trace') {
    return null;
  }

  // Readable inline errors
  if (traceError) {
    return (
      <PanelShell
        ref={containerRef}
        variant="hud-bottom"
        isOpen={true}
        onClose={handleClose}
        escPriority={50}
        className="p-3"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-amber-500 tracking-tight truncate">
            {traceError}
          </span>
          <button
            type="button"
            onClick={clearTrace}
            className="text-muted hover:text-ink transition-colors p-1 cursor-pointer rounded-[2px]"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </PanelShell>
    );
  }

  // If in trace mode but waiting for selection
  if (!traceData) {
    let hintText = 'trace — select a source';
    if (traceLoading) {
      hintText = 'tracing dependency path…';
    } else if (traceSourceId) {
      const srcNode = nodes.find((n) => n.id === traceSourceId);
      hintText = `trace — select a target (from ${srcNode?.entityName || 'source'})`;
    }

    return (
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none">
        <div className="bg-surface border border-hairline px-3 py-1.5 shadow-lg rounded-[2px]">
          <span className="font-mono text-[11px] text-muted tracking-tight">
            {hintText}
          </span>
        </div>
      </div>
    );
  }

  // TRACE PATH VIEW
  const srcNode = nodes.find((n) => n.id === traceSourceId);
  const tgtNode = nodes.find((n) => n.id === traceTargetId);
  const srcName = srcNode?.entityName || traceData?.from || 'Source';
  const tgtName = tgtNode?.entityName || traceData?.to || 'Target';

  // Mean confidence across path edges
  const edges = traceData?.edges || [];
  const meanConf = edges.length > 0
    ? (edges.reduce((acc, e) => acc + (e.confidence ?? 1.0), 0) / edges.length).toFixed(2)
    : '1.00';

  return (
    <PanelShell
      ref={containerRef}
      id="trace-path-hud"
      testId="trace-hud"
      ariaLabel="Trace Path HUD"
      variant="hud-bottom"
      isOpen={true}
      onClose={handleClose}
      escPriority={50}
    >
      <PanelHeader
        title={
          <div ref={headerRef} className="flex items-center min-w-0">
            <span className="header-letter text-muted whitespace-pre shrink-0">trace — </span>
            <span className="header-letter text-ink font-medium truncate">
              {srcName} → {tgtName}
            </span>
          </div>
        }
        onClose={handleClose}
        closeTitle="Close trace HUD"
      />

      <div ref={bodyRef} className="p-3">
        {!traceData?.found ? (
          <div className="py-4 text-center">
            <div className="font-mono text-[12px] text-ink font-medium">
              no path — {srcName} and {tgtName} are not connected
            </div>
            <div className="font-mono text-[10px] text-faint mt-1">
              verified acyclic or disjoint components in dependency relationships
            </div>
          </div>
        ) : (
          <>
            {/* Trace Path Stat Anatomy */}
            <div className="py-2">
              <div className="font-mono text-[28px] text-ink font-medium leading-none">
                {traceData.depth}
              </div>
              <div className="font-mono text-[10px] text-muted uppercase tracking-[0.18em] mt-1">
                hops · confidence {meanConf}
              </div>
            </div>

            <div className="max-h-[34vh] overflow-y-auto space-y-0.5 border-t border-hairline pt-1.5">
              {traceData.edges.map((edge, idx) => {
                const tNode = nodes.find((n) => n.id === edge.targetId);
                const targetEntityName = tNode?.entityName || edge.targetId;
                const confVal = edge.confidence !== undefined ? Number(edge.confidence).toFixed(2) : '1.00';

                return (
                  <div
                    key={`${edge.id || idx}`}
                    onMouseEnter={() => tNode && setTraceHoveredNodeId(tNode.id)}
                    onMouseLeave={() => setTraceHoveredNodeId(null)}
                    onClick={() => tNode && setPingNodeId(tNode.id)}
                    className="hud-row font-mono text-[11px] py-1.5 px-2 text-muted hover:text-ink hover:bg-surface2/80 transition-colors cursor-pointer border-b border-hairline last:border-b-0 rounded-[2px]"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-ink font-medium shrink-0">{idx + 1}</span>
                      <span className="text-faint">·</span>
                      <span className="text-ink truncate">{targetEntityName}</span>
                      <span className="text-faint">·</span>
                      <span className="text-muted shrink-0 lowercase">{edge.relationshipType?.toLowerCase()}</span>
                      <span className="text-faint">·</span>
                      <span className="text-faint shrink-0">conf {confVal}</span>
                    </div>
                    {edge.evidenceRef && (
                      <div className="text-faint text-[10px] pl-4 truncate mt-0.5">
                        {edge.evidenceRef}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Footer Sub-action: Dependencies (Reverse / Forward) */}
        {traceSourceId && (
          <div className="pt-2 mt-2 border-t border-hairline flex items-center justify-end">
            <button
              type="button"
              onClick={() => runDependencies(traceSourceId, 'reverse')}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-surface2 hover:bg-surface2/80 text-muted hover:text-ink font-mono text-[10px] tracking-tight uppercase border border-hairline transition-colors cursor-pointer rounded-[2px]"
            >
              <Zap className="w-3 h-3 text-accent" />
              inspect dependencies · {srcName}
            </button>
          </div>
        )}
      </div>
    </PanelShell>
  );
};
