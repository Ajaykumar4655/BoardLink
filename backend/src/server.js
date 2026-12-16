import dotenv from "dotenv";

import connectDB from "./config/database.js";
import { validateEnv } from "./utils/validateEnv.js";
import { createApp } from "./app.js";

dotenv.config();

validateEnv(process.env);

const app = createApp(process.env);
const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`BoardLink API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("BoardLink startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
