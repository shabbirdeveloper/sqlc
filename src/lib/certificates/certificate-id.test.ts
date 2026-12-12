import { describe, expect, it } from "vitest";

import { generateCertificateId, normalizeCertificateId, sampleCertificateId } from "./certificate-id";

describe("certificate IDs", () => {
  it("builds the prefix, issue year and an 8-character code", () => {
    const id = generateCertificateId(new Date("2026-12-12T00:00:00Z"), (bytes) => bytes.fill(0));
    expect(id).toBe("SQLC-2026-22222222");
  });

  it("produces IDs that pass validation", () => {
    for (let i = 0; i < 50; i += 1) {
      const id = generateCertificateId(new Date("2027-01-01T00:00:00Z"));
      expect(normalizeCertificateId(id)).toBe(id);
    }
  });

  it("accepts lower-case input with spaces around it", () => {
    expect(normalizeCertificateId("  sqlc-2026-7k3qx9p2 ")).toBe("SQLC-2026-7K3QX9P2");
  });

  it("rejects look-alike characters, wrong lengths and other text", () => {
    expect(normalizeCertificateId("SQLC-2026-7K3QX9P0")).toBeNull();
    expect(normalizeCertificateId("SQLC-2026-7K3QX9")).toBeNull();
    expect(normalizeCertificateId("ABC-2026-7K3QX9P2")).toBeNull();
    expect(normalizeCertificateId("<script>")).toBeNull();
  });

  it("recognises the sample ID", () => {
    expect(normalizeCertificateId(sampleCertificateId.toLowerCase())).toBe(sampleCertificateId);
  });
});
