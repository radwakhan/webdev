import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const authenticateToken = async (req, res, next) => {

    try {

        // 1. Get token from Authorization header

        const authHeader = req.headers.authorization;

        const token = authHeader && authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please login first."
            });
        }


        // 2. Verify JWT

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        // 3. Check current user in database

        const [users] = await pool.execute(
            `SELECT id, name, email, role,
                    verification_status, account_status
             FROM users
             WHERE id = ?`,
            [decoded.id]
        );


        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        const user = users[0];


        // 4. Check account verification

        if (!user.verification_status) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email."
            });
        }


        // 5. Check account status

        if (user.account_status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is restricted or suspended."
            });
        }


        // 6. Attach current user information

        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {

        if (error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError") {

            return res.status(401).json({
                success: false,
                message: "Invalid or expired token."
            });

        }

        console.error("Authentication error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Authentication failed."
        });

    }

};