import { Router } from "express";

const healthRoutes = Router();

healthRoutes.get("/", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "hiresense-api",
    timestamp: new Date().toISOString()
  });
});

export default healthRoutes;
