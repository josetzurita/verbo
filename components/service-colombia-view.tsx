"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { CaseImage } from "@/lib/case-study";
import { localePath, type Locale } from "@/lib/i18n";
import type { ServicePageContent } from "@/lib/service-pages";
import type { Service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { CaseMotion } from "./case-motion";
import { CasePhoto } from "./case-photo";
import { CloseSection } from "./close-section";
import { gsap, registerGsap, useGSAP } from "./gsap";
import { body, focus, gutter, sectionTitle, ServiceCta, ServiceName, ServiceQuestions, ServiceRelated } from "./service-parts";
import { TransitionLink } from "./transition-link";

type Situation = { title: string; body: string; caseSlug: string; photo: CaseImage };

const copy = cn(body, "text-copy");

// Where each hero photo floats. `depth` 1 is closest: it is larger, sharper and moves further.
const FLOATS = [
  { left: "57%", top: "13%", width: "21vw", ratio: "4 / 3", depth: 1, edge: "var(--trail-amber)" },
  { left: "82%", top: "30%", width: "15vw", ratio: "4 / 3", depth: 0.7, edge: "var(--trail-blue)" },
  { left: "31%", top: "9%", width: "16vw", ratio: "4 / 3", depth: 0.75, edge: "var(--trail-yellow)" },
  { left: "5%", top: "14%", width: "12vw", ratio: "3 / 4", depth: 0.55, edge: "var(--foreground)" },
  { left: "47%", top: "43%", width: "8vw", ratio: "3 / 4", depth: 0.35, edge: "var(--trail-amber)" },
  { left: "90%", top: "8%", width: "7vw", ratio: "3 / 4", depth: 0.3, edge: "var(--trail-yellow)" },
  { left: "22%", top: "40%", width: "7.5vw", ratio: "3 / 4", depth: 0.4, edge: "var(--trail-blue)" },
  { left: "71%", top: "50%", width: "9vw", ratio: "4 / 3", depth: 0.45, edge: "var(--foreground)" },
] as const;

// Panel fields. Paper tokens give the dark ink; the field color is set on top.
const PANELS = [
  { field: "var(--trail-amber)", light: true },
  { field: "var(--background)", light: true },
  { field: "var(--surface-muted)", light: false },
  { field: "var(--trail-yellow)", light: true },
  { field: "var(--background)", light: true },
  { field: "var(--trail-amber)", light: true },
] as const;

export function ServiceColombiaView({
  page,
  hero,
  situations,
  services,
  locale,
}: {
  page: ServicePageContent;
  hero: readonly CaseImage[];
  situations: { title: string; items: readonly Situation[] };
  services: readonly (Service & { photo?: CaseImage })[];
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
      const cleanups: Array<() => void> = [];

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const stage = root.querySelector<HTMLElement>("[data-float-stage]");
        const floats = q("[data-float]");
        for (const float of floats) {
          const depth = Number(float.dataset.float);
          gsap.to(float, {
            y: () => -window.innerHeight * 0.55 * depth,
            ease: "none",
            scrollTrigger: { trigger: stage, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          });
        }
        gsap.from(q("[data-float-rise]"), {
          y: () => window.innerHeight,
          duration: 1.5,
          ease: "power4.out",
          stagger: 0.06,
          delay: 0.1,
        });

        if (stage && window.matchMedia("(pointer: fine) and (hover: hover)").matches) {
          const movers = q("[data-float-drift]").map((node) => ({
            depth: Number(node.dataset.floatDrift),
            x: gsap.quickTo(node, "x", { duration: 1.1, ease: "power3.out" }),
            y: gsap.quickTo(node, "y", { duration: 1.1, ease: "power3.out" }),
          }));
          const move = (event: PointerEvent) => {
            const dx = event.clientX / window.innerWidth - 0.5;
            const dy = event.clientY / window.innerHeight - 0.5;
            for (const mover of movers) {
              mover.x(-dx * 90 * mover.depth);
              mover.y(-dy * 60 * mover.depth);
            }
          };
          stage.addEventListener("pointermove", move);
          cleanups.push(() => stage.removeEventListener("pointermove", move));
        }
      });

      // The four rings start stacked and open into a chain.
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const rings = q("[data-ring]");
        gsap.from(rings, {
          xPercent: (index) => -72 * index,
          ease: "none",
          scrollTrigger: { trigger: q("[data-rings]")[0], start: "top 95%", end: "top 35%", scrub: 0.6 },
        });
      });

      return () => {
        for (const cleanup of cleanups) {
          cleanup();
        }
        mm.revert();
      };
    },
    { scope: rootRef },
  );

  return (
    <>
      <div ref={rootRef} data-edge-source="" className="relative z-[var(--z-raised)] bg-background pb-24 md:pb-40">
        <CaseMotion>
          <article>
            <header
              data-float-stage=""
              className={cn(gutter, "relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-10 pt-[52svh] md:pb-12 md:pt-0")}
            >
              <div aria-hidden="true" className="service-floats absolute inset-0">
                {hero.map((photo, index) => {
                  const spot = FLOATS[index];
                  if (!spot) {
                    return null;
                  }
                  return (
                    <div
                      key={photo.src}
                      data-float={spot.depth}
                      className="service-float absolute"
                      style={{ "--float-x": spot.left, "--float-y": spot.top, "--float-w": spot.width, zIndex: Math.round(spot.depth * 10) } as CSSProperties}
                    >
                      <div data-float-rise="">
                        <div
                          data-float-drift={spot.depth}
                          className="overflow-hidden border-2"
                          style={{ aspectRatio: spot.ratio, borderColor: spot.edge, filter: spot.depth < 0.5 ? "blur(2px)" : undefined }}
                        >
                          <CasePhoto
                            src={photo.src}
                            alt=""
                            width={photo.width}
                            height={photo.height}
                            lqip={photo.lqip}
                            sizes="(min-width: 768px) 22vw, 45vw"
                            priority={index < 4}
                            className="h-full w-full object-cover"
                            style={{ objectPosition: photo.focus }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pointer-events-none relative z-20 grid items-end gap-8 md:grid-cols-12 md:gap-5">
                <h1 className="max-w-[9ch] text-[clamp(3.5rem,10vw,16rem)] font-light leading-[0.88] tracking-[-0.06em] md:col-span-8">
                  {page.h1}
                </h1>
                <div className="grid gap-5 md:col-span-4">
                  {page.intro.map((paragraph) => (
                    <p key={paragraph} className="max-w-[42ch] text-[clamp(1.125rem,1.2vw,1.75rem)] font-light leading-[1.3] tracking-[-0.03em]">
                      {paragraph}
                    </p>
                  ))}
                  <ServiceCta className="pointer-events-auto mt-2" />
                </div>
              </div>
            </header>

            <section aria-labelledby="service-about" className={cn(gutter, "grid gap-8 py-24 md:grid-cols-12 md:gap-x-5 md:gap-y-14 md:py-40")}>
              <h2 id="service-about" className="text-base font-normal leading-tight tracking-[-0.02em] md:col-span-3">
                {page.about.title}
              </h2>
              <p data-case-reveal="" className="text-[clamp(1.75rem,3.3vw,4.5rem)] font-light leading-[1.08] tracking-[-0.045em] md:col-span-9">
                {page.about.paragraphs[0]}
              </p>
              {page.about.paragraphs.slice(1).map((paragraph) => (
                <p key={paragraph} data-case-reveal="" className={cn(copy, "max-w-[52ch] md:col-span-5 md:col-start-8")}>
                  {paragraph}
                </p>
              ))}
            </section>

            <Situations title={situations.title} items={situations.items} locale={locale} />

            <section aria-labelledby="service-scope">
              {/* Same field as the first panel, so the title and the panel read as one. */}
              <div data-nav-surface="paper" className={cn("theme-paper pt-24 pb-12 md:pt-40 md:pb-20", gutter)} style={{ background: PANELS[0].field }}>
                <h2 id="service-scope" data-case-reveal="" className={cn(sectionTitle, "max-w-[20ch]")}>
                  {page.services.title}
                </h2>
              </div>
              <ul>
                {services.map((service, index) => {
                  const panel = PANELS[index % PANELS.length] ?? PANELS[0];
                  return (
                    <li
                      key={service.slug}
                      data-nav-surface={panel.light ? "paper" : "dark"}
                      className={cn(
                        "service-panel flex flex-col justify-between gap-12 py-8 md:sticky md:top-0 md:py-12",
                        gutter,
                        panel.light && "theme-paper",
                      )}
                      style={{ background: panel.field, zIndex: index + 1 }}
                    >
                      <h3 className="max-w-[16ch] text-balance text-[clamp(3rem,8.6vw,15rem)] font-light leading-[0.9] tracking-[-0.06em] md:pt-[3.5rem]">
                        <ServiceName service={service} />
                      </h3>
                      <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-5">
                        <p className="max-w-[34ch] text-[clamp(1.25rem,1.7vw,2rem)] font-light leading-[1.2] tracking-[-0.035em] md:col-span-4">
                          {page.services.notes[service.slug] ?? service.description}
                        </p>
                        <ul className="text-[clamp(1rem,1.05vw,1.5rem)] font-normal leading-[1.5] tracking-[-0.02em] md:col-span-3">
                          {service.deliverables.map((item) => (
                            <li key={item.slug}>{item.name}</li>
                          ))}
                        </ul>
                        {service.photo ? (
                          <div className="service-panel-photo overflow-hidden md:col-span-5">
                            <CasePhoto
                              src={service.photo.src}
                              alt={service.photo.alt}
                              width={service.photo.width}
                              height={service.photo.height}
                              lqip={service.photo.lqip}
                              sizes="(min-width: 768px) 42vw, 100vw"
                              className="h-full w-full object-cover"
                              style={{ objectPosition: service.photo.focus }}
                            />
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="service-steps" data-nav-surface="dark" className={cn(gutter, "relative z-10 overflow-hidden bg-background pt-24 md:pt-40")}>
              <h2 id="service-steps" data-case-reveal="" className={cn(sectionTitle, "max-w-[18ch]")}>
                {page.steps?.title}
              </h2>
              <ol data-rings="" className="mt-12 flex flex-col items-center md:mt-20 md:flex-row">
                {page.steps?.items.map((step) => (
                  <li
                    key={step.title}
                    data-ring=""
                    className="service-ring flex aspect-square flex-col items-center justify-center gap-3 rounded-full border border-foreground text-center"
                  >
                    <h3 className="text-[clamp(2rem,2.9vw,4.5rem)] font-light leading-none tracking-[-0.05em]">{step.title}</h3>
                    <p className="max-w-[23ch] text-[clamp(1rem,1.12vw,1.5rem)] font-light leading-[1.3] tracking-[-0.03em] text-copy">{step.body}</p>
                  </li>
                ))}
              </ol>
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

// The photo column is one strip: the active row slides it to its own project.
function Situations({ title, items, locale }: { title: string; items: readonly Situation[]; locale: Locale }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const rows = Array.from(listRef.current?.children ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(rows.indexOf(entry.target));
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const row of rows) {
      observer.observe(row);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="service-moments" data-nav-surface="paper" className={cn("theme-paper", gutter, "py-20 md:py-32")}>
      <h2 id="service-moments" className="text-base font-normal leading-tight tracking-[-0.02em]">
        {title}
      </h2>
      <div className="mt-8 md:mt-14 md:grid md:grid-cols-12 md:gap-5">
        <ul ref={listRef} className="md:col-span-7">
          {items.map((item, index) => (
            <li
              key={item.title}
              data-active={index === active || undefined}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  setActive(index);
                }
              }}
              className="service-moment relative border-t border-foreground/25 py-6 md:py-8"
            >
              <div className="relative mb-5 aspect-[4/3] overflow-hidden md:hidden">
                <MomentPhoto photo={item.photo} />
              </div>
              <h3 className="text-[clamp(2.25rem,4.3vw,6.5rem)] font-light leading-[0.98] tracking-[-0.055em] text-balance">
                <TransitionLink
                  href={localePath(locale, `/work/${item.caseSlug}/`)}
                  onFocus={() => setActive(index)}
                  className={cn("after:absolute after:inset-0", focus)}
                >
                  {item.title}
                </TransitionLink>
              </h3>
              <p className="mt-4 max-w-[46ch] text-[clamp(1.125rem,1.2vw,1.75rem)] font-light leading-[1.35] tracking-[-0.03em]">{item.body}</p>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="hidden md:col-span-4 md:col-start-9 md:block">
          <div className="service-moment-frame sticky overflow-hidden">
            <div
              className="h-full transition-transform duration-700 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
              style={{ transform: `translateY(${-100 * active}%)` }}
            >
              {items.map((item) => (
                <div key={item.title} className="relative h-full">
                  <MomentPhoto photo={item.photo} decorative />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MomentPhoto({ photo, decorative = false }: { photo: CaseImage; decorative?: boolean }) {
  return (
    <CasePhoto
      src={photo.src}
      alt={decorative ? "" : photo.alt}
      width={photo.width}
      height={photo.height}
      lqip={photo.lqip}
      sizes="(min-width: 768px) 33vw, 100vw"
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: photo.focus }}
    />
  );
}
