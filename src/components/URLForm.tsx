"use client";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { createShortUrl } from "@/lib/urlActions";
import { UrlItem, ValidationError } from "../lib/types";
import Link from "next/link";

interface UrlFormProps {
  onCreated: (item: UrlItem) => void;
}

export default function UrlForm({ onCreated }: UrlFormProps) {
  const [longUrl, setLongUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UrlItem | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setIsSubmitting(true);
    try {
      const item = await createShortUrl(longUrl);
      setResult(item);
      setLongUrl("");
      onCreated(item);
    } catch (err) {
      setError(
        err instanceof ValidationError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard access can be blocked — fail silently
    }
  }

  return (
    <div className="bg-surface border border-border rounded-theme p-5">
      <form className="flex gap-2.5" onSubmit={handleSubmit}>
        <input
          type="url"
          placeholder="https://your-long-url.example.com/path"
          value={longUrl}
          onChange={(e) => setLongUrl(e.target.value)}
          aria-label="Long URL"
          required
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Shortening…" : "Shorten"}
        </button>
      </form>
      {error && <p className="text-danger text-xs mt-2">{error}</p>}
      {result && (
        <div className="mt-4 py-3.5 px-4 bg-surface-2 border border-border rounded-lg flex items-center justify-between gap-3 flex-wrap">
          <Link
            className="font-bold text-sm"
            href={`/${result.urlPath}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {result.shortUrl}
          </Link>
          <button
            className="secondary py-1.5 px-3 text-xs"
            onClick={handleCopy}
            type="button"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      )}
    </div>
  );
}
