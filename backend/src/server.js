import { env } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { createApp } from "./app.js";

const app = createApp();

let server;

async function start() {
  // The database connection must succeed before we accept any HTTP traffic.
  await connectDatabase();

  server = app.listen(env.PORT, () => {
    console.log(`FAF API listening on port ${env.PORT} (${env.NODE_ENV}).`);
  });
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
