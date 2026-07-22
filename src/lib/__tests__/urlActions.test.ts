import {
  createShortUrl,
  getOriginalUrl,
  getStatsForPath,
  listUrls,
  visitAndResolve,
  SHORT_DOMAIN,
} from "@/lib/urlActions";
import { resetForTests } from "@/lib/urlStore";
import { NotFoundError, ValidationError } from "@/lib/types";

// Start every test with a clean, empty list so tests can't see each other's data.
beforeEach(() => {
  resetForTests();
});

describe("createShortUrl", () => {
  it("creates a short URL for a valid long URL", async () => {
    const item = await createShortUrl("https://indicina.co");

    expect(item.longUrl).toBe("https://indicina.co");
    expect(item.shortUrl).toBe(`${SHORT_DOMAIN}/${item.urlPath}`);
    expect(item.urlPath).toMatch(/^[0-9A-Za-z]+$/);
    expect(item.visits).toBe(0);
    expect(item.lastVisitedAt).toBeNull();
  });

  it("returns the same item for a URL that was already shortened", async () => {
    const first = await createShortUrl("https://indicina.co");
    const second = await createShortUrl("https://indicina.co");
    expect(second.urlPath).toBe(first.urlPath);
  });

  it("trims whitespace before validating and storing", async () => {
    const item = await createShortUrl("  https://indicina.co  ");
    expect(item.longUrl).toBe("https://indicina.co");
  });

  it("rejects empty input", async () => {
    await expect(createShortUrl("")).rejects.toThrow(ValidationError);
  });

  it("rejects malformed URLs", async () => {
    await expect(createShortUrl("not-a-url")).rejects.toThrow(ValidationError);
    await expect(createShortUrl("ftp:/broken")).rejects.toThrow(ValidationError);
  });

  it("generates distinct codes for distinct URLs", async () => {
    const a = await createShortUrl("https://indicina.co/a");
    const b = await createShortUrl("https://indicina.co/b");
    expect(a.urlPath).not.toBe(b.urlPath);
  });
});

describe("getOriginalUrl", () => {
  it("resolves a full short URL back to the original", async () => {
    const created = await createShortUrl("https://indicina.co");
    const { longUrl } = await getOriginalUrl(created.shortUrl);
    expect(longUrl).toBe("https://indicina.co");
  });

  it("resolves a bare code back to the original", async () => {
    const created = await createShortUrl("https://indicina.co");
    const { longUrl } = await getOriginalUrl(created.urlPath);
    expect(longUrl).toBe("https://indicina.co");
  });

  it("throws NotFoundError for an unknown code", async () => {
    await expect(getOriginalUrl("doesNotExist")).rejects.toThrow(NotFoundError);
  });
});

describe("getStatsForPath", () => {
  it("reflects visit counts and timestamps", async () => {
    const created = await createShortUrl("https://indicina.co");
    await visitAndResolve(created.urlPath);
    await visitAndResolve(created.urlPath);

    const stats = await getStatsForPath(created.urlPath);
    expect(stats.visits).toBe(2);
    expect(stats.lastVisitedAt).not.toBeNull();
    expect(stats.longUrl).toBe("https://indicina.co");
  });

  it("throws NotFoundError for an unknown code", async () => {
    await expect(getStatsForPath("missing")).rejects.toThrow(NotFoundError);
  });
});

describe("listUrls", () => {
  it("lists everything when no search term is given", async () => {
    await createShortUrl("https://indicina.co");
    await createShortUrl("https://example.com");

    expect(await listUrls()).toHaveLength(2);
  });

  it("ignores search terms shorter than 3 characters", async () => {
    await createShortUrl("https://indicina.co");
    await createShortUrl("https://example.com");

    expect(await listUrls("in")).toHaveLength(2);
  });

  it("filters by search term once it's 3+ characters, case-insensitively", async () => {
    await createShortUrl("https://indicina.co");
    await createShortUrl("https://example.com");

    const result = await listUrls("INDI");
    expect(result).toHaveLength(1);
    expect(result[0].longUrl).toBe("https://indicina.co");
  });
});

describe("visitAndResolve", () => {
  it("increases the visit count and records the visit time", async () => {
    const created = await createShortUrl("https://indicina.co");
    const visited = await visitAndResolve(created.urlPath);

    expect(visited.visits).toBe(1);
    expect(visited.lastVisitedAt).not.toBeNull();
  });

  it("throws NotFoundError for an unknown code", async () => {
    await expect(visitAndResolve("nope")).rejects.toThrow(NotFoundError);
  });
});
