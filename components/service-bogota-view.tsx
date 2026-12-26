"use client";

import Image from "next/image";
import { useRef } from "react";
import { localePath, type Locale } from "@/lib/i18n";
import type { ServicePageContent } from "@/lib/service-pages";
import type { Service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { CaseMotion } from "./case-motion";
import { CloseSection } from "./close-section";
import { gsap, registerGsap, useGSAP } from "./gsap";
import { useContent } from "./locale-provider";
import {
  body,
  focus,
  gutter,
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

export function ServiceBogotaView({
  page,
  projects,
  services,
  locale,
}: {
  page: ServicePageContent;
  projects: readonly ServiceProject[];
  services: readonly Service[];
  locale: Locale;
}) {
  const { about, ui } = useContent();
  const rootRef = useRef<HTMLDivElement>(null);
  const [lead, ...rest] = projects;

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
        gsap.from(q("[data-member]"), { yPercent: 105, duration: 1.1, ease: "power4.out", stagger: 0.07, delay: 0.1 });
        gsap.from(q("[data-thread]"), {
          scaleX: 0,
          transformOrigin: "0% 50%",
          ease: "none",
          scrollTrigger: { trigger: q("[data-thread]")[0], start: "top 85%", end: "top 35%", scrub: 0.5 },
        });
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
            <header data-nav-surface="paper" className="theme-paper flex flex-col justify-between overflow-hidden pt-[6.5rem] md:min-h-[100svh] md:pt-[6rem]">
              <div className={gutter}>
                <h1 className="-ml-[0.04em] text-[clamp(3.75rem,10.9vw,20rem)] font-light leading-[0.9] tracking-[-0.065em]">{page.h1}</h1>
                <div className="mt-7 mb-10 grid gap-6 md:mt-9 md:grid-cols-12 md:items-end md:gap-5">
                  {page.intro.map((paragraph) => (
                    <p key={paragraph} className="max-w-[50ch] text-[clamp(1.125rem,1.45vw,2rem)] font-light leading-[1.25] tracking-[-0.03em] md:col-span-7">
                      {paragraph}
                    </p>
                  ))}
                  <ServiceCta trailY="bottom" className="md:col-span-3 md:col-start-10 md:justify-self-end md:self-end" />
                </div>
              </div>
              <ul className="team-row flex gap-2 overflow-x-auto px-5 md:gap-0 md:overflow-hidden md:px-0">
                {about.team.map((member, index) => (
                  <li key={member.name} data-member="" className="w-[58vw] flex-none md:w-1/5" >
                    <p className="flex flex-wrap justify-between gap-x-3 px-1 pb-2 text-[clamp(0.875rem,1vw,1.375rem)] font-normal leading-tight tracking-[-0.02em] md:px-3">
                      <span>{member.name}</span>
                      <span>{member.role}</span>
                    </p>
                    <div className="team-portrait relative overflow-hidden">
                      <Image
                        src={member.photo}
                        alt={ui.portrait(member.name, member.role)}
                        fill
                        sizes="(min-width: 768px) 20vw, 58vw"
                        priority={index < 3}
                        className="object-cover object-top"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </header>

            <section
              aria-labelledby="service-about"
              data-nav-surface="dark"
              className={cn(gutter, "grid gap-8 bg-background py-24 md:grid-cols-12 md:gap-x-5 md:gap-y-14 md:py-40")}
            >
              <h2 id="service-about" data-case-reveal="" className={cn(sectionTitle, "md:col-span-5")}>
                {page.about.title}
              </h2>
              <div className="grid gap-6 md:col-span-6 md:col-start-7">
                {page.about.paragraphs.map((paragraph) => (
                  <p key={paragraph} data-case-reveal="" className="max-w-[46ch] text-[clamp(1.25rem,1.7vw,2.25rem)] font-light leading-[1.24] tracking-[-0.035em]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>

            {lead ? (
              <section aria-labelledby="service-work" data-nav-surface="dark">
                <h2 id="service-work" className={cn(gutter, label, "pb-5")}>
                  {page.work?.title}
                </h2>
                <div data-coordinate-project="" className="relative">
                  <div data-case-frame="" className="aspect-[4/3] overflow-hidden md:aspect-auto md:h-[92svh]">
                    <ServicePhoto photo={lead.photo} sizes="100vw" />
                  </div>
                  <Caption project={lead} locale={locale} large />
                </div>
                <ul className="mt-12 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-5 md:px-12">
                  {rest.map((project, index) => (
                    <li
                      key={project.slug}
                      data-coordinate-project=""
                      className={cn("relative", index === 0 ? "md:col-span-7" : "md:col-span-4 md:col-start-9 md:self-end")}
                    >
                      <div data-case-frame="" className="aspect-[4/3] overflow-hidden">
                        <ServicePhoto photo={project.photo} sizes="(min-width: 768px) 55vw, 100vw" />
                      </div>
                      <Caption project={project} locale={locale} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="service-fit" className={cn(gutter, "pt-24 md:pt-40")}>
              <h2 id="service-fit" className={label}>
                {page.about.listTitle}
              </h2>
              <ul className="mt-6 md:mt-10">
                {page.about.list?.map((item) => (
                  <li key={item} data-case-reveal="" className={cn(statement, "border-t border-foreground/25 py-5 text-balance md:py-7")}>
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="service-scope"
              data-nav-surface="paper"
              className={cn("theme-paper service-amber mt-24 py-20 md:mt-40 md:py-32", gutter)}
            >
              <h2 id="service-scope" className={cn(sectionTitle, "max-w-[16ch]")}>
                {page.services.title}
              </h2>
              <ul className="mt-12 grid gap-12 md:mt-24 md:grid-cols-2 md:gap-x-10 md:gap-y-20">
                {services.map((service) => (
                  <li key={service.slug}>
                    <h3 className="text-[clamp(2rem,3.4vw,5rem)] font-light leading-[0.98] tracking-[-0.055em]"><ServiceName service={service} /></h3>
                    <p className={cn(body, "mt-4 max-w-[44ch]")}>{page.services.notes[service.slug] ?? service.description}</p>
                  </li>
                ))}
              </ul>
            </section>

            {page.steps ? (
              <section aria-labelledby="service-steps" data-nav-surface="dark" className={cn(gutter, "bg-background pt-24 md:pt-40")}>
                <h2 id="service-steps" data-case-reveal="" className={cn(sectionTitle, "max-w-[16ch]")}>
                  {page.steps.title}
                </h2>
                <div className="relative mt-12 md:mt-20">
                  <span data-thread="" aria-hidden="true" className="absolute top-[0.6875rem] left-0 hidden h-0.5 w-full bg-foreground md:block" />
                  <ol className="grid gap-10 md:grid-cols-4 md:gap-10">
                    {page.steps.items.map((step) => (
                      <li key={step.title} className="relative">
                        <span aria-hidden="true" className="block size-6 rounded-full bg-[var(--trail-amber)]" />
                        <h3 className="mt-6 text-[clamp(1.75rem,2.5vw,3.5rem)] font-light leading-[0.98] tracking-[-0.05em] text-balance">{step.title}</h3>
                        <p className={cn(body, "mt-4 max-w-[34ch] text-copy")}>{step.body}</p>
                      </li>
                    ))}
                  </ol>
                </div>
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

function Caption({ project, locale, large = false }: { project: ServiceProject; locale: Locale; large?: boolean }) {
  return (
    <div className={cn("px-5 pt-5", large ? "md:grid md:grid-cols-12 md:gap-5 md:px-12" : "md:px-0")}>
      <h3 className="text-[clamp(1.75rem,2.5vw,3.5rem)] font-light leading-none tracking-[-0.05em] md:col-span-6">
        <TransitionLink href={localePath(locale, `/work/${project.slug}/`)} className={cn("after:absolute after:inset-0", focus)}>
          {project.name}
        </TransitionLink>
      </h3>
      <p className={cn(body, "mt-3 max-w-[44ch] text-copy", large && "md:col-span-5 md:col-start-8 md:mt-0")}>{project.body}</p>
    </div>
  );
}
