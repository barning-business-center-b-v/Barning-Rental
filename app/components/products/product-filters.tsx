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
          <li
            key={c.slug}
            aria-pressed={active === c.slug}
            className="flex cursor-pointer items-center gap-2 whitespace-nowrap aria-pressed:border-b-2 border-trasparent aria-pressed:border-[#232752] text-[15px] font-semibold text-[#5B5D74] aria-pressed:text-[#14162c]"
          >
            <button
              className="cursor-pointer p-4"
              type="button"
              onClick={() => onChange(c.slug)}
              aria-pressed={active === c.slug}
            >
              {c.title}
              <span
                aria-pressed={active === c.slug}
                className="rounded-full border border-[#E4E1DA] bg:white aria-pressed:border-[#232752] aria-pressed:bg-[#232752] px-2 mx-1 text-xs aria-pressed:text-white"
              >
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
