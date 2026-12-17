import express from "express";
import {
    getAllItems,
    createItem,
    getItemById,
    getMyItems,
    updateMyItem,
    deactivateMyItem
} from "../controllers/itemController.js";

import {authenticateToken} from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// IMPORTANT: Keep /mine before /:id
router.get("/mine", authenticateToken, getMyItems);

router.get("/", authenticateToken, getAllItems);

router.get("/:id", authenticateToken, getItemById);

router.post(
    "/",
    authenticateToken,
    upload.single("image"),
    createItem
);

router.patch("/:id", authenticateToken, updateMyItem);

router.patch(
    "/:id/deactivate",
    authenticateToken,
    deactivateMyItem
);

export default router;