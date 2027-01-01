import { birthError, getBirthProfiles, writeBirthProfiles } from "./birth-profiles";

export function exportProfiles() {
  return JSON.stringify(getBirthProfiles(), null, 2);
}

export function importProfiles(raw: string) {
  const incoming: unknown = JSON.parse(raw);
  if (!Array.isArray(incoming)) throw new Error("Invalid profile list");
  const profiles = getBirthProfiles();
  const keys = new Set(profiles.map(({ name, birth }) => JSON.stringify([name, birth])));
  for (const item of incoming as unknown[]) {
    if (!item || typeof item !== "object" || Object.keys(item).length !== 2 ||
        !("name" in item) || typeof item.name !== "string" || !item.name.trim() ||
        item.name.length > 80 || !("birth" in item) || typeof item.birth !== "string" ||
        birthError(item.birth)) throw new Error("Invalid birth profile");
    const name = item.name.trim();
    const birth = item.birth;
    const key = JSON.stringify([name, birth]);
    if (!keys.has(key)) profiles.push({ name, birth });
    keys.add(key);
  }
  writeBirthProfiles(profiles);
}
