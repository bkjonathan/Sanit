/** "You'll learn" checklist: items tick as the reader reaches their step. */
export function LearnList({
  items,
  current,
  label,
}: {
  items: { unlockAtStep: number; text: string }[];
  /** Current step, 1-based. */
  current: number;
  label: string;
}) {
  if (items.length === 0) return null;
  return (
    <section className="rounded-card border-2 border-line bg-card px-4 py-3.5 shadow-card">
      <h2 className="mb-2.5 text-[13px] font-bold tracking-wide [&:lang(en)]:uppercase">
        {label}
      </h2>
      <ul className="flex flex-col gap-2">
        {items.map((item) => {
          const done = current >= item.unlockAtStep;
          return (
            <li key={item.text}>
              <label
                className={`flex items-start gap-2.5 text-[13px] ${done ? "text-ink" : "text-mute"}`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  readOnly
                  disabled
                  className="mt-0.5 grid size-[17px] shrink-0 appearance-none place-items-center rounded border-2 border-line bg-card checked:bg-accent checked:after:text-xs checked:after:font-extrabold checked:after:text-accent-ink checked:after:content-['✓']"
                />
                <span>{item.text}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
