import { SearchIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Plain GET form so verification works even before JavaScript loads. */
export function CertificateVerifyForm({
  locale,
  label,
  placeholder,
  button,
  defaultValue,
  inverse = false,
}: {
  locale: string;
  label: string;
  placeholder: string;
  button: string;
  defaultValue?: string;
  inverse?: boolean;
}) {
  return (
    <form action={`/${locale}/certificates/verify`} method="get" className="w-full max-w-xl">
      <label htmlFor="certificate-id" className={cn("text-sm font-semibold", inverse ? "text-sidebar-foreground/80" : "text-foreground/80")}>
        {label}
      </label>
      <div
        className={cn(
          "mt-2 flex items-center gap-2 rounded-full p-1.5 ps-5 ring-1 transition-shadow focus-within:ring-2",
          inverse
            ? "bg-white/10 ring-white/20 focus-within:ring-gold/70"
            : "bg-card ring-border focus-within:ring-primary/50"
        )}
      >
        <SearchIcon className={cn("size-4 shrink-0", inverse ? "text-sidebar-foreground/60" : "text-muted-foreground")} aria-hidden="true" />
        <input
          id="certificate-id"
          name="id"
          dir="ltr"
          required
          maxLength={32}
          autoComplete="off"
          spellCheck={false}
          defaultValue={defaultValue}
          placeholder={placeholder}
          className={cn(
            "min-w-0 flex-1 bg-transparent py-2 font-mono text-sm tracking-wider uppercase outline-none placeholder:normal-case placeholder:tracking-wider",
            inverse ? "text-sidebar-foreground placeholder:text-sidebar-foreground/40" : "text-foreground placeholder:text-muted-foreground/70"
          )}
        />
        <button
          type="submit"
          className="h-10 shrink-0 rounded-full bg-gold px-5 text-sm font-semibold text-sidebar transition-colors hover:bg-gold/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {button}
        </button>
      </div>
    </form>
  );
}
