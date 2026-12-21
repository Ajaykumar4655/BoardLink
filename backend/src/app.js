import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import { parseAllowedOrigins } from "./utils/validateEnv.js";
import healthRoutes from "./routes/healthRoutes.js";
import boardRoutes from "./routes/boardRoutes.js";
import cardRoutes from "./routes/cardRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

/**
 * Creates and configures the Express application instance.
 * @param {Record<string, string | undefined>} env
 * @returns {import("express").Express}
 */
export const createApp = (env = process.env) => {
  const app = express();
  const allowedOrigins = parseAllowedOrigins(env.CLIENT_URL || "");

  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        const corsError = new Error(`CORS origin not allowed: ${origin}`);
        corsError.statusCode = 403;
        return callback(corsError);
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
      optionsSuccessStatus: 204
    })
  );

  app.use(express.json({ limit: "10kb" }));
  app.use(
    express.urlencoded({
      extended: true,
      limit: "10kb"
    })
  );

  app.use(
    "/api",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 100,
      standardHeaders: "draft-8",
      legacyHeaders: false
    })
  );

  app.use("/api/health", healthRoutes);
  app.use("/api/boards", boardRoutes);
  app.use("/api/cards", cardRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
