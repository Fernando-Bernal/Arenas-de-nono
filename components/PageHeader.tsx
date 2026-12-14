import type { ReactNode } from "react";

// Banner con sol y olas. La ola inferior usa el color de fondo de la página (paper) para fundirse con ella.
export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header
      className="relative mb-6 overflow-hidden rounded-3xl px-5 pb-16 pt-7 text-white sm:mb-8 sm:rounded-[2rem] sm:px-8 sm:pb-20 sm:pt-9 shadow-xl shadow-ocean-deep/20"
      style={{ background: "linear-gradient(120deg, #073b46 0%, #0f6b7a 55%, #5fb8bb 100%)" }}
    >
      <div className="pointer-events-none absolute -right-16 -top-24 size-56 sm:-right-12 sm:-top-20 sm:size-72 rounded-full bg-[radial-gradient(circle,#f8e2ad_0%,#f8e2ad99_35%,transparent_70%)]" />
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full"
        viewBox="0 0 1200 60"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0 28C150 58 300 0 450 24S750 58 900 24 1100 4 1200 28V60H0Z" fill="#fbf8f1" fillOpacity=".35" />
        <path d="M0 42C200 14 350 58 600 40S950 14 1200 42V60H0Z" fill="#fbf8f1" />
      </svg>

      <div className="relative flex flex-wrap items-end gap-x-4 gap-y-3">
        <div>
          {eyebrow && <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-white/70">{eyebrow}</p>}
          <h1 className="font-display text-3xl font-medium tracking-tight sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-2 text-white/80">{subtitle}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-3 sm:ml-auto">{children}</div>}
      </div>
    </header>
  );
}
