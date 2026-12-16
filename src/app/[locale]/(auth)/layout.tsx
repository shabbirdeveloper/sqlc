import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="main-content"
      // Teal backdrop like the public heroes; inside, buttons and links use the same teal instead of green.
      className="public-page-hero-pattern flex min-h-svh items-center justify-center px-4 py-12 text-sidebar-foreground [--primary:var(--sidebar)] [&_[data-slot=card]]:shadow-[0_40px_80px_-40px_rgb(0_0_0_/_70%)] [&_[data-slot=input]]:bg-background"
    >
      {children}
    </main>
  );
}
