"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SaveIcon } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { defaultFamilyTiers, familyFee, type FamilyTier } from "@/content/family-package";
import { saveFamilyPricingAction, type PricingActionState } from "@/features/pricing/actions";
import type { Locale } from "@/i18n/config";
import type { PricingData } from "@/server/repositories/pricing-repository";

type TierDraft = {
  student_count: number;
  discount: string;
  is_visible: boolean;
  /** Exact fees as typed, keyed by package and currency. Blank means automatic. */
  fees: Record<string, string>;
};

const initialActionState: PricingActionState = {};
const feeKey = (packageId: string, currencyCode: string) => `${packageId}|${currencyCode}`;

function toDraft(tier: FamilyTier): TierDraft {
  return {
    student_count: tier.student_count,
    discount: String(tier.discount_percent),
    is_visible: tier.is_visible,
    fees: Object.fromEntries(tier.fees.map((fee) => [feeKey(fee.package_id, fee.currency_code), String(fee.amount)])),
  };
}

function toPayload(draft: TierDraft) {
  return {
    student_count: draft.student_count,
    discount_percent: Number(draft.discount),
    is_visible: draft.is_visible,
    fees: Object.entries(draft.fees)
      .filter(([, amount]) => amount.trim() !== "")
      .map(([key, amount]) => {
        const [package_id, currency_code] = key.split("|");
        return { package_id, currency_code, amount: Number(amount) };
      }),
  };
}

export function FamilyPricingTab({ locale, data }: { locale: Locale; data: PricingData }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<TierDraft[]>(() =>
    defaultFamilyTiers.map((tier) => toDraft(data.familyTiers.find((item) => item.student_count === tier.student_count) ?? tier))
  );
  const [state, action, pending] = useActionState(saveFamilyPricingAction, initialActionState);

  useEffect(() => {
    if (state.success) router.refresh();
  }, [router, state]);

  const packages = data.packages.filter((item) => item.is_active && !item.deleted_at);
  const currencies = data.currencies.filter((item) => item.is_active);

  function update(students: number, next: Partial<TierDraft>) {
    setDrafts((current) => current.map((draft) => (draft.student_count === students ? { ...draft, ...next } : draft)));
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="payload" value={JSON.stringify({ locale, tiers: drafts.map(toPayload) })} />

      {!data.familyPricingReady ? (
        <Alert>
          <AlertDescription>
            Saving is off until the database is ready. Run <code>202612170001_family_pricing.sql</code> in Supabase, then reload this page.
          </AlertDescription>
        </Alert>
      ) : null}

      <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
        The family fee is the package fee times the number of students, less the discount. To charge an exact amount, type it in the table.
        Leave a box empty to use the automatic fee shown in grey.
      </p>

      <div className="grid gap-5 2xl:grid-cols-2">
        {drafts.map((draft) => {
          const students = draft.student_count;
          return (
            <Card key={students}>
              <CardHeader>
                <CardTitle>{students} students</CardTitle>
                <CardDescription>Total monthly fee for the whole family.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-wrap items-end gap-5">
                  <Field className="w-36">
                    <FieldLabel htmlFor={`family-discount-${students}`}>Discount (%)</FieldLabel>
                    <Input
                      id={`family-discount-${students}`}
                      type="number"
                      min={0}
                      max={99.99}
                      step="0.01"
                      required
                      value={draft.discount}
                      onChange={(event) => update(students, { discount: event.target.value })}
                    />
                  </Field>
                  <Field orientation="horizontal" className="w-auto pb-2">
                    <Checkbox
                      id={`family-visible-${students}`}
                      checked={draft.is_visible}
                      onCheckedChange={(checked) => update(students, { is_visible: checked === true })}
                    />
                    <FieldLabel htmlFor={`family-visible-${students}`}>Show on pricing page</FieldLabel>
                  </Field>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Classes per student</TableHead>
                      {currencies.map((currency) => (
                        <TableHead key={currency.code}>{currency.code}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {packages.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.classes_per_month}/month</TableCell>
                        {currencies.map((currency) => {
                          const price = item.prices.find((entry) => entry.currency_code === currency.code && entry.is_active);
                          const key = feeKey(item.id, currency.code);
                          return (
                            <TableCell key={currency.code}>
                              {price ? (
                                <Input
                                  type="number"
                                  min={0.01}
                                  max={1000000}
                                  step="0.01"
                                  className="w-24"
                                  aria-label={`${students} students, ${item.classes_per_month} classes each, ${currency.code}`}
                                  placeholder={familyFee(price.amount, students, Number(draft.discount) || 0).toFixed(2)}
                                  value={draft.fees[key] ?? ""}
                                  onChange={(event) => update(students, { fees: { ...draft.fees, [key]: event.target.value } })}
                                />
                              ) : (
                                <span className="text-muted-foreground">Not offered</span>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {state.error ? <Alert variant="destructive"><AlertDescription>{state.error}</AlertDescription></Alert> : null}
      {state.success ? <Alert><AlertDescription>Family fees saved. The pricing page is updated.</AlertDescription></Alert> : null}
      <Button type="submit" className="w-fit" disabled={pending || !data.familyPricingReady}>
        {pending ? <Spinner data-icon="inline-start" /> : <SaveIcon />}
        {pending ? "Saving…" : "Save family fees"}
      </Button>
    </form>
  );
}
