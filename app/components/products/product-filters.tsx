"use client";

type Props = {
  categories: { title: string; slug: string }[];
  active: string;
  onChange: (slug: string) => void;
};

export default function FilterComponent({
  categories,
  active,
  onChange,
}: Props) {
  const options = [{ tile: "Alles", slug: "all" }, ...categories];
  return (
    <>
      <ul className="mx-auto flex gap-1 overflow-x-auto px-6">
        <li className="flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 border-[#232752] p-4 text-[15px] font-semibold text-[#14162c]">
          Alles
          <span className="rounded-full bg-[#232752] px-2 text-xs text-white">
            6
          </span>
        </li>
        <li className="flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 border-transparent p-4 text-[15px] font-semibold text-[#5B5D74] hover:text-[#14162c]">
          Landelijk
          <span className="rounded-full border border-[#E4E1DA] bg-white px-2 text-xs">
            2
          </span>
        </li>
        <li className="flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 border-transparent p-4 text-[15px] font-semibold text-[#5B5D74] hover:text-[#14162c]">
          Lokaal
          <span className="rounded-full border border-[#E4E1DA] bg-white px-2 text-xs">
            2
          </span>
        </li>
        <li className="flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 border-transparent p-4 text-[15px] font-semibold text-[#5B5D74] hover:text-[#14162c]">
          Accesoires
          <span className="rounded-full border border-[#E4E1DA] bg-white px-2 text-xs">
            2
          </span>
        </li>
      </ul>
      <div className="h-px w-full bg-line"></div>
    </>
  );
}
