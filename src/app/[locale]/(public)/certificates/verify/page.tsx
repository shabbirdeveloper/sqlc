import { notFound, redirect } from "next/navigation";

import { isLocale } from "@/i18n/config";

/** Target of the verification form: sends the visitor to the ID's own page. */
export default async function VerifyRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { id } = await searchParams;
  const value = (Array.isArray(id) ? id[0] : id)?.trim().slice(0, 64) ?? "";

  if (!value) redirect(`/${locale}/certificates#verify`);
  redirect(`/${locale}/certificates/verify/${encodeURIComponent(value)}`);
}
