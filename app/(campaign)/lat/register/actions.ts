"use server";

// Kept apart from the site's other form actions: while the site is private, this is the only one open to the public.
import { headers } from "next/headers";
import type { FormState } from "@/components/site/forms/FormShell";
import { prisma } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { getClientIp } from "@/lib/ip";
import { submitLat } from "@/lib/lat-registration";
import { latLimiter } from "@/lib/rate-limit";

export async function submitLatRegistration(_prev: FormState, fd: FormData): Promise<FormState> {
  return submitLat(fd, {
    ip: getClientIp(await headers()),
    limiter: latLimiter,
    salt: getEnv().IP_HASH_SALT,
    // One copy per person: sending the form again updates their details and keeps the ad that first brought them.
    store: async (d, ipHash) => {
      const { mobile, email, fullName, city, attempt } = d;
      await prisma.latRegistration.upsert({
        where: { mobile_email: { mobile, email } },
        create: { ...d, ipHash },
        update: { fullName, city, attempt, ipHash },
      });
    },
  });
}
