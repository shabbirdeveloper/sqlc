import "server-only";

import { z } from "zod";

import type { CertificateData } from "@/components/certificates/certificate-document";
import { sampleCertificateId } from "@/lib/certificates/certificate-id";
import { siteUrl } from "@/lib/seo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { academyPublicAssetUrl } from "@/server/repositories/academics-repository";

export function certificateVerifyUrl(certificateId: string): string {
  return siteUrl(`/en/certificates/verify/${encodeURIComponent(certificateId)}`);
}

/** The design sample shown on the public certificates page. Not issued to any student. */
export function getSampleCertificate(kind: CertificateData["kind"] = "completion"): CertificateData {
  return {
    kind,
    certificateId: sampleCertificateId,
    recipientName: "Student Name",
    courseTitle: kind === "achievement" ? "Quran Memorization" : "Quran with Tajweed",
    achievementTitle: kind === "achievement" ? "Excellence in Recitation" : undefined,
    issuedOn: new Date("2026-12-12T00:00:00Z"),
    verifyUrl: certificateVerifyUrl(sampleCertificateId),
  };
}

export type CertificateLookup =
  | { status: "sample"; certificate: CertificateData }
  | { status: "issued"; certificate: CertificateData }
  | { status: "revoked"; certificate: CertificateData; revokedOn: Date | null }
  | { status: "not-found" }
  | { status: "unavailable" };

const verifiedRow = z.object({
  certificate_code: z.string(),
  kind: z.enum(["completion", "achievement"]),
  recipient_name: z.string(),
  course_title: z.string(),
  achievement_title: z.string().nullable(),
  issued_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  is_revoked: z.boolean(),
  revoked_on: z.string().nullable(),
  signatory_name: z.string().nullable(),
  signatory_title: z.string().nullable(),
  signature_path: z.string().nullable(),
});

/**
 * Looks up a certificate by its normalised ID through the public
 * `verify_certificate` database function, which returns only what is printed
 * on the certificate plus whether it was revoked.
 */
export async function findCertificate(certificateId: string): Promise<CertificateLookup> {
  if (certificateId === sampleCertificateId) {
    return { status: "sample", certificate: getSampleCertificate() };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: "unavailable" };

  const { data, error } = await supabase.rpc("verify_certificate", { p_code: certificateId });
  if (error) return { status: "unavailable" };

  const parsed = z.array(verifiedRow).safeParse(data ?? []);
  if (!parsed.success) return { status: "unavailable" };
  const row = parsed.data[0];
  if (!row) return { status: "not-found" };

  const certificate: CertificateData = {
    kind: row.kind,
    certificateId: row.certificate_code,
    recipientName: row.recipient_name,
    courseTitle: row.course_title,
    achievementTitle: row.achievement_title ?? undefined,
    issuedOn: new Date(`${row.issued_on}T00:00:00Z`),
    verifyUrl: certificateVerifyUrl(row.certificate_code),
    signatoryName: row.signatory_name ?? undefined,
    signatoryTitle: row.signatory_title ?? undefined,
    signatureSrc: academyPublicAssetUrl(row.signature_path) ?? undefined,
  };

  if (row.is_revoked) {
    return {
      status: "revoked",
      certificate,
      revokedOn: row.revoked_on ? new Date(`${row.revoked_on}T00:00:00Z`) : null,
    };
  }
  return { status: "issued", certificate };
}
