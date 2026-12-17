import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import handoverRoutes from "./routes/handoverRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/requests", requestRoutes);
app.use("/api/handovers", handoverRoutes);
app.use("/api/reviews", reviewRoutes);

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to ShareTantra API!"
    });
});

// Server port
const PORT = process.env.PORT || 5000;

app.get("/api/health/db", async (req, res) => {
    try {
        const connection = await pool.getConnection();

        connection.release();

        res.status(200).json({
            success: true,
            message: "MySQL connected successfully!"
        });

    } catch (error) {
        console.error("Database connection error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});
// Start server
app.listen(PORT, () => {
    console.log(`ShareTantra server running on port ${PORT}`);
});