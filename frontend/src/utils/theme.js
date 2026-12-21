export const BOARD_THEMES = {
  blue: {
    label: "Sky Blue",
    dot: "bg-sky-500",
    strip: "from-sky-500 to-blue-600",
    activeRow: "border-sky-200 bg-sky-50/90 text-sky-950",
    badge: "bg-sky-100 text-sky-700",
    progress: "bg-sky-600"
  },
  indigo: {
    label: "Indigo",
    dot: "bg-indigo-500",
    strip: "from-indigo-500 to-violet-600",
    activeRow: "border-indigo-200 bg-indigo-50/90 text-indigo-950",
    badge: "bg-indigo-100 text-indigo-700",
    progress: "bg-indigo-600"
  },
  emerald: {
    label: "Emerald",
    dot: "bg-emerald-500",
    strip: "from-emerald-500 to-teal-600",
    activeRow: "border-emerald-200 bg-emerald-50/90 text-emerald-950",
    badge: "bg-emerald-100 text-emerald-700",
    progress: "bg-emerald-600"
  },
  amber: {
    label: "Amber",
    dot: "bg-amber-500",
    strip: "from-amber-400 to-orange-500",
    activeRow: "border-amber-200 bg-amber-50/90 text-amber-950",
    badge: "bg-amber-100 text-amber-800",
    progress: "bg-amber-500"
  },
  rose: {
    label: "Rose",
    dot: "bg-rose-500",
    strip: "from-rose-500 to-pink-600",
    activeRow: "border-rose-200 bg-rose-50/90 text-rose-950",
    badge: "bg-rose-100 text-rose-700",
    progress: "bg-rose-600"
  }
};

export const getBoardTheme = (color) =>
  BOARD_THEMES[color] || BOARD_THEMES.indigo;
