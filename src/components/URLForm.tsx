"use client";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { createShortUrl } from "@/lib/urlActions";
import { UrlItem, ValidationError } from "../lib/types";

interface UrlFormProps {
  onCreated: (item: UrlItem) => void;
}

export default function UrlForm({ onCreated }: UrlFormProps) {
  const [longUrl, setLongUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const item = await createShortUrl(longUrl);
      console.log("Shortened URL:", item);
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
    </div>
  );
}
