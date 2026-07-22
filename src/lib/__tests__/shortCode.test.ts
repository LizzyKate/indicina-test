import { decodeId, encodeId } from "@/lib/shortCode";

describe("shortCode", () => {
  it("encodes 0 as the first alphabet character", () => {
    expect(encodeId(0)).toBe("0");
  });

  it("round-trips a range of ids through encode -> decode", () => {
    [0, 1, 9, 10, 61, 62, 63, 12345, 46656, 999999].forEach((id) => {
      expect(decodeId(encodeId(id))).toBe(id);
    });
  });

  it("produces strictly increasing string lengths as ids grow across a base boundary", () => {
    expect(encodeId(61).length).toBe(1);
    expect(encodeId(62).length).toBe(2);
  });

  it("rejects negative or non-integer ids", () => {
    expect(() => encodeId(-1)).toThrow(RangeError);
    expect(() => encodeId(1.5)).toThrow(RangeError);
  });

  it("rejects invalid strings when decoding", () => {
    expect(() => decodeId("")).toThrow(RangeError);
    expect(() => decodeId("not valid!")).toThrow(RangeError);
  });
});
