import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import { createApp } from "../src/app.js";

/**
 * Vercel serverless entrypoint. Distinct from src/server.js (used for a
 * normal long-running process): there is no app.listen() here — Vercel's
 * Node runtime invokes this module's default export as a request handler.
 * The Mongoose connection is cached on the module scope so a warm lambda
 * reuses it across invocations instead of reconnecting every request.
 */
const app = createApp();

let connectionPromise = null;

function connect() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .catch((err) => {
        connectionPromise = null; // allow retry on the next invocation
        throw err;
      });
  }
  return connectionPromise;
}

export default async function handler(req, res) {
  try {
    await connect();
  } catch {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ success: false, error: { code: "DB_UNAVAILABLE", message: "Database unavailable." } }));
    return;
  }
  app(req, res);
}
