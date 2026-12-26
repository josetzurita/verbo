import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ServiceBogotaView } from "@/components/service-bogota-view";
import { ServiceColombiaView } from "@/components/service-colombia-view";
import { ServiceIdentityView } from "@/components/service-identity-view";
import { ServiceNamingView } from "@/components/service-naming-view";
import { ServiceRealEstateView } from "@/components/service-real-estate-view";
import { ServiceStrategyView } from "@/components/service-strategy-view";
import type { CaseImage, CaseStudy } from "@/lib/case-study";
import { getCaseStudies } from "@/lib/projects";
import { createMetadata, jsonLdService } from "@/lib/seo";
import { getServicePage, servicePages, type PhotoRef } from "@/lib/service-pages";
import { getServices } from "@/lib/services";
import { projectConfig } from "@/project.config";

// Service pages exist only in Spanish. Their copy lives in lib/service-pages.ts.
const LOCALE = "es";

export function findPhoto(studies: readonly CaseStudy[], ref: PhotoRef | undefined): CaseImage | undefined {
  const [slug, slot] = ref?.split(":") ?? [];
  const study = studies.find((item) => item.slug === slug);
  if (!study || !slot) {
    return undefined;
  }
  if (slot === "hero") return study.hero;
  if (slot === "wide") return study.gallery.wide;
  if (slot === "plate") return study.gallery.plate;
  const index = Number(slot.slice(-1));
  if (slot.startsWith("trio")) return study.gallery.trio[index];
  if (slot.startsWith("pair")) return study.pair[index];
  return study.visible.items[index]?.image;
}

export function serviceStaticParams() {
  return servicePages.map(({ slug }) => ({ slug }));
}

export function serviceMetadata(slug: string): Metadata {
  const page = getServicePage(slug);
  if (!page) {
    return {};
  }
  return createMetadata(
    projectConfig,
    { title: page.title, description: page.description, path: `/${page.slug}`, only: LOCALE },
    LOCALE,
  );
}

export async function ServicePage({ slug }: { slug: string }) {
  const page = getServicePage(slug);
  if (!page) {
    notFound();
  }
  const [allServices, studies] = await Promise.all([getServices(LOCALE), getCaseStudies(LOCALE)]);
  // Both lists follow the order set on the page. A project or service missing from Sanity is left out.
  const projects = (page.work?.items ?? []).flatMap((item) => {
    const study = studies.find(({ slug }) => slug === item.caseSlug);
    const photo = findPhoto(studies, item.photo);
    return study && photo ? { slug: study.slug, name: study.name, body: item.body, photo } : [];
  });
  const services = page.services.slugs.flatMap(
    (serviceSlug) => allServices.find((service) => service.slug === serviceSlug) ?? [],
  );

  return (
    <>
      <JsonLd
        data={jsonLdService(
          projectConfig,
          {
            name: page.h1,
            description: page.description,
            path: `/${page.slug}`,
            serviceType: page.serviceType,
            areaServed: page.areaServed,
          },
          LOCALE,
        )}
      />
      {page.strategy ? (
        <ServiceStrategyView
          page={page}
          strategy={page.strategy}
          changes={page.strategy.changes.items.flatMap((item) => {
            const study = studies.find(({ slug }) => slug === item.caseSlug);
            const pair = study?.shift.pairs[item.pair];
            const photo = findPhoto(studies, item.photo);
            return study && pair && photo ? { slug: study.slug, name: study.name, from: pair.from, to: pair.to, photo } : [];
          })}
          services={services}
          locale={LOCALE}
        />
      ) : page.colombia ? (
        <ServiceColombiaView
          page={page}
          hero={page.colombia.hero.flatMap((ref) => findPhoto(studies, ref) ?? [])}
          situations={{
            title: page.colombia.situations.title,
            items: page.colombia.situations.items.flatMap((item) => {
              const photo = findPhoto(studies, item.photo);
              return photo ? { ...item, photo } : [];
            }),
          }}
          services={services.map((service) => ({
            ...service,
            photo: findPhoto(studies, page.colombia?.servicePhotos[service.slug]),
          }))}
          locale={LOCALE}
        />
      ) : page.identity ? (
        <ServiceIdentityView
          page={page}
          hero={findPhoto(studies, page.identity.hero)}
          assembly={{
            ...page.identity.assembly,
            pieces: page.identity.assembly.pieces.map((piece) => ({ label: piece.label, photo: findPhoto(studies, piece.photo) })),
          }}
          projects={projects}
          services={services}
          locale={LOCALE}
        />
      ) : page.realEstate ? (
        <ServiceRealEstateView
          page={page}
          hero={findPhoto(studies, page.realEstate.hero)}
          projects={projects}
          uses={page.realEstate.uses.flatMap((use) => {
            const photo = findPhoto(studies, use.photo);
            return photo ? { label: use.label, photo } : [];
          })}
          services={services}
          locale={LOCALE}
        />
      ) : page.slug === "naming" ? (
        <ServiceNamingView page={page} names={projects} services={services} locale={LOCALE} />
      ) : (
        <ServiceBogotaView page={page} projects={projects} services={services} locale={LOCALE} />
      )}
    </>
  );
}
