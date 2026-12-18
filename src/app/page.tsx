import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-semibold">Tablehop</h1>
      <p className="text-zinc-600">Voice tables for web games. Work in progress.</p>
      <Link className="underline" href="/pip-test">
        Floating window test
      </Link>
    </main>
  );
}
