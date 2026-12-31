export type CalendarEvent = {
  uid: string;
  dateISO: string;
  summary: string;
  description?: string;
  remindOneDayBefore?: boolean;
};

const escapeText = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/[,;]/g, "\\$&");

function foldLine(line: string): string {
  const encoder = new TextEncoder();
  let length = 0;
  let result = "";
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (length + bytes > 75) {
      result += "\r\n ";
      length = 1;
    }
    result += character;
    length += bytes;
  }
  return result;
}

function allDayDate(value: string): string {
  const parsed = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(parsed.getTime())
    || parsed.toISOString().slice(0, 10) !== value) {
    throw new RangeError(`Invalid calendar date: ${value}`);
  }
  return value.replaceAll("-", "");
}

/** Builds an RFC 5545 calendar without reading the clock or writing a file. */
export function createIcs(events: readonly CalendarEvent[], generatedAt: Date): string {
  if (events.length === 0) throw new RangeError("At least one calendar event is required");
  const stamp = generatedAt.toISOString();
  if (!/^\d{4}-/.test(stamp)) throw new RangeError("Invalid ICS timestamp year");
  const dtstamp = stamp.replace(/[-:]|\.\d{3}/g, "");
  const seen = new Set<string>();
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wariga Bali//Calendar//EN", "CALSCALE:GREGORIAN"];
  for (const event of events) {
    if (!event.uid.trim() || seen.has(event.uid)) throw new RangeError("Calendar event UIDs must be nonempty and unique");
    seen.add(event.uid);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${escapeText(event.uid)}`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${allDayDate(event.dateISO)}`,
      `SUMMARY:${escapeText(event.summary)}`,
    );
    if (event.description !== undefined) lines.push(`DESCRIPTION:${escapeText(event.description)}`);
    if (event.remindOneDayBefore) {
      lines.push("BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${escapeText(event.summary)}`, "END:VALARM");
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
