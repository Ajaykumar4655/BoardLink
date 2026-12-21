import Board from "../models/Board.js";
import Card from "../models/Card.js";
import {
  isValidObjectId,
  validateCardPayload
} from "../utils/validators.js";

/**
 * GET /api/boards/:boardId/cards - Lists cards belonging to a board.
 */
export const listCardsByBoard = async (req, res) => {
  const { boardId } = req.params;
  if (!isValidObjectId(boardId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid board ID"
    });
  }

  const boardExists = await Board.exists({ _id: boardId });
  if (!boardExists) {
    return res.status(404).json({
      success: false,
      message: "Board not found"
    });
  }

  const cards = await Card.find({ boardId })
    .sort({ position: 1, createdAt: 1 })
    .lean();

  return res.status(200).json({
    success: true,
    data: cards
  });
};

/**
 * POST /api/boards/:boardId/cards - Creates a card on a board.
 */
export const createCard = async (req, res) => {
  const { boardId } = req.params;
  if (!isValidObjectId(boardId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid board ID"
    });
  }

  const validation = validateCardPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const boardExists = await Board.exists({ _id: boardId });
  if (!boardExists) {
    return res.status(404).json({
      success: false,
      message: "Board not found"
    });
  }

  const card = await Card.create({
    ...validation.data,
    boardId
  });

  return res.status(201).json({
    success: true,
    data: card
  });
};

/**
 * PATCH /api/cards/:id - Updates a card (title, description, status, priority, linkUrl).
 */
export const updateCard = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid card ID"
    });
  }

  const validation = validateCardPayload(req.body, { partial: true });
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const card = await Card.findByIdAndUpdate(
    id,
    { $set: validation.data },
    { new: true, runValidators: true }
  ).lean();

  if (!card) {
    return res.status(404).json({
      success: false,
      message: "Card not found"
    });
  }

  return res.status(200).json({
    success: true,
    data: card
  });
};

/**
 * DELETE /api/cards/:id - Deletes a card.
 */
export const deleteCard = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid card ID"
    });
  }

  const card = await Card.findByIdAndDelete(id).lean();
  if (!card) {
    return res.status(404).json({
      success: false,
      message: "Card not found"
    });
  }

  return res.status(200).json({
    success: true,
    message: "Card deleted"
  });
};
