import Image from "@/components/ui/image";
import { Icon } from "@/components/ui/icon";
import type { Advert } from "@/lib/content/advertisements";

/** The advert's poster cropped to its top (where the headline is), or a file tile for a PDF. Opens the full advert. */
export function AdvertPoster({ advert: a, sizes, priority = false }: { advert: Advert; sizes: string; priority?: boolean }) {
  return (
    <a
      href={a.file.url}
      target="_blank"
      rel="noopener"
      className="group relative block aspect-[3/4] overflow-hidden rounded-xl border border-line bg-cream-50 focus-visible:outline-offset-4"
    >
      {a.file.isImage ? (
        <Image src={a.file.url} alt={a.file.alt} fill sizes={sizes} priority={priority} className="object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.02]" />
      ) : (
        <span className="grid h-full place-items-center p-6 text-center text-green-800">
          <span>
            <Icon name="file" className="mx-auto size-12" />
            <span className="mt-3 block font-semibold">{a.file.kind} advertisement</span>
            <span className="mt-1 block text-sm text-muted">{a.file.sizeLabel}</span>
          </span>
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-green-950/80 px-3 py-2 text-sm font-semibold text-white">
        <Icon name="expand" className="size-4" /> View full advert<span className="sr-only"> ({a.file.kind}, {a.file.sizeLabel}, opens in a new tab)</span>
      </span>
    </a>
  );
}
