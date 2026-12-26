"use client";

import { useRef } from "react";
import type { CaseImage } from "@/lib/case-study";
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

/** A piece of the brand. Without a photo it is the color palette. */
type Piece = { label: string; photo?: CaseImage };

const SWATCHES = [
  "var(--brand-lukatto)",
  "var(--brand-lukatto-ink)",
  "var(--brand-lukatto-orange)",
  "var(--brand-lukatto-mango)",
  "var(--brand-lukatto-lime)",
  "var(--brand-lukatto-leaf)",
] as const;

export function ServiceIdentityView({
  page,
  hero,
  assembly,
  projects,
  services,
  locale,
}: {
  page: ServicePageContent;
  hero?: CaseImage;
  assembly: { title: string; body: string; caseSlug: string; caseLabel: string; pieces: readonly Piece[] };
  projects: readonly ServiceProject[];
  services: readonly Service[];
  locale: Locale;
}) {
  return (
    <>
      <div data-edge-source="" className="relative z-[var(--z-raised)] bg-background pb-24 md:pb-40">
        <CaseMotion>
          <article>
            <header className="flex min-h-[100svh] flex-col">
              <div className={cn(gutter, "grid flex-none gap-8 pt-[7.5rem] pb-10 md:grid-cols-12 md:items-end md:gap-5 md:pb-12")}>
                <h1 className="max-w-[12ch] text-[clamp(3rem,7.4vw,13rem)] font-light leading-[0.9] tracking-[-0.06em] text-balance md:col-span-8">
                  {page.h1}
                </h1>
                <div className="grid gap-6 md:col-span-4">
                  {page.intro.map((paragraph) => (
                    <p key={paragraph} className={cn(body, "max-w-[42ch]")}>
                      {paragraph}
                    </p>
                  ))}
                  <ServiceCta trailY="bottom" />
                </div>
              </div>
              {hero ? (
                <div data-case-hero="" className="relative min-h-[38svh] flex-1 overflow-hidden">
                  <ServicePhoto photo={hero} sizes="100vw" priority className="absolute inset-0" />
                </div>
              ) : null}
            </header>

            <section aria-labelledby="service-about" className={cn(gutter, "grid gap-8 py-24 md:grid-cols-12 md:gap-x-5 md:gap-y-14 md:py-40")}>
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

            <Assembly {...assembly} locale={locale} />

            <section aria-labelledby="service-scope" data-nav-surface="dark" className={cn(gutter, "bg-background pt-24 md:pt-40")}>
              <h2 id="service-scope" data-case-reveal="" className={cn(sectionTitle, "max-w-[16ch]")}>
                {page.services.title}
              </h2>
              <ul className="mt-10 md:mt-16">
                {services.map((service) => (
                  <li
                    key={service.slug}
                    data-case-reveal=""
                    className="grid gap-4 border-t border-foreground/25 py-7 md:grid-cols-12 md:items-baseline md:gap-5 md:py-10"
                  >
                    <h3 className="text-[clamp(2.25rem,4vw,6rem)] font-light leading-[0.98] tracking-[-0.055em] md:col-span-7"><ServiceName service={service} /></h3>
                    <div className="md:col-span-5">
                      <p className={cn(body, "max-w-[46ch]")}>{page.services.notes[service.slug] ?? service.description}</p>
                      <p className="mt-3 text-[clamp(0.875rem,0.9vw,1.25rem)] font-normal leading-relaxed">
                        {service.deliverables.map((item) => item.name).join(" / ")}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="service-work" className="pt-24 md:pt-40">
              <div className={cn(gutter, "grid gap-6 pb-10 md:grid-cols-12 md:items-end md:gap-5 md:pb-16")}>
                <h2 id="service-work" data-case-reveal="" className={cn(sectionTitle, "md:col-span-7")}>
                  {page.work?.title}
                </h2>
                <p data-case-reveal="" className={cn(body, "max-w-[42ch] text-copy md:col-span-4 md:col-start-9")}>
                  {page.work?.intro}
                </p>
              </div>
              <ul className="grid md:grid-cols-2">
                {projects.map((project) => (
                  <li key={project.slug} data-coordinate-project="" className="relative">
                    {/* Some project photos are cut out, so the frame carries a light field behind them. */}
                    <div data-case-frame="" className="aspect-[5/4] overflow-hidden bg-foreground">
                      <ServicePhoto photo={project.photo} sizes="(min-width: 768px) 50vw, 100vw" />
                    </div>
                    <div className="px-5 pt-5 pb-10 md:px-12 md:pb-0">
                      <h3 className="text-[clamp(1.75rem,2.5vw,3.5rem)] font-light leading-none tracking-[-0.05em]">
                        <TransitionLink href={localePath(locale, `/work/${project.slug}/`)} className={cn("after:absolute after:inset-0", focus)}>
                          {project.name}
                        </TransitionLink>
                      </h3>
                      <p className={cn(body, "mt-3 max-w-[40ch] text-copy")}>{project.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {page.steps ? (
              <section aria-labelledby="service-steps" className={cn(gutter, "pt-24 md:pt-40")}>
                <h2 id="service-steps" className={label}>
                  {page.steps.title}
                </h2>
                <ol className="mt-8 grid gap-x-10 gap-y-12 md:mt-12 md:grid-cols-2 md:gap-y-20">
                  {page.steps.items.map((step) => (
                    <li key={step.title} data-case-reveal="">
                      <h3 className="text-[clamp(3rem,7.4vw,12rem)] font-light leading-[0.92] tracking-[-0.065em]">{step.title}</h3>
                      <p className={cn(body, "mt-4 max-w-[40ch] text-copy")}>{step.body}</p>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            <ServiceQuestions questions={page.questions} />
            <ServiceRelated page={page} locale={locale} />
          </article>
        </CaseMotion>
      </div>
      <CloseSection />
    </>
  );
}

// One brand, built piece by piece. On desktop the wall stays on screen while each piece slides into place;
// on phones and with reduced motion it is a plain grid.
function Assembly({
  title,
  body: text,
  caseSlug,
  caseLabel,
  pieces,
  locale,
}: {
  title: string;
  body: string;
  caseSlug: string;
  caseLabel: string;
  pieces: readonly Piece[];
  locale: Locale;
}) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const root = rootRef.current;
      if (!root) {
        return;
      }
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top 40%", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true },
        });
        const names = q("[data-piece-name]");
        q("[data-piece]").forEach((piece, index) => {
          timeline.from(piece, { y: () => window.innerHeight * 1.05, duration: 1, ease: "power2.out" }, index * 0.75);
          const name = names[index];
          if (name) {
            timeline.fromTo(name, { opacity: 0.25 }, { opacity: 1, duration: 0.3, ease: "none" }, index * 0.75 + 0.5);
          }
        });
        // The finished brand rests for a moment before the page moves on.
        timeline.to({}, { duration: 0.6 });
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} aria-labelledby="service-assembly" data-nav-surface="paper" className="theme-paper assembly">
      <div className={cn(gutter, "assembly-stage grid gap-8 py-20 md:grid-cols-12 md:gap-5 md:overflow-hidden md:pt-24 md:pb-12")}>
        <div className="flex flex-col justify-between gap-8 md:col-span-3">
          <div>
            <h2 id="service-assembly" className={cn(sectionTitle, "md:text-[clamp(2.25rem,3.3vw,4.75rem)]")}>
              {title}
            </h2>
            <p className={cn(body, "mt-5 max-w-[34ch]")}>{text}</p>
            <TransitionLink
              href={localePath(locale, `/work/${caseSlug}/`)}
              className={cn("mt-5 inline-block text-[clamp(1rem,1.05vw,1.5rem)] font-normal underline underline-offset-4", focus)}
            >
              {caseLabel}
            </TransitionLink>
          </div>
          <ul aria-hidden="true" className="hidden md:block">
            {pieces.map((piece) => (
              <li key={piece.label} data-piece-name="" className={cn(itemTitle, "leading-[1.22]")}>
                {piece.label}
              </li>
            ))}
          </ul>
        </div>
        <ul className="assembly-wall grid grid-cols-2 gap-x-3 gap-y-6 md:col-span-9 md:min-h-0 md:gap-3">
          {pieces.map((piece, index) => (
            <li key={piece.label} data-piece="" className={cn("assembly-piece min-w-0", index % 3 === 0 && "col-span-2")}>
              <div className="assembly-frame overflow-hidden">
                {piece.photo ? (
                  <ServicePhoto photo={piece.photo} sizes="(min-width: 768px) 38vw, 100vw" />
                ) : (
                  <div aria-hidden="true" className="flex h-full flex-col">
                    {SWATCHES.map((color) => (
                      <span key={color} className="flex-1" style={{ background: color }} />
                    ))}
                  </div>
                )}
              </div>
              <p className="mt-2 text-base font-normal leading-tight tracking-[-0.02em] md:sr-only">{piece.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
