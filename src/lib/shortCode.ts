const ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const BASE = ALPHABET.length; // 62

// Turn a number like 1000000 into a short string like "4c92".
export function encodeId(id: number): string {
  if (!Number.isInteger(id) || id < 0) {
    throw new RangeError("encodeId expects a non-negative integer");
  }
  if (id === 0) return ALPHABET[0];

  let n = id;
  let result = "";
  while (n > 0) {
    result = ALPHABET[n % BASE] + result;
    n = Math.floor(n / BASE);
  }
  return result;
}

// Turn "4c92" back into 1000000.
export function decodeId(code: string): number {
  if (!code || !/^[0-9A-Za-z]+$/.test(code)) {
    throw new RangeError("decodeId expects a non-empty base62 string");
  }
  let id = 0;
  for (const char of code) {
    id = id * BASE + ALPHABET.indexOf(char);
  }
  return id;
}
