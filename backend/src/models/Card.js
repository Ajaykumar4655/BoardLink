import mongoose from "mongoose";

export const CARD_STATUSES = Object.freeze(["todo", "in_progress", "done"]);
export const CARD_PRIORITIES = Object.freeze(["low", "medium", "high"]);

const cardSchema = new mongoose.Schema(
  {
    boardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Board",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, "Card title is required"],
      trim: true,
      maxlength: [140, "Card title cannot exceed 140 characters"]
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Card description cannot exceed 1000 characters"],
      default: ""
    },
    status: {
      type: String,
      enum: CARD_STATUSES,
      default: "todo",
      index: true
    },
    priority: {
      type: String,
      enum: CARD_PRIORITIES,
      default: "medium"
    },
    linkUrl: {
      type: String,
      trim: true,
      maxlength: [500, "Link URL cannot exceed 500 characters"],
      default: ""
    },
    position: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const Card = mongoose.model("Card", cardSchema);

export default Card;
