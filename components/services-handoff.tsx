"use client";

import type { Service } from "@/lib/services";
import { hasServiceDetail, serviceDetailPath } from "@/lib/service-details";
import { useContent, useLocalePath } from "./locale-provider";
import { TransitionLink } from "./transition-link";
import { ViewSquare } from "./view-square";

export const HANDOFF_VIEWPORTS = 4;

/** One color per service, in Sanity order. */
export const serviceBorders = [
  "var(--trail-blue)",
  "var(--trail-amber)",
  "var(--trail-yellow)",
  "var(--foreground)",
  "color-mix(in srgb, var(--trail-blue) 55%, var(--foreground))",
  "color-mix(in srgb, var(--trail-amber) 50%, var(--foreground))",
  "color-mix(in srgb, var(--trail-yellow) 55%, var(--foreground))",
] as const;

function ServiceCard({ service, borderColor, staged }: { service: Service; borderColor: string; staged: boolean }) {
  const { slug, name, title, deliverables, description } = service;
  const [lead, muted] = title;
  const localePath = useLocalePath();
  const linked = hasServiceDetail(slug);

  // On the stage the text is hidden from assistive tech (the reading list carries it) but the link is not,
  // so the keyboard reaches each card once.
  return (
    <article
      className={staged ? "services-card" : "services-card relative max-md:pb-24"}
      style={{ borderColor }}
      data-coordinate-project={linked ? "" : undefined}
    >
      <div className="services-card-body" aria-hidden={staged || undefined}>
        <h3 className="services-card-title">
          <span className="services-card-lead">{lead}</span>
          <span className="services-card-muted">{muted}</span>
        </h3>
        <div className="services-card-foot">
          <ul className="services-deliverables">
            {deliverables.map((item) => (
              <li key={item.slug}>{item.name}</li>
            ))}
          </ul>
          <p className="services-card-copy">{description}</p>
        </div>
      </div>
      {linked ? (
        <>
          <ViewSquare />
          <TransitionLink
            href={localePath(serviceDetailPath(slug))}
            aria-label={name}
            className="services-card-link absolute inset-0 z-[2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          />
        </>
      ) : null}
    </article>
  );
}

export function ServicesHandoff({
  services,
  variant,
}: {
  services: readonly Service[];
  variant: "stage" | "reading";
}) {
  const { expertiseTitle: serviceTitle } = useContent().ui;
  if (variant === "stage") {
    return (
      <div className="services-handoff-stage" data-theme="dark">
        <div className="services-veil" aria-hidden="true" />
        <div className="services-title" aria-hidden="true">
          <p className="services-title-row">
            {serviceTitle.map((word) => (
              <span key={word} className="services-title-clip">
                <span className="services-title-word">{word}</span>
              </span>
            ))}
          </p>
        </div>
        {services.map((service, index) => (
          <ServiceCard
            key={service.slug}
            service={service}
            borderColor={serviceBorders[index] ?? serviceBorders[0]}
            staged
          />
        ))}
      </div>
    );
  }

  return (
    <div className="services-handoff-reading" data-theme="dark">
      <div className="mx-auto grid max-w-[84rem] gap-6 px-5 py-20 md:px-12">
        <h2 className="mb-6 text-[clamp(2.6rem,4vw,4.75rem)] font-light leading-[0.95] tracking-[-0.04em]">
          {serviceTitle.join(" ")}
        </h2>
        {services.map((service, index) => (
          <ServiceCard
            key={service.slug}
            service={service}
            borderColor={serviceBorders[index] ?? serviceBorders[0]}
            staged={false}
          />
        ))}
      </div>
    </div>
  );
}
