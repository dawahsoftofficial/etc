// Plain, serialisable shapes returned by lib/content/* (cached as JSON; dates are "YYYY-MM-DD").
import type {
  FaqCategory,
  LeaderRole,
  NoticeType,
  ResourceType,
  Status,
  TestCategory,
} from "@prisma/client";

export type MediaRef = { url: string; alt: string; width: number | null; height: number | null };
/** One photo in an album; title is its caption, or the album title when it has none. */
export type GalleryPhoto = MediaRef & { key: string; title: string };
export type GalleryAlbumCard = {
  slug: string;
  title: string;
  eventDate: string;
  description: string;
  isNew: boolean;
  photoCount: number;
  cover: MediaRef | null;
};
export type GalleryAlbum = GalleryAlbumCard & { photos: GalleryPhoto[] };

export type TestCard = {
  slug: string;
  code: string;
  name: string;
  short: string;
  category: TestCategory;
  level: string;
  audience: string;
  fee: number | null;
  frequency: string;
  image: MediaRef | null;
};

export type UsatCategory = { code: string; stream: string; subjects: string; levels: number[] };
export type Tos = { levels: string[]; rows: { area: string; v: number[]; total: number; subtotal?: boolean }[] };

export type NoticeRow = {
  slug: string;
  title: string;
  type: NoticeType;
  testSlug: string | null;
  testCode: string;
  status: Status;
  summary: string;
  publishedAt: string;
  deadline: string | null;
  isSample: boolean;
  /** Admin ticked “Mark as new”. */
  isNew: boolean;
};

export type ResourceCard = {
  id: number;
  title: string;
  type: ResourceType;
  testCode: string;
  fileUrl: string;
  /** "PDF", "Word", "Excel"… */
  fileKind: string;
  sizeLabel: string;
  date: string;
  isSample: boolean;
  isNew: boolean;
};

export type ScheduleItem = {
  session: string;
  testSlug: string;
  testCode: string;
  regCloses: string;
  testDate: string;
  status: Status;
};

export type TestDetail = TestCard & {
  purpose: string;
  eligibility: string;
  measures: string;
  frequencyNote: string;
  validity: string | null;
  resultsUse: string;
  patternNote: string;
  reliability: string;
  syllabus: string[];
  categories: UsatCategory[] | null;
  tos: Tos | null;
  sections: { name: string; items: string | null; detail: string }[];
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  notices: NoticeRow[];
  resources: ResourceCard[];
  schedule: ScheduleItem | null;
};

export type NoticeDetail = NoticeRow & {
  bodyHtml: string;
  /** Image attachments also carry their alt text and size so the page can show them in full. */
  attachments: { label: string; url: string; fileKind: string; sizeLabel: string; image: { alt: string; width: number; height: number } | null }[];
  related: NoticeRow[];
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
};

export type Paged<T> = { items: T[]; total: number; page: number; pages: number };

/** answer is sanitised HTML; answerText is its plain text for search. */
export type FaqItem = { id: number; category: FaqCategory; question: string; answer: string; answerText: string };

export type HeroSlideItem = {
  id: number;
  eyebrow: string;
  title: string;
  body: string;
  image: MediaRef;
  cta1Label: string | null;
  cta1Href: string | null;
  cta2Label: string | null;
  cta2Href: string | null;
};

export type StatItem = { value: number; label: string; note: string };

export type LeaderItem = {
  role: LeaderRole;
  name: string;
  title: string;
  quote: string;
  messageHtml: string;
  photo: MediaRef | null;
};
