import mongoose from "mongoose";
import { env } from "./env.js";

mongoose.set("strictQuery", true);

/**
 * Connects to MongoDB Atlas. The caller (server.js) must await this before
 * accepting any HTTP traffic — the API has no business being "up" if it
 * can't reach the database yet.
 */
export async function connectDatabase() {
  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected.");
  });

  mongoose.connection.on("reconnected", () => {
    console.log("MongoDB reconnected.");
  });

  mongoose.connection.on("error", (err) => {
    // Never log err.message/err directly here — Mongoose connection errors
    // can embed the connection string. Log a generic, safe line instead.
    console.error("MongoDB connection error (details withheld from logs).");
  });

  try {
    // Fail fast rather than hanging on mongoose's ~30s default — an
    // unreachable/misconfigured cluster should surface quickly, not block
    // startup silently.
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    console.log(`MongoDB connected (${env.NODE_ENV}).`);
  } catch (err) {
    console.error("Failed to connect to MongoDB. Server will not start.");
    throw err;
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1; // 1 = connected
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
}
