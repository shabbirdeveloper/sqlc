import { describe, expect, it } from "vitest";

import {
  academySettingsSchema,
  issueCertificateSchema,
  scheduleClassSchema,
  zonedLocalToUtc,
} from "./schemas";

const id = "00000000-0000-4000-8000-000000000001";

describe("academic admin schemas", () => {
  it("requires an award title for achievement certificates", () => {
    const result = issueCertificateSchema.safeParse({
      locale: "en", enrollmentId: id, kind: "achievement", achievementTitle: "", issuedOn: "", recipientName: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a completion certificate without an award title", () => {
    const result = issueCertificateSchema.safeParse({
      locale: "en", enrollmentId: id, kind: "completion", achievementTitle: "", issuedOn: "", recipientName: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects insecure meeting links", () => {
    const base = { locale: "en", enrollmentId: id, startsAtLocal: "2027-01-05T17:00", timeZone: "Asia/Karachi", durationMinutes: "45", notes: "" };
    expect(scheduleClassSchema.safeParse({ ...base, meetingUrl: "http://meet.example.test" }).success).toBe(false);
    expect(scheduleClassSchema.safeParse({ ...base, meetingUrl: "https://meet.example.test/x" }).success).toBe(true);
  });

  it("normalises WhatsApp numbers and rejects bad time zones", () => {
    const ok = academySettingsSchema.safeParse({
      locale: "en", supportEmail: "Info@Example.test", whatsappE164: "+92 300-1234567", defaultTimeZone: "Asia/Karachi", signatoryName: "", signatoryTitle: "",
    });
    expect(ok.success && ok.data.whatsappE164).toBe("+923001234567");
    expect(ok.success && ok.data.supportEmail).toBe("info@example.test");
    const bad = academySettingsSchema.safeParse({
      locale: "en", supportEmail: "", whatsappE164: "", defaultTimeZone: "Mars/Base", signatoryName: "", signatoryTitle: "",
    });
    expect(bad.success).toBe(false);
  });

  it("converts a local class time to UTC, including daylight saving", () => {
    expect(zonedLocalToUtc("2027-01-05T17:00", "Asia/Karachi")?.toISOString()).toBe("2027-01-05T12:00:00.000Z");
    expect(zonedLocalToUtc("2027-07-05T17:00", "Europe/London")?.toISOString()).toBe("2027-07-05T16:00:00.000Z");
    expect(zonedLocalToUtc("2027-01-05T17:00", "Europe/London")?.toISOString()).toBe("2027-01-05T17:00:00.000Z");
    expect(zonedLocalToUtc("not-a-date", "UTC")).toBeNull();
  });
});
