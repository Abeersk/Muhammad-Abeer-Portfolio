"use client";

import { useCallback } from "react";
import { toast } from "sonner";

import { simulatorContent, simulatorScenarios } from "@/data/simulator";
import type {
  SimulatorContent,
  SimulatorScenario,
} from "@/types/portfolio";

import { ConsolePanel } from "./ConsolePanel";
import { JsonPanels } from "./JsonPanels";
import { ScenarioPicker } from "./ScenarioPicker";
import { SimulatorActions } from "./SimulatorActions";
import { WorkflowPipeline } from "./WorkflowPipeline";
import { useSimulator } from "./useSimulator";

type SimulatorPanelProps = {
  scenarios?: readonly SimulatorScenario[];
  content?: SimulatorContent;
};

/**
 * MCP Workflow Lab panel (reference.html lines 1019-1102).
 * Explicitly a client-side simulation: no network calls are made. All logs,
 * JSON-RPC payloads, statuses, and runtime handling live in `useSimulator`.
 */
export function SimulatorPanel({
  scenarios = simulatorScenarios,
  content = simulatorContent,
}: SimulatorPanelProps = {}) {
  const {
    panelRef,
    status,
    scenarioId,
    selectedScenarioId,
    logs,
    idleLogs,
    stepStates,
    requestJson,
    responseJson,
    runtimeMs,
    canRetry,
    canReplay,
    suspended,
    runScenario,
    replay,
    retry,
    reset,
  } = useSimulator({ scenarios, content });

  const handleRetry = useCallback(() => {
    if (!canRetry) return;
    toast(content.actions.retryToast);
    retry();
  }, [canRetry, content.actions.retryToast, retry]);

  return (
    <div
      ref={panelRef}
      data-simulator-mode="client-side-mock"
      data-simulator-status={status}
      data-simulator-paused={suspended ? "true" : "false"}
      className="glass-card space-y-6 overflow-hidden rounded-2xl border border-gray-800 p-5 sm:p-6"
    >
      <WorkflowPipeline content={content} stepStates={stepStates} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          <ScenarioPicker
            scenarios={scenarios}
            content={content}
            selectedScenarioId={selectedScenarioId}
            activeScenarioId={scenarioId}
            onSelect={runScenario}
          />
          <SimulatorActions
            content={content}
            canRetry={canRetry}
            canReplay={canReplay}
            onRetry={handleRetry}
            onReplay={replay}
            onReset={reset}
          />
        </div>

        <div className="space-y-4 lg:col-span-8">
          <ConsolePanel
            content={content}
            status={status}
            idleLogs={idleLogs}
            logs={logs}
            runtimeMs={runtimeMs}
          />
          <JsonPanels
            content={content}
            requestJson={requestJson}
            responseJson={responseJson}
          />
        </div>
      </div>
    </div>
  );
}
