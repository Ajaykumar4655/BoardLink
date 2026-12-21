import { useEffect, useState } from "react";
import {
  createBoard,
  createCard,
  deleteBoard,
  deleteCard,
  fetchBoard,
  fetchBoards,
  fetchHealth,
  updateCard
} from "./api/boardApi.js";
import Header from "./components/Header.jsx";
import BoardSidebar from "./components/BoardSidebar.jsx";
import KanbanBoard from "./components/KanbanBoard.jsx";

const SAMPLE_CARDS = [
  {
    title: "Review Express Security Headers",
    description: "Verify Helmet, CORS allowlist, and rate limiter on /api",
    status: "done",
    priority: "high",
    linkUrl: "https://github.com/Ajaykumar4655/BoardLink"
  },
  {
    title: "Walk through Mongoose CRUD API",
    description: "Demonstrate board & card validation + cascade delete",
    status: "in_progress",
    priority: "high",
    linkUrl: "https://expressjs.com/"
  },
  {
    title: "Demo Drag & Drop Card Workflow",
    description: "Move cards across To Do, In Progress, and Done columns",
    status: "todo",
    priority: "medium",
    linkUrl: ""
  }
];

function App() {
  const [apiStatus, setApiStatus] = useState("checking");
  const [boards, setBoards] = useState([]);
  const [selectedBoardId, setSelectedBoardId] = useState(null);
  const [loadedBoardId, setLoadedBoardId] = useState(null);
  const [cards, setCards] = useState([]);
  const [showNewBoardForm, setShowNewBoardForm] = useState(false);
  const [seedingSample, setSeedingSample] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message) => {
    setToast({ id: Date.now(), message });
  };

  useEffect(() => {
    const controller = new AbortController();

    fetchHealth(controller.signal)
      .then((res) => {
        setApiStatus(res?.status === "OK" ? "online" : "offline");
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setApiStatus("offline");
        }
      });

    fetchBoards(controller.signal)
      .then((res) => {
        const list = res?.data || [];
        setBoards(list);
        if (list.length > 0) {
          setSelectedBoardId(list[0]._id);
        }
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setErrorMessage(error.message || "Failed to load boards");
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedBoardId) {
      return undefined;
    }

    const controller = new AbortController();

    fetchBoard(selectedBoardId, controller.signal)
      .then((res) => {
        setCards(res?.data?.cards || []);
        setLoadedBoardId(selectedBoardId);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setErrorMessage(error.message || "Failed to load board cards");
          setLoadedBoardId(selectedBoardId);
        }
      });

    return () => controller.abort();
  }, [selectedBoardId]);

  const handleCreateBoard = async (payload) => {
    setErrorMessage("");
    try {
      const res = await createBoard(payload);
      const created = res.data;
      setBoards((prev) => [created, ...prev]);
      setCards([]);
      setLoadedBoardId(created._id);
      setSelectedBoardId(created._id);
      setShowNewBoardForm(false);
      showToast(`Created board "${created.title}"`);
      return created;
    } catch (error) {
      setErrorMessage(error.message);
      return null;
    }
  };

  const handleSeedSampleBoard = async () => {
    setErrorMessage("");
    setSeedingSample(true);
    try {
      const boardRes = await createBoard({
        title: "BoardLink Sprint Demo",
        description: "End-to-end Kanban workflow & link tracker",
        color: "indigo"
      });
      const createdBoard = boardRes.data;
      const createdCards = await Promise.all(
        SAMPLE_CARDS.map((card) =>
          createCard(createdBoard._id, card).then((r) => r.data)
        )
      );

      setBoards((prev) => [
        { ...createdBoard, cardCount: createdCards.length },
        ...prev
      ]);
      setCards(createdCards);
      setLoadedBoardId(createdBoard._id);
      setSelectedBoardId(createdBoard._id);
      showToast("Sample sprint board loaded");
    } catch (error) {
      setErrorMessage(error.message || "Failed to load sample board");
    } finally {
      setSeedingSample(false);
    }
  };

  const handleDeleteBoard = async (boardId) => {
    setErrorMessage("");
    try {
      await deleteBoard(boardId);
      setBoards((prev) => {
        const remaining = prev.filter((item) => item._id !== boardId);
        if (selectedBoardId === boardId) {
          const nextId = remaining[0]?._id ?? null;
          setSelectedBoardId(nextId);
          if (!nextId) {
            setCards([]);
            setLoadedBoardId(null);
          }
        }
        return remaining;
      });
      showToast("Board deleted");
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const handleCreateCard = async (boardId, payload) => {
    setErrorMessage("");
    try {
      const res = await createCard(boardId, payload);
      const created = res.data;
      setCards((prev) => [...prev, created]);
      setBoards((prev) =>
        prev.map((b) =>
          b._id === boardId ? { ...b, cardCount: (b.cardCount ?? 0) + 1 } : b
        )
      );
      showToast("Card added");
      return created;
    } catch (error) {
      setErrorMessage(error.message);
      return null;
    }
  };

  const handleUpdateCard = async (cardId, payload) => {
    setErrorMessage("");
    try {
      const res = await updateCard(cardId, payload);
      const updated = res.data;
      setCards((prev) =>
        prev.map((card) => (card._id === cardId ? updated : card))
      );
      if (payload.status) {
        const label =
          payload.status === "done"
            ? "Done"
            : payload.status === "in_progress"
              ? "In Progress"
              : "To Do";
        showToast(`Moved to ${label}`);
      } else {
        showToast("Card updated");
      }
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const handleDeleteCard = async (cardId) => {
    setErrorMessage("");
    try {
      await deleteCard(cardId);
      setCards((prev) => prev.filter((card) => card._id !== cardId));
      setBoards((prev) =>
        prev.map((b) =>
          b._id === selectedBoardId
            ? { ...b, cardCount: Math.max(0, (b.cardCount ?? 1) - 1) }
            : b
        )
      );
      showToast("Card deleted");
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const selectedBoard =
    boards.find((board) => board._id === selectedBoardId) || null;
  const loadingBoard = Boolean(
    selectedBoardId && loadedBoardId !== selectedBoardId
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50/70 via-slate-50 to-slate-100 text-slate-900">
      <Header
        apiStatus={apiStatus}
        boardCount={boards.length}
        onToggleNewBoard={() => setShowNewBoardForm((prev) => !prev)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {errorMessage && (
          <div
            role="alert"
            className="animate-slide-up mb-4 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 shadow-xs"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage("")}
              className="ml-4 font-semibold hover:text-rose-900"
            >
              ✕
            </button>
          </div>
        )}

        <div className="flex flex-col gap-6 lg:flex-row">
          <BoardSidebar
            boards={boards}
            selectedBoardId={selectedBoardId}
            showNewForm={showNewBoardForm}
            seedingSample={seedingSample}
            onSelectBoard={setSelectedBoardId}
            onCreateBoard={handleCreateBoard}
            onSeedSampleBoard={handleSeedSampleBoard}
            onDeleteBoard={handleDeleteBoard}
            onCloseNewForm={() => setShowNewBoardForm(false)}
          />

          <KanbanBoard
            board={selectedBoard}
            cards={selectedBoard ? cards : []}
            loading={loadingBoard}
            seedingSample={seedingSample}
            onCreateCard={handleCreateCard}
            onUpdateCard={handleUpdateCard}
            onDeleteCard={handleDeleteCard}
            onSeedSampleBoard={handleSeedSampleBoard}
          />
        </div>
      </main>

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="animate-toast-in fixed right-5 bottom-5 z-40 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
