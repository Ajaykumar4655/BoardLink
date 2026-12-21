function Header({ apiStatus, boardCount, onToggleNewBoard }) {
  const statusBadge =
    apiStatus === "online"
      ? "border-emerald-200 bg-emerald-50/80 text-emerald-700"
      : apiStatus === "checking"
        ? "border-amber-200 bg-amber-50/80 text-amber-700"
        : "border-rose-200 bg-rose-50/80 text-rose-700";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm shadow-indigo-200">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <rect x="3" y="4" width="7" height="16" rx="2" />
              <rect x="14" y="4" width="7" height="10" rx="2" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                BoardLink
              </h1>
              <span className="hidden rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 sm:inline-block">
                Workspace
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Collaborative Task &amp; Link Workflow
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 md:inline-flex">
            {boardCount} {boardCount === 1 ? "Board" : "Boards"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${statusBadge}`}
          >
            <span className="relative flex h-2 w-2">
              {apiStatus === "online" && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
            </span>
            API: {apiStatus}
          </span>

          <button
            type="button"
            onClick={onToggleNewBoard}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-700 active:translate-y-0 active:scale-[0.98]"
          >
            <span aria-hidden="true">+</span>
            <span>New Board</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
