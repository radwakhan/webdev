import express from "express";

import {
  createBorrowRequest,
  getMyRequests,
  getIncomingRequests,
  updateRequestStatus,
  cancelMyRequest
} from "../controllers/requestController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit a borrowing request
router.post("/", authenticateToken, createBorrowRequest);

// View requests submitted by the logged-in student
router.get("/mine", authenticateToken, getMyRequests);

// View requests received by the logged-in item owner
router.get("/incoming", authenticateToken, getIncomingRequests);

// Approve or reject a request
router.patch("/:id/status", authenticateToken, updateRequestStatus);


router.patch("/:id/cancel", authenticateToken, cancelMyRequest);
export default router;