"use client";

import { useCallback, useEffect, useState } from "react";
import UrlForm from "../components/URLForm";
import { UrlItem } from "@/lib/types";
import SearchBar from "@/components/SearchBar";
import UrlList from "@/components/UrlList";
import { listUrls } from "@/lib/urlActions";

export default function HomePage() {
  const [items, setItems] = useState<UrlItem[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadItems = useCallback(async (query: string) => {
    setIsLoading(true);
    try {
      setItems(await listUrls(query));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Re-search 200ms after the user stops typing, instead of on every keystroke.
  useEffect(() => {
    const timeout = setTimeout(() => loadItems(search), 200);
    return () => clearTimeout(timeout);
  }, [search, loadItems]);

  function handleCreated(item: UrlItem) {
    setItems((prev) => [
      item,
      ...prev.filter((existing) => existing.urlPath !== item.urlPath),
    ]);
  }

  return (
    <main className="w-full lg:w-3/4 max-w-4xl mx-auto lg:p-6 p-4">
      <header className="mb-8">
        <h1 className="text-[28px] font-bold flex items-center gap-2 mb-1.5">
          ShortLink
        </h1>
        <p className="text-text-muted text-sm">
          Paste a long URL, get a short one, and track its visits.
        </p>
      </header>

      <UrlForm onCreated={handleCreated} />

      <section className="mt-10">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-lg font-semibold">Your links</h2>
          <span className="text-xs text-text-muted bg-surface-2 border border-border rounded-full py-0.75 px-2.5">
            {items.length} total
          </span>
        </div>
        <SearchBar value={search} onChange={setSearch} />
        <div className="mt-4">
          <UrlList items={items} isLoading={isLoading} />
        </div>
      </section>
    </main>
  );
}
