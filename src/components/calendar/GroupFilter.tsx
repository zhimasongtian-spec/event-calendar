"use client";

import clsx from "clsx";
import { GROUPS, GROUP_STYLES } from "@/lib/groups";
import type { ConflictPair } from "@/types";

type Props = {
  visibleGroups: number[];
  onToggle: (id: number) => void;
  conflicts: ConflictPair[];
};

export default function GroupFilter({ visibleGroups, onToggle, conflicts }: Props) {
  const conflictCount = conflicts.length;

  return (
    <div className="flex items-center gap-2 px-6 py-2 bg-white border-b border-gray-100 flex-wrap shrink-0">
      <span className="text-xs text-gray-400 mr-1">グループ</span>
      {GROUPS.map((g) => {
        const s = GROUP_STYLES[g.color];
        const on = visibleGroups.includes(g.id);
        return (
          <button
            key={g.id}
            onClick={() => onToggle(g.id)}
            className={clsx(
              "flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs transition-colors",
              on
                ? `${s.chip} border-current`
                : "bg-white text-gray-400 border-gray-200 hover:border-gray-300"
            )}
          >
            <span className={clsx("w-2 h-2 rounded-full", on ? s.dot : "bg-gray-300")} />
            {g.name}
          </button>
        );
      })}
      {conflictCount > 0 && (
        <span className="ml-auto text-xs bg-amber-100 text-amber-800 border border-amber-300 rounded-full px-3 py-1 font-medium">
          ⚠ {conflictCount} 件の競合
        </span>
      )}
    </div>
  );
}
