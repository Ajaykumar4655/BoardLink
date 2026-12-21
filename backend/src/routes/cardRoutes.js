import express from "express";
import {
  deleteCard,
  updateCard
} from "../controllers/cardController.js";

const router = express.Router();

router.route("/:id")
  .patch(updateCard)
  .delete(deleteCard);

export default router;
