"use client";

import { useRef } from "react";
import { localePath, type Locale } from "@/lib/i18n";
import type { ServicePageContent } from "@/lib/service-pages";
import type { Service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { CaseMotion } from "./case-motion";
import { CloseSection } from "./close-section";
import { gsap, registerGsap, useGSAP } from "./gsap";
import {
  body,
  focus,
  gutter,
  itemTitle,
  label,
  sectionTitle,
  ServiceCta,
  ServiceName,
  ServicePhoto,
  ServiceQuestions,
  ServiceRelated,
  statement,
  type ServiceProject,
} from "./service-parts";
import { TransitionLink } from "./transition-link";

// Each name sits on its own brand color (app/tokens.css). `light` fields carry a dark header.
const FIELDS: Record<string, { field: string; ink: string; light: boolean }> = {
  lukatto: { field: "var(--brand-lukatto)", ink: "var(--brand-lukatto-ink)", light: false },
  autip: { field: "var(--brand-autip)", ink: "var(--brand-autip-ink)", light: true },
  lienzo: { field: "var(--brand-lienzo)", ink: "var(--foreground)", light: false },
  albora: { field: "var(--brand-albora)", ink: "var(--background)", light: true },
};

// One hundred ideas, step by step: a single idea, all of them, the few that hold, the one that stays.
const GRID = 10;
const FINALISTS = [12, 27, 35, 41, 58, 63, 76, 89];
const CHOSEN = 58;
const STAGES = [
  { on: (index: number) => index === CHOSEN, rest: false },
  { on: () => true, rest: false },
  { on: (index: number) => FINALISTS.includes(index), rest: true },
  { on: (index: number) => index === CHOSEN, rest: true },
] as const;

export function ServiceNamingView({
  page,
  names,
  services,
  locale,
}: {
  page: ServicePageContent;
  names: readonly ServiceProject[];
  services: readonly Service[];
  locale: Locale;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const root = rootRef.current;
      if (!root) {
        return;
      }
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        for (const name of q("[data-name]")) {
          gsap.fromTo(
            name,
            { xPercent: 14 },
            { xPercent: 0, ease: "none", scrollTrigger: { trigger: name, start: "top bottom", end: "top 25%", scrub: 0.4 } },
          );
        }
        for (const stage of q("[data-stage]")) {
          gsap.from(stage.querySelectorAll("[data-dot]"), {
            scale: 0,
            transformOrigin: "50% 50%",
            duration: 0.5,
            ease: "power3.out",
            stagger: { amount: 0.6, from: "center", grid: [GRID, GRID] },
            scrollTrigger: { trigger: stage, start: "top 82%", once: true },
          });
        }
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <>
      <div ref={rootRef} data-edge-source="" className="relative z-[var(--z-raised)] bg-background pb-24 md:pb-40">
        <CaseMotion>
          <article>
            <header className={cn(gutter, "flex min-h-[88svh] flex-col justify-end gap-10 pt-[7.5rem] pb-6 md:min-h-[100svh] md:pb-8")}>
              <div className="grid gap-6 md:grid-cols-12 md:gap-5">
                <div className="grid gap-7 md:col-span-5 md:col-start-8">
                  {page.intro.map((paragraph) => (
                    <p key={paragraph} className="max-w-[40ch] text-[clamp(1.25rem,1.7vw,2.25rem)] font-light leading-[1.2] tracking-[-0.035em]">
                      {paragraph}
                    </p>
                  ))}
                  <ServiceCta trailY="bottom" />
                </div>
              </div>
              <h1 className="-ml-[0.06em] overflow-hidden pb-[0.18em] text-[29vw] font-light leading-[0.86] tracking-[-0.07em]">
                <span data-case-word="" className="block">
                  {page.h1}
                </span>
              </h1>
            </header>

            <section aria-labelledby="service-work">
              <h2 id="service-work" className={cn(gutter, label, "pb-5")}>
                {page.work?.title}
              </h2>
              <ul>
                {names.map((item) => {
                  const tone = FIELDS[item.slug] ?? { field: "var(--surface-muted)", ink: "var(--foreground)", light: false };
                  return (
                    <li
                      key={item.slug}
                      data-coordinate-project=""
                      data-nav-surface={tone.light ? "paper" : "dark"}
                      className={cn(gutter, "service-name relative flex flex-col justify-between gap-12 overflow-hidden pt-20 pb-6 md:pt-24 md:pb-12")}
                      style={{ background: tone.field, color: tone.ink }}
                    >
                      <h3 data-name="" className="-ml-[0.05em] whitespace-nowrap text-[25vw] font-light leading-[0.9] tracking-[-0.07em]">
                        <TransitionLink href={localePath(locale, `/work/${item.slug}/`)} className={cn("after:absolute after:inset-0", focus)}>
                          {item.name}
                        </TransitionLink>
                      </h3>
                      <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-5">
                        <p className="max-w-[30ch] text-[clamp(1.375rem,2.1vw,2.75rem)] font-light leading-[1.14] tracking-[-0.04em] md:col-span-6">
                          {item.body}
                        </p>
                        <div className="service-name-photo aspect-[4/3] overflow-hidden md:col-span-5 md:col-start-8">
                          <ServicePhoto photo={item.photo} sizes="(min-width: 768px) 40vw, 100vw" />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="service-about" data-nav-surface="dark" className={cn(gutter, "grid gap-8 bg-background py-24 md:grid-cols-12 md:gap-x-5 md:gap-y-14 md:py-40")}>
              <h2 id="service-about" className={cn(label, "md:col-span-3")}>
                {page.about.title}
              </h2>
              <p data-case-reveal="" className={cn(statement, "md:col-span-9")}>
                {page.about.paragraphs[0]}
              </p>
              {page.about.paragraphs.slice(1).map((paragraph) => (
                <p key={paragraph} data-case-reveal="" className={cn(body, "max-w-[52ch] text-copy md:col-span-5 md:col-start-8")}>
                  {paragraph}
                </p>
              ))}
            </section>

            {page.steps ? (
              <section aria-labelledby="service-steps" className={gutter}>
                <h2 id="service-steps" data-case-reveal="" className={cn(sectionTitle, "max-w-[16ch]")}>
                  {page.steps.title}
                </h2>
                <ol className="mt-12 grid gap-14 md:mt-20 md:grid-cols-4 md:gap-10">
                  {page.steps.items.map((step, index) => (
                    <li key={step.title} className="grid grid-cols-[34%_1fr] items-center gap-5 md:block">
                      <Ideas stage={STAGES[index] ?? STAGES[0]} />
                      <div>
                        <h3 className="md:mt-7 text-[clamp(1.75rem,2.5vw,3.5rem)] font-light leading-none tracking-[-0.05em]">{step.title}</h3>
                        <p className={cn(body, "mt-4 max-w-[34ch] text-copy")}>{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            <section
              aria-labelledby="service-criteria"
              data-nav-surface="paper"
              className={cn("theme-paper mt-24 grid gap-8 py-20 md:mt-40 md:grid-cols-12 md:gap-5 md:py-32", gutter)}
            >
              <h2 id="service-criteria" className={cn(label, "md:col-span-3")}>
                {page.about.listTitle}
              </h2>
              <ul className="md:col-span-9">
                {page.about.list?.map((item) => (
                  <li
                    key={item}
                    className="border-t border-foreground/25 py-4 text-[clamp(1.75rem,3.5vw,5rem)] font-light leading-[1.04] tracking-[-0.05em] text-balance md:py-6"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="service-scope" data-nav-surface="dark" className={cn(gutter, "bg-background pt-24 md:pt-40")}>
              <h2 id="service-scope" data-case-reveal="" className={cn(sectionTitle, "max-w-[16ch]")}>
                {page.services.title}
              </h2>
              <ul className="mt-12 grid gap-10 md:mt-20 md:grid-cols-4 md:gap-10">
                {services.map((service) => (
                  <li key={service.slug} data-case-reveal="" className="border-t border-foreground pt-5">
                    <h3 className={itemTitle}><ServiceName service={service} /></h3>
                    <p className={cn(body, "mt-4 text-copy")}>{page.services.notes[service.slug] ?? service.description}</p>
                  </li>
                ))}
              </ul>
            </section>

            <ServiceQuestions questions={page.questions} />
            <ServiceRelated page={page} locale={locale} />
          </article>
        </CaseMotion>
      </div>
      <CloseSection />
    </>
  );
}

// The step beside it says the same in words, so the drawing is hidden from assistive tech.
function Ideas({ stage }: { stage: (typeof STAGES)[number] }) {
  return (
    <svg data-stage="" viewBox="0 0 100 100" aria-hidden="true" className="h-auto w-full overflow-visible">
      {Array.from({ length: GRID * GRID }, (_, index) => {
        const on = stage.on(index);
        if (!on && !stage.rest) {
          return null;
        }
        return (
          <circle
            key={index}
            data-dot=""
            cx={(index % GRID) * 10 + 5}
            cy={Math.floor(index / GRID) * 10 + 5}
            r={on ? 3.6 : 0.8}
            fill={index === CHOSEN ? "var(--trail-amber)" : "var(--foreground)"}
          />
        );
      })}
    </svg>
  );
}
