"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import type { CaseImage } from "@/lib/case-study";
import { localePath, type Locale } from "@/lib/i18n";
import {
  MANUAL_HREF,
  serviceDetailLabels,
  serviceDetailPath,
  type ServiceDetail,
} from "@/lib/service-details";
import type { Service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { CaseMotion } from "./case-motion";
import { CloseSection } from "./close-section";
import { gsap, registerGsap, useGSAP } from "./gsap";
import { imageBorders } from "./image-borders";
import { body, focus, gutter, label, sectionTitle, ServiceCta, ServicePhoto, ServiceQuestions } from "./service-parts";
import { ServiceHeroTitle } from "./service-hero-title";
import { serviceBorders } from "./services-handoff";
import { TransitionLink } from "./transition-link";
import { UnderlineLink } from "./underline-link";

export type GalleryItem = { key: string; label: string; href: string; photo: CaseImage };
type Link = { label: string; href: string };

// The template behind every /services/<slug>/ page. It borrows the home's moves: word masks, the word-by-word
// fade, the stacking cards and the cursor trail. The photos behind the hero trail change with the service.
export function ServiceDetailView({
  service,
  title,
  detail,
  gallery,
  manual,
  related,
  others,
  locale,
}: {
  service: Service;
  title: readonly [string, string];
  detail: ServiceDetail;
  gallery: readonly GalleryItem[];
  manual: readonly GalleryItem[];
  related: readonly Link[];
  others: readonly { slug: string; name: string }[];
  locale: Locale;
}) {
  const labels = serviceDetailLabels[locale];

  return (
    <>
      <div data-edge-source="" className="relative z-[var(--z-raised)] bg-background pb-24 md:pb-40">
        <CaseMotion>
          <article>
            <header className="service-open relative flex flex-col justify-end gap-7 px-5 pt-[6.5rem] pb-8 md:gap-10 md:px-12 md:pb-12">
              <ServiceHeroTitle title={title} photos={(manual.length > 0 ? manual : gallery).map((item) => item.photo)} />
              <div className="relative z-10 grid gap-4 self-start md:max-w-[46ch]">
                <p data-case-hero-meta="" className={body}>
                  {detail.intro}
                </p>
                <ServiceCta trailX="right" />
              </div>
            </header>

            <Statement text={service.description} />

            <Deliverables title={labels.deliverables} service={service} notes={detail.notes} />

            {manual.length > 0 ? (
              <section aria-labelledby="service-manual" data-nav-surface="paper" className="theme-paper py-20 md:py-32">
                <div className={cn(gutter, "grid gap-8 md:grid-cols-12 md:items-end md:gap-5")}>
                  <h2 id="service-manual" className={cn(sectionTitle, "md:col-span-7")}>
                    {labels.manual.title}
                  </h2>
                  <div className="md:col-span-4 md:col-start-9">
                    <p className={cn(body, "text-copy")}>{labels.manual.body}</p>
                    <UnderlineLink href={MANUAL_HREF} external trailX="left" trailY="level" trailInset={40} trailCount={6} className="mt-3">
                      {labels.manual.cta}
                    </UnderlineLink>
                  </div>
                </div>
                <Rows items={manual} cursor={labels.manual.cursor} external />
              </section>
            ) : null}

            {gallery.length > 0 ? (
              <section aria-labelledby="service-gallery" data-nav-surface={manual.length > 0 ? "dark" : "paper"} className={cn("py-20 md:py-32", manual.length === 0 && "theme-paper")}>
                <h2 id="service-gallery" className={cn(sectionTitle, gutter)}>
                  <span className="block max-w-[16ch]">{detail.gallery.title}</span>
                </h2>
                <Rows items={gallery} />
              </section>
            ) : null}

            <ServiceQuestions questions={{ title: labels.questions, items: detail.questions }} />

            {related.length > 0 ? (
              <aside aria-label={labels.related} className={cn(gutter, "pt-16 md:grid md:grid-cols-12 md:gap-5")}>
                <div className="flex flex-wrap items-center gap-x-10 gap-y-2 md:col-span-6 md:col-start-7">
                  <p className={label}>{labels.related}</p>
                  {related.map((link) => (
                    <UnderlineLink key={link.href} href={localePath(locale, link.href)} trailX="left" trailY="level" trailInset={40} trailCount={5}>
                      {link.label}
                    </UnderlineLink>
                  ))}
                </div>
              </aside>
            ) : null}

            <nav aria-labelledby="service-others" className={cn(gutter, "pt-24 md:pt-40")}>
              <h2 id="service-others" className={label}>
                {labels.others}
              </h2>
              <ul className="mt-6">
                {others.map((item) => (
                  <li key={item.slug} data-coordinate-project="" className="service-next relative border-t border-foreground/25">
                    <TransitionLink
                      href={localePath(locale, serviceDetailPath(item.slug))}
                      className={cn("block py-3 text-[clamp(2.25rem,5.6vw,8rem)] font-light leading-[1.05] tracking-[-0.055em] md:py-4", focus)}
                    >
                      <span className="service-next-name inline-block">{item.name}</span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>
          </article>
        </CaseMotion>
      </div>
      <CloseSection />
    </>
  );
}

// The Belief section's reading light: each word comes up as the paragraph crosses the screen.
function Statement({ text }: { text: string }) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  useGSAP(
    () => {
      registerGsap();
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.2 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: rootRef.current, start: "top 82%", end: "bottom 62%", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [text] },
  );
  return (
    <section className={cn(gutter, "py-24 md:py-40")}>
      <p ref={rootRef} className="max-w-[34em] text-[clamp(1.625rem,2.9vw,4.25rem)] font-light leading-[1.12] tracking-[-0.045em]">
        {text.split(" ").map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            <span data-word="">{word}</span>{" "}
          </Fragment>
        ))}
      </p>
    </section>
  );
}

// Same stack as "Our expertise" on the home: each card covers the last one and leaves its edge showing.
function Deliverables({ title, service, notes }: { title: string; service: Service; notes: ServiceDetail["notes"] }) {
  const rootRef = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      registerGsap();
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-stack-item]", rootRef.current);
        items.forEach((item, i) => {
          const last = items[items.length - 1];
          const next = items[i + 1];
          const card = item.firstElementChild;
          if (!next || !last || !card) {
            return;
          }
          gsap.to(card, {
            scale: 0.97 ** (items.length - 1 - i),
            transformOrigin: "50% 0%",
            ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", endTrigger: last, end: "top 25%", scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );
  return (
    <section ref={rootRef} aria-labelledby="service-deliverables" className={cn(gutter, "pb-24 md:pb-40")}>
      <h2 id="service-deliverables" data-case-reveal="" className={sectionTitle}>
        {title}
      </h2>
      <ol className="mt-10 grid gap-5 md:mt-16 md:gap-[24dvh]">
        {service.deliverables.map((item, i) => (
          <li key={item.slug} data-stack-item="" className="service-stack-item" style={{ "--stack": i } as CSSProperties}>
            <div className="service-stack-card flex h-full flex-col justify-between gap-14 border-2 bg-background" style={{ borderColor: serviceBorders[i] }}>
              <h3 className="text-[clamp(1.75rem,10vw,2.5rem)] md:text-[clamp(2.5rem,7vw,11rem)] font-light leading-[0.94] tracking-[-0.055em] text-balance">{item.name}</h3>
              {notes[item.slug] ? (
                <p className="max-w-[34ch] text-[clamp(1.25rem,1.7vw,2.25rem)] font-light leading-[1.2] tracking-[-0.035em] md:self-end">{notes[item.slug]}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Two rows that slide against each other with the scroll. On phones and with reduced motion each row swipes instead.
function Rows({ items, cursor, external = false }: { items: readonly GalleryItem[]; cursor?: string; external?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const half = Math.ceil(items.length / 2);
  const rows = items.length > 5 ? [items.slice(0, half), items.slice(half)] : [items];

  useGSAP(
    () => {
      registerGsap();
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current;
        gsap.utils.toArray<HTMLElement>("[data-row]", root).forEach((row, i) => {
          const travel = () => -Math.max(0, row.scrollWidth - window.innerWidth);
          gsap.fromTo(
            row,
            { x: () => (i % 2 === 0 ? 0 : travel()) },
            {
              x: () => (i % 2 === 0 ? travel() : 0),
              ease: "none",
              scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.4, invalidateOnRefresh: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="mt-10 grid gap-6 md:mt-16 md:gap-8">
      {rows.map((row, r) => (
        <div key={row[0]?.key} className="service-row">
          <ul data-row="" className="flex w-max gap-4 px-5 md:gap-6 md:px-12">
            {row.map((item, i) => {
              const linkClass = cn("after:absolute after:inset-0", focus);
              return (
                <li key={item.key} data-coordinate-project={cursor ? undefined : ""} data-coordinate-label={cursor} className="service-row-item relative">
                  <div className="aspect-[3/2] overflow-hidden border-2 bg-surface" style={{ borderColor: imageBorders[(i + r * 2) % imageBorders.length] }}>
                    <ServicePhoto photo={item.photo} sizes="(min-width: 768px) 36vw, 78vw" />
                  </div>
                  <p className={cn(label, "mt-3")}>
                    {external ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        {item.label}
                      </a>
                    ) : (
                      <TransitionLink href={item.href} className={linkClass}>
                        {item.label}
                      </TransitionLink>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
