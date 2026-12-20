// Renders admin-entered plain text as paragraphs and bulleted lists (see lib/text-blocks).
import { textBlocks } from "@/lib/text-blocks";

export function ProseText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`space-y-4 ${className}`}>
      {textBlocks(text).map((b, i) =>
        b.type === "p" ? (
          <p key={i}>{b.text}</p>
        ) : (
          <ul key={i} className="list-disc space-y-2 pl-6 marker:text-gold-500">
            {b.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
