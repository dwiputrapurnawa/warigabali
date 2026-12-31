import dataset from "../data/dewasa-rules.json";
import { dayNumberToISO, getPawukon, witaDayNumber } from "./pawukon";
import { firstSupportedDate, getSaka } from "./saka";
import type { DewasaCategory, DewasaItem, LunarPhaseType, PawukonInfo, SakaInfo } from "./types";

// Conditions are a selected subset of https://kalenderbali.org/referensialaayu.php.

const categories: ReadonlySet<string> = new Set<DewasaCategory>([
  "DEWA_YADNYA", "PITRA_YADNYA", "MANUSA_YADNYA", "RSI_YADNYA",
  "BHUTA_YADNYA", "AGRICULTURE", "CONSTRUCTION", "BUSINESS",
]);

type Condition = Partial<Record<keyof PawukonInfo["wewaran"] | "wuku", string>> & {
  phase?: LunarPhaseType;
  day?: number;
};
type RawCondition = Omit<Condition, "phase"> & { phase?: string };
type Rule = DewasaItem & { anyOf: readonly Condition[] };

function isCategory(category: string): category is DewasaCategory {
  return categories.has(category);
}

function parseCondition({ phase, ...condition }: RawCondition): Condition {
  if (phase !== undefined && phase !== "PENANGGAL" && phase !== "PANGELONG") {
    throw new Error(`Invalid Dewasa phase: ${phase}`);
  }
  return { ...condition, phase };
}

const rules = dataset.map(({ type, categories: rawCategories, anyOf, ...entry }): Rule => {
  if ((type !== "AYU" && type !== "ALA") || !rawCategories.every(isCategory)) {
    throw new Error(`Invalid Dewasa rule: ${entry.id}`);
  }
  return { ...entry, type, categories: rawCategories, anyOf: anyOf.map(parseCondition) };
});

type DewasaMatch = DewasaItem & { conditions: Condition[] };
type DewasaStatus = "recommended" | "caution" | "avoid";
type DewasaResult = { dateISO: string; status: DewasaStatus; matches: DewasaMatch[] };
type DewasaRangeError = "invalid-date" | "reversed-range" | "range-too-long";

export const maxDewasaSearchDays = 366;

function getMatches(pawukon: PawukonInfo, saka: SakaInfo, category?: DewasaCategory): DewasaMatch[] {
  const attributes: Readonly<Record<string, string | number>> = {
    ...Object.fromEntries(Object.entries(pawukon.wewaran).map(([key, item]) => [key, item.name])),
    wuku: pawukon.wuku.name,
    phase: saka.phase,
    day: saka.day,
  };
  const matches = (condition: Condition) => {
    const { phase, ...fields } = condition;
    return (phase === undefined || phase === saka.phase)
      && Object.entries(fields).every(([key, value]) => attributes[key] === value);
  };

  return rules.flatMap(({ anyOf, categories, description, ...rule }) => {
    if (category !== undefined && !categories.includes(category)) return [];
    const conditions = anyOf.filter(matches).map((condition) => ({ ...condition }));
    return conditions.length ? [{ ...rule, categories: [...categories], description: { ...description }, conditions }] : [];
  });
}

export function getDewasa(pawukon: PawukonInfo, saka: SakaInfo, category?: DewasaCategory): DewasaItem[] {
  return getMatches(pawukon, saka, category).map(({ id, name, type, categories, description }) => ({
    id, name, type, categories, description,
  }));
}

function parseCivilDay(iso: string): number | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso < firstSupportedDate) return;
  const date = new Date(`${iso}T00:00:00+08:00`);
  if (!Number.isFinite(date.getTime())) return;
  const day = witaDayNumber(date);
  if (dayNumberToISO(day) === iso) return day;
}

export function searchDewasa(from: string, to: string, category?: DewasaCategory):
  { results: DewasaResult[]; error?: never } | { results?: never; error: DewasaRangeError } {
  const start = parseCivilDay(from);
  const end = parseCivilDay(to);
  if (start === undefined || end === undefined) return { error: "invalid-date" };
  if (end < start) return { error: "reversed-range" };
  if (end - start >= maxDewasaSearchDays) return { error: "range-too-long" };

  const results: DewasaResult[] = [];
  for (let day = start; day <= end; day += 1) {
    const dateISO = dayNumberToISO(day);
    const date = new Date(`${dateISO}T00:00:00+08:00`);
    const matches = getMatches(getPawukon(date), getSaka(date), category);
    if (matches.length === 0) continue;

    const hasAyu = matches.some(({ type }) => type === "AYU");
    const hasAla = matches.some(({ type }) => type === "ALA");
    const status = hasAyu ? (hasAla ? "caution" : "recommended") : "avoid";
    results.push({ dateISO, status, matches });
  }
  return { results };
}
