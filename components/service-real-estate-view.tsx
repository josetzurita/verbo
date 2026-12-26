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

// Floors standing at each step: the empty lot, the foundation, the structure, the finished building.
const FLOORS = [0, 1, 4, 8] as const;
const FLOOR = 24;
const GROUND = 230;

export function ServiceRealEstateView({
  page,
  hero,
  projects,
  uses,
  services,
  locale,
}: {
  page: ServicePageContent;
  hero?: CaseImage;
  projects: readonly ServiceProject[];
  uses: readonly { label: string; photo: CaseImage }[];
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
        for (const building of q("[data-building]")) {
          gsap.from(building.querySelectorAll("[data-floor]"), {
            scaleY: 0,
            transformOrigin: "50% 100%",
            duration: 0.45,
            ease: "power3.out",
            stagger: 0.09,
            scrollTrigger: { trigger: building, start: "top 72%", once: true },
          });
        }
      });
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        // Each photo opens to the full width of the screen as it arrives.
        for (const frame of q("[data-open]")) {
          gsap.from(frame, {
            scale: 0.72,
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "top 12%", scrub: 0.3 },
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
            <header className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
              {hero ? (
                <div data-case-hero="" className="absolute inset-0">
                  <ServicePhoto photo={hero} sizes="100vw" priority />
                </div>
              ) : null}
              <div aria-hidden="true" className="estate-shade absolute inset-0" />
              <div className={cn(gutter, "relative grid gap-7 pt-[60svh] pb-10 md:grid-cols-12 md:items-end md:gap-5 md:pt-0 md:pb-12")}>
                <h1 className="text-[clamp(3.25rem,8.6vw,15rem)] font-light leading-[0.88] tracking-[-0.06em] md:col-span-8">{page.h1}</h1>
                <div className="grid gap-6 md:col-span-4">
                  {page.intro.map((paragraph) => (
                    <p key={paragraph} className={cn(body, "max-w-[42ch]")}>
                      {paragraph}
                    </p>
                  ))}
                  <ServiceCta />
                </div>
              </div>
            </header>

            <section aria-labelledby="service-about" className={cn(gutter, "grid gap-8 py-24 md:grid-cols-12 md:gap-x-5 md:gap-y-14 md:py-40")}>
              <h2 id="service-about" data-case-reveal="" className="max-w-[14ch] text-[clamp(2.75rem,7.4vw,12rem)] font-light leading-[0.92] tracking-[-0.06em] text-balance md:col-span-12">
                {page.about.title}
              </h2>
              {page.about.paragraphs.map((paragraph, index) => (
                <p key={paragraph} data-case-reveal="" className={cn(body, "max-w-[48ch]", index === 0 ? "md:col-span-5 md:col-start-3" : "md:col-span-5")}>
                  {paragraph}
                </p>
              ))}
            </section>

            <section aria-labelledby="service-work">
              <h2 id="service-work" className={cn(gutter, label, "pb-5")}>
                {page.work?.title}
              </h2>
              <ul className="grid gap-16 md:gap-28">
                {projects.map((project) => (
                  <li key={project.slug} data-coordinate-project="" className="relative">
                    <div data-open="" className="aspect-[4/3] overflow-hidden md:aspect-auto md:h-[94svh]">
                      <ServicePhoto photo={project.photo} sizes="100vw" />
                    </div>
                    <div className={cn(gutter, "grid gap-4 pt-5 md:grid-cols-12 md:items-baseline md:gap-5 md:pt-7")}>
                      <h3 className="text-[clamp(2.5rem,5.6vw,9rem)] font-light leading-[0.94] tracking-[-0.06em] md:col-span-8">
                        <TransitionLink href={localePath(locale, `/work/${project.slug}/`)} className={cn("after:absolute after:inset-0", focus)}>
                          {project.name}
                        </TransitionLink>
                      </h3>
                      <p className={cn(body, "max-w-[38ch] text-copy md:col-span-4")}>{project.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {page.steps ? (
              <section
                aria-labelledby="service-steps"
                data-nav-surface="paper"
                className={cn("theme-paper mt-24 pt-20 pb-20 md:mt-40 md:pt-32 md:pb-28", gutter)}
              >
                <h2 id="service-steps" className={cn(sectionTitle, "max-w-[16ch]")}>
                  {page.steps.title}
                </h2>
                <ol className="mt-10 grid gap-14 md:mt-16 md:grid-cols-4 md:gap-0">
                  {page.steps.items.map((step, index) => (
                    <li key={step.title} className="grid grid-cols-[34%_1fr] items-end gap-5 md:block">
                      <Building floors={FLOORS[index] ?? 0} />
                      <div>
                        <h3 className="md:mt-7 text-[clamp(1.75rem,2.5vw,3.5rem)] font-light leading-[0.98] tracking-[-0.05em] md:pr-8">{step.title}</h3>
                        <p className={cn(body, "mt-4 max-w-[34ch] md:pr-8")}>{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            <section aria-labelledby="service-uses" data-nav-surface="dark" className={cn(gutter, "bg-background pt-24 md:pt-40")}>
              <h2 id="service-uses" data-case-reveal="" className={cn(sectionTitle, "max-w-[16ch]")}>
                {page.about.listTitle}
              </h2>
              <ul className="estate-uses mt-10 grid gap-x-5 gap-y-10 md:mt-16">
                {uses.map((use) => (
                  <li key={use.label}>
                    <div data-case-frame="" className="estate-use overflow-hidden">
                      <ServicePhoto photo={use.photo} sizes="(min-width: 768px) 50vw, 100vw" />
                    </div>
                    <p className={cn(itemTitle, "mt-4")}>{use.label}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="service-scope" className={cn(gutter, "grid gap-10 pt-24 md:grid-cols-12 md:gap-5 md:pt-40")}>
              <h2 id="service-scope" data-case-reveal="" className={cn(sectionTitle, "md:col-span-5 md:self-start")}>
                {page.services.title}
              </h2>
              <ul className="md:col-span-6 md:col-start-7">
                {services.map((service) => (
                  <li key={service.slug} data-case-reveal="" className="border-t border-foreground/25 py-6 md:py-8">
                    <h3 className={statement}><ServiceName service={service} /></h3>
                    <p className={cn(body, "mt-4 max-w-[52ch] text-copy")}>{page.services.notes[service.slug] ?? service.description}</p>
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
function Building({ floors }: { floors: number }) {
  return (
    <svg data-building="" viewBox="0 0 240 232" aria-hidden="true" className="h-auto w-full overflow-visible">
      <line x1="0" x2="240" y1={GROUND} y2={GROUND} stroke="var(--foreground)" strokeWidth="1.5" />
      {floors === 0 ? (
        <rect x="50" y={GROUND - 7} width="120" height="7" fill="none" stroke="var(--foreground)" strokeWidth="1.5" strokeDasharray="5 5" />
      ) : null}
      {Array.from({ length: floors }, (_, index) => (
        <g key={index} data-floor="">
          <rect
            x="50"
            y={GROUND - FLOOR * (index + 1)}
            width="120"
            height={FLOOR}
            fill={floors === 8 ? "var(--trail-amber)" : "none"}
            stroke="var(--foreground)"
            strokeWidth="1.5"
          />
          {floors === 8
            ? [0, 1, 2, 3].map((window) => (
                <rect key={window} x={62 + window * 26} y={GROUND - FLOOR * (index + 1) + 6} width="18" height="12" fill="var(--foreground)" />
              ))
            : null}
        </g>
      ))}
    </svg>
  );
}
