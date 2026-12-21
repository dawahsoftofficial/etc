import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoGallery } from "@/components/site/gallery/PhotoGallery";
import { getGalleryAlbum } from "@/lib/content/gallery";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getGalleryAlbum((await params).slug);
  if (!a) return {};
  return pageMetadata({
    title: a.title,
    description: a.description ? a.description.slice(0, 160) : `${a.photoCount} photos from ${formatDate(a.eventDate)}.`,
    path: `/gallery/${a.slug}`,
  });
}

export default async function GalleryAlbumPage({ params }: Props) {
  const a = await getGalleryAlbum((await params).slug);
  if (!a) notFound();

  return (
    <>
      <section className="on-dark bg-green-900 text-white">
        <div className="mx-auto max-w-site px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-white/75">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-white hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/gallery" className="hover:text-white hover:underline">Gallery</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">Album</li>
            </ol>
          </nav>
          <time dateTime={a.eventDate} className="mt-5 block text-sm font-semibold uppercase tracking-wider text-gold-300">
            {formatDate(a.eventDate)}
          </time>
          <h1 className="mt-2 max-w-4xl font-serif text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">{a.title}</h1>
          {a.description && (
            <div className="mt-4 max-w-3xl space-y-3 text-base leading-relaxed text-white/85 sm:text-lg">
              {a.description.split(/\n{2,}/).map((para) => (
                <p key={para.slice(0, 40)}>{para}</p>
              ))}
            </div>
          )}
        </div>
      </section>
      <PhotoGallery photos={a.photos} label={`Photos: ${a.title}`} />
      <div className="mx-auto max-w-site px-4 pb-14 sm:px-6 lg:px-8">
        <Link href="/gallery" className="inline-flex items-center gap-1.5 rounded-md px-1 font-semibold text-green-700 hover:underline">
          ← All albums
        </Link>
      </div>
    </>
  );
}
