import type { Group } from "@/types";

export const GROUPS: Group[] = [
  { id: 0, name: "バドミントン部",   color: "blue"   },
  { id: 1, name: "テニスクラブ",     color: "green"  },
  { id: 2, name: "読書クラブ",       color: "amber"  },
  { id: 3, name: "ボランティア会",   color: "pink"   },
];

// Tailwind classes per group color (must be complete strings for purge safety)
export const GROUP_STYLES: Record<string, { bg: string; text: string; dot: string; chip: string }> = {
  blue:  { bg: "bg-blue-50",   text: "text-blue-800",  dot: "bg-blue-500",  chip: "bg-blue-50 text-blue-800"  },
  green: { bg: "bg-green-50",  text: "text-green-800", dot: "bg-green-600", chip: "bg-green-50 text-green-800" },
  amber: { bg: "bg-amber-50",  text: "text-amber-800", dot: "bg-amber-500", chip: "bg-amber-50 text-amber-800" },
  pink:  { bg: "bg-pink-50",   text: "text-pink-800",  dot: "bg-pink-500",  chip: "bg-pink-50 text-pink-800"  },
};

export function groupById(id: number): Group {
  return GROUPS.find((g) => g.id === id) ?? GROUPS[0];
}
