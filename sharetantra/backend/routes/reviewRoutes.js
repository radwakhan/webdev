import express from "express";

import {
    createReview,
    getRequestReviews
} from "../controllers/reviewController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authenticateToken, createReview);

router.get(
    "/request/:requestId",
    authenticateToken,
    getRequestReviews
);

export default router;