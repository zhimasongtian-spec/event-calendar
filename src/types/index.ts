export type Group = {
  id: number;
  name: string;
  color: string; // Tailwind bg class stem e.g. "blue"
};

export type CalendarEvent = {
  id: string;
  name: string;
  group_id: number;
  date: string;       // "YYYY-MM-DD"
  start_time: string; // "HH:MM"
  end_time: string;   // "HH:MM"
  place: string;
  capacity: number;
  created_at?: string;
};

export type ConflictPair = {
  a: CalendarEvent;
  b: CalendarEvent;
  date: string;
};
