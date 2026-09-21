import Link from "next/link";

export default function NavBar() {
  return (
    <>
      <Link href="./">
        <h1 className="text-h1">Barning</h1>
      </Link>
      <Link href="/huren">Huren</Link>
      <Link href="/keuzehulp">Keuzehulp</Link>
      <Link href="/maatwerk">Maatwerk</Link>
      <Link href="/over-ons">Over Ons</Link>
      <Link href="/contact">Contact</Link>
    </>
  );
}
