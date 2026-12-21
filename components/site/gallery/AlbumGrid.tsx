import Link from "next/link";
import Image from "@/components/ui/image";
import { Icon } from "@/components/ui/icon";
import { NewBadge } from "@/components/site/StatusChip";
import type { GalleryAlbumCard } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

/** Album cards for /gallery: cover photo, title, event date and photo count. */
export function AlbumGrid({ albums }: { albums: GalleryAlbumCard[] }) {
  return (
    <section aria-labelledby="albums-title" className="mx-auto max-w-site px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <h2 id="albums-title" className="font-serif text-2xl font-semibold text-ink sm:text-3xl">Albums</h2>
        {albums.length > 0 && <p className="text-sm text-muted">{albums.length} {albums.length === 1 ? "album" : "albums"}</p>}
      </div>
      {albums.length === 0 ? (
        <p className="mt-6 rounded-xl border border-line bg-mint-50 p-6 text-muted">Photo albums will appear here when they are available.</p>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((a) => (
            <li key={a.slug}>
              <Link
                href={`/gallery/${a.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card hover:border-green-500 hover:shadow-lift motion-safe:transition-shadow"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-mint-50">
                  {a.cover && (
                    <Image
                      src={a.cover.url}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 392px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
                    />
                  )}
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-green-950/80 px-2.5 py-1 text-xs font-semibold text-white">
                    <Icon name="image" className="size-3.5" />
                    {a.photoCount} {a.photoCount === 1 ? "photo" : "photos"}
                  </span>
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <time dateTime={a.eventDate} className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                    {formatDate(a.eventDate)}
                  </time>
                  <span className="mt-2 font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline">
                    {a.isNew && <NewBadge />}
                    {a.title}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
