import { encodeId } from "./shortCode";
import * as store from "./urlStore";
import { UrlItem, NotFoundError, ValidationError } from "./types";

export const SHORT_DOMAIN = "http://short.est";

const URL_PATTERN = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
function checkUrlIsValid(longUrl: string): void {
  if (!longUrl || typeof longUrl !== "string") {
    throw new ValidationError("A URL is required.");
  }
  if (!URL_PATTERN.test(longUrl.trim())) {
    throw new ValidationError(
      "Please provide a valid URL, including http:// or https://.",
    );
  }
}

// an artificial pause to simulate a network request, so the user sees the "Shortening…" state
function wait<T>(value: T, ms = 150): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export async function createShortUrl(longUrl: string): Promise<UrlItem> {
  const trimmed = longUrl.trim();
  checkUrlIsValid(trimmed);

  // If we already shortened this exact URL, just hand back that same one.
  const existing = store.findByLongUrl(trimmed);
  if (existing) return wait(existing);

  const id = store.getNextId();
  const urlPath = encodeId(id);
  const item: UrlItem = {
    urlPath,
    shortUrl: `${SHORT_DOMAIN}/${urlPath}`,
    longUrl: trimmed,
    createdAt: new Date().toISOString(),
    visits: 0,
    lastVisitedAt: null,
  };

  store.addItem(item);
  return wait(item);
}

export async function listUrls(query?: string): Promise<UrlItem[]> {
  const all = store.getAllItems();
  if (!query || query.trim().length < 3) return wait(all);

  const needle = query.trim().toLowerCase();
  return wait(
    all.filter((item) => item.longUrl.toLowerCase().includes(needle)),
  );
}

export async function visitAndResolve(urlPath: string): Promise<UrlItem> {
  const item = store.findByPath(urlPath);
  if (!item) throw new NotFoundError(`No URL found for path "${urlPath}".`);
  const updated = store.bumpVisitCount(urlPath);
  return wait(updated ?? item);
}

export async function getStatsForPath(urlPath: string): Promise<UrlItem> {
  const item = store.findByPath(urlPath);
  if (!item) throw new NotFoundError(`No URL found for path "${urlPath}".`);
  return wait(item);
}

export async function getOriginalUrl(
  shortUrlOrPath: string,
): Promise<{ longUrl: string }> {
  const urlPath = extractPath(shortUrlOrPath);
  const item = store.findByPath(urlPath);
  if (!item) throw new NotFoundError(`No URL found for "${shortUrlOrPath}".`);
  return wait({ longUrl: item.longUrl });
}

function extractPath(input: string): string {
  const trimmed = input.trim();
  try {
    const url = new URL(trimmed);
    return url.pathname.replace(/^\//, "");
  } catch {
    return trimmed.replace(/^\//, "");
  }
}
