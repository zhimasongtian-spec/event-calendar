"use client";

import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, format, isSameMonth, isToday, isSameDay, parseISO,
} from "date-fns";
import { ja } from "date-fns/locale";
import clsx from "clsx";
import type { CalendarEvent, ConflictPair } from "@/types";
import { groupById, GROUP_STYLES } from "@/lib/groups";

const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];

type Props = {
  currentMonth: Date;
  events: CalendarEvent[];
  conflicts: ConflictPair[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onAddEvent: (date: string) => void;
};

export default function CalendarGrid({
  currentMonth, events, conflicts, selectedDate, onSelectDate, onAddEvent,
}: Props) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd   = endOfMonth(currentMonth);
  // Week starts Monday (weekStartsOn: 1)
  const gridStart  = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd    = endOfWeek(monthEnd,     { weekStartsOn: 1 });
  const days       = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const conflictDates = new Set(conflicts.map((c) => c.date));

  return (
    <div className="flex-1 overflow-auto bg-white">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 border-b border-gray-100 sticky top-0 bg-white z-10">
        {WEEKDAYS.map((d, i) => (
          <div
            key={d}
            className={clsx(
              "py-2 text-center text-xs font-medium",
              i === 5 ? "text-blue-500" : i === 6 ? "text-red-400" : "text-gray-400"
            )}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7" style={{ minHeight: "calc(100% - 32px)" }}>
        {days.map((day) => {
          const dateStr  = format(day, "yyyy-MM-dd");
          const dayEvs   = events.filter((e) => e.date === dateStr);
          const isThisMonth = isSameMonth(day, currentMonth);
          const isSelected  = selectedDate === dateStr;
          const hasConflict = conflictDates.has(dateStr);
          const today       = isToday(day);

          return (
            <div
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              onDoubleClick={() => onAddEvent(dateStr)}
              className={clsx(
                "border-b border-r border-gray-100 p-1.5 cursor-pointer group relative",
                "min-h-[96px] transition-colors",
                !isThisMonth && "bg-gray-50/60",
                isSelected && "ring-2 ring-inset ring-brand-400 bg-brand-50/40",
                hasConflict && !isSelected && "bg-amber-50/70",
                !isSelected && !hasConflict && isThisMonth && "hover:bg-gray-50",
              )}
            >
              {/* Day number */}
              <div className="flex items-center justify-between mb-1">
                <span
                  className={clsx(
                    "text-xs w-6 h-6 flex items-center justify-center rounded-full",
                    today        && "bg-brand-400 text-white font-semibold",
                    !today && !isThisMonth && "text-gray-300",
                    !today &&  isThisMonth && "text-gray-600",
                  )}
                >
                  {format(day, "d")}
                </span>
                {hasConflict && (
                  <span className="text-[9px] bg-amber-400 text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    !
                  </span>
                )}
              </div>

              {/* Event chips */}
              {dayEvs.slice(0, 3).map((ev) => {
                const g = groupById(ev.group_id);
                const s = GROUP_STYLES[g.color];
                return (
                  <div
                    key={ev.id}
                    className={clsx("flex items-center gap-1 rounded px-1 py-0.5 mb-0.5 text-[10px] leading-tight truncate", s.chip)}
                    title={`${ev.name} ${ev.start_time}〜${ev.end_time}`}
                  >
                    <span className={clsx("w-1.5 h-1.5 rounded-full shrink-0", s.dot)} />
                    <span className="truncate">{ev.name}</span>
                  </div>
                );
              })}
              {dayEvs.length > 3 && (
                <div className="text-[10px] text-gray-400 pl-1">
                  +他 {dayEvs.length - 3} 件
                </div>
              )}

              {/* Hover add button */}
              <button
                onClick={(e) => { e.stopPropagation(); onAddEvent(dateStr); }}
                className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 w-5 h-5 bg-brand-400 text-white rounded-full text-xs flex items-center justify-center transition-opacity hover:bg-brand-600"
                aria-label="イベントを追加"
              >
                ＋
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
