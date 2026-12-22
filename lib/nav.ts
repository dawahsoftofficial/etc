// Site navigation, ported from mockup/assets/js/partials.js (NAV) with routes mapped to the Next.js app.
import { withoutSitePrefix } from "./site-path";

export type NavId = "about" | "tests" | "candidate" | "institutions" | "quality" | "news" | "gallery" | "contact";
/** A menu link; the optional third item lists links shown indented beneath it. */
export type NavLink = [label: string, href: string, children?: NavLink[]];
/** A labelled column of links inside one menu panel. */
export type NavGroup = { label: string; links: NavLink[] };
/**
 * `links` is every link in the section; sections with `groups` show them in labelled columns. `button` is a second
 * button shown beside "Go to …" in the menu panel.
 */
export type NavItem = { id: NavId; label: string; href: string; blurb: string; links: NavLink[]; groups?: NavGroup[]; button?: NavLink };

/**
 * "Get in Touch" goes to HEC's online help desk. The site's own /contact page is kept but not live: it redirects here
 * (see CONTACT_PAGE_LIVE in app/(site)/contact/page.tsx).
 */
export const HELP_DESK_URL = "https://onlinehelp.hec.gov.pk";

const NEWS_AND_RESOURCES: NavGroup[] = [
  {
    label: "News & Updates",
    links: [
      [
        "Admissions / Projects",
        "/open-applications",
        [
          ["New Projects", "/open-applications"],
          ["Past Projects", "/open-applications?status=closed"],
          ["Incoming Projects", "/open-applications?status=incoming"],
        ],
      ],
      ["Notifications", "/resources?type=notification"],
      ["Advertisements", "/advertisements"],
    ],
  },
  {
    label: "Resources",
    links: [
      ["Answer Keys", "/answer-keys"],
      ["Roll No Slip", "/roll-no-slip"],
      ["Content Weightages / Syllabus", "/resources?type=syllabus"],
      ["Sample Papers", "/resources?type=sample-paper"],
      ["Test Calendar", "/test-calendar"],
      ["Important Instructions & SOPs / Guidelines", "/resources?type=guide"],
      ["FAQs", "/faqs"],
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
    blurb: "Admissions and projects, notifications and adverts, plus answer keys, syllabi, sample papers and the test calendar.",
    links: NEWS_AND_RESOURCES.flatMap((g) => g.links),
    groups: NEWS_AND_RESOURCES,
    button: ["Results", "/results"],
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
    href: HELP_DESK_URL,
    blurb: "Reach the ETC helpline, email support or our offices.",
    links: [],
  },
];

// Sections hidden from the header menu (desktop mega-menu and phone drawer). Their pages stay live and are linked
// from the footer, quick links and page content.
const HIDDEN_FROM_HEADER: NavId[] = ["candidate", "institutions"];

/** The header menu's sections. */
export const HEADER_NAV: NavItem[] = NAV.filter((item) => !HIDDEN_FROM_HEADER.includes(item.id));

/** The nav section a pathname belongs to (detail pages map to their parent). */
export function activeSection(rawPath: string): NavId | undefined {
  const pathname = withoutSitePrefix(rawPath);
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
    "open-applications": "news",
    candidates: "news",
    "test-calendar": "news",
    "roll-no-slip": "news",
    faqs: "news",
    gallery: "gallery",
    resources: "news",
    contact: "contact",
  };
  return map[seg];
}
