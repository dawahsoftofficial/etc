import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import {
  Announcements,
  CandidateLinks,
  ClientsMarquee,
  HomeResults,
  Numbers,
} from "@/components/site/home/HomeSections";
import { HomeAdverts } from "@/components/site/home/HomeAdverts";
import { LatestAnnouncement } from "@/components/site/home/LatestAnnouncement";
import { getAdvertisements } from "@/lib/content/advertisements";
import { getClients, getSchedule, getStats } from "@/lib/content/home";
import { getLatestNotices } from "@/lib/content/notices";
import { todayInKarachi, toIsoDate } from "@/lib/format";

export const metadata: Metadata = pageMetadata({
  title: { absolute: "Education Testing Council | Higher Education Commission, Pakistan" },
  description:
    "Standardized, secure and merit-based assessment for admissions, scholarships, licensing and careers across Pakistan.",
  path: "/",
});

export default async function HomePage() {
  const [notices, results, schedule, stats, clients, adverts] = await Promise.all([
    getLatestNotices(5),
    getLatestNotices(3, "RESULT"),
    getSchedule(),
    getStats(),
    getClients(),
    getAdvertisements(),
  ]);
  const today = toIsoDate(todayInKarachi());

  return (
    <>
      {notices[0] && <LatestAnnouncement key={notices[0].slug} notice={notices[0]} />}
      <CandidateLinks />
      <HomeResults notices={results} aside={<HomeAdverts adverts={adverts} today={today} />} />
      <Announcements notices={notices} schedule={schedule} />
      <Numbers stats={stats} />
      <ClientsMarquee clients={clients} />
    </>
  );
}
