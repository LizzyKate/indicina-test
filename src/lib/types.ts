export interface UrlItem {
  urlPath: string;
  shortUrl: string;
  longUrl: string;
  createdAt: string;
  visits: number;
  lastVisitedAt: string | null;
}

export class ValidationError extends Error {
  constructor(message = "Invalid input") {
    super(message);
    this.name = "ValidationError";
  }
}
