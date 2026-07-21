"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { visitAndResolve } from "@/lib/urlActions";
import Link from "next/dist/client/link";

type Status = "resolving" | "not-found" | "redirecting";

export default function RedirectPage() {
  const params = useParams<{ url_path: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<Status>("resolving");

  useEffect(() => {
    let cancelled = false;

    async function resolve() {
      try {
        const item = await visitAndResolve(params.url_path);
        if (cancelled) return;
        setStatus("redirecting");
        setTimeout(() => {
          if (!cancelled) window.location.href = item.longUrl;
        }, 400);
      } catch {
        if (!cancelled) setStatus("not-found");
      }
    }

    resolve();
    return () => {
      cancelled = true;
    };
  }, [params.url_path]);

  if (status === "not-found") {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-6">
        <div>
          <h1 className="text-[22px] font-bold mb-2">Link not found</h1>
          <p className="text-text-muted text-sm mb-4">
            <code>{params.url_path}</code> doesn&apos;t match any shortened URL.
          </p>
          <p>
            <Link href="/" onClick={() => router.push("/")}>
              Go back home
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center text-center p-6">
      <div>
        <div className="spinner" />
        <h1 className="text-[22px] font-bold mb-2">Redirecting…</h1>
        <p className="text-text-muted text-sm mb-4">
          Taking you to your destination.
        </p>
      </div>
    </div>
  );
}
