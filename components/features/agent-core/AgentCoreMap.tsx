"use client";

import { Fragment, useEffect, useRef, type KeyboardEvent } from "react";
import {
  LoaderCircle,
  Pause,
  Play,
  RotateCw,
  Waves,
} from "lucide-react";

import { agentCoreData } from "@/data/agent-core";
import { cn } from "@/lib/utils";
import type {
  AgentAmbientPacket,
  AgentCoreData,
  AgentEdgeMeta,
  AgentNodeId,
} from "@/types/portfolio";

import styles from "./agent-core.module.css";
import { useAgentTrace, type AgentTracePacket } from "./useAgentTrace";

type TracePacketProps = {
  packet: AgentTracePacket;
  durationMs: number;
};

/** Ephemeral SVG circle that travels along an edge when a step executes. */
function TracePacket({ packet, durationMs }: TracePacketProps) {
  const motionRef = useRef<SVGAnimateMotionElement | null>(null);

  useEffect(() => {
    const motion = motionRef.current as
      | (SVGAnimateMotionElement & { beginElement?: () => void })
      | null;
    if (motion && typeof motion.beginElement === "function") {
      motion.beginElement();
    }
  }, [packet.id]);

  return (
    <circle r={4.2} fill={packet.color}>
      <animateMotion
        ref={motionRef}
        dur={`${durationMs / 1000}s`}
        begin="indefinite"
        fill="freeze"
        path={packet.path}
      />
    </circle>
  );
}

/** Ambient impulse on a dotted support link (Guardrails/Memory/RAG). */
function AmbientPacket({ packet }: { packet: AgentAmbientPacket }) {
  return (
    <circle r={packet.radius} fill={packet.color} opacity={0.85}>
      <animateMotion
        dur={`${packet.durationMs / 1000}s`}
        begin={
          packet.beginDelayMs ? `${packet.beginDelayMs / 1000}s` : undefined
        }
        repeatCount="indefinite"
        path={packet.path}
      />
    </circle>
  );
}

type AgentCoreMapProps = {
  data?: AgentCoreData;
};

/**
 * Interactive Digital Nervous System — AI Agent Orchestration Flow
 * (orchestrator-reference.html lines 584-779, 1605-1889).
 *
 * Topology, inspector copy, branch sequences, and timings live in
 * `data/agent-core.ts`; interaction/lifecycle lives in `useAgentTrace`.
 */
export function AgentCoreMap({ data = agentCoreData }: AgentCoreMapProps) {
  const {
    containerRef,
    branch,
    sequence,
    paused,
    manual,
    tracing,
    motionPaused,
    ambientActive,
    activeStep,
    allDone,
    selectedNode,
    inspector,
    inspectorTransitioning,
    status,
    packets,
    pulsingEdges,
    setBranch,
    togglePause,
    replay,
    traceFlow,
    selectNode,
    hoverNode,
  } = useAgentTrace(data);

  const labels = data.labels;

  function handleNodeKeyDown(
    event: KeyboardEvent<SVGGElement>,
    nodeId: AgentNodeId,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectNode(nodeId);
    }
  }

  function edgeIsHighlighted(edge: AgentEdgeMeta) {
    const connected =
      edge.from === selectedNode || edge.to === selectedNode;
    const matchesBranch = !edge.branch || edge.branch === branch;
    return (connected && matchesBranch) || pulsingEdges.includes(edge.id);
  }

  function edgeIsDimmed(edge: AgentEdgeMeta) {
    const connected =
      edge.from === selectedNode || edge.to === selectedNode;
    const matchesBranch = !edge.branch || edge.branch === branch;
    return !matchesBranch && !connected;
  }

  function pillIsDone(index: number) {
    if (activeStep === null) return allDone;
    return index < activeStep;
  }

  return (
    <div
      id="nervous-system-card"
      ref={containerRef}
      data-observe-anim="nervous"
      className={cn(
        "glass-card mt-12 rounded-2xl border border-indigo-500/25 p-5 sm:p-6",
        styles.card,
        motionPaused && "is-paused",
        motionPaused && styles.motionPaused,
      )}
    >
      <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <p className="font-mono text-[11px] tracking-wider text-cyan-400 uppercase">
            {labels.eyebrow}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-white sm:text-xl">
              {labels.title}
            </h2>
            <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-gray-300">
              {labels.badge}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex max-w-full items-center gap-1 rounded-lg border border-gray-800 bg-slate-900/90 p-1 font-mono text-[10px]"
            role="group"
            aria-label={labels.branchGroupLabel}
          >
            <button
              id="branch-yes-btn"
              type="button"
              onClick={() => setBranch("yes")}
              aria-pressed={branch === "yes"}
              className={cn(
                "min-h-6 rounded px-2.5 py-1 whitespace-nowrap transition-all",
                branch === "yes"
                  ? "bg-emerald-600/90 text-white"
                  : "text-gray-300 hover:text-white",
              )}
            >
              {labels.branchYes}
            </button>
            <button
              id="branch-no-btn"
              type="button"
              onClick={() => setBranch("no")}
              aria-pressed={branch === "no"}
              className={cn(
                "min-h-6 rounded px-2.5 py-1 whitespace-nowrap transition-all",
                branch === "no"
                  ? "bg-sky-600/90 text-white"
                  : "text-gray-300 hover:text-white",
              )}
            >
              {labels.branchNo}
            </button>
          </div>

          <button
            id="ns-pause-btn"
            type="button"
            onClick={togglePause}
            aria-pressed={paused}
            className="glass-card flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-200 transition-all hover:text-white"
          >
            {paused ? (
              <Play className="size-2.5" aria-hidden="true" />
            ) : (
              <Pause className="size-2.5" aria-hidden="true" />
            )}
            <span id="ns-pause-label">
              {paused ? labels.resume : labels.pause}
            </span>
          </button>

          <button
            id="ns-replay-btn"
            type="button"
            onClick={replay}
            className="glass-card flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-200 transition-all hover:text-white"
          >
            <RotateCw className="size-3" aria-hidden="true" />
            <span>{labels.replay}</span>
          </button>

          <button
            id="trace-flow-btn"
            type="button"
            onClick={traceFlow}
            aria-busy={tracing}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600/90 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-indigo-500"
          >
            {tracing ? (
              <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
            ) : (
              <Waves className="size-3" aria-hidden="true" />
            )}
            <span id="trace-flow-label">
              {tracing ? labels.tracing : labels.trace}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <svg
            id="agent-map-svg"
            viewBox="0 0 760 400"
            className={cn(
              "h-auto w-full rounded-xl border border-gray-800/90 bg-[#050811] p-2",
              styles.map,
            )}
            role="group"
            aria-label={labels.svgLabel}
          >
            <defs>
              <filter
                id="packetGlow"
                x="-120%"
                y="-120%"
                width="340%"
                height="340%"
              >
                <feGaussianBlur stdDeviation="2.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <radialGradient id="coreAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.38" />
                <stop offset="55%" stopColor="#06b6d4" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#050811" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient neural aura around AI Agent (C) */}
            <circle
              cx="380"
              cy="148"
              r="82"
              fill="url(#coreAura)"
              pointerEvents="none"
            />

            {/* Primary solid and dotted neural pathways */}
            <g
              id="agent-edges"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {data.edges.map((edge) => (
                <path
                  key={edge.id}
                  id={`edge-${edge.id}`}
                  data-edge={edge.id}
                  data-from={edge.from}
                  data-to={edge.to}
                  data-branch={edge.branch ?? undefined}
                  className={cn(
                    "agent-edge",
                    styles.edge,
                    edgeIsHighlighted(edge) && "is-highlighted",
                    edgeIsHighlighted(edge) && styles.isHighlighted,
                    edgeIsDimmed(edge) && "is-dimmed",
                    edgeIsDimmed(edge) && styles.isDimmed,
                    pulsingEdges.includes(edge.id) && "pulse-edge",
                    pulsingEdges.includes(edge.id) && styles.pulseEdge,
                  )}
                  d={edge.path}
                  stroke={edge.stroke}
                  strokeOpacity={edge.strokeOpacity}
                  strokeDasharray={edge.dash}
                  style={{ color: edge.stroke }}
                />
              ))}
            </g>

            {/* Branch labels */}
            <g
              fontFamily="Fira Code, monospace"
              fontSize="10"
              pointerEvents="none"
            >
              <rect
                x="234"
                y="216"
                width="38"
                height="16"
                rx="4"
                fill="#064e3b"
                stroke="#10b981"
                strokeWidth="0.9"
              />
              <text
                x="253"
                y="227"
                textAnchor="middle"
                fill="#6ee7b7"
              >
                Yes
              </text>

              <rect
                x="488"
                y="216"
                width="32"
                height="16"
                rx="4"
                fill="#0c4a6e"
                stroke="#38bdf8"
                strokeWidth="0.9"
              />
              <text
                x="504"
                y="227"
                textAnchor="middle"
                fill="#7dd3fc"
              >
                No
              </text>
            </g>

            {/* Ambient impulses along supporting dotted links */}
            {ambientActive ? (
              <g
                id="agent-ambient-packets"
                filter="url(#packetGlow)"
                pointerEvents="none"
              >
                {data.ambientPackets.map((packet) => (
                  <AmbientPacket key={packet.path} packet={packet} />
                ))}
              </g>
            ) : null}

            {/* Dynamic sequential trace impulse layer */}
            <g
              id="agent-trace-packets"
              filter="url(#packetGlow)"
              pointerEvents="none"
            >
              {packets.map((packet) => (
                <TracePacket
                  key={packet.id}
                  packet={packet}
                  durationMs={data.timings.packetMs}
                />
              ))}
            </g>

            {/* Living pulse rings behind the AI Agent (C) */}
            <g pointerEvents="none">
              <circle
                className={cn("agent-core-ring", styles.coreRing)}
                cx="380"
                cy="148"
                r="28"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="1.2"
              />
              <circle
                className={cn(
                  "agent-core-ring",
                  "ring-delay",
                  styles.coreRing,
                  styles.ringDelay,
                )}
                cx="380"
                cy="148"
                r="28"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="1"
              />
            </g>

            {data.nodeOrder.map((nodeId) => {
              const node = data.nodes[nodeId];
              const geometry = node.geometry;
              const isActive = selectedNode === nodeId;

              return (
                <g
                  key={nodeId}
                  data-node={nodeId}
                  className={cn(
                    "agent-node-group",
                    "cursor-pointer",
                    styles.nodeGroup,
                    isActive && "is-active",
                    isActive && styles.isActive,
                  )}
                  onClick={() => selectNode(nodeId)}
                  onFocus={() => selectNode(nodeId)}
                  onMouseEnter={() => hoverNode(nodeId)}
                  onKeyDown={(event) => handleNodeKeyDown(event, nodeId)}
                  tabIndex={0}
                  role="button"
                  aria-label={node.ariaLabel}
                  aria-pressed={isActive}
                >
                  {geometry.kind === "diamond" ? (
                    <polygon
                      points={geometry.points}
                      fill={geometry.fill}
                      stroke={node.color}
                      strokeWidth={geometry.strokeWidth}
                    />
                  ) : (
                    <rect
                      className={cn(
                        geometry.breathing &&
                          cn("agent-core-circle", styles.coreCircle),
                      )}
                      x={geometry.x}
                      y={geometry.y}
                      width={geometry.width}
                      height={geometry.height}
                      rx={geometry.rx}
                      fill={geometry.fill}
                      stroke={node.color}
                      strokeWidth={geometry.strokeWidth}
                      strokeDasharray={geometry.dashed ? "4 3" : undefined}
                    />
                  )}
                  {geometry.texts.map((label, labelIndex) => (
                    <Fragment key={`${nodeId}-${label.y}-${label.text}`}>
                      {labelIndex > 0 ? " " : null}
                      <text
                        x={label.x}
                        y={label.y}
                        textAnchor="middle"
                        fill={label.fill}
                        fontSize={label.fontSize}
                        fontFamily="Fira Code, monospace"
                        fontWeight={label.fontWeight}
                      >
                        {label.text}
                      </text>
                    </Fragment>
                  ))}
                </g>
              );
            })}
          </svg>

          <div
            id="agent-trace-bar"
            className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-gray-400"
            aria-live="polite"
          >
            <span className="mr-1 text-gray-500">
              {labels.flowLabels[branch]}
            </span>
            {sequence.map((step, index) => {
              const isCurrent = activeStep === index;
              return (
                <span
                  key={`${branch}-${index}-${step.label}`}
                  data-trace-step={index}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "trace-step-pill rounded-md border border-gray-800 bg-[#050811] px-2 py-0.5",
                    styles.tracePill,
                    isCurrent && "is-current",
                    isCurrent && styles.isCurrent,
                    pillIsDone(index) && "is-done",
                    pillIsDone(index) && styles.isDone,
                  )}
                >
                  {`${index + 1}. ${step.label}`}
                </span>
              );
            })}
          </div>
          <p className={styles.hint}>{labels.hint}</p>
        </div>

        <div
          id="agent-inspector"
          className={cn(
            "space-y-2 rounded-xl p-4 lg:col-span-4",
            styles.inspector,
          )}
          aria-live={paused || manual || tracing ? "polite" : "off"}
        >
          <div className="flex items-center justify-between gap-2">
            <p
              id="agent-node-tag"
              className={cn(
                "agent-inspector-copy font-mono text-[10px] tracking-[0.035em] text-cyan-400 uppercase",
                styles.inspectorCopy,
                styles.tag,
                inspectorTransitioning && "is-transitioning",
                inspectorTransitioning && styles.isTransitioning,
              )}
            >
              {inspector.tag}
            </p>
            <span
              id="agent-trace-status"
              className="font-mono text-[10px] whitespace-nowrap text-gray-400"
            >
              {status}
            </span>
          </div>
          <h3
            id="agent-node-title"
            className={cn(
              "agent-inspector-copy text-sm font-bold text-white",
              styles.inspectorCopy,
              inspectorTransitioning && "is-transitioning",
              inspectorTransitioning && styles.isTransitioning,
            )}
          >
            {inspector.title}
          </h3>
          <p
            id="agent-node-desc"
            className={cn(
              "agent-inspector-copy text-xs leading-relaxed text-gray-300",
              styles.inspectorCopy,
              styles.desc,
              inspectorTransitioning && "is-transitioning",
              inspectorTransitioning && styles.isTransitioning,
            )}
          >
            {inspector.desc}
          </p>
        </div>
      </div>
    </div>
  );
}
