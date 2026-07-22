"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getStatsForPath } from "@/lib/urlActions";
import { UrlItem } from "@/lib/types";
import Link from "next/link";
import dayjs from "dayjs";

function formatDate(iso: string): string {
  return dayjs(iso).format("MMM D, YYYY h:mm A");
}

export default function StatisticPage() {
  const params = useParams<{ url_path: string }>();
  const [item, setItem] = useState<UrlItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getStatsForPath(params.url_path)
      .then((result) => {
        if (!cancelled) setItem(result);
      })
      .catch(() => {
        if (!cancelled) setError("No statistics found for this URL.");
      });
    return () => {
      cancelled = true;
    };
  }, [params.url_path]);

  return (
    <main className="w-full lg:w-3/4 max-w-4xl mx-auto lg:p-6 p-4">
      <header className="mb-8">
        <h1 className="text-[28px] font-bold flex items-center gap-2 mb-1.5">
          Statistics
        </h1>
        <p className="text-text-muted text-sm">
          Usage details for <code>{params.url_path}</code>
        </p>
      </header>
      {error && (
        <div className="text-text-muted text-sm p-7 text-center border-dashed border-border rounded-theme">
          {error}
        </div>
      )}
      {item && (
        <div className="bg-surface border border-border rounded-theme p-5">
          <div className="bg-surface flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Link
                target="_blank"
                className="short-link"
                href={`/${item.urlPath}`}
                rel="noopener noreferrer"
              >
                {item.shortUrl}
              </Link>
            </div>
            <div className="text-text text-sm overflow-hidden text-ellipsis whitespace-nowrap">
              {item.longUrl}
            </div>
            <div className="flex gap-3.5 text-xs text-text-muted flex-wrap mt-2.5">
              <span>Created {formatDate(item.createdAt)}</span>
              <span>
                {item.visits} visit{item.visits === 1 ? "" : "s"}
              </span>
              <span>
                Last visited{" "}
                {item.lastVisitedAt ? formatDate(item.lastVisitedAt) : "never"}
              </span>
            </div>
          </div>
        </div>
      )}
      <p className="text-sm mt-6">
        <Link href="/">← Back to all links</Link>
      </p>
    </main>
  );
}
