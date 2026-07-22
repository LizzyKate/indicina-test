import { UrlItem } from "./types";

const STORAGE_KEY = "shortlink:items";
const COUNTER_KEY = "shortlink:counter";
const COUNTER_SEED = 46656;

let items: UrlItem[] = [];
let counter = COUNTER_SEED;
let hasLoaded = false;

function loadFromBrowserStorage(): void {
  if (hasLoaded || typeof window === "undefined") return;
  hasLoaded = true;

  try {
    const savedItems = window.localStorage.getItem(STORAGE_KEY);
    if (savedItems) items = JSON.parse(savedItems);

    const savedCounter = window.localStorage.getItem(COUNTER_KEY);
    if (savedCounter) counter = parseInt(savedCounter, 10);
  } catch {
    items = [];
    counter = COUNTER_SEED;
  }
}
function saveToBrowserStorage(): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.localStorage.setItem(COUNTER_KEY, String(counter));
}

export function getAllItems(): UrlItem[] {
  loadFromBrowserStorage();
  return [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function findByPath(urlPath: string): UrlItem | undefined {
  loadFromBrowserStorage();
  return items.find((item) => item.urlPath === urlPath);
}

export function findByLongUrl(longUrl: string): UrlItem | undefined {
  loadFromBrowserStorage();
  return items.find((item) => item.longUrl === longUrl);
}

export function addItem(item: UrlItem): void {
  loadFromBrowserStorage();
  items.push(item);
  saveToBrowserStorage();
}

export function bumpVisitCount(urlPath: string): UrlItem | undefined {
  loadFromBrowserStorage();
  const index = items.findIndex((item) => item.urlPath === urlPath);
  if (index === -1) return undefined;

  const updated: UrlItem = {
    ...items[index],
    visits: items[index].visits + 1,
    lastVisitedAt: new Date().toISOString(),
  };
  items[index] = updated;
  saveToBrowserStorage();
  return updated;
}

export function getNextId(): number {
  loadFromBrowserStorage();
  counter += 1;
  saveToBrowserStorage();
  return counter;
}

// Only used by tests, to start each test with a clean, empty array.
export function resetForTests(): void {
  items = [];
  counter = COUNTER_SEED;
  hasLoaded = true;
}
