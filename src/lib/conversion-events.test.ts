import { afterEach, describe, expect, it, vi } from "vitest";

import { conversionForLink, trackConversion } from "./conversion-events";

function link(dataset: Record<string, string>, hostname = "www.example.com", protocol = "https:") {
  return { dataset, hostname, protocol };
}

describe("conversion events", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("names the country on WhatsApp clicks from a country page", () => {
    expect(conversionForLink(link({ country: "uk" }, "wa.me"))).toEqual({ event: "whatsapp_click", country: "uk" });
    expect(conversionForLink(link({}, "wa.me"))).toEqual({ event: "whatsapp_click", country: undefined });
  });

  it("counts country trial buttons and phone links, and ignores other links", () => {
    expect(conversionForLink(link({ conversion: "country_trial_click", country: "usa" }))).toEqual({ event: "country_trial_click", country: "usa" });
    expect(conversionForLink(link({}, "", "tel:"))?.event).toBe("phone_click");
    expect(conversionForLink(link({}))).toBeNull();
    expect(conversionForLink(link({ conversion: "unknown" }))).toBeNull();
  });

  it("sends nothing before analytics is accepted", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", {});
    trackConversion("contact_submitted");
    vi.stubGlobal("window", { gtag });
    trackConversion("free_trial_submitted", "canada");
    expect(gtag).toHaveBeenCalledExactlyOnceWith("event", "free_trial_submitted", { country_page: "canada" });
  });
});
