import { getHealthStatus } from "../services/health.service.js";

export function getHealth(req, res) {
  const { healthy, server, database } = getHealthStatus();

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    message: healthy ? "FAF API is running" : "FAF API is running but the database is unavailable",
    data: { server, database },
  });
}
