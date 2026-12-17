import pool from "../config/db.js";

// Create a review
export const createReview = async (req, res) => {
    try {
        const reviewerId = req.user.id;
        const { request_id, rating, comment } = req.body;

        // Validate required fields
        if (!request_id || rating === undefined) {
            return res.status(400).json({
                success: false,
                message: "Request ID and rating are required."
            });
        }

        const requestId = Number(request_id);
        const numericRating = Number(rating);

        if (!Number.isInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID."
            });
        }

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5."
            });
        }

        if (
            comment !== undefined &&
            comment !== null &&
            typeof comment !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment."
            });
        }

        if (comment && comment.trim().length > 500) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot exceed 500 characters."
            });
        }

        // Find borrowing request
        const [requests] = await pool.execute(
            `SELECT
                r.id,
                r.borrower_id,
                r.status,
                i.owner_id
             FROM requests r
             JOIN items i ON r.item_id = i.id
             WHERE r.id = ?`,
            [requestId]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Request not found."
            });
        }

        const request = requests[0];

        // Only returned requests can be reviewed
        if (request.status !== "returned") {
            return res.status(400).json({
                success: false,
                message: "You can review only after the item has been returned."
            });
        }

        // Check whether user is a participant
        const isBorrower =
            Number(request.borrower_id) === Number(reviewerId);

        const isOwner =
            Number(request.owner_id) === Number(reviewerId);

        if (!isBorrower && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "You are not part of this borrowing request."
            });
        }

        // Determine review recipient automatically
        const revieweeId = isBorrower
            ? request.owner_id
            : request.borrower_id;

        // Insert review
        const [result] = await pool.execute(
            `INSERT INTO reviews
                (request_id, reviewer_id, reviewee_id, rating, comment)
             VALUES (?, ?, ?, ?, ?)`,
            [
                requestId,
                reviewerId,
                revieweeId,
                numericRating,
                comment?.trim() || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully.",
            reviewId: result.insertId
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this request."
            });
        }

        console.error("Create review error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit review."
        });
    }
};


// Get reviews for a request
export const getRequestReviews = async (req, res) => {
    try {
        const requestId = Number(req.params.requestId);

        if (!Number.isInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID."
            });
        }

        const [reviews] = await pool.execute(
            `SELECT
                rv.id,
                rv.request_id,
                rv.rating,
                rv.comment,
                rv.created_at,
                reviewer.name AS reviewer_name,
                reviewee.name AS reviewee_name
             FROM reviews rv
             JOIN users reviewer ON rv.reviewer_id = reviewer.id
             JOIN users reviewee ON rv.reviewee_id = reviewee.id
             WHERE rv.request_id = ?
             ORDER BY rv.created_at DESC`,
            [requestId]
        );

        return res.status(200).json({
            success: true,
            count: reviews.length,
            reviews
        });

    } catch (error) {
        console.error("Get reviews error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve reviews."
        });
    }
};