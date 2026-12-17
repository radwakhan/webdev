import express from "express";

import { confirmHandover } from "../controllers/handoverController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/:requestId/:type",
  authenticateToken,
  confirmHandover
);

export default router;