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

function App() {
  const [apiStatus, setApiStatus] = useState("checking");
  const [boards, setBoards] = useState([]);
  const [selectedBoardId, setSelectedBoardId] = useState(null);
  const [loadedBoardId, setLoadedBoardId] = useState(null);
  const [cards, setCards] = useState([]);
  const [showNewBoardForm, setShowNewBoardForm] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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
      return created;
    } catch (error) {
      setErrorMessage(error.message);
      return null;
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
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Header
        apiStatus={apiStatus}
        onToggleNewBoard={() => setShowNewBoardForm((prev) => !prev)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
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
            onSelectBoard={setSelectedBoardId}
            onCreateBoard={handleCreateBoard}
            onDeleteBoard={handleDeleteBoard}
            onCloseNewForm={() => setShowNewBoardForm(false)}
          />

          <KanbanBoard
            board={selectedBoard}
            cards={selectedBoard ? cards : []}
            loading={loadingBoard}
            onCreateCard={handleCreateCard}
            onUpdateCard={handleUpdateCard}
            onDeleteCard={handleDeleteCard}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
