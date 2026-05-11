import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import projectRoutes from "./routes/projects.routes.js";
import trackRoutes from "./routes/tracks.routes.js";
import commentRoutes from "./routes/comments.routes.js";
import userRoutes from "./routes/users.routes.js";
import requestRoutes from "./routes/requests.routes.js";
import dmRoutes from "./routes/dms.routes.js";
import { env } from "./config/env.js";

const allowedOrigins = [env.clientOrigin, "http://127.0.0.1:5173", "http://localhost:4173", "http://127.0.0.1:4173"].filter(Boolean);

export const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  })
);
app.use(express.json());

app.get("/api/health", (_, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tracks", trackRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/dms", dmRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});
