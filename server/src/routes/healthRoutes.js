import mongoose from "mongoose";
import { Router } from "express";

const healthRoutes = Router();

healthRoutes.get("/", (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    service: "hiresense-api",
    database: databaseConnected ? "connected" : "disconnected",
    timestamp: new Date().toISOString()
  });
});

export default healthRoutes;
