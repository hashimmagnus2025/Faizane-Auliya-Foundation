import { isDatabaseConnected } from "../config/database.js";

/** Pure status read — no request/response objects here, just the facts. */
export function getHealthStatus() {
  const databaseConnected = isDatabaseConnected();
  return {
    healthy: databaseConnected,
    server: "healthy",
    database: databaseConnected ? "connected" : "disconnected",
  };
}
