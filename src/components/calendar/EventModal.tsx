"use client";

import { useState } from "react";
import clsx from "clsx";
import { GROUPS } from "@/lib/groups";
import type { CalendarEvent } from "@/types";

type Props = {
  defaultDate: string | null;
  onSave: (ev: Omit<CalendarEvent, "id">) => void;
  onClose: () => void;
};

export default function EventModal({ defaultDate, onSave, onClose }: Props) {
  const today = new Date().toISOString().slice(0, 10);

  const [name,      setName]      = useState("");
  const [groupId,   setGroupId]   = useState(0);
  const [date,      setDate]      = useState(defaultDate ?? today);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime,   setEndTime]   = useState("12:00");
  const [place,     setPlace]     = useState("");
  const [capacity,  setCapacity]  = useState(20);
  const [error,     setError]     = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("イベント名を入力してください"); return; }
    if (startTime >= endTime) { setError("終了時間は開始より後にしてください"); return; }
    onSave({
      name: name.trim(),
      group_id: groupId,
      date,
      start_time: startTime,
      end_time: endTime,
      place: place.trim() || "未定",
      capacity,
    });
  }

  const [y, m, d] = date.split("-").map(Number);
  const dateLabel = date ? `${y}年${m}月${d}日` : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-xl shadow-xl w-[360px] max-w-[95vw] p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold">イベントを追加</h2>
            {dateLabel && <p className="text-xs text-gray-400 mt-0.5">{dateLabel}</p>}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">イベント名 *</label>
            <input
              autoFocus
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              placeholder="例：バドミントン大会"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">グループ</label>
            <div className="grid grid-cols-2 gap-1.5">
              {GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGroupId(g.id)}
                  className={clsx(
                    "text-xs px-3 py-1.5 rounded-lg border transition-colors text-left",
                    groupId === g.id
                      ? "bg-brand-50 border-brand-400 text-brand-800 font-medium"
                      : "border-gray-200 text-gray-600 hover:border-gray-300"
                  )}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">日付</label>
            <input
              type="date"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-gray-500 mb-1">開始</label>
              <input
                type="time"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">終了</label>
              <input
                type="time"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">場所</label>
            <input
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              placeholder="例：市民体育館"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">定員</label>
            <input
              type="number"
              min={1}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
            />
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="flex-1 py-2 text-sm bg-brand-400 hover:bg-brand-600 text-white rounded-lg font-medium transition-colors"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
