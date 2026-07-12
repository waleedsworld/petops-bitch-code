import { describe, expect, it } from "vitest";
import { clamp, formatPrice, getFrameSrc, mix, slugify } from "./format";

describe("clamp", () => {
  it("returns the value when inside the range", () => {
    expect(clamp(0.5)).toBe(0.5);
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it("clamps below the minimum", () => {
    expect(clamp(-2)).toBe(0);
    expect(clamp(-2, 1, 10)).toBe(1);
  });

  it("clamps above the maximum", () => {
    expect(clamp(2)).toBe(1);
    expect(clamp(50, 0, 10)).toBe(10);
  });

  it("defaults to the 0..1 range", () => {
    expect(clamp(1.0001)).toBe(1);
    expect(clamp(-0.0001)).toBe(0);
  });

  it("returns the boundary values unchanged", () => {
    expect(clamp(0)).toBe(0);
    expect(clamp(1)).toBe(1);
  });
});

describe("mix", () => {
  it("returns the start at progress 0", () => {
    expect(mix(10, 20, 0)).toBe(10);
  });

  it("returns the end at progress 1", () => {
    expect(mix(10, 20, 1)).toBe(20);
  });

  it("interpolates linearly at the midpoint", () => {
    expect(mix(0, 100, 0.5)).toBe(50);
    expect(mix(10, 20, 0.5)).toBe(15);
  });

  it("extrapolates outside the 0..1 range", () => {
    expect(mix(0, 10, 2)).toBe(20);
    expect(mix(0, 10, -1)).toBe(-10);
  });

  it("handles a descending range", () => {
    expect(mix(20, 0, 0.25)).toBe(15);
  });
});

describe("getFrameSrc", () => {
  it("zero-pads the index to three digits", () => {
    expect(getFrameSrc(1, "landscape")).toBe("/media/landscape-frames/frame-001.jpg");
    expect(getFrameSrc(42, "portrait")).toBe("/media/portrait-frames/frame-042.jpg");
  });

  it("does not truncate indices with three or more digits", () => {
    expect(getFrameSrc(100, "landscape")).toBe("/media/landscape-frames/frame-100.jpg");
    expect(getFrameSrc(1234, "portrait")).toBe("/media/portrait-frames/frame-1234.jpg");
  });

  it("uses the requested frame set in the path", () => {
    expect(getFrameSrc(0, "landscape")).toContain("landscape-frames");
    expect(getFrameSrc(0, "portrait")).toContain("portrait-frames");
  });
});

describe("slugify", () => {
  it("lowercases and hyphenates spaces", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("collapses runs of non-alphanumerics into a single hyphen", () => {
    expect(slugify("Treat-to-Trial   Funnel!!")).toBe("treat-to-trial-funnel");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("  spaced out  ")).toBe("spaced-out");
    expect(slugify("!!weird!!")).toBe("weird");
  });

  it("keeps digits", () => {
    expect(slugify("ButtonEvent v1")).toBe("buttonevent-v1");
  });

  it("returns an empty string for input with no alphanumerics", () => {
    expect(slugify("!!!")).toBe("");
  });
});

describe("formatPrice", () => {
  it("prefixes a dollar sign and drops decimals", () => {
    expect(formatPrice(42)).toBe("$42");
    expect(formatPrice(0)).toBe("$0");
  });

  it("rounds to a whole number", () => {
    expect(formatPrice(19.99)).toBe("$20");
    expect(formatPrice(19.4)).toBe("$19");
  });
});
