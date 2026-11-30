import type { Locale } from "@/lib/i18n/config";

export interface StagePanel {
  title: string;
  lines: { text: string; highlight?: boolean }[];
}

/**
 * A small table of facts over the stage's top-right corner (below the stage
 * on small screens). English lines keep their spacing so columns line up;
 * Burmese lines wrap.
 */
export function Panel({
  panel,
  locale,
}: {
  panel: StagePanel;
  locale: Locale;
}) {
  return (
    <div className="mt-2 rounded-lg border-2 border-line bg-card px-2.5 py-2 text-[11px] shadow-card min-[601px]:absolute min-[601px]:top-[3%] min-[601px]:right-[3%] min-[601px]:mt-0 min-[601px]:w-[min(46%,300px)] min-[601px]:text-[10.5px]">
      <p className="mb-1 border-b border-soft pb-0.5 text-[10px] font-bold tracking-wide text-mute">
        {panel.title}
      </p>
      <ul>
        {panel.lines.map((line) => (
          <li
            key={line.text}
            className={`overflow-hidden text-ellipsis ${
              locale === "my" ? "whitespace-normal" : "whitespace-pre"
            } ${line.highlight ? "rounded-sm bg-accent text-accent-ink" : ""}`}
          >
            {line.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
