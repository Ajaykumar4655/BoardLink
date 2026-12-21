import express from "express";
import {
  createBoard,
  deleteBoard,
  getBoardById,
  listBoards,
  updateBoard
} from "../controllers/boardController.js";
import {
  createCard,
  listCardsByBoard
} from "../controllers/cardController.js";

const router = express.Router();

router.route("/")
  .get(listBoards)
  .post(createBoard);

router.route("/:id")
  .get(getBoardById)
  .patch(updateBoard)
  .delete(deleteBoard);

router.route("/:boardId/cards")
  .get(listCardsByBoard)
  .post(createCard);

export default router;
