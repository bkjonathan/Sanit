import { type Block, parseHighlights } from "@/lib/content";

/** Text with `**highlights**`, rendered as text nodes only. */
export function Highlighted({ text }: { text: string }) {
  return (
    <>
      {parseHighlights(text).map((run, i) =>
        run.highlight ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: runs are positional and never reorder
          <mark key={i} className="rounded-sm bg-accent px-0.5 text-accent-ink">
            {run.text}
          </mark>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: runs are positional and never reorder
          <span key={i}>{run.text}</span>
        ),
      )}
    </>
  );
}

/** Body blocks: paragraphs and bullet lists. */
export function Body({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-2.5 text-sm leading-prose">
      {blocks.map((block, i) =>
        typeof block === "string" ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: blocks are positional content
          <p key={i}>
            <Highlighted text={block} />
          </p>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: blocks are positional content
          <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5">
            {block.list.map((item) => (
              <li key={item}>
                <Highlighted text={item} />
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
