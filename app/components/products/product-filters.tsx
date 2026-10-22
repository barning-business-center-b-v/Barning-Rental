"use client";

type Props = {
  categories: { title: string; slug: string; count: number }[];
  // Number of products shown for "Alles"
  total: number;
  active: string;
  onChange: (slug: string) => void;
};

export default function FilterComponent({
  categories,
  total,
  active,
  onChange,
}: Props) {
  const options = [{ title: "Alles", slug: "all", count: total }, ...categories];
  return (
    <>
      <ul className="mx-auto flex gap-1 overflow-x-auto px-6">
        {options.map((c) => (
          // The pressed state lives on the button; the li and badge style off it
          <li
            key={c.slug}
            className="flex cursor-pointer items-center gap-2 whitespace-nowrap border-transparent text-[15px] font-semibold text-text-soft has-aria-pressed:border-b-2 has-aria-pressed:border-navy has-aria-pressed:text-navy-ink"
          >
            <button
              className="cursor-pointer p-4"
              type="button"
              onClick={() => onChange(c.slug)}
              aria-pressed={active === c.slug}
            >
              {c.title}
              <span className="mx-1 rounded-full border border-line bg-paper px-2 text-xs in-aria-pressed:border-navy in-aria-pressed:bg-navy in-aria-pressed:text-paper">
                {c.count}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="h-px w-full bg-line"></div>
    </>
  );
}
