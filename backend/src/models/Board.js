import mongoose from "mongoose";

export const BOARD_COLORS = Object.freeze([
  "blue",
  "indigo",
  "emerald",
  "amber",
  "rose"
]);

const boardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Board title is required"],
      trim: true,
      maxlength: [100, "Board title cannot exceed 100 characters"]
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Board description cannot exceed 500 characters"],
      default: ""
    },
    color: {
      type: String,
      enum: BOARD_COLORS,
      default: "blue"
    }
  },
  {
    timestamps: true
  }
);

const Board = mongoose.model("Board", boardSchema);

export default Board;
