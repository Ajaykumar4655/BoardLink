import express from "express";
import mongoose from "mongoose";

const router = express.Router();

const DB_STATES = new Map([
  [0, "disconnected"],
  [1, "connected"],
  [2, "connecting"],
  [3, "disconnecting"]
]);

router.get("/", (req, res) => {
  const databaseState = DB_STATES.get(mongoose.connection.readyState) || "disconnected";

  res.status(200).json({
    success: true,
    project: "BoardLink",
    message: "BoardLink API is running",
    status: "OK",
    environment: process.env.NODE_ENV || "development",
    database: databaseState
  });
});

export default router;
