import type { Job } from "./jobs";

export type FilterOpts = {
  q?: string;
  country?: string;
  category?: string;
  type?: string;
  remote?: boolean;
  sort?: "date" | "relevance";
};

const isWordChar = (c: string) => /[a-z0-9+#.]/.test(c);

// "exact": token is a full word in hay ("react" inside "react developer").
// "prefix": token starts a word but extends it ("analyst" inside "analysts").
function wordMatch(hay: string, token: string): "exact" | "prefix" | "none" {
  if (!hay || !token) return "none";
  let i = hay.indexOf(token);
  while (i !== -1) {
    const before = i === 0 ? " " : hay[i - 1];
    const end = i + token.length;
    const after = end >= hay.length ? " " : hay[end];
    if (!isWordChar(before) && !isWordChar(after)) return "exact";
    if (!isWordChar(before)) return "prefix";
    i = hay.indexOf(token, i + 1);
  }
  return "none";
}

function recencyBonus(date: string | null): number {
  if (!date) return 0;
  const age = Date.now() - Date.parse(date);
  if (!Number.isFinite(age)) return 0;
  const days = age / 86400000;
  if (days <= 3) return 2;
  if (days <= 7) return 1;
  if (days <= 14) return 0.5;
  return 0;
}

export function relevanceScore(j: Job, tokens: string[]): number {
  const title = j.title.toLowerCase();
  const company = j.company.toLowerCase();
  const tags = j.tags.join(" ").toLowerCase();
  const location = j.location.toLowerCase();
  let score = 0;
  for (const t of tokens) {
    const tm = wordMatch(title, t);
    if (tm === "exact") score += 4;
    else if (tm === "prefix") score += 2;
    const gm = wordMatch(tags, t);
    if (gm === "exact") score += 1.5;
    else if (gm === "prefix") score += 0.75;
    if (wordMatch(company, t) !== "none") score += 1;
    if (wordMatch(location, t) !== "none") score += 1;
  }
  if (tokens.length > 1) {
    const phrase = tokens.join(" ");
    if (title.includes(phrase)) score += 3;
    else if (tags.includes(phrase) || location.includes(phrase)) score += 1.5;
  }
  return score + recencyBonus(j.date);
}

export function filterJobs(jobs: Job[], opts: FilterOpts): Job[] {
  const q = (opts.q || "").trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const filtered = jobs.filter((j) => {
    if (opts.remote === true && !j.remote) return false;
    if (opts.country && opts.country !== "all" && j.country !== opts.country) return false;
    if (opts.category && opts.category !== "all" && j.category !== opts.category) return false;
    if (opts.type && opts.type !== "all" && j.type !== opts.type) return false;
    if (q) {
      const hay = (j.title + " " + j.company + " " + j.tags.join(" ") + " " + j.location).toLowerCase();
      if (!tokens.every((t) => wordMatch(hay, t) !== "none")) return false;
    }
    return true;
  });
  if (tokens.length > 0 && opts.sort !== "date") {
    return filtered.sort(
      (a, b) =>
        relevanceScore(b, tokens) - relevanceScore(a, tokens) ||
        (b.date || "").localeCompare(a.date || "")
    );
  }
  return filtered.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export function facetCounts(jobs: Job[]): {
  country: Record<string, number>;
  category: Record<string, number>;
  type: Record<string, number>;
} {
  const out = { country: {} as Record<string, number>, category: {} as Record<string, number>, type: {} as Record<string, number> };
  for (const j of jobs) {
    out.country[j.country] = (out.country[j.country] || 0) + 1;
    out.category[j.category] = (out.category[j.category] || 0) + 1;
    if (j.type) out.type[j.type] = (out.type[j.type] || 0) + 1;
  }
  return out;
}

export const COUNTRY_LIST = [
  "remote", "india", "united states", "united kingdom", "germany", "canada", "france",
  "netherlands", "singapore", "australia", "spain", "poland", "middle east", "other",
];

export const CATEGORY_LIST = [
  "engineering", "data and ai", "design", "product", "marketing", "support", "finance", "hr", "sales", "healthcare", "other",
];

export const TYPE_LIST = ["full-time", "part-time", "contract", "internship"];
