import { useState } from "react";

const COLOR_DOTS = {
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500"
};

function BoardSidebar({
  boards,
  selectedBoardId,
  showNewForm,
  onSelectBoard,
  onCreateBoard,
  onDeleteBoard,
  onCloseNewForm
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("blue");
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
        setColor("blue");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="w-full shrink-0 lg:w-72">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
            Boards ({boards.length})
          </h2>
        </div>

        {showNewForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-4 space-y-2.5 rounded-lg border border-blue-100 bg-blue-50/50 p-3"
          >
            <input
              type="text"
              placeholder="Board title (e.g. Sprint 2)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              required
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Short description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {Object.entries(COLOR_DOTS).map(([key, dotClass]) => (
                  <button
                    key={key}
                    type="button"
                    aria-label={`Color ${key}`}
                    onClick={() => setColor(key)}
                    className={`h-5 w-5 rounded-full ${dotClass} ${
                      color === key ? "ring-2 ring-slate-800 ring-offset-1" : ""
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={onCloseNewForm}
                  className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Create"}
                </button>
              </div>
            </div>
          </form>
        )}

        {boards.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
            No boards yet. Create one to start tracking tasks &amp; links.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {boards.map((board) => {
              const isSelected = board._id === selectedBoardId;
              const dotClass = COLOR_DOTS[board.color] || COLOR_DOTS.blue;

              return (
                <li
                  key={board._id}
                  className={`group flex items-center justify-between rounded-lg border px-3 py-2.5 transition ${
                    isSelected
                      ? "border-blue-200 bg-blue-50 text-blue-900"
                      : "border-transparent hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectBoard(board._id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`} />
                    <span className="truncate text-sm font-medium">
                      {board.title}
                    </span>
                  </button>

                  <div className="ml-2 flex items-center gap-2">
                    <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {board.cardCount ?? 0}
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${board.title}`}
                      onClick={() => onDeleteBoard(board._id)}
                      className="rounded px-1.5 py-0.5 text-xs text-slate-400 opacity-0 transition hover:bg-rose-100 hover:text-rose-600 group-hover:opacity-100"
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
