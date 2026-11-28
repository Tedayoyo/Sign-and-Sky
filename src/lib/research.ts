// The archived, pre-registered verification run (research/results-2026-11-13), built by scripts/build_research_data.py.
// Shown as it is: the site never recomputes or adjusts these numbers.
import data from "@/data/research.json";

export type VTest = {
  sign_id: number; sign: string; status: "confirmed" | "timing_provisional"; rule: string; test: number; obs: string; outcome: string;
  start: string; end: string; total_mm: number; max_day_mm: number; ref_years: number; happened: number; percentile: number; P: number;
  score: number; trust: string; base_rate: number; b: number; null_mean: number; p_value: number;
};
export type VSign = { sign_id: number; sign: string; status: string; rule: string; category: string; field_score: number; rescored: number; trust: string; null_mean: number; skill_vs_null: number; base_rate: number; p_value: number; n_tests: number };
export type VBranch = { sign_id: number; sign: string; branch: string; obs: string; outcome: string; start: string; end: string; total_mm: number; percentile: number; score: number; null_mean: number; p_value: number };
export type VStandard = { set: string; n: number; hits: number; expected_hits: number; PC: number; PC_chance: number; HSS: number; BSS: number; p_exact: number };
type Series = { annual: { year: number; mm: number }[]; seasons: { belg: { year: number; mm: number }[]; kiremt: { year: number; mm: number }[] }; normal_1991_2020: number; monthly_normal_1991_2020: number[]; season_normal_1991_2020: { belg: number; kiremt: number } };

export const RESEARCH = data as unknown as {
  run: { generated: string; specs_fixed: string; primary: string; configurations: number; source: string };
  standard: VStandard[];
  tests: VTest[];
  signs: VSign[];
  branches: VBranch[];
  era5land: Record<string, { happened: number; score: number; total_mm: number }>;
  score_range: Record<string, [number, number]>;
  null: Record<string, [number, number, number][]>;
  datasets: Record<string, { rows: number; missing: number; first: string; last: string; downloaded_utc: string; api: string; collection: string | null }>;
  rainfall: { chirps: Series; era5_land: Series };
};

export const testsFor = (n: number) => RESEARCH.tests.filter((t) => t.sign_id === n);
export const verifiedSign = (n: number) => RESEARCH.signs.find((s) => s.sign_id === n);
export const branchesFor = (n: number) => RESEARCH.branches.filter((b) => b.sign_id === n);

/** Field test with farmers, November 2026 (manuscript section 4.3; aggregates only). */
export const FIELD_TEST = { farmers: 63, identified: 52, understoodPct: 90, matchedPct: 79, signsDescribed: 9, seconds: 6 };
