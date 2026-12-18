// Site navigation, ported from mockup/assets/js/partials.js (NAV) with routes mapped to the Next.js app.
import { withoutSitePrefix } from "./site-path";

export type NavId = "about" | "tests" | "candidate" | "institutions" | "quality" | "news" | "gallery" | "contact";
export type NavLink = [label: string, href: string];
/** A labelled column of links inside one menu panel. */
export type NavGroup = { label: string; links: NavLink[] };
/** `links` is every link in the section; sections with `groups` show them in labelled columns. */
export type NavItem = { id: NavId; label: string; href: string; blurb: string; links: NavLink[]; groups?: NavGroup[] };

const NEWS_AND_RESOURCES: NavGroup[] = [
  {
    label: "News & notices",
    links: [
      ["Admissions", "/news?type=admission"],
      ["Schedules", "/news?type=schedule"],
      ["Recruitment", "/news?type=recruitment"],
      ["Advertisements", "/advertisements"],
      ["Results", "/results"],
      ["Answer keys", "/answer-keys"],
    ],
  },
  {
    label: "Resources",
    links: [
      ["Resource library", "/resources"],
      ["Syllabi", "/resources?type=syllabus"],
      ["Sample papers", "/resources?type=sample-paper"],
      ["Guides", "/resources?type=guide"],
      ["Notifications", "/resources?type=notification"],
    ],
  },
];

export const NAV: NavItem[] = [
  {
    id: "about",
    label: "About ETC",
    href: "/about",
    blurb: "Pakistan's national testing body under the Higher Education Commission.",
    links: [
      ["Overview", "/about#overview"],
      ["Vision & mission", "/about#vision"],
      ["ETC objectives", "/about#objectives"],
      ["Leadership messages", "/about#leadership"],
      ["Our journey", "/about#history"],
      ["Legal mandate", "/about#mandate"],
      ["Governance", "/about#governance"],
    ],
  },
  {
    id: "tests",
    label: "Tests & Assessments",
    href: "/tests",
    blurb: "Six national standardized tests plus customized assessments.",
    links: [
      ["LAT — Law Admission Test", "/tests/lat"],
      ["LAW-GAT — Law Graduate Assessment", "/tests/law-gat"],
      ["HAT-General", "/tests/hat"],
      ["HAAT-Subject", "/tests/haat"],
      ["USAT", "/tests/usat"],
      ["NSCT — Computing & IT graduates", "/tests/nsct"],
      ["Customized tests", "/tests/customized"],
    ],
  },
  {
    id: "candidate",
    label: "Candidate Services",
    href: "/candidate-services",
    blurb: "Guidance and links for registration, admit cards and results.",
    links: [
      ["Test schedules", "/candidate-services#schedule"],
      ["Registration guidance", "/candidate-services#register"],
      ["Admit cards", "/candidate-services#admit-card"],
      ["Results", "/candidate-services#results"],
      ["Answer keys", "/answer-keys"],
      ["Test-day guide", "/candidate-services#test-day"],
      ["Accessibility & accommodations", "/candidate-services#accessibility"],
      ["Help & FAQs", "/faqs"],
    ],
  },
  {
    id: "institutions",
    label: "Institutional Solutions",
    href: "/institutions",
    blurb: "Assessment services for universities, departments and regulators.",
    links: [
      ["Admissions testing", "/institutions#services"],
      ["Recruitment & screening", "/institutions#services"],
      ["Scholarship assessments", "/institutions#services"],
      ["How an engagement works", "/institutions#process"],
      ["Our clients", "/institutions#clients"],
      ["Submit an enquiry", "/institutions#enquiry"],
    ],
  },
  {
    id: "quality",
    label: "Quality & Methods",
    href: "/quality",
    blurb: "How every question is written, reviewed, piloted and checked.",
    links: [
      ["Test development", "/quality#workflow"],
      ["The item bank", "/quality#item-bank"],
      ["Psychometric analysis", "/quality#psychometrics"],
      ["Quality assurance", "/quality#qa"],
      ["Fairness & security", "/quality#security"],
    ],
  },
  {
    id: "news",
    label: "News & Resources",
    href: "/news",
    blurb: "Official announcements, adverts and results, plus syllabi, sample papers and guides to download.",
    links: NEWS_AND_RESOURCES.flatMap((g) => g.links),
    groups: NEWS_AND_RESOURCES,
  },
  {
    id: "gallery",
    label: "Gallery",
    href: "/gallery",
    blurb: "Photos from the ETC website.",
    links: [],
  },
  {
    id: "contact",
    label: "Get in Touch",
    href: "/contact",
    blurb: "Reach the ETC helpline, email support or our offices.",
    links: [],
  },
];

// Sections hidden from the header menu (desktop mega-menu and phone drawer). Their pages stay live and are linked
// from the footer, quick links and page content.
const HIDDEN_FROM_HEADER: NavId[] = ["candidate", "institutions"];

/** The header menu's sections. */
export const HEADER_NAV: NavItem[] = NAV.filter((item) => !HIDDEN_FROM_HEADER.includes(item.id));

/** The nav section a pathname belongs to (detail pages map to their parent; FAQs sit under Candidate Services). */
export function activeSection(rawPath: string): NavId | undefined {
  const pathname = withoutSitePrefix(rawPath);
  if (pathname === "/faqs") return "candidate";
  const seg = pathname.split("/")[1];
  const map: Record<string, NavId> = {
    about: "about",
    tests: "tests",
    "candidate-services": "candidate",
    institutions: "institutions",
    quality: "quality",
    news: "news",
    results: "news",
    "answer-keys": "news",
    advertisements: "news",
    gallery: "gallery",
    resources: "news",
    contact: "contact",
  };
  return map[seg];
}
