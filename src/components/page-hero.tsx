import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return (
    <section className="texture-paper border-b border-border/70 bg-secondary/45">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16 lg:px-10">
        <div className="max-w-3xl animate-fade-up">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold text-terracotta">
            <span className="h-px w-8 bg-terracotta" />{eyebrow}
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight text-primary sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">{description}</p>
          {children ? <div className="mt-7">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
