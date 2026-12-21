function Header({ apiStatus, onToggleNewBoard }) {
  const statusBadge =
    apiStatus === "online"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : apiStatus === "checking"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-rose-50 text-rose-700 border-rose-200";

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
            B
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              BoardLink
            </h1>
            <p className="text-xs text-slate-500">
              Collaborative Task &amp; Link Workspace
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusBadge}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            API: {apiStatus}
          </span>

          <button
            type="button"
            onClick={onToggleNewBoard}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            + New Board
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
