import Link from "next/link";
export default function OfflinePage() {
  return (
    <section className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-3xl">Wariga Bali</h1>
      <p className="my-6 text-muted">Halaman ini belum tersimpan di perangkat. Buka kembali saat online.</p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link prefetch={false} className="rounded-xl bg-surface p-4" href="/">Kalender Bali</Link>
        <Link prefetch={false} className="rounded-xl bg-surface p-4" href="/pewacakan">Pewacakan</Link>
      </div>
    </section>
  );
}
