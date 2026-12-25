import { describe, expect, it } from "vitest";

import { parseMeasurementId } from "./analytics-consent";

describe("Google Analytics measurement ID", () => {
  it("accepts a GA4 ID and rejects anything else", () => {
    expect(parseMeasurementId(" G-ABC123XYZ9 ")).toBe("G-ABC123XYZ9");
    expect(parseMeasurementId(undefined)).toBeNull();
    expect(parseMeasurementId("UA-12345-1")).toBeNull();
    expect(parseMeasurementId("G-1');alert(1)//")).toBeNull();
  });
});
