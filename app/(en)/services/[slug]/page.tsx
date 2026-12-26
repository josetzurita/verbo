import type { Metadata } from "next";
import { ServiceDetailPage, serviceDetailMetadata, serviceDetailStaticParams } from "@/components/pages/service-detail-page";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceDetailStaticParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return serviceDetailMetadata(slug, "en");
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return <ServiceDetailPage slug={slug} locale="en" />;
}
