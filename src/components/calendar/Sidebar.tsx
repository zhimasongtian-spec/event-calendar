"use client";

import clsx from "clsx";
import type { CalendarEvent, ConflictPair } from "@/types";
import { groupById, GROUP_STYLES } from "@/lib/groups";
import { conflictsOnDate } from "@/lib/conflicts";
import { detectConflicts } from "@/lib/conflicts";

type Props = {
  selectedDate: string | null;
  events: CalendarEvent[];
  conflicts: ConflictPair[];
  onAddEvent: (date: string) => void;
  onDelete: (id: string) => void;
};

export default function Sidebar({ selectedDate, events, conflicts, onAddEvent, onDelete }: Props) {
  if (!selectedDate) {
    return <GlobalConflictPanel conflicts={conflicts} />;
  }

  const dayEvents = events
    .filter((e) => e.date === selectedDate)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const dayConflicts = conflictsOnDate(events, selectedDate);

  const [y, m, d] = selectedDate.split("-").map(Number);
  const label = `${y}年${m}月${d}日`;

  return (
    <aside className="w-64 shrink-0 border-l border-gray-200 bg-white flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 shrink-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-gray-400">{dayEvents.length} 件のイベント</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {dayConflicts.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-xs font-medium text-amber-800 flex items-center gap-1 mb-1.5">
              ⚠ {dayConflicts.length} 件の時間重複
            </p>
            {dayConflicts.map((c, i) => (
              <p key={i} className="text-[11px] text-amber-700 leading-snug">
                「{c.a.name}」と「{c.b.name}」が重複
              </p>
            ))}
          </div>
        )}

        {dayEvents.map((ev) => {
          const g = groupById(ev.group_id);
          const s = GROUP_STYLES[g.color];
          const isConflicted = dayConflicts.some((c) => c.a.id === ev.id || c.b.id === ev.id);

          return (
            <div
              key={ev.id}
              className={clsx(
                "rounded-lg border p-3",
                isConflicted ? "border-amber-300 bg-amber-50/60" : "border-gray-200 bg-white"
              )}
            >
              <div className="flex items-start justify-between gap-1 mb-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={clsx("w-2 h-2 rounded-full shrink-0 mt-0.5", s.dot)} />
                  <p className="text-sm font-medium leading-snug truncate">{ev.name}</p>
                </div>
                <button
                  onClick={() => onDelete(ev.id)}
                  className="shrink-0 text-gray-300 hover:text-red-400 transition-colors text-xs px-1"
                  aria-label="削除"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-1 text-xs text-gray-500">
                <p>🕐 {ev.start_time}〜{ev.end_time}</p>
                <p>📍 {ev.place}</p>
                <p>👥 定員 {ev.capacity} 名</p>
              </div>
              <span className={clsx("inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full font-medium", s.chip)}>
                {g.name}
              </span>
            </div>
          );
        })}

        {dayEvents.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-6">イベントなし</p>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 shrink-0">
        <button
          onClick={() => onAddEvent(selectedDate)}
          className="w-full py-2 text-sm text-brand-600 border border-brand-200 rounded-lg hover:bg-brand-50 transition-colors"
        >
          ＋ この日に追加
        </button>
      </div>
    </aside>
  );
}

function GlobalConflictPanel({ conflicts }: { conflicts: ConflictPair[] }) {
  return (
    <aside className="w-64 shrink-0 border-l border-gray-200 bg-white flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 shrink-0">
        <p className="text-sm font-medium">競合アラート</p>
        <p className="text-xs text-gray-400">全グループの重複チェック</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {conflicts.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 rounded-lg p-3">
            <span>✓</span> 競合なし
          </div>
        ) : (
          conflicts.map((c, i) => {
            const [y, m, d] = c.date.split("-").map(Number);
            return (
              <div key={i} className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-[11px] font-medium text-amber-800 mb-1">
                  ⚠ {y}年{m}月{d}日
                </p>
                <p className="text-[11px] text-amber-700 leading-snug">
                  「{c.a.name}」{c.a.start_time}〜{c.a.end_time}
                </p>
                <p className="text-[11px] text-amber-700 leading-snug">
                  「{c.b.name}」{c.b.start_time}〜{c.b.end_time}
                </p>
                <p className="text-[10px] text-amber-600 mt-1">→ 時間帯が重複しています</p>
              </div>
            );
          })
        )}
        <p className="text-xs text-gray-400 text-center pt-2">
          日付をクリックで詳細を表示
        </p>
      </div>
    </aside>
  );
}
