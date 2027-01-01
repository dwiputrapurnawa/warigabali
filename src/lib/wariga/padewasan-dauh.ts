import { dayNumberToISO, witaDayNumber } from "./pawukon"

const ranges = ["06:00–08:23","08:24–10:47","10:48–13:11","13:12–15:35","15:36–17:59","18:00–20:23","20:24–22:47","22:48–01:11","01:12–03:35","03:36–05:59"]

export function resolveBirthDauh(birthDateISO: string, birthTimeHHmm?: string | null) {
  const noon = new Date(birthDateISO + "T12:00:00Z")
  const day = witaDayNumber(noon)
  if (dayNumberToISO(day) !== birthDateISO) throw new RangeError("Invalid birth date")
  if (!birthTimeHHmm) return { dauhLabel: null, phase: null, isShiftedToPreviousDay: false, effectiveWarigaDateISO: birthDateISO }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(birthTimeHHmm)) throw new RangeError("Invalid WITA time")
  const [hours, minutes] = birthTimeHHmm.split(":").map(Number)
  const index = Math.floor(((hours * 60 + minutes + 1080) % 1440) / 144)
  const phase = index < 5 ? "RAHINA" : "WENGI"
  const isShiftedToPreviousDay = hours < 6
  return {
    dauhLabel: "Dauh " + (index < 5 ? index + 1 : 10 - index) + (index < 5 ? " Rahina (" : " Wengi (") + ranges[index] + ")",
    phase, isShiftedToPreviousDay,
    effectiveWarigaDateISO: dayNumberToISO(day - Number(isShiftedToPreviousDay)),
  } as const
}
