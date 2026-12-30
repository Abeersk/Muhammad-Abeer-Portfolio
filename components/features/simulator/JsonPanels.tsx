import type { SimulatorContent } from "@/types/portfolio";

type JsonPanelsProps = {
  content: SimulatorContent;
  requestJson: string;
  responseJson: string;
};

/**
 * MCP JSON-RPC request/response previews (reference.html lines 1083-1099).
 * Payload text is rendered as React text nodes (no HTML string injection).
 */
export function JsonPanels({
  content,
  requestJson,
  responseJson,
}: JsonPanelsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-gray-800 bg-[#050811] p-3.5">
        <p className="mb-2 font-mono text-[10px] text-indigo-400 uppercase">
          {content.json.requestLabel}
        </p>
        <pre
          id="json-request"
          tabIndex={0}
          role="region"
          aria-label={content.json.requestLabel}
          className="max-h-44 overflow-x-auto font-mono text-[11px] leading-relaxed text-gray-300"
        ><code>{requestJson}</code></pre>
      </div>
      <div className="rounded-xl border border-gray-800 bg-[#050811] p-3.5">
        <p className="mb-2 font-mono text-[10px] text-emerald-400 uppercase">
          {content.json.responseLabel}
        </p>
        <pre
          id="json-response"
          tabIndex={0}
          role="region"
          aria-label={content.json.responseLabel}
          className="max-h-44 overflow-x-auto font-mono text-[11px] leading-relaxed text-gray-300"
        ><code>{responseJson}</code></pre>
      </div>
    </div>
  );
}
