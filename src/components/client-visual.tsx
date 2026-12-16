import Image from "next/image";
import type { Campaign } from "@/content/campaigns";

// A client's portrait or logo, treated like Andrea's portrait on the homepage: a soft blue glow
// behind it and a shadow that follows the outline, so the cut-out sits in the page instead of on
// top of it. The portrait files fade out at the bottom and wherever the photo was cropped, so no
// hard edge shows. The glow sits outside the faded box, so the box never shows as a rectangle.

type Visual = NonNullable<Campaign["visual"]>;

export function ClientVisual({
  visual,
  box,
  glow,
  fade,
  sizes,
  priority = false,
  top = false,
}: {
  visual: Visual;
  // Position, size and opacity of the image box, and of the larger glow area around it.
  box: string;
  glow: string;
  // CSS mask for the image box.
  fade: string;
  sizes: string;
  priority?: boolean;
  // Anchor the photo at the top of its box instead of the bottom.
  top?: boolean;
}) {
  const portrait = visual.kind === "portrait";
  return (
    <>
      <div
        aria-hidden
        className={`pointer-events-none absolute -z-10 ${glow} ${
          portrait
            ? "bg-[radial-gradient(closest-side,rgb(59_130_246/0.26),rgb(59_130_246/0.09)_55%,transparent)]"
            : "bg-[radial-gradient(closest-side,rgb(59_130_246/0.18),rgb(59_130_246/0.05)_55%,transparent)]"
        }`}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute -z-10 ${box}`}
        style={{ maskImage: fade, WebkitMaskImage: fade, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
      >
        {portrait ? (
          // Inset at the top and right, so the shadow around the head and shoulders has room
          // inside the box and never ends in a straight line.
          <div className={`absolute right-[5%] bottom-0 left-0 ${top ? "top-0" : "top-[6%]"}`}>
            <Image
              src={visual.src}
              alt=""
              fill
              priority={priority}
              sizes={sizes}
              className={`object-contain ${top ? "object-right-top" : "object-right-bottom"} drop-shadow-[0_24px_32px_rgb(59_130_246/0.22)]`}
            />
          </div>
        ) : (
          // Inset, so the logo's glow has room inside the box and is never cut off.
          <div className="absolute inset-y-[16%] right-[3%] left-0">
            <Image
              src={visual.src}
              alt=""
              fill
              priority={priority}
              sizes={sizes}
              className="object-contain object-right drop-shadow-[0_0_16px_rgb(59_130_246/0.6)]"
            />
          </div>
        )}
      </div>
    </>
  );
}
