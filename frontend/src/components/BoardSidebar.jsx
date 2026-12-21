import { useState } from "react";
import { BOARD_THEMES, getBoardTheme } from "../utils/theme.js";

function BoardSidebar({
  boards,
  selectedBoardId,
  showNewForm,
  seedingSample,
  onSelectBoard,
  onCreateBoard,
  onSeedSampleBoard,
  onDeleteBoard,
  onCloseNewForm
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("indigo");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateBoard({
        title: title.trim(),
        description: description.trim(),
        color
      });
      if (created) {
        setTitle("");
        setDescription("");
        setColor("indigo");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="w-full shrink-0 lg:w-72">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm shadow-slate-200/60">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Boards ({boards.length})
          </h2>
          <span className="text-[11px] font-medium text-slate-400">
            Workflows
          </span>
        </div>

        {showNewForm && (
          <form
            onSubmit={handleSubmit}
            className="animate-slide-up mb-4 space-y-2.5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3"
          >
            <input
              type="text"
              placeholder="Board title (e.g. Interview Prep)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Short description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
            />
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5">
                {Object.entries(BOARD_THEMES).map(([key, theme]) => (
                  <button
                    key={key}
                    type="button"
                    aria-label={`Color ${key}`}
                    onClick={() => setColor(key)}
                    className={`h-5 w-5 rounded-full transition-transform ${theme.dot} ${
                      color === key
                        ? "scale-110 ring-2 ring-slate-800 ring-offset-1"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={onCloseNewForm}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-200/70"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Create"}
                </button>
              </div>
            </div>
          </form>
        )}

        {boards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
            <p className="text-sm font-medium text-slate-700">No boards yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Create a custom board or load a ready-made sprint workflow.
            </p>
            {onSeedSampleBoard && (
              <button
                type="button"
                disabled={seedingSample}
                onClick={onSeedSampleBoard}
                className="mt-3 w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 shadow-xs transition hover:bg-indigo-50 disabled:opacity-50"
              >
                {seedingSample ? "Creating sample..." : "✨ Load Sample Sprint Board"}
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-1.5">
            {boards.map((board) => {
              const isSelected = board._id === selectedBoardId;
              const theme = getBoardTheme(board.color);

              return (
                <li
                  key={board._id}
                  className={`group flex items-center justify-between rounded-xl border px-3 py-2.5 transition-all duration-150 ${
                    isSelected
                      ? `${theme.activeRow} shadow-xs`
                      : "border-transparent text-slate-700 hover:border-slate-200/80 hover:bg-slate-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectBoard(board._id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full transition-transform ${theme.dot} ${
                        isSelected ? "scale-110" : ""
                      }`}
                    />
                    <span className="truncate text-sm font-medium">
                      {board.title}
                    </span>
                  </button>

                  <div className="ml-2 flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isSelected
                          ? theme.badge
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {board.cardCount ?? 0}
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${board.title}`}
                      onClick={() => onDeleteBoard(board._id)}
                      className="rounded-md px-1.5 py-0.5 text-xs text-slate-400 opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-rose-100 hover:text-rose-600"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}

export default BoardSidebar;
