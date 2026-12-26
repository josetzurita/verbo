import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ServiceDetailView, type GalleryItem } from "@/components/service-detail-view";
import { getContent } from "@/lib/content";
import { localePath, type Locale } from "@/lib/i18n";
import { getCaseStudies } from "@/lib/projects";
import { createMetadata, jsonLdService } from "@/lib/seo";
import { getManualPages, getServiceDetail, hasServiceDetail, MANUAL_HREF, serviceDetailPath } from "@/lib/service-details";
import { getServices } from "@/lib/services";
import { projectConfig } from "@/project.config";
import { findPhoto } from "./service-page";

export async function serviceDetailStaticParams() {
  return (await getServices()).filter(({ slug }) => hasServiceDetail(slug)).map(({ slug }) => ({ slug }));
}

export function serviceDetailMetadata(slug: string, locale: Locale): Metadata {
  const detail = getServiceDetail(slug, locale);
  if (!detail) {
    return {};
  }
  return createMetadata(
    projectConfig,
    { title: detail.metaTitle, description: detail.metaDescription, path: serviceDetailPath(slug) },
    locale,
  );
}

export async function ServiceDetailPage({ slug, locale }: { slug: string; locale: Locale }) {
  const detail = getServiceDetail(slug, locale);
  const [services, studies] = await Promise.all([getServices(locale), getCaseStudies(locale)]);
  const index = services.findIndex((service) => service.slug === slug);
  const service = services[index];
  if (!detail || !service) {
    notFound();
  }
  const title = detail.title ?? service.title;
  // Start with the service that follows, so the first link is always the next one.
  const others = [...services.slice(index + 1), ...services.slice(0, index)].filter((item) => hasServiceDetail(item.slug));
  // A project missing from Sanity is left out.
  const gallery = detail.gallery.photos.flatMap((ref): GalleryItem[] => {
    const study = studies.find((item) => ref.startsWith(`${item.slug}:`));
    const photo = findPhoto(studies, ref);
    return study && photo ? [{ key: ref, label: study.name, href: localePath(locale, `/work/${study.slug}/`), photo }] : [];
  });
  const manual = slug === "brand-book"
    ? getManualPages(locale).map((page): GalleryItem => ({
        key: page.src,
        label: page.label,
        href: MANUAL_HREF,
        photo: { src: page.src, alt: page.alt, width: 1200, height: 800 },
      }))
    : [];
  const related = getContent(locale).serviceLinks.filter((link) =>
    detail.related?.some((item) => link.href === `/${item}/`),
  );

  return (
    <>
      <JsonLd
        data={jsonLdService(
          projectConfig,
          {
            name: title.join(" "),
            description: detail.metaDescription,
            path: serviceDetailPath(slug),
            serviceType: service.name,
            areaServed: { type: "Country", name: "Colombia" },
          },
          locale,
        )}
      />
      <ServiceDetailView
        service={service}
        title={title}
        detail={detail}
        gallery={gallery}
        manual={manual}
        related={related}
        others={others.map((item) => ({ slug: item.slug, name: item.name }))}
        locale={locale}
      />
    </>
  );
}
