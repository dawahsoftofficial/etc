import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ClientsMarquee, ExploreGrid, Numbers } from "@/components/site/home/HomeSections";
import { HomeNewsUpdates } from "@/components/site/home/HomeNewsUpdates";
import { HomeResources } from "@/components/site/home/HomeResources";
import { LatestAnnouncement } from "@/components/site/home/LatestAnnouncement";
import { applicationView } from "@/lib/applications";
import { getAdvertisements } from "@/lib/content/advertisements";
import { getAnswerKeys } from "@/lib/content/answer-keys";
import { getClients, getStats } from "@/lib/content/home";
import { getApplicationNotices, getLatestNotices } from "@/lib/content/notices";
import { searchResources } from "@/lib/content/resources";
import { todayInKarachi, toIsoDate } from "@/lib/format";

export const metadata: Metadata = pageMetadata({
  title: { absolute: "Education Testing Council | Higher Education Commission, Pakistan" },
  description:
    "Standardized, secure and merit-based assessment for admissions, scholarships, licensing and careers across Pakistan.",
  path: "/",
});

export default async function HomePage() {
  const [latest, applications, notifications, answerKeys, syllabi, samplePapers, stats, clients, adverts] = await Promise.all([
    getLatestNotices(1),
    getApplicationNotices(),
    searchResources({ type: "NOTIFICATION", page: 1 }),
    getAnswerKeys(),
    searchResources({ type: "SYLLABUS", page: 1 }),
    searchResources({ type: "SAMPLE_PAPER", page: 1 }),
    getStats(),
    getClients(),
    getAdvertisements(),
  ]);
  const today = toIsoDate(todayInKarachi());
  const open = applications.filter((n) => applicationView(n, today) === "new").sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""));
  const incoming = applications.filter((n) => applicationView(n, today) === "incoming");
  // most recently closed first
  const past = applications.filter((n) => applicationView(n, today) === "past").sort((a, b) => (b.deadline ?? "").localeCompare(a.deadline ?? ""));

  return (
    <>
      {latest[0] && <LatestAnnouncement key={latest[0].slug} notice={latest[0]} />}
      <HomeNewsUpdates incoming={incoming} open={open} past={past} notifications={notifications.items} adverts={adverts} stats={stats} today={today} />
      <HomeResources answerKeys={answerKeys} syllabi={syllabi.items} samplePapers={samplePapers.items} />
      <ExploreGrid />
      <Numbers stats={stats} />
      <ClientsMarquee clients={clients} />
    </>
  );
}
