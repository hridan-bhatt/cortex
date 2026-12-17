import { useCallback, useEffect, useRef } from 'react';
import { useCortexStore } from '../state/store';
import {
  apiId,
  startReasoningStream,
  runReasoningBatch,
  getWsUrl,
} from '../api/client';

import { ReasoningStreamEvent } from '../api/types';
import { soundManager } from '../audio/synth';
import { triggerGlobalFiberPulse } from '../scene/Fibers';

function is404Error(err: unknown): boolean {
  const msg = String((err as any)?.message || err || '');
  return msg.includes('(404)') || msg.includes('404') || (err as any)?.status === 404;
}

function isNetworkError(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  const msg = String((err as any)?.message || err || '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('err_connection')
  );
}

function findMatchingNode(nodes: any[], refNode: any) {
  return nodes.find(
    (n) =>
      n.id === refNode.id ||
      n.entityId === refNode.entityId ||
      (refNode.entityName && n.entityName === refNode.entityName)
  );
}

export function useSimulateRunner() {
  const simStatus = useCortexStore((state) => state.simStatus);
  const setQueryMode = useCortexStore((state) => state.setQueryMode);
  const setSimStatus = useCortexStore((state) => state.setSimStatus);
  const setSimTarget = useCortexStore((state) => state.setSimTarget);
  const appendSimEvent = useCortexStore((state) => state.appendSimEvent);
  const setSimError = useCortexStore((state) => state.setSimError);
  const setSimStats = useCortexStore((state) => state.setSimStats);
  const clearSimulation = useCortexStore((state) => state.clearSimulation);

  const activeWsRef = useRef<WebSocket | null>(null);
  const timersRef = useRef<number[]>([]);
  const runIdRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current++;
      clearTimers();
    };
  }, [clearTimers]);

  useEffect(() => {
    if (simStatus === 'idle') {
      runIdRef.current++;
      clearTimers();
      if (activeWsRef.current) {
        try {
          activeWsRef.current.close();
        } catch (e) {}
        activeWsRef.current = null;
      }
    }
  }, [simStatus, clearTimers]);

  const runBatchFallback = useCallback(
    async (targetNode: any, runId: number, recovered = false, attempt = 0): Promise<void> => {
      try {
        if (runId !== runIdRef.current) return;
        clearTimers();
        setSimStatus('streaming');
        const batch = await runReasoningBatch(apiId(targetNode));
        if (runId !== runIdRef.current) return;
        console.log('[simulate] batch fallback response:', batch);

        const nowSec = performance.now() / 1000;
        soundManager.play('fail');
        triggerGlobalFiberPulse(targetNode.id, nowSec);

        // Step through inferred facts with tracked timers
        const facts = (batch.facts || []).filter((f: any) => f?.inferred);

        // 1. TARGET_FAILURE_ASSERTED
        appendSimEvent({
          type: 'TARGET_FAILURE_ASSERTED',
          sequenceNumber: 1,
          timestamp: new Date().toISOString(),
          data: {
            factId: 'fact-target',
            entityId: targetNode.entityId || targetNode.id,
            entityName: targetNode.entityName,
            status: 'FAILED',
            inferred: false,
          },
        });

        const currentNodes = useCortexStore.getState().nodes;

        if (facts.length === 0) {
          const doneTimer = window.setTimeout(() => {
            appendSimEvent({
              type: 'SIMULATION_COMPLETED',
              sequenceNumber: 2,
              timestamp: new Date().toISOString(),
              data: {
                totalFacts: (batch.facts || []).length,
                executionTime: batch.executionTime || 0,
              },
            });
            setSimStatus('complete');
            setSimStats({
              totalFacts: (batch.facts || []).length,
              executionTime: batch.executionTime || 0,
              iterations: 1,
            });
          }, 150);
          timersRef.current.push(doneTimer);
          return;
        }

        facts.forEach((fact: any, idx: number) => {
          const fd = fact.factData || {};
          const fEntityId = fact.entityId || fd.entity_id || fd.source_entity_id || '';
          const fEntityName = fact.entityName || fd.entity_name || '';
          const fStatus = fd.status || (fact.factType === 'TRANSITIVE_DEPENDENCY' ? 'TRANSITIVE' : 'IMPACTED');

          const stepTimer = window.setTimeout(() => {
            soundManager.play('fact');
            const matched = currentNodes.find(
              (n) =>
                n.id === fEntityId ||
                n.entityId === fEntityId ||
                n.entityName === fEntityId ||
                (fEntityName && n.entityName === fEntityName)
            );
            if (matched) {
              triggerGlobalFiberPulse(matched.id, performance.now() / 1000);
            }
            appendSimEvent({
              type: 'FACT_ASSERTED',
              sequenceNumber: idx + 2,
              timestamp: new Date().toISOString(),
              data: {
                factId: fact.id || `fact-${idx}`,
                entityId: fEntityId,
                entityName: fEntityName || matched?.entityName || fEntityId,
                status: fStatus,
                inferred: true,
                ruleId: fact.ruleId,
              },
            });

            if (idx === facts.length - 1) {
              const completeTimer = window.setTimeout(() => {
                appendSimEvent({
                  type: 'SIMULATION_COMPLETED',
                  sequenceNumber: facts.length + 2,
                  timestamp: new Date().toISOString(),
                  data: {
                    totalFacts: (batch.facts || []).length,
                    executionTime: batch.executionTime || 0,
                  },
                });
                setSimStatus('complete');
                setSimStats({
                  totalFacts: (batch.facts || []).length,
                  executionTime: batch.executionTime || 0,
                  iterations: 1,
                });
              }, 150);
              timersRef.current.push(completeTimer);
            }
          }, (idx + 1) * 150);
          timersRef.current.push(stepTimer);
        });
      } catch (fallbackErr: any) {
        if (runId !== runIdRef.current) return;
        if (is404Error(fallbackErr) && !recovered) {
          try {
            await useCortexStore.getState().recoverStaleSession();
            if (runId !== runIdRef.current) return;
            const freshTarget = findMatchingNode(useCortexStore.getState().nodes, targetNode);
            if (freshTarget) {
              setSimTarget(freshTarget.id, freshTarget.entityName);
              return await runBatchFallback(freshTarget, runId, true, attempt);
            }
          } catch (recErr) {
            console.error('[simulate] Auto-recovery in fallback failed:', recErr);
          }
        }
        if (isNetworkError(fallbackErr) && attempt < 2) {
          await new Promise((r) => window.setTimeout(r, 900));
          return await runBatchFallback(targetNode, runId, recovered, attempt + 1);
        }
        console.error('[simulate] Batch fallback failed:', fallbackErr);
        const msg = isNetworkError(fallbackErr)
          ? 'backend unreachable on :8080 — confirm server is running and click Retry'
          : fallbackErr?.message || '500';
        setSimError(`simulation failed — ${msg}`);
      }
    },
    [clearTimers, appendSimEvent, setSimStatus, setSimStats, setSimError, setSimTarget]
  );

  const runSimulate = useCallback(
    async (targetNodeIdOrName: string) => {
      const currentNodes = useCortexStore.getState().nodes;
      const targetNode = currentNodes.find(
        (n) =>
          n.id === targetNodeIdOrName ||
          n.entityName === targetNodeIdOrName ||
          n.entityId === targetNodeIdOrName
      );
      if (!targetNode) {
        console.warn(`[simulate] Node '${targetNodeIdOrName}' not found`);
        return;
      }

      const runId = ++runIdRef.current;
      clearTimers();
      if (activeWsRef.current) {
        try {
          activeWsRef.current.close();
        } catch (e) {}
        activeWsRef.current = null;
      }

      clearSimulation();
      setQueryMode('simulate');
      setSimTarget(targetNode.id, targetNode.entityName);
      setSimStatus('streaming');

      const executeStream = async (
        target: typeof targetNode,
        recovered = false,
        attempt = 0
      ): Promise<void> => {
        if (runId !== runIdRef.current) return;
        try {
          const targetQuery = apiId(target) || target.entityId || target.entityName;
          const init = await startReasoningStream(targetQuery);
          if (runId !== runIdRef.current) return;
          console.log('[simulate] stream initiated:', init);

          setSimTarget(target.id, target.entityName, init.simulationId);

          const wsUrl = getWsUrl(init.wsEndpoint || `/ws/reason/${init.simulationId}`);
          console.log('[simulate] connecting to WebSocket:', wsUrl);

          const ws = new WebSocket(wsUrl);
          activeWsRef.current = ws;

          let eventCount = 0;

          ws.onopen = () => {
            console.log('[simulate] WS connected for simId:', init.simulationId);
          };

          ws.onmessage = (eventMsg) => {
            if (runId !== runIdRef.current) return;
            try {
              const raw = JSON.parse(eventMsg.data);
              const event: ReasoningStreamEvent = raw;
              eventCount++;

              const evType = event.eventType || event.type || '';
              const eid = event.entityId || event.data?.entityId;
              const ename = event.entityName || event.data?.entityName;

              console.log(`[simulate] WS event #${event.sequenceNumber || eventCount} (${evType}):`, event);

              appendSimEvent(event);

              const nowSec = performance.now() / 1000;
              const liveNodes = useCortexStore.getState().nodes;

              if (evType === 'TARGET_FAILURE_ASSERTED') {
                soundManager.play('fail');
                triggerGlobalFiberPulse(target.id, nowSec);
              } else if (evType === 'RULE_FIRED') {
                triggerGlobalFiberPulse(target.id, nowSec);
              } else if (evType === 'FACT_ASSERTED') {
                soundManager.play('fact');
                const matched = liveNodes.find(
                  (n) =>
                    n.id === eid ||
                    n.entityId === eid ||
                    n.entityName === eid ||
                    (ename && n.entityName === ename)
                );
                if (matched) {
                  triggerGlobalFiberPulse(matched.id, nowSec);
                }
              } else if (evType === 'FIXPOINT_CONVERGED') {
                setSimStatus('fixpoint');
              } else if (evType === 'SIMULATION_COMPLETED') {
                setSimStatus('complete');
                setSimStats({
                  totalFacts: event.totalFacts ?? event.data?.totalFacts ?? eventCount,
                  executionTime: event.executionTime ?? event.data?.executionTime ?? 0,
                  iterations: event.iteration ?? event.data?.iteration ?? 1,
                });
                try {
                  ws.close();
                } catch (e) {}
                activeWsRef.current = null;
              }
            } catch (err) {
              console.error('[simulate] Error processing WS message:', err);
            }
          };

          ws.onerror = (wsErr) => {
            console.warn('[simulate] WS error:', wsErr);
          };

          ws.onclose = (closeEvent) => {
            console.log('[simulate] WS closed:', closeEvent.code, closeEvent.reason);
            activeWsRef.current = null;
            if (
              runId === runIdRef.current &&
              eventCount === 0 &&
              useCortexStore.getState().simStatus === 'streaming'
            ) {
              console.warn('[simulate] WS closed with 0 events, running batch fallback...');
              runBatchFallback(target, runId, recovered);
            }
          };
        } catch (err: any) {
          if (runId !== runIdRef.current) return;
          if (is404Error(err) && !recovered) {
            console.warn('[simulate] Stream returned 404. Initiating auto-recovery...');
            try {
              await useCortexStore.getState().recoverStaleSession();
              if (runId !== runIdRef.current) return;
              const freshTarget = findMatchingNode(useCortexStore.getState().nodes, target);
              if (freshTarget) {
                setSimTarget(freshTarget.id, freshTarget.entityName);
                return await executeStream(freshTarget, true, attempt);
              }
            } catch (recErr) {
              console.error('[simulate] Auto-recovery failed:', recErr);
            }
          }
          if (isNetworkError(err) && attempt < 2) {
            console.warn(`[simulate] Stream fetch failed (${err?.message}), retrying (${attempt + 1}/2)...`);
            await new Promise((r) => window.setTimeout(r, 900));
            return await executeStream(target, recovered, attempt + 1);
          }
          console.error('[simulate] Failed to initiate stream:', err);
          await runBatchFallback(target, runId, recovered);
        }
      };

      await executeStream(targetNode, false, 0);
    },
    [setQueryMode, setSimStatus, setSimTarget, appendSimEvent, clearSimulation, setSimStats, clearTimers, runBatchFallback]
  );

  const replaySimulation = useCallback(() => {
    const st = useCortexStore.getState();
    const storedEvents = [...st.simEvents];
    const targetId = st.simTargetId;

    if (storedEvents.length === 0) return;

    clearTimers();
    st.setSimStatus('replaying');
    useCortexStore.setState({
      simFailedNodeIds: new Set<string>(),
      simFailedEntities: [],
      simRulesFired: [],
      simStats: null,
      simError: null,
      simEvents: [],
      fiberFocus: null,
    });

    const currentNodes = useCortexStore.getState().nodes;

    storedEvents.forEach((ev, idx) => {
      const t = window.setTimeout(() => {
        st.appendSimEvent(ev);
        const nowSec = performance.now() / 1000;
        const evType = ev.eventType || ev.type || '';
        const eid = ev.entityId || ev.data?.entityId;
        const ename = ev.entityName || ev.data?.entityName;

        if (evType === 'TARGET_FAILURE_ASSERTED') {
          soundManager.play('fail');
          if (targetId) triggerGlobalFiberPulse(targetId, nowSec);
        } else if (evType === 'FACT_ASSERTED') {
          soundManager.play('fact');
          const matched = currentNodes.find(
            (n) => n.id === eid || n.entityId === eid || n.entityName === eid || (ename && n.entityName === ename)
          );
          if (matched) triggerGlobalFiberPulse(matched.id, nowSec);
        } else if (evType === 'SIMULATION_COMPLETED') {
          st.setSimStatus('complete');
        }
      }, idx * 180);
      timersRef.current.push(t);
    });
  }, [clearTimers]);

  return { runSimulate, replaySimulation };
}
