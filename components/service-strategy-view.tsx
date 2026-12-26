"use client";

import { useEffect, useRef, useState } from "react";
import { verboMarkPupil, verboMarkRing } from "@/lib/brand-paths";
import type { CaseImage } from "@/lib/case-study";
import { localePath, type Locale } from "@/lib/i18n";
import type { ServicePageContent, StrategyCircle } from "@/lib/service-pages";
import type { Service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { CaseMotion } from "./case-motion";
import { CasePhoto } from "./case-photo";
import { CloseSection } from "./close-section";
import { gsap, registerGsap, useGSAP } from "./gsap";
import { body, focus, gutter, sectionTitle, ServiceCta, ServiceName, ServiceQuestions, ServiceRelated } from "./service-parts";
import { TransitionLink } from "./transition-link";

type Strategy = NonNullable<ServicePageContent["strategy"]>;
type Change = { slug: string; name: string; from: string; to: string; photo: CaseImage };

// Three circles of one radius. They meet at (500, 500), where the brand sits.
const RADIUS = 300;
const CIRCLES = [
  { x: 500, y: 315, labelX: 500, labelY: 165, fill: "var(--trail-amber)", from: { x: 0, y: -260 } },
  { x: 340, y: 592, labelX: 212, labelY: 662, fill: "var(--foreground)", from: { x: -300, y: 170 } },
  { x: 660, y: 592, labelX: 788, labelY: 662, fill: "var(--trail-yellow)", from: { x: 300, y: 170 } },
] as const;
const CENTER_STEP = 3;

/** Index of the row crossing the middle of the screen. -1 until the first one arrives. */
function useCenteredRow(selector: string) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  useEffect(() => {
    const rows = Array.from(ref.current?.querySelectorAll(selector) ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = rows.indexOf(entry.target);
          if (entry.isIntersecting) {
            setActive(index);
          } else if (index === 0 && entry.boundingClientRect.top > 0) {
            setActive(-1);
          }
        }
      },
      { rootMargin: "-58% 0px -42% 0px" },
    );
    for (const row of rows) {
      observer.observe(row);
    }
    return () => observer.disconnect();
  }, [selector]);
  return { ref, active, setActive };
}

export function ServiceStrategyView({
  page,
  strategy,
  changes,
  services,
  locale,
}: {
  page: ServicePageContent;
  strategy: Strategy;
  changes: readonly Change[];
  services: readonly Service[];
  locale: Locale;
}) {
  const { ref: storyRef, active: step } = useCenteredRow("[data-story-step]");
  const steps = [...strategy.circles, strategy.center];

  return (
    <>
      <div data-edge-source="" className="relative z-[var(--z-raised)] bg-background pb-24 md:pb-40">
        <CaseMotion>
          <article>
            <div ref={storyRef} className="relative md:grid md:grid-cols-12 md:gap-x-5">
              <header className={cn(gutter, "flex flex-col justify-end gap-8 pt-[7.5rem] pb-10 md:col-span-6 md:h-[100svh] md:pb-12 md:pr-0")}>
                <h1 className="text-[clamp(3.25rem,8.2vw,14rem)] font-light leading-[0.88] tracking-[-0.06em]">{page.h1}</h1>
                {page.intro.map((paragraph) => (
                  <p key={paragraph} className={cn(body, "max-w-[44ch]")}>
                    {paragraph}
                  </p>
                ))}
                <ServiceCta trailX="right" />
              </header>

              {/* Phones: the diagram sticks to the top and the steps pass below it. Desktop: it fills the right half. */}
              <div className="sticky top-0 z-10 bg-background md:static md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1 md:bg-transparent">
                <div className="strategy-diagram flex items-center justify-center px-5 md:sticky md:top-0 md:px-0 md:pr-12">
                  <Diagram circles={strategy.circles} center={strategy.center} step={step} />
                </div>
              </div>

              <section aria-labelledby="service-about" className={cn(gutter, "md:col-span-6 md:pr-0")}>
                <h2 id="service-about" className="sr-only">
                  {page.about.title}
                </h2>
                {steps.map((item, index) => (
                  <div
                    key={item.title}
                    data-story-step=""
                    data-active={index === step || undefined}
                    className="strategy-step flex flex-col justify-center gap-5"
                  >
                    <h3 className="max-w-[12ch] text-[clamp(2.25rem,5vw,7.5rem)] font-light leading-[0.95] tracking-[-0.055em] text-balance">
                      {item.title}
                    </h3>
                    <p className={cn(body, "max-w-[40ch]")}>{item.body}</p>
                  </div>
                ))}
              </section>
            </div>

            <Changes title={strategy.changes.title} items={changes} locale={locale} />

            <Services title={page.services.title} services={services} notes={page.services.notes} />

            <ServiceQuestions questions={page.questions} />

            <ServiceRelated page={page} locale={locale} />
          </article>
        </CaseMotion>
      </div>
      <CloseSection />
    </>
  );
}

// The steps beside it carry the same words as text, so the drawing is hidden from assistive tech.
function Diagram({ circles, center, step }: { circles: Strategy["circles"]; center: StrategyCircle; step: number }) {
  const rootRef = useRef<SVGSVGElement>(null);
  const centerOn = step === -1 || step === CENTER_STEP;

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
        // The brand grows while the circles are still arriving, so everything settles together at one second.
        const timeline = gsap.timeline({ delay: 0.05 });
        timeline.from(q("[data-circle]"), {
          x: (index) => CIRCLES[index]?.from.x ?? 0,
          y: (index) => CIRCLES[index]?.from.y ?? 0,
          duration: 1,
          ease: "power3.out",
        });
        timeline.from(q("[data-core]"), { scale: 0, svgOrigin: "500 500", duration: 0.65, ease: "power3.out" }, 0.3);
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <svg ref={rootRef} viewBox="30 5 940 897" aria-hidden="true" className="h-full w-full overflow-visible">
      <defs>
        <clipPath id="strategy-a">
          <circle cx={CIRCLES[0].x} cy={CIRCLES[0].y} r={RADIUS} />
        </clipPath>
        <clipPath id="strategy-b">
          <circle cx={CIRCLES[1].x} cy={CIRCLES[1].y} r={RADIUS} />
        </clipPath>
      </defs>
      {CIRCLES.map((circle, index) => (
        <g key={circle.fill} data-circle="">
          <circle
            cx={circle.x}
            cy={circle.y}
            r={RADIUS}
            fill={circle.fill}
            className="strategy-fill"
            style={{ opacity: step === index ? 1 : 0 }}
          />
        </g>
      ))}
      <g data-core="">
        <g className="strategy-core" style={{ transform: centerOn ? "scale(1)" : "scale(0)" }}>
          <g clipPath="url(#strategy-a)">
            <g clipPath="url(#strategy-b)">
              <circle cx={CIRCLES[2].x} cy={CIRCLES[2].y} r={RADIUS} fill="var(--trail-amber)" />
            </g>
          </g>
          <text x="500" y="514" textAnchor="middle" fontSize="44" fill="var(--background)" className="strategy-label">
            {center.label.join(" ")}
          </text>
        </g>
      </g>
      {CIRCLES.map((circle, index) => (
        <g key={circle.labelX} data-circle="">
          <circle cx={circle.x} cy={circle.y} r={RADIUS} fill="none" stroke="var(--foreground)" strokeWidth="2" />
          <text
            textAnchor="middle"
            fontSize="42"
            fill={step === index ? "var(--background)" : "var(--foreground)"}
            className="strategy-label"
          >
            {circles[index]?.label.map((line, row) => (
              <tspan key={line} x={circle.labelX} y={circle.labelY + row * 44}>
                {line}
              </tspan>
            ))}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Changes({ title, items, locale }: { title: string; items: readonly Change[]; locale: Locale }) {
  return (
    <section aria-labelledby="service-changes" data-nav-surface="paper" className={cn("theme-paper", gutter, "py-20 md:py-32")}>
      <h2 id="service-changes" className={cn(sectionTitle, "max-w-[16ch]")}>
        {title}
      </h2>
      <ul className="mt-12 md:mt-20">
        {items.map((item) => (
          <li
            key={item.slug}
            data-coordinate-project=""
            className="relative grid gap-6 border-t border-foreground/25 py-6 md:grid-cols-12 md:gap-5 md:py-8"
          >
            <div className="aspect-[4/3] overflow-hidden md:col-span-4">
              <CasePhoto
                src={item.photo.src}
                alt={item.photo.alt}
                width={item.photo.width}
                height={item.photo.height}
                lqip={item.photo.lqip}
                sizes="(min-width: 768px) 32vw, 100vw"
                className="h-full w-full object-cover"
                style={{ objectPosition: item.photo.focus }}
              />
            </div>
            <div className="flex flex-col gap-5 md:col-span-8 md:justify-between">
              <h3 className="text-[clamp(1.125rem,1.2vw,1.625rem)] font-normal leading-tight tracking-[-0.03em]">
                <TransitionLink href={localePath(locale, `/work/${item.slug}/`)} className={cn("after:absolute after:inset-0", focus)}>
                  {item.name}
                </TransitionLink>
              </h3>
              <div data-case-shift="" className="overflow-hidden">
                <p data-case-from="" className={cn(body, "mb-4 text-copy line-through decoration-1")}>
                  {item.from}
                </p>
                <p data-case-to="" className="pb-1 text-[clamp(2rem,4vw,6rem)] font-light leading-[1] tracking-[-0.05em] text-balance">
                  {item.to}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Verbo's eye looks at whichever service is active.
function Services({ title, services, notes }: { title: string; services: readonly Service[]; notes: Readonly<Record<string, string>> }) {
  const { ref, active, setActive } = useCenteredRow("[data-service-row]");
  const index = Math.max(active, 0);
  const middle = (services.length - 1) / 2;
  const look = middle > 0 ? (index - middle) / middle : 0;

  return (
    <section aria-labelledby="service-scope" className={cn(gutter, "pt-24 md:pt-40")}>
      <h2 id="service-scope" data-case-reveal="" className={cn(sectionTitle, "max-w-[16ch]")}>
        {title}
      </h2>
      <div ref={ref} className="mt-10 md:mt-20 md:grid md:grid-cols-12 md:gap-5">
        <div aria-hidden="true" className="hidden md:col-span-4 md:block">
          <div className="strategy-eye sticky">
            <svg viewBox="0 0 36.7778 34.9572" className="h-auto w-full">
              <path d={verboMarkRing} fill="var(--foreground)" />
              <path
                d={verboMarkPupil}
                fill="var(--trail-amber)"
                className="strategy-pupil"
                style={{ transform: `translate(${(8.5 - Math.abs(look) * 2.6).toFixed(2)}px, ${(look * 8).toFixed(2)}px)` }}
              />
            </svg>
          </div>
        </div>
        <ul className="md:col-span-7 md:col-start-6">
          {services.map((service, row) => (
            <li
              key={service.slug}
              data-service-row=""
              data-active={row === index || undefined}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  setActive(row);
                }
              }}
              className="service-moment border-t border-foreground/25 py-6 md:py-9"
            >
              <h3 className="text-[clamp(2.25rem,4.3vw,6.5rem)] font-light leading-[0.98] tracking-[-0.055em]"><ServiceName service={service} /></h3>
              <p className={cn(body, "mt-4 max-w-[46ch]")}>{notes[service.slug] ?? service.description}</p>
              <p className="mt-3 text-[clamp(0.875rem,0.9vw,1.25rem)] font-normal leading-relaxed">
                {service.deliverables.map((item) => item.name).join(" / ")}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
