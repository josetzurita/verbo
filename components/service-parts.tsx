"use client";

import type { CaseImage } from "@/lib/case-study";
import { localePath, type Locale } from "@/lib/i18n";
import type { ServicePageContent } from "@/lib/service-pages";
import { cn } from "@/lib/utils";
import { CasePhoto } from "./case-photo";
import { useContent } from "./locale-provider";
import { TransitionLink } from "./transition-link";

// Shared by every service page. Each page keeps its own hero and middle; these parts stay the same.

export const gutter = "px-5 md:px-12";
export const body = "text-[clamp(1.125rem,1.2vw,1.625rem)] font-light leading-[1.35] tracking-[-0.03em]";
export const sectionTitle = "text-[clamp(2.25rem,4.2vw,5.5rem)] font-light leading-[0.98] tracking-[-0.04em] text-balance";
export const itemTitle = "text-[clamp(1.5rem,2vw,2.25rem)] font-light leading-[1.1] tracking-[-0.04em] text-balance";
export const statement = "text-[clamp(1.75rem,3.3vw,4.5rem)] font-light leading-[1.08] tracking-[-0.045em]";
export const label = "text-base font-normal leading-tight tracking-[-0.02em]";
export const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground";

/** A project shown on a service page, with its photo resolved from Sanity. */
export type ServiceProject = { slug: string; name: string; body: string; photo: CaseImage };

export function ServiceCta({ className }: { className?: string }) {
  const { close } = useContent();
  return (
    <a
      href={close.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex self-start justify-self-start whitespace-nowrap border border-foreground bg-background px-6 py-3 text-[0.6875rem] font-normal uppercase tracking-[0.12em] transition-[transform,background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)] hover:bg-foreground hover:text-background active:scale-[0.98]",
        focus,
        className,
      )}
    >
      {close.cta}
    </a>
  );
}

export function ServicePhoto({
  photo,
  sizes,
  priority,
  decorative = false,
  className,
}: {
  photo: CaseImage;
  sizes: string;
  priority?: boolean;
  decorative?: boolean;
  className?: string;
}) {
  return (
    <CasePhoto
      src={photo.src}
      alt={decorative ? "" : photo.alt}
      width={photo.width}
      height={photo.height}
      lqip={photo.lqip}
      sizes={sizes}
      priority={priority}
      className={cn("h-full w-full object-cover", className)}
      style={{ objectPosition: photo.focus }}
    />
  );
}

export function ServiceQuestions({ questions }: { questions: ServicePageContent["questions"] }) {
  return (
    <section aria-labelledby="service-questions" className={cn(gutter, "grid gap-10 pt-24 md:grid-cols-12 md:gap-5 md:pt-40")}>
      <h2 id="service-questions" data-case-reveal="" className={cn(sectionTitle, "md:col-span-5")}>
        {questions.title}
      </h2>
      <div className="md:col-span-6 md:col-start-7">
        {questions.items.map((item) => (
          <div key={item.question} data-case-reveal="" className="border-t border-foreground/25 py-6 md:py-8">
            <h3 className={itemTitle}>{item.question}</h3>
            <p className={cn(body, "mt-4 max-w-[56ch] text-copy")}>{item.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ServiceRelated({ page, locale }: { page: ServicePageContent; locale: Locale }) {
  const { serviceLinks } = useContent();
  return (
    <nav aria-labelledby="service-related" className={cn(gutter, "pt-24 md:pt-40")}>
      <h2 id="service-related" className={label}>
        {page.relatedTitle}
      </h2>
      <ul className="mt-5 flex flex-wrap gap-x-[0.5em] text-[clamp(2.25rem,5.6vw,8rem)] font-light leading-[1.05] tracking-[-0.055em]">
        {serviceLinks
          .filter((link) => link.href !== `/${page.slug}/`)
          .map((link) => (
            <li key={link.href}>
              <TransitionLink
                href={localePath(locale, link.href)}
                className={cn("block transition-opacity duration-200 hover:opacity-60", focus)}
              >
                {link.label}
              </TransitionLink>
            </li>
          ))}
      </ul>
    </nav>
  );
}
