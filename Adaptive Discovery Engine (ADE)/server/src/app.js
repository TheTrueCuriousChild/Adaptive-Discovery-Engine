import compression from "compression";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.routes.js";
import collectionRoutes from "./routes/collection.routes.js";
import contentRoutes from "./routes/content.routes.js";
import discoveryRoutes from "./routes/discovery.routes.js";
import socialRoutes from "./routes/social.routes.js";
import userRoutes from "./routes/user.routes.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(compression());
  app.use(cors({ origin: env.clientOrigin, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
  app.use(
    rateLimit({
      windowMs: env.rateLimitWindowMs,
      max: env.rateLimitMax,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "adaptive-discovery-engine", ts: new Date().toISOString() });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/content", contentRoutes);
  app.use("/api/discovery", discoveryRoutes);
  app.use("/api/social", socialRoutes);
  app.use("/api/collections", collectionRoutes);
  app.use("/api/users", userRoutes);
  app.use(errorHandler);

  return app;
}
