import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { familyPricingSchema } from "@/features/pricing/schemas";

const migration = readFileSync(
  join(process.cwd(), "supabase", "migrations", "202612170001_family_pricing.sql"),
  "utf8"
);

describe("family pricing database security", () => {
  it.each(["pricing_family_tiers", "pricing_family_fees"])("protects %s with RLS and content permission", (table) => {
    expect(migration).toContain(`alter table public.${table} enable row level security;`);
    expect(migration).toContain(`create policy ${table}_admin_all`);
  });

  it("keeps the save function away from signed-out visitors", () => {
    expect(migration).toContain("revoke all on function public.save_family_pricing(jsonb) from public, anon;");
    expect(migration).toContain("raise exception 'Not authorized to manage pricing'");
  });
});

describe("family pricing form", () => {
  const tier = { student_count: 2, discount_percent: 10, is_visible: true, fees: [] };

  it("accepts a discount and rejects repeated sizes, full discounts and empty numbers", () => {
    expect(familyPricingSchema.safeParse({ locale: "en", tiers: [tier] }).success).toBe(true);
    expect(familyPricingSchema.safeParse({ locale: "en", tiers: [tier, tier] }).success).toBe(false);
    expect(familyPricingSchema.safeParse({ locale: "en", tiers: [{ ...tier, discount_percent: 100 }] }).success).toBe(false);
    expect(familyPricingSchema.safeParse({ locale: "en", tiers: [{ ...tier, discount_percent: Number.NaN }] }).success).toBe(false);
  });
});
