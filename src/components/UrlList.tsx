"use client";
import Link from "next/link";
import { UrlItem } from "@/lib/types";
import dayjs from "dayjs";

interface UrlListProps {
  items: UrlItem[];
  isLoading: boolean;
}

function formatDate(iso: string): string {
  return dayjs(iso).format("MMM D, YYYY h:mm A");
}

export default function UrlList({ items, isLoading }: UrlListProps) {
  if (isLoading)
    return (
      <div className="text-text-muted text-sm p-7 text-center border-dashed border-border rounded-theme">
        Loading URLs…
      </div>
    );
  if (items.length === 0) {
    return (
      <div className="text-text-muted text-sm p-7 text-center border-dashed border-border rounded-theme">
        No shortened URLs yet. Create one above to get started.
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item) => (
        <div
          className="bg-surface border border-border rounded-theme py-3.5 px-4 flex flex-col gap-1.5"
          key={item.urlPath}
        >
          <div className="flex items-center gap-3 justify-between flex-wrap">
            <Link
              target="_blank"
              className="short-link"
              href={`/${item.urlPath}`}
              rel="noopener noreferrer"
              title="Visit short link"
            >
              {item.shortUrl}
            </Link>
            <Link
              className="bg-badge text-accent rounded-full py-0.5 px-2.25 text-xs font-bold"
              href={`/stats/${item.urlPath}`}
              title="View statistics"
            >
              stats
            </Link>
          </div>
          <div
            className="text-text text-sm overflow-hidden text-ellipsis whitespace-nowrap"
            title={item.longUrl}
          >
            {item.longUrl}
          </div>
          <div className="flex gap-3.5 text-xs text-text-muted flex-wrap">
            <span>Created {formatDate(item.createdAt)}</span>
            <span>
              {item.visits} visit{item.visits === 1 ? "" : "s"}
            </span>
            {item.lastVisitedAt && (
              <span>Last visited {formatDate(item.lastVisitedAt)}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
