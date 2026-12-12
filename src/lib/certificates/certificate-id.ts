/**
 * Certificate IDs look like `SQLC-2026-7K3QX9P2`: academy prefix, issue year
 * and an 8-character random code. The alphabet leaves out 0/O and 1/I/L so an
 * ID read aloud or typed from paper is not mistaken for another one.
 */
const prefix = "SQLC";
const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const codeLength = 8;

export const sampleCertificateId = `${prefix}-SAMPLE-0001`;

const certificateIdPattern = new RegExp(`^${prefix}-\\d{4}-[${alphabet}]{${codeLength}}$`);

export function generateCertificateId(issuedOn: Date, random: (bytes: Uint8Array) => Uint8Array = (bytes) => crypto.getRandomValues(bytes)): string {
  const bytes = random(new Uint8Array(codeLength));
  const code = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  return `${prefix}-${issuedOn.getUTCFullYear()}-${code}`;
}

/** Trims, upper-cases and checks an ID typed by a visitor. Returns null when it is not a valid ID. */
export function normalizeCertificateId(input: string): string | null {
  const value = input.trim().toUpperCase();
  if (value === sampleCertificateId) return value;
  return certificateIdPattern.test(value) ? value : null;
}
