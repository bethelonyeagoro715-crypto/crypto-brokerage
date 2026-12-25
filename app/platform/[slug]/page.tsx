import { PLATFORM_PAGES, getPlatformMeta } from "@/lib/platformData";
import PlatformClient from "./PlatformClient";

export function generateStaticParams() {
  return PLATFORM_PAGES.map((p) => ({ slug: p.slug }));
}

export default async function PlatformPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = getPlatformMeta(slug);
  return <PlatformClient meta={meta} />;
}