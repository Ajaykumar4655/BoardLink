import { useState } from "react";
import { getBoardTheme } from "../utils/theme.js";

const COLUMNS = [
  {
    id: "todo",
    label: "To Do",
    dot: "bg-slate-400",
    headerBg: "bg-slate-100/90 text-slate-700",
    columnBg: "bg-slate-50/80 border-slate-200/80"
  },
  {
    id: "in_progress",
    label: "In Progress",
    dot: "bg-amber-500",
    headerBg: "bg-amber-100/90 text-amber-800",
    columnBg: "bg-amber-50/30 border-amber-200/60"
  },
  {
    id: "done",
    label: "Done",
    dot: "bg-emerald-500",
    headerBg: "bg-emerald-100/90 text-emerald-800",
    columnBg: "bg-emerald-50/30 border-emerald-200/60"
  }
];

const PRIORITY_BADGES = {
  low: "border-slate-200 bg-slate-50 text-slate-600",
  medium: "border-sky-200 bg-sky-50 text-sky-700",
  high: "border-rose-200 bg-rose-50 text-rose-700"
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
  seedingSample,
  onCreateCard,
  onUpdateCard,
  onDeleteCard,
  onSeedSampleBoard
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [linkUrl, setLinkUrl] = useState("");
  const [status, setStatus] = useState("todo");
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [draggedCardId, setDraggedCardId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const [editingCardId, setEditingCardId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    title: "",
    description: "",
    priority: "medium",
    linkUrl: ""
  });

  if (!board) {
    return (
      <section className="animate-fade-in flex flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
        <div className="max-w-md">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-6 w-6"
            >
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <path d="M9 14l2 2 4-4" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Ready to organize your workflow
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Create a board from &ldquo;+ New Board&rdquo; or load a sample sprint board to preview To Do, In Progress, and Done stages.
          </p>
          {onSeedSampleBoard && (
            <button
              type="button"
              disabled={seedingSample}
              onClick={onSeedSampleBoard}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {seedingSample ? "Setting up..." : "✨ Load Sample Sprint Board"}
            </button>
          )}
        </div>
      </section>
    );
  }

  const theme = getBoardTheme(board.color);
  const doneCount = cards.filter((card) => card.status === "done").length;
  const progressPct =
    cards.length > 0 ? Math.round((doneCount / cards.length) * 100) : 0;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredCards = cards.filter((card) => {
    const matchesPriority =
      priorityFilter === "all" || card.priority === priorityFilter;
    const matchesQuery =
      !normalizedQuery ||
      card.title.toLowerCase().includes(normalizedQuery) ||
      (card.description || "").toLowerCase().includes(normalizedQuery);
    return matchesPriority && matchesQuery;
  });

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

  const startEditing = (card) => {
    setEditingCardId(card._id);
    setEditDraft({
      title: card.title || "",
      description: card.description || "",
      priority: card.priority || "medium",
      linkUrl: card.linkUrl || ""
    });
  };

  const handleSaveEdit = async (event, cardId) => {
    event.preventDefault();
    if (!editDraft.title.trim()) {
      return;
    }

    await onUpdateCard(cardId, {
      title: editDraft.title.trim(),
      description: editDraft.description.trim(),
      priority: editDraft.priority,
      linkUrl: editDraft.linkUrl.trim()
    });
    setEditingCardId(null);
  };

  const handleDropOnColumn = (targetStatus) => {
    setDragOverColumn(null);
    if (!draggedCardId) {
      return;
    }

    const draggedCard = cards.find((c) => c._id === draggedCardId);
    setDraggedCardId(null);
    if (draggedCard && draggedCard.status !== targetStatus) {
      onUpdateCard(draggedCard._id, { status: targetStatus });
    }
  };

  return (
    <section className="animate-fade-in min-w-0 flex-1 space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm shadow-slate-200/60">
        <div className={`h-1.5 w-full bg-gradient-to-r ${theme.strip}`} />
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {board.title}
              </h2>
              {board.description && (
                <p className="mt-1 text-sm text-slate-600">{board.description}</p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-500">
                  Progress ({doneCount}/{cards.length} done)
                </p>
                <div className="mt-1 h-2 w-32 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${theme.progress}`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${theme.badge}`}
              >
                {progressPct}%
              </span>
            </div>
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
              className="rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none sm:col-span-4"
            />
            <input
              type="url"
              placeholder="Reference link (https://...)"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              maxLength={500}
              className="rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none sm:col-span-3"
            />
            <select
              aria-label="New card column"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none sm:col-span-2"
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
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none sm:col-span-1"
            >
              <option value="low">Low</option>
              <option value="medium">Med</option>
              <option value="high">High</option>
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 sm:col-span-2"
            >
              {submitting ? "Adding..." : "+ Add Card"}
            </button>
            <input
              type="text"
              placeholder="Optional notes / description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              className="rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none sm:col-span-12"
            />
          </form>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3">
            <input
              type="search"
              aria-label="Search cards"
              placeholder="Filter cards by title or note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none sm:w-64"
            />
            <div className="flex items-center gap-1.5">
              {["all", "high", "medium", "low"].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriorityFilter(level)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize transition ${
                    priorityFilter === level
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((colIdx) => (
            <div
              key={colIdx}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white/70 p-4"
            >
              <div className="skeleton-shimmer h-6 w-24 rounded-md" />
              <div className="skeleton-shimmer h-24 w-full rounded-xl" />
              <div className="skeleton-shimmer h-20 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((column) => {
            const columnCards = filteredCards.filter(
              (card) => card.status === column.id
            );
            const isDropTarget = dragOverColumn === column.id;

            return (
              <div
                key={column.id}
                onDragOver={(event) => {
                  event.preventDefault();
                  if (dragOverColumn !== column.id) {
                    setDragOverColumn(column.id);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverColumn === column.id) {
                    setDragOverColumn(null);
                  }
                }}
                onDrop={() => handleDropOnColumn(column.id)}
                className={`flex flex-col rounded-2xl border p-3.5 transition-all duration-150 ${
                  column.columnBg
                } ${isDropTarget ? "ring-2 ring-indigo-400 ring-offset-1" : ""}`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${column.headerBg}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${column.dot}`} />
                    {column.label}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-500 shadow-2xs">
                    {columnCards.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {columnCards.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 bg-white/60 py-7 text-center text-xs text-slate-400">
                      {isDropTarget
                        ? `Drop here to move to ${column.label}`
                        : `No cards in ${column.label}`}
                    </p>
                  ) : (
                    columnCards.map((card) => {
                      const isEditing = editingCardId === card._id;

                      return (
                        <article
                          key={card._id}
                          draggable={!isEditing}
                          onDragStart={() => setDraggedCardId(card._id)}
                          onDragEnd={() => {
                            setDraggedCardId(null);
                            setDragOverColumn(null);
                          }}
                          className={`animate-slide-up rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md ${
                            draggedCardId === card._id ? "opacity-50" : ""
                          }`}
                        >
                          {isEditing ? (
                            <form
                              onSubmit={(e) => handleSaveEdit(e, card._id)}
                              className="space-y-2"
                            >
                              <input
                                type="text"
                                value={editDraft.title}
                                onChange={(e) =>
                                  setEditDraft((prev) => ({
                                    ...prev,
                                    title: e.target.value
                                  }))
                                }
                                maxLength={140}
                                required
                                className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                              />
                              <input
                                type="text"
                                placeholder="Description"
                                value={editDraft.description}
                                onChange={(e) =>
                                  setEditDraft((prev) => ({
                                    ...prev,
                                    description: e.target.value
                                  }))
                                }
                                maxLength={1000}
                                className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                              />
                              <div className="flex gap-2">
                                <input
                                  type="url"
                                  placeholder="https://..."
                                  value={editDraft.linkUrl}
                                  onChange={(e) =>
                                    setEditDraft((prev) => ({
                                      ...prev,
                                      linkUrl: e.target.value
                                    }))
                                  }
                                  className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                                />
                                <select
                                  value={editDraft.priority}
                                  onChange={(e) =>
                                    setEditDraft((prev) => ({
                                      ...prev,
                                      priority: e.target.value
                                    }))
                                  }
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                                >
                                  <option value="low">Low</option>
                                  <option value="medium">Med</option>
                                  <option value="high">High</option>
                                </select>
                              </div>
                              <div className="flex justify-end gap-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingCardId(null)}
                                  className="rounded px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                                >
                                  Save
                                </button>
                              </div>
                            </form>
                          ) : (
                            <>
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-semibold leading-snug text-slate-900">
                                  {card.title}
                                </h3>
                                <span
                                  className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                    PRIORITY_BADGES[card.priority] ||
                                    PRIORITY_BADGES.medium
                                  }`}
                                >
                                  {card.priority}
                                </span>
                              </div>

                              {card.description && (
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                  {card.description}
                                </p>
                              )}

                              {card.linkUrl && isSafeHttpUrl(card.linkUrl) && (
                                <a
                                  href={card.linkUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-2 inline-flex max-w-full items-center gap-1 truncate rounded-md bg-indigo-50/70 px-2 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                                >
                                  <span aria-hidden="true">↗</span>
                                  <span className="truncate">{card.linkUrl}</span>
                                </a>
                              )}

                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                                <div className="flex items-center gap-1.5">
                                  <select
                                    aria-label={`Move ${card.title}`}
                                    value={card.status}
                                    onChange={(e) =>
                                      onUpdateCard(card._id, {
                                        status: e.target.value
                                      })
                                    }
                                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                                  >
                                    {COLUMNS.map((opt) => (
                                      <option key={opt.id} value={opt.id}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>

                                  {card.status === "todo" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateCard(card._id, {
                                          status: "in_progress"
                                        })
                                      }
                                      className="rounded-md bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700 transition hover:bg-amber-100"
                                    >
                                      Start →
                                    </button>
                                  )}

                                  {card.status === "in_progress" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateCard(card._id, { status: "done" })
                                      }
                                      className="rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100"
                                    >
                                      Complete ✓
                                    </button>
                                  )}
                                </div>

                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    aria-label={`Edit ${card.title}`}
                                    onClick={() => startEditing(card)}
                                    className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Delete ${card.title}`}
                                    onClick={() => onDeleteCard(card._id)}
                                    className="rounded-md px-2 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </>
                          )}
                        </article>
                      );
                    })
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
