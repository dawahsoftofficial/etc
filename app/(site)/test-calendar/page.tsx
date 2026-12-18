import { redirect } from "next/navigation";
import { getLatestNotices } from "@/lib/content/notices";

// The menu's "Test Calendar" link: the newest published schedule notice (the current year's calendar), or the schedule list.
export default async function TestCalendarPage(): Promise<never> {
  const [calendar] = await getLatestNotices(1, "SCHEDULE");
  redirect(calendar ? `/news/${calendar.slug}` : "/news?type=schedule");
}
