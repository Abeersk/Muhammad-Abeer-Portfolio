import { useEffect, useRef } from "react";

import type { SimulatorContent, SimulatorStatus } from "@/types/portfolio";

import type { SimulatorLogEntry } from "./simulator-helpers";

const statusClasses: Record<SimulatorStatus, string> = {
  idle: "text-emerald-400 font-semibold",
  running: "text-amber-400 font-semibold animate-pulse",
  success: "text-emerald-400 font-semibold",
  error: "text-red-400 font-semibold",
};

type ConsolePanelProps = {
  content: SimulatorContent;
  status: SimulatorStatus;
  idleLogs: readonly string[];
  logs: readonly SimulatorLogEntry[];
  runtimeMs: number;
};

/**
 * Simulated execution console (reference.html lines 1072-1081).
 * The live region announces appended lines; each appended batch scrolls the
 * log viewport to its bottom like the reference implementation.
 */
export function ConsolePanel({
  content,
  status,
  idleLogs,
  logs,
  runtimeMs,
}: ConsolePanelProps) {
  const logsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = logsRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [idleLogs, logs, status]);

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label={content.logsLabel}
      className="flex min-h-[160px] flex-col justify-between rounded-xl border border-gray-800 bg-[#050811] p-4 font-mono text-xs text-gray-300"
    >
      <div
        ref={logsRef}
        id="console-logs"
        className="max-h-44 space-y-1.5 overflow-y-auto"
      >
        {status === "idle"
          ? idleLogs.map((line, index) => (
              <p key={`${index}-${line}`} className="text-gray-400">
                {line}
              </p>
            ))
          : logs.map((entry) => (
              <p
                key={entry.step}
                className={
                  entry.isError ? "text-red-400" : "text-emerald-400"
                }
              >
                <span className="text-gray-400">
                  [{entry.step}/{entry.total}]
                </span>{" "}
                {entry.text}
              </p>
            ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-800/80 pt-3 text-[11px] text-gray-400">
        <span>
          {content.statusLabel}{" "}
          <span
            id="agent-status"
            data-status={status}
            className={statusClasses[status]}
          >
            {content.statusText[status]}
          </span>
        </span>
        <span>
          {content.runtimeLabel}{" "}
          <span id="agent-latency">{runtimeMs}ms</span>
        </span>
      </div>
    </div>
  );
}
