import { serializeJsonLd } from "@/lib/structured-data";

type JsonLdProps = {
  data: unknown;
};

/**
 * Renders a server-side JSON-LD script tag with script-breaking characters
 * escaped by `serializeJsonLd`.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
