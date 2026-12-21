// @vitest-environment jsdom
import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { Footer } from "@/components/site/Footer";
import { settingsInput } from "@/lib/validation/content";
import { settingsDefaults } from "@/prisma/seed-data/settings";

afterEach(cleanup);

const OFFICIAL = [
  ["ETC on Facebook", "https://www.facebook.com/etcpakistanofficial"],
  ["ETC on Instagram", "https://www.instagram.com/etcpakistan"],
  ["ETC on TikTok", "https://www.tiktok.com/@etcpakistanofficial"],
  ["ETC on YouTube", "https://www.youtube.com/@etcpakistanofficial"],
  ["ETC on LinkedIn", "https://www.linkedin.com/company/etcpakistan"],
] as const;

describe("footer social links", () => {
  test("links ETC's five official accounts, opening safely in a new tab", () => {
    render(<Footer settings={settingsDefaults} />);
    const links = within(screen.getByTestId("social-links")).getAllByRole("link");
    expect(links.map((a) => [a.getAttribute("aria-label"), a.getAttribute("href")])).toEqual(OFFICIAL);
    for (const a of links) {
      expect(a.getAttribute("target")).toBe("_blank");
      expect(a.getAttribute("rel")).toBe("noopener noreferrer");
      expect(a.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    }
  });

  test("a network with an empty link in Settings is hidden", () => {
    render(<Footer settings={{ ...settingsDefaults, socialTiktokUrl: "" }} />);
    expect(screen.queryByRole("link", { name: "ETC on TikTok" })).toBeNull();
    expect(within(screen.getByTestId("social-links")).getAllByRole("link")).toHaveLength(4);
  });

  test("settings accept an empty or https:// social link and refuse anything else", () => {
    expect(settingsInput.safeParse({ ...settingsDefaults, socialYoutubeUrl: "" }).success).toBe(true);
    expect(settingsInput.safeParse({ ...settingsDefaults, socialYoutubeUrl: "http://youtube.com/x" }).success).toBe(false);
    expect(settingsInput.safeParse({ ...settingsDefaults, socialYoutubeUrl: "javascript:alert(1)" }).success).toBe(false);
  });
});
