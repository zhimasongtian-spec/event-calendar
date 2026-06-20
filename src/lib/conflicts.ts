import type { CalendarEvent, ConflictPair } from "@/types";

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function overlaps(a: CalendarEvent, b: CalendarEvent): boolean {
  return (
    toMinutes(a.start_time) < toMinutes(b.end_time) &&
    toMinutes(b.start_time) < toMinutes(a.end_time)
  );
}

export function detectConflicts(events: CalendarEvent[]): ConflictPair[] {
  const byDate = new Map<string, CalendarEvent[]>();
  for (const ev of events) {
    const list = byDate.get(ev.date) ?? [];
    list.push(ev);
    byDate.set(ev.date, list);
  }

  const pairs: ConflictPair[] = [];
  for (const [date, dayEvents] of byDate) {
    for (let i = 0; i < dayEvents.length; i++) {
      for (let j = i + 1; j < dayEvents.length; j++) {
        if (overlaps(dayEvents[i], dayEvents[j])) {
          pairs.push({ a: dayEvents[i], b: dayEvents[j], date });
        }
      }
    }
  }
  return pairs;
}

export function conflictsOnDate(
  events: CalendarEvent[],
  date: string
): ConflictPair[] {
  return detectConflicts(events.filter((e) => e.date === date));
}
