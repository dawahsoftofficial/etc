// Content update (Dec 2026): the "Purpose of the Test" text for the six national and customised tests, from the client's
// "Website content update" document. The new text is in prisma/seed-data/mockup.json (used by the seed for empty databases).
// For existing databases this replaces a purpose only while it still equals the old seeded text, so anything an editor changed
// in the admin panel is left alone; pass --force to replace edited text too.
//
// Usage: npx tsx scripts/apply-test-purposes.ts                  (dry run: prints what would change)
//        npx tsx scripts/apply-test-purposes.ts --apply          (writes, and records each change in the audit log)
//        npx tsx scripts/apply-test-purposes.ts --apply --force  (also replaces purposes edited in the admin panel)
// Afterwards restart the app (or clear .next/cache) so cached pages pick up the new content.
import { PrismaClient } from "@prisma/client";
import data from "../prisma/seed-data/mockup.json";

const apply = process.argv.includes("--apply");
const force = process.argv.includes("--force");
const prisma = new PrismaClient();

// The purposes seeded before this update, by test slug.
const OLD_PURPOSES: Record<string, string> = {
  "lat":
    "To make sure that only students with the basic reasoning, language and general knowledge needed for legal study enter law programmes. Following the Supreme Court’s decision on legal education reforms, LAT is mandatory for admission to LLB programmes in all public and private universities and law colleges in Pakistan.",
  "hat":
    "Eligibility for HEC scholarship awards and for MS/MPhil admissions in public and private universities. HAT-General is offered in five categories, grouped by broad field of study, so that candidates are assessed in a context close to their own discipline.",
  "usat":
    "A standardized test for admission to undergraduate programmes and for HEC undergraduate scholarships. USAT is offered in six categories matched to the candidate’s intermediate stream, and every version has the same two-part structure.",
  "haat":
    "Eligibility for HEC scholarship awards and for PhD admissions in public and private universities. HAAT-Subject combines general aptitude with subject-specific achievement, so it shows both how well a candidate reasons and how deeply they know their own field.",
  "law-gat":
    "To confirm that law graduates meet a minimum standard of legal knowledge before entering practice. LAW-GAT is mandatory for law graduates who wish to enrol as Advocates in any Bar Council.",
  "customized":
    "ETC builds tests to order: recruitment tests for specific cadres, admission tests for individual universities (for example the Quaid-i-Azam University undergraduate admission test and MDCAT for SZABMU), scholarship tests, psychometric and personality evaluations, skill assessments and screening tests.",
};

async function main() {
  const db = new URL(process.env.DATABASE_URL ?? "").pathname.slice(1);
  console.log(`${apply ? "Applying" : "Dry run"} against database ${db}`);
  let changed = 0;
  for (const [slug, old] of Object.entries(OLD_PURPOSES)) {
    const next = data.tests.find((t) => t.slug === slug)!.purpose;
    const row = await prisma.test.findUnique({ where: { slug }, select: { id: true, code: true, purpose: true } });
    if (!row || row.purpose === next) continue; // missing, or already up to date
    if (row.purpose !== old && !force) {
      console.log(`  skip ${slug}: purpose was edited in the admin panel (use --force to replace it)`);
      continue;
    }
    if (apply) {
      await prisma.test.update({ where: { slug }, data: { purpose: next } });
      await prisma.auditLog.create({
        data: { action: "UPDATE", entity: "Test", entityId: String(row.id), summary: `${row.code}: new “Purpose of the Test” text (Dec 2026 content update)` },
      });
    }
    console.log(`  ${apply ? "changed" : "would change"} ${slug}`);
    changed++;
  }
  if (!changed) console.log("  nothing to change");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
