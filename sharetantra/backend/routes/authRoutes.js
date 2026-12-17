import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
    registerStudent,
    verifyOtp,
    resendOtp,
    loginStudent
} from "../controllers/authController.js";

const router = express.Router();

// Student registration
router.post("/register", registerStudent);

// Verify email OTP
router.post("/verify-otp", verifyOtp);

// Resend email OTP
router.post("/resend-otp", resendOtp);

// Student login
router.post("/login", loginStudent);
// Get logged-in student profile
router.get("/me", authenticateToken, (req, res) => {

    res.status(200).json({
        success: true,
        message: "Authentication successful.",
        user: req.user
    });

});

export default router;