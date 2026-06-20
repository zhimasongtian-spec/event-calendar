"use client";

import { useState, useEffect, useCallback } from "react";
import { addMonths, subMonths } from "date-fns";
import { ja } from "date-fns/locale";
import { format } from "date-fns";
import type { CalendarEvent } from "@/types";
import { detectConflicts } from "@/lib/conflicts";
import { GROUPS } from "@/lib/groups";
import { supabase } from "@/lib/supabase";
import CalendarGrid from "@/components/calendar/CalendarGrid";
import Sidebar from "@/components/calendar/Sidebar";
import EventModal from "@/components/calendar/EventModal";
import GroupFilter from "@/components/calendar/GroupFilter";

// Supabase の time 型は "HH:MM:SS" で返るので先頭 5 文字だけ使う
function trimTime(t: string): string {
  return t.slice(0, 5);
}

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents]             = useState<CalendarEvent[]>([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState<string | null>(null);
  const [visibleGroups, setVisibleGroups] = useState<number[]>(GROUPS.map((g) => g.id));
  const [selectedDate, setSelectedDate]   = useState<string | null>(null);
  const [modalOpen, setModalOpen]         = useState(false);
  const [modalDefaultDate, setModalDefaultDate] = useState<string | null>(null);

  // ── Supabase からイベント取得 ──────────────────────────────────
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true });

    if (err) {
      setError("イベントの取得に失敗しました: " + err.message);
    } else {
      setEvents(
        (data ?? []).map((row) => ({
          ...row,
          start_time: trimTime(row.start_time),
          end_time:   trimTime(row.end_time),
        }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const visibleEvents = events.filter((e) => visibleGroups.includes(e.group_id));
  const conflicts     = detectConflicts(visibleEvents);

  // ── モーダルを開く ─────────────────────────────────────────────
  const handleAddEvent = useCallback((date?: string) => {
    setModalDefaultDate(date ?? null);
    setModalOpen(true);
  }, []);

  // ── イベント保存 → Supabase insert ────────────────────────────
  const handleSave = useCallback(async (ev: Omit<CalendarEvent, "id">) => {
    const { data, error: err } = await supabase
      .from("events")
      .insert([ev])
      .select()
      .single();

    if (err || !data) {
      setError("保存に失敗しました: " + err?.message);
      return;
    }

    const saved: CalendarEvent = {
      ...data,
      start_time: trimTime(data.start_time),
      end_time:   trimTime(data.end_time),
    };
    setEvents((prev) => [...prev, saved]);
    setSelectedDate(ev.date);
    setModalOpen(false);
  }, []);

  // ── イベント削除 → Supabase delete ────────────────────────────
  const handleDelete = useCallback(async (id: string) => {
    const { error: err } = await supabase.from("events").delete().eq("id", id);
    if (err) {
      setError("削除に失敗しました: " + err.message);
      return;
    }
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const toggleGroup = useCallback((id: number) => {
    setVisibleGroups((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-brand-600 font-semibold text-lg">📅 イベントカレンダー</span>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">企画者ビュー</span>
          {loading && (
            <span className="text-xs text-gray-400 animate-pulse">読み込み中…</span>
          )}
        </div>
        <button
          onClick={() => handleAddEvent()}
          className="flex items-center gap-1.5 px-4 py-2 bg-brand-400 hover:bg-brand-600 text-white text-sm rounded-lg transition-colors"
        >
          ＋ イベント追加
        </button>
      </header>

      {/* エラー表示 */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-2 text-sm text-red-700 flex items-center justify-between">
          <span>⚠ {error}</span>
          <button
            onClick={() => { setError(null); fetchEvents(); }}
            className="text-xs underline ml-4"
          >
            再試行
          </button>
        </div>
      )}

      {/* Group filter */}
      <GroupFilter
        visibleGroups={visibleGroups}
        onToggle={toggleGroup}
        conflicts={conflicts}
      />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Month navigation */}
          <div className="flex items-center gap-4 px-6 py-3 bg-white border-b border-gray-100 shrink-0">
            <button
              onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 transition-colors"
              aria-label="前月"
            >
              ‹
            </button>
            <h2 className="text-base font-medium min-w-[120px] text-center">
              {format(currentMonth, "yyyy年 M月", { locale: ja })}
            </h2>
            <button
              onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 transition-colors"
              aria-label="翌月"
            >
              ›
            </button>
            <button
              onClick={() => {
                setCurrentMonth(new Date());
                setSelectedDate(format(new Date(), "yyyy-MM-dd"));
              }}
              className="ml-2 text-xs px-3 py-1 border border-gray-200 rounded-full hover:bg-gray-50 text-gray-500 transition-colors"
            >
              今日
            </button>
          </div>

          <CalendarGrid
            currentMonth={currentMonth}
            events={visibleEvents}
            conflicts={conflicts}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onAddEvent={handleAddEvent}
          />
        </div>

        <Sidebar
          selectedDate={selectedDate}
          events={visibleEvents}
          conflicts={conflicts}
          onAddEvent={handleAddEvent}
          onDelete={handleDelete}
        />
      </div>

      {modalOpen && (
        <EventModal
          defaultDate={modalDefaultDate}
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
