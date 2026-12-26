import type { WorkCase } from "@/lib/home-content";
import { ResponsiveImage } from "./responsive-image";
import { TransitionLink } from "./transition-link";
import { ViewSquare } from "./view-square";

const imageBorders = [
  "var(--trail-blue)",
  "var(--trail-amber)",
  "var(--trail-yellow)",
  "var(--foreground)",
] as const;

/** Project card for /work and the service pages. Render it inside a list. */
export function CaseCard({
  item,
  index,
  heading: Heading = "h2",
}: {
  item: WorkCase;
  index: number;
  heading?: "h2" | "h3";
}) {
  return (
    <li data-coordinate-project="" className="relative grid content-start gap-4">
      <div className="relative border-2 bg-surface" style={{ borderColor: imageBorders[index % imageBorders.length] }}>
        <ResponsiveImage
          src={item.image}
          alt={item.alt}
          width={item.width}
          height={item.height}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="aspect-[4/3] h-auto w-full object-cover"
          style={{ objectPosition: item.focus }}
          fallback={<p className="px-4 py-16 text-sm">{item.name}</p>}
        />
        {item.href ? <ViewSquare /> : null}
      </div>
      <p className="text-sm font-normal leading-relaxed">{item.tag}</p>
      <Heading className="text-[clamp(2rem,3vw,3.25rem)] font-medium leading-[1.02] tracking-[-0.04em]">
        {item.href ? (
          <TransitionLink
            href={item.href}
            className="after:absolute after:inset-0 after:z-[2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            {item.name}
          </TransitionLink>
        ) : (
          item.name
        )}
      </Heading>
      <p className="max-w-[56ch] text-base font-normal leading-relaxed text-copy">{item.description}</p>
      <p className="text-sm font-normal leading-relaxed">{item.services}</p>
    </li>
  );
}
