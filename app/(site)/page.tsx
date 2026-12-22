import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ClientsMarquee, ExploreGrid, Numbers } from "@/components/site/home/HomeSections";
import { HomeNewsUpdates } from "@/components/site/home/HomeNewsUpdates";
import { HomeResources } from "@/components/site/home/HomeResources";
import { HomePopup } from "@/components/site/home/HomePopup";
import { applicationView } from "@/lib/applications";
import { getAdvertisements } from "@/lib/content/advertisements";
import { getAnswerKeys } from "@/lib/content/answer-keys";
import { getClients, getStats } from "@/lib/content/home";
import { getApplicationNotices, getNewNotices } from "@/lib/content/notices";
import { searchResources } from "@/lib/content/resources";
import { getSettings } from "@/lib/content/settings";
import { todayInKarachi, toIsoDate } from "@/lib/format";

export const metadata: Metadata = pageMetadata({
  title: { absolute: "Education Testing Council | Higher Education Commission, Pakistan" },
  description:
    "Standardized, secure and merit-based assessment for admissions, scholarships, licensing and careers across Pakistan.",
  path: "/",
});

export default async function HomePage() {
  const [newNotices, applications, notifications, answerKeys, syllabi, samplePapers, stats, clients, adverts, settings] = await Promise.all([
    getNewNotices(),
    getApplicationNotices(),
    searchResources({ type: "NOTIFICATION", page: 1 }),
    getAnswerKeys(),
    searchResources({ type: "SYLLABUS", page: 1 }),
    searchResources({ type: "SAMPLE_PAPER", page: 1 }),
    getStats(),
    getClients(),
    getAdvertisements(),
    getSettings(),
  ]);
  const today = toIsoDate(todayInKarachi());
  const open = applications.filter((n) => applicationView(n, today) === "new").sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""));
  const incoming = applications.filter((n) => applicationView(n, today) === "incoming");
  // most recently closed first
  const past = applications.filter((n) => applicationView(n, today) === "past").sort((a, b) => (b.deadline ?? "").localeCompare(a.deadline ?? ""));
  // Homepage popup: what an admin ticked "Mark as new". Projects in the same order as the Admissions tab;
  // a new notice that is an admission project shows under Admission Projects, not again under Announcements.
  const projectSlugs = new Set(applications.map((n) => n.slug));
  const popup =
    settings.announcementPopup === "on" ? (
      <HomePopup
        projects={[...open, ...incoming, ...past].filter((n) => n.isNew)}
        answerKeys={answerKeys.filter((k) => k.isNew)}
        announcements={newNotices.filter((n) => !projectSlugs.has(n.slug))}
        notice={settings.popupNotice}
        today={today}
      />
    ) : null;

  return (
    <>
      {popup}
      <HomeNewsUpdates incoming={incoming} open={open} past={past} notifications={notifications.items} adverts={adverts} stats={stats} today={today} />
      <HomeResources answerKeys={answerKeys} syllabi={syllabi.items} samplePapers={samplePapers.items} />
      <ExploreGrid />
      <Numbers stats={stats} />
      <ClientsMarquee clients={clients} />
    </>
  );
}
