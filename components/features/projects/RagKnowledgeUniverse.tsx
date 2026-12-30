import { useState, type CSSProperties } from "react";

import type { ProjectsContent } from "@/types/portfolio";

import styles from "./projects.module.css";

type RagKnowledgeUniverseProps = {
  rag: ProjectsContent["rag"];
};

/**
 * Book-PAI RAG Knowledge Universe (reference.html lines 2130-2137).
 * Purely conceptual: 3 clusters x 19 deterministic dots (57 total), with the
 * "MCP" cluster marked relevant. The button toggles a clearly labelled
 * simulated retrieval highlight; the cluster field is decorative and the
 * result paragraph is announced via aria-live.
 */
export function RagKnowledgeUniverse({ rag }: RagKnowledgeUniverseProps) {
  const [active, setActive] = useState(false);

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-bold text-white">{rag.title}</h4>
        <button
          type="button"
          id="rag-query"
          aria-pressed={active}
          onClick={() => setActive((value) => !value)}
          className="signature-control"
        >
          {active ? rag.resetLabel : rag.runLabel}
        </button>
      </div>

      <div
        className={styles.ragSpace}
        data-active={active ? "1" : "0"}
        aria-hidden="true"
      >
        {rag.clusters.flatMap((cluster, clusterIndex) =>
          Array.from({ length: rag.dotsPerCluster }, (_, dotIndex) => {
            const angle = dotIndex * 2.39996;
            const radius = 3 + Math.sqrt(dotIndex) * 2.5;
            const left = cluster.x + Math.cos(angle) * radius;
            const top = cluster.y + Math.sin(angle) * radius * 1.6;

            return (
              <span
                key={`${clusterIndex}-${dotIndex}`}
                className={styles.ragDot}
                data-relevant={cluster.relevant ? "true" : "false"}
                style={
                  {
                    left: `${left}%`,
                    top: `${top}%`,
                    "--dot": cluster.color,
                  } as CSSProperties
                }
              />
            );
          }),
        )}

        {rag.clusters.map((cluster) => (
          <span
            key={cluster.label}
            className={styles.ragLabel}
            style={{ left: `${cluster.x}%`, top: `${cluster.y}%` }}
          >
            {cluster.label}
          </span>
        ))}
      </div>

      <p id="rag-result" aria-live="polite">
        {active ? rag.simulatedResult : rag.defaultResult}
      </p>
    </div>
  );
}
