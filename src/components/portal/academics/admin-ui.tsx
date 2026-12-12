import type { ReactNode } from "react";
import { DatabaseIcon, type LucideIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import type { AcademicActionState } from "@/features/academics/actions";

/** Page heading shared by the academic admin pages. */
export function AdminPageHeader({
  icon: Icon,
  title,
  description,
  actions,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** Shown when the academic RPCs are missing, i.e. migrations were not applied. */
export function MigrationNotice() {
  return (
    <Alert>
      <DatabaseIcon />
      <AlertTitle>Database update needed</AlertTitle>
      <AlertDescription>
        This module needs the academic migrations (files starting with 202612120001 to 202612120005 in
        supabase/migrations). Apply them in the Supabase SQL editor, in order, then reload this page.
      </AlertDescription>
    </Alert>
  );
}

export function ActionFeedback({ state, className }: { state: AcademicActionState; className?: string }) {
  if (state.success && state.message) {
    return (
      <p role="status" className={cn("rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary", className)}>
        {state.message}
      </p>
    );
  }
  if (state.error) {
    return (
      <p role="alert" className={cn("rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive", className)}>
        {state.error}
      </p>
    );
  }
  return null;
}

/** A native select styled like the shadcn Input, so it works inside plain forms. */
export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive md:text-sm dark:bg-input/30",
        className
      )}
      {...props}
    />
  );
}

const toneClasses = {
  green: "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300",
  teal: "bg-primary/10 text-primary ring-primary/20",
  amber: "bg-amber-500/10 text-amber-700 ring-amber-600/20 dark:text-amber-300",
  red: "bg-destructive/10 text-destructive ring-destructive/20",
  gray: "bg-muted text-muted-foreground ring-border",
} as const;

export type Tone = keyof typeof toneClasses;

export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset", toneClasses[tone])}>
      {children}
    </span>
  );
}

export function StatCard({ label, value, icon: Icon }: { label: string; value: number | string; icon: LucideIcon }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
      <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function formatDate(locale: string, value: string | null, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  if (!value) return "—";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, { timeZone: /^\d{4}-\d{2}-\d{2}$/.test(value) ? "UTC" : undefined, ...options }).format(date);
}
