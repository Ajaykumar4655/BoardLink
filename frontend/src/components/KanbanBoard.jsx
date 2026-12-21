import { useState } from "react";

const COLUMNS = [
  { id: "todo", label: "To Do", badge: "bg-slate-100 text-slate-700" },
  { id: "in_progress", label: "In Progress", badge: "bg-amber-100 text-amber-800" },
  { id: "done", label: "Done", badge: "bg-emerald-100 text-emerald-800" }
];

const PRIORITY_BADGES = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-rose-100 text-rose-700"
};

const isSafeHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

function KanbanBoard({
  board,
  cards,
  loading,
  onCreateCard,
  onUpdateCard,
  onDeleteCard
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [linkUrl, setLinkUrl] = useState("");
  const [status, setStatus] = useState("todo");
  const [submitting, setSubmitting] = useState(false);

  if (!board) {
    return (
      <section className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Select or create a board
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Use &ldquo;+ New Board&rdquo; in the top right to create your first BoardLink workspace.
          </p>
        </div>
      </section>
    );
  }

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateCard(board._id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        linkUrl: linkUrl.trim()
      });

      if (created) {
        setTitle("");
        setDescription("");
        setPriority("medium");
        setLinkUrl("");
        setStatus("todo");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-w-0 flex-1 space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{board.title}</h2>
            {board.description && (
              <p className="mt-1 text-sm text-slate-600">{board.description}</p>
            )}
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {cards.length} {cards.length === 1 ? "card" : "cards"}
          </span>
        </div>

        <form
          onSubmit={handleCreate}
          className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-12"
        >
          <input
            type="text"
            placeholder="New task or card title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={140}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none sm:col-span-4"
          />
          <input
            type="url"
            placeholder="Reference link (https://...)"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            maxLength={500}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none sm:col-span-3"
          />
          <select
            aria-label="New card column"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none sm:col-span-2"
          >
            {COLUMNS.map((col) => (
              <option key={col.id} value={col.id}>
                {col.label}
              </option>
            ))}
          </select>
          <select
            aria-label="New card priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none sm:col-span-1"
          >
            <option value="low">Low</option>
            <option value="medium">Med</option>
            <option value="high">High</option>
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50 sm:col-span-2"
          >
            {submitting ? "Adding..." : "+ Add Card"}
          </button>
          <input
            type="text"
            placeholder="Optional notes / description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none sm:col-span-12"
          />
        </form>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading cards...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((column) => {
            const columnCards = cards.filter((card) => card.status === column.id);

            return (
              <div
                key={column.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${column.badge}`}
                  >
                    {column.label}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {columnCards.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {columnCards.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
                      No cards in {column.label}
                    </p>
                  ) : (
                    columnCards.map((card) => (
                      <article
                        key={card._id}
                        className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">
                            {card.title}
                          </h3>
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase ${
                              PRIORITY_BADGES[card.priority] || PRIORITY_BADGES.medium
                            }`}
                          >
                            {card.priority}
                          </span>
                        </div>

                        {card.description && (
                          <p className="mt-1.5 text-xs text-slate-600">
                            {card.description}
                          </p>
                        )}

                        {card.linkUrl && isSafeHttpUrl(card.linkUrl) && (
                          <a
                            href={card.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block max-w-full truncate text-xs font-medium text-blue-600 hover:underline"
                          >
                            {card.linkUrl}
                          </a>
                        )}

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                          <select
                            aria-label={`Move ${card.title}`}
                            value={card.status}
                            onChange={(e) =>
                              onUpdateCard(card._id, { status: e.target.value })
                            }
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
                          >
                            {COLUMNS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            aria-label={`Delete ${card.title}`}
                            onClick={() => onDeleteCard(card._id)}
                            className="rounded px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default KanbanBoard;
