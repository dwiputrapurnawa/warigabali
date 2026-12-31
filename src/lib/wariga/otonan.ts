import { dayNumberToISO, getPawukon, PAWUKON_LENGTH, witaDayNumber } from "./pawukon";

export function getOtonanProfile(birthDate: Date) {
  return getPawukon(birthDate);
}

/** Finds returns strictly after the reference civil date, beginning at cycle one. */
export function getNextOtonanDates(birthDate: Date, after: Date, count = 5): string[] {
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError("Invalid Otonan count");
  const birth = witaDayNumber(birthDate);
  const reference = witaDayNumber(after);
  const firstCycle = Math.max(1, Math.floor((reference - birth) / PAWUKON_LENGTH) + 1);
  if (count > 0) dayNumberToISO(birth + (firstCycle + count - 1) * PAWUKON_LENGTH);
  return Array.from({ length: count }, (_, index) =>
    dayNumberToISO(birth + (firstCycle + index) * PAWUKON_LENGTH));
}
