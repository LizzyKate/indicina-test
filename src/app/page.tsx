"use client";

import UrlForm from "../components/URLForm";

export default function HomePage() {
  return (
    <main className="min-w-3xl mx-auto p-6">
      <header className="mb-8">
        <h1 className="text-[28px] font-bold flex items-center gap-2 mb-1.5">
          ShortLink
        </h1>
        <p className="text-muted text-sm">
          Paste a long URL, get a short one, and track its visits.
        </p>
      </header>

      <UrlForm />
    </main>
  );
}
