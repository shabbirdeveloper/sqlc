import Image from "next/image";
import { Cinzel, Pinyon_Script } from "next/font/google";
import QRCode from "qrcode";

import { brandLogoSrc } from "@/components/brand/academy-brand";
import { CertificateSeal } from "@/components/certificates/certificate-seal";
import { cn } from "@/lib/utils";

const cinzel = Cinzel({ subsets: ["latin"], display: "swap", weight: ["500", "600", "700"] });
const pinyon = Pinyon_Script({ subsets: ["latin"], display: "swap", weight: "400" });

export type CertificateKind = "completion" | "achievement";

export type CertificateData = {
  kind: CertificateKind;
  certificateId: string;
  recipientName: string;
  courseTitle: string;
  /** Achievement awards only, e.g. "Excellence in Tajweed". */
  achievementTitle?: string;
  issuedOn: Date;
  verifyUrl: string;
  signatoryName?: string;
  signatoryTitle?: string;
  /** Path or URL of the signatory's signature image, uploaded by an admin. */
  signatureSrc?: string;
};

const goldRule = "bg-gradient-to-r from-transparent via-[#c9a14a] to-transparent";

function Corner({ className }: { className: string }) {
  // Gold corner ornament: a quarter frame with an eight-pointed star.
  return (
    <svg viewBox="0 0 80 80" className={cn("absolute size-[7.5cqw] text-[#c9a14a]", className)} aria-hidden="true">
      <path d="M4 76V20Q4 4 20 4h56" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 76V26q0-14 14-14h50" fill="none" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
      <g transform="translate(24 24)" fill="currentColor">
        <rect x="-6" y="-6" width="12" height="12" />
        <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" />
      </g>
      <circle cx="24" cy="24" r="2.6" fill="#053f49" />
    </svg>
  );
}

/**
 * A4 landscape certificate. Every size is in `cqw` (a share of the
 * certificate's own width), so the same markup works as a small preview,
 * full screen, and a 297 × 210 mm printed or saved PDF page.
 */
export async function CertificateDocument({
  data,
  sample = false,
  className,
}: {
  data: CertificateData;
  sample?: boolean;
  className?: string;
}) {
  const qrSvg = await QRCode.toString(data.verifyUrl, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#053f49", light: "#00000000" },
  });
  const issued = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(data.issuedOn);
  const isAward = data.kind === "achievement";

  return (
    <div className={cn("@container w-full", className)}>
      <article
        dir="ltr"
        lang="en"
        data-certificate
        className="relative isolate aspect-[297/210] w-full overflow-hidden bg-[#fbf7ec] font-sans text-[#1d2b2a] [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
      >
        {/* Paper: faint geometric pattern and a warm vignette. */}
        <div
          className="absolute inset-0 -z-10 bg-[url('/images/islamic-card-pattern.webp')] bg-[length:38cqw_auto] opacity-[0.07]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgb(201_161_74_/_0.16)_100%)]"
          aria-hidden="true"
        />

        {/* Frame: deep teal band, then a double gold rule. */}
        <div className="absolute inset-[1.6cqw] border-[0.9cqw] border-[#053f49]" aria-hidden="true" />
        <div className="absolute inset-[3.1cqw] border-[0.18cqw] border-[#c9a14a]" aria-hidden="true" />
        <div className="absolute inset-[3.6cqw] border-[0.07cqw] border-[#c9a14a]/70" aria-hidden="true" />
        <Corner className="top-[2.6cqw] left-[2.6cqw]" />
        <Corner className="top-[2.6cqw] right-[2.6cqw] rotate-90" />
        <Corner className="right-[2.6cqw] bottom-[2.6cqw] rotate-180" />
        <Corner className="bottom-[2.6cqw] left-[2.6cqw] -rotate-90" />

        {sample ? (
          <div
            className={cn(
              cinzel.className,
              "pointer-events-none absolute inset-0 z-20 flex items-center justify-center text-[13cqw] font-bold tracking-[0.2em] text-[#053f49]/[0.06] select-none"
            )}
            aria-hidden="true"
          >
            <span className="-rotate-[18deg]">SAMPLE</span>
          </div>
        ) : null}

        <div className="absolute inset-[5cqw] flex flex-col items-center text-center">
          {/* Academy mark */}
          <div className="flex flex-col items-center gap-[0.8cqw]">
            <span className="relative block size-[6.4cqw]">
              <Image src={brandLogoSrc} alt="" fill unoptimized sizes="96px" className="object-contain" />
            </span>
            <p className="text-[1.05cqw] font-bold tracking-[0.42em] text-[#053f49]">SHIA QURAN LEARNING CENTER</p>
          </div>

          {/* Title */}
          <h1 className={cn(cinzel.className, "mt-[2.2cqw] text-[5.4cqw] leading-none font-semibold tracking-[0.06em] text-[#053f49]")}>
            Certificate
          </h1>
          <div className="mt-[1cqw] flex items-center gap-[1.4cqw]">
            <span className={cn("h-[0.12cqw] w-[9cqw]", goldRule)} aria-hidden="true" />
            <p className={cn(cinzel.className, "text-[1.55cqw] font-semibold tracking-[0.32em] text-[#a8812f]")}>
              {isAward ? "OF ACHIEVEMENT" : "OF COMPLETION"}
            </p>
            <span className={cn("h-[0.12cqw] w-[9cqw]", goldRule)} aria-hidden="true" />
          </div>

          {/* Recipient */}
          <p className="mt-[2.4cqw] text-[1.25cqw] tracking-[0.18em] text-[#1d2b2a]/70 uppercase">
            This certificate is proudly presented to
          </p>
          <p className={cn(pinyon.className, "mt-[0.6cqw] max-w-[78cqw] truncate px-[2cqw] text-[6.2cqw] leading-[1.25] text-[#0c3b33]")}>
            {data.recipientName}
          </p>
          <span className={cn("h-[0.12cqw] w-[44cqw]", goldRule)} aria-hidden="true" />

          {/* Reason */}
          <p className="mt-[1.8cqw] max-w-[66cqw] text-[1.35cqw] leading-[1.7] text-[#1d2b2a]/80">
            {isAward ? (
              <>
                in recognition of <strong className="font-semibold text-[#053f49]">{data.achievementTitle}</strong> during the course{" "}
                <strong className="font-semibold text-[#053f49]">{data.courseTitle}</strong>, with dedication and distinction.
              </>
            ) : (
              <>
                for successfully completing the course <strong className="font-semibold text-[#053f49]">{data.courseTitle}</strong> with
                commitment and consistent effort in live one-to-one lessons.
              </>
            )}
          </p>

          {/* Signature, seal and verification */}
          <div className="mt-auto grid w-full grid-cols-[1fr_auto_1fr] items-end gap-[3cqw] px-[3cqw]">
            <div className="flex flex-col items-center">
              <div className="relative flex h-[4.6cqw] w-[20cqw] items-end justify-center">
                {data.signatureSrc ? (
                  <Image src={data.signatureSrc} alt="" fill unoptimized sizes="320px" className="object-contain object-bottom" />
                ) : null}
              </div>
              <span className="h-[0.1cqw] w-[20cqw] bg-[#1d2b2a]/45" aria-hidden="true" />
              <p className="mt-[0.7cqw] text-[1.1cqw] font-semibold text-[#053f49]">{data.signatoryName ?? "Authorised Signatory"}</p>
              <p className="text-[0.95cqw] text-[#1d2b2a]/65">{data.signatoryTitle ?? "Shia Quran Learning Center"}</p>
              <p className="mt-[1.1cqw] text-[0.9cqw] tracking-[0.12em] text-[#1d2b2a]/60 uppercase">
                Issued <span className="font-semibold text-[#1d2b2a]/80">{issued}</span>
              </p>
            </div>

            <CertificateSeal className="size-[13.5cqw] -rotate-[8deg] drop-shadow-[0_0.4cqw_0.6cqw_rgb(125_90_23_/_0.35)]" />

            <div className="flex flex-col items-center">
              <div
                className="size-[8cqw] rounded-[0.6cqw] bg-white/70 p-[0.6cqw] ring-[0.08cqw] ring-[#c9a14a]/70 [&_svg]:size-full"
                // QR markup is generated on the server by the qrcode library from our own verification URL.
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
              <p className="mt-[0.8cqw] text-[0.85cqw] tracking-[0.18em] text-[#1d2b2a]/60 uppercase">Scan to verify</p>
              <p className="mt-[0.2cqw] font-mono text-[1.05cqw] font-semibold tracking-[0.08em] text-[#053f49]">{data.certificateId}</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
