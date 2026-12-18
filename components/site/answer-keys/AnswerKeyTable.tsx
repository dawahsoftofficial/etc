"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { colourSwatch } from "@/lib/answer-keys";
import type { AnswerKeySet } from "@/lib/content/answer-keys";

/** One test's answer keys: a row per paper with a link per booklet colour. Long lists get a filter box. */
export function AnswerKeyTable({ set }: { set: AnswerKeySet }) {
  const id = useId();
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const papers = needle ? set.papers.filter((p) => p.paper.toLowerCase().includes(needle)) : set.papers;
  const named = set.papers.some((p) => p.paper);

  return (
    <div>
      {set.papers.length > 6 && (
        <div className="mb-4 max-w-md">
          <label htmlFor={id} className="block text-sm font-semibold">
            Find your paper
          </label>
          <input
            id={id}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="e.g. Manager or Category II"
            className="mt-1.5 w-full rounded-md border border-line bg-white px-4 py-2.5"
          />
          <p className="mt-1 text-xs text-muted" role="status">
            {papers.length} of {set.papers.length} papers shown
          </p>
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <caption className="sr-only">
            {set.title}: answer key files by {named ? "paper and " : ""}booklet colour
          </caption>
          <thead className="bg-mint-50 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                {named ? "Paper" : "Test"}
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Booklet colour
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {papers.map((p) => (
              <tr key={p.paper || "all"} className="align-top">
                <th scope="row" className="px-4 py-3 font-semibold text-ink">
                  {p.paper || set.testCode || "All candidates"}
                </th>
                <td className="px-4 py-3">
                  <ul className="flex flex-wrap gap-2">
                    {p.files.map((f) => {
                      const swatch = colourSwatch(f.label);
                      return (
                        <li key={f.url}>
                          <a
                            href={f.url}
                            target="_blank"
                            rel="noopener"
                            className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-1.5 font-semibold text-ink hover:border-green-700 hover:text-green-700"
                          >
                            {swatch ? (
                              <span className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-ink/25" style={{ backgroundColor: swatch }} aria-hidden="true" />
                            ) : (
                              <Icon name="file" className="h-4 w-4 text-green-700" />
                            )}
                            {f.label}
                            <span className="sr-only">
                              {" "}
                              answer key{p.paper ? ` for ${p.paper}` : ""}, {f.fileKind}, {f.sizeLabel} (opens in a new tab)
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </td>
              </tr>
            ))}
            {!papers.length && (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-center text-muted">
                  No paper matches “{q.trim()}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
