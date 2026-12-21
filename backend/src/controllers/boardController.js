import Board from "../models/Board.js";
import Card from "../models/Card.js";
import {
  isValidObjectId,
  validateBoardPayload
} from "../utils/validators.js";

/**
 * GET /api/boards - Lists all boards with card counts.
 */
export const listBoards = async (req, res) => {
  const [boards, counts] = await Promise.all([
    Board.find().sort({ createdAt: -1 }).lean(),
    Card.aggregate([
      { $group: { _id: "$boardId", count: { $sum: 1 } } }
    ])
  ]);

  const countMap = new Map(
    counts.map((entry) => [String(entry._id), entry.count])
  );

  const boardsWithCounts = boards.map((board) => ({
    ...board,
    cardCount: countMap.get(String(board._id)) ?? 0
  }));

  return res.status(200).json({
    success: true,
    data: boardsWithCounts
  });
};

/**
 * GET /api/boards/:id - Returns a single board and its ordered cards.
 */
export const getBoardById = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid board ID"
    });
  }

  const board = await Board.findById(id).lean();
  if (!board) {
    return res.status(404).json({
      success: false,
      message: "Board not found"
    });
  }

  const cards = await Card.find({ boardId: id })
    .sort({ position: 1, createdAt: 1 })
    .lean();

  return res.status(200).json({
    success: true,
    data: {
      ...board,
      cards
    }
  });
};

/**
 * POST /api/boards - Creates a new board.
 */
export const createBoard = async (req, res) => {
  const validation = validateBoardPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const board = await Board.create(validation.data);
  return res.status(201).json({
    success: true,
    data: {
      ...board.toObject(),
      cardCount: 0
    }
  });
};

/**
 * PATCH /api/boards/:id - Updates board metadata.
 */
export const updateBoard = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid board ID"
    });
  }

  const validation = validateBoardPayload(req.body, { partial: true });
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: validation.errors[0],
      errors: validation.errors
    });
  }

  const board = await Board.findByIdAndUpdate(
    id,
    { $set: validation.data },
    { new: true, runValidators: true }
  ).lean();

  if (!board) {
    return res.status(404).json({
      success: false,
      message: "Board not found"
    });
  }

  return res.status(200).json({
    success: true,
    data: board
  });
};

/**
 * DELETE /api/boards/:id - Deletes a board and all its cards.
 */
export const deleteBoard = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid board ID"
    });
  }

  const board = await Board.findByIdAndDelete(id).lean();
  if (!board) {
    return res.status(404).json({
      success: false,
      message: "Board not found"
    });
  }

  await Card.deleteMany({ boardId: id });

  return res.status(200).json({
    success: true,
    message: "Board deleted"
  });
};
