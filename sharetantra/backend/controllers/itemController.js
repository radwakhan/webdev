import pool from "../config/db.js";

// Get all active items
export const getAllItems = async (req, res) => {
    try {
        const [items] = await pool.execute(
            `SELECT
                items.id,
                items.title,
                items.category,
                items.description,
                items.image_url,
                items.condition_now,
                items.value_tier,
                items.price_per_day,
                items.max_days,
                items.pickup_location,
                items.created_at,
                users.id AS owner_id,
                users.name AS owner_name,
                users.department AS owner_department
            FROM items
            INNER JOIN users ON items.owner_id = users.id
            WHERE items.is_active = TRUE
                AND users.verification_status = TRUE
                AND users.account_status = 'active'
            ORDER BY items.created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        console.error("Get items error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve items."
        });
    }
};


// Create a new item
export const createItem = async (req, res) => {
    const imageUrl = req.file
        ? `/uploads/items/${req.file.filename}`
        : null;

    try {
        const {
            title,
            category,
            description,
            condition_now,
            value_tier,
            price_per_day,
            max_days,
            pickup_location
        } = req.body;

        if (
            !title?.trim() ||
            !category?.trim() ||
            !condition_now ||
            !value_tier ||
            !max_days ||
            !pickup_location?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required item details."
            });
        }

        const validConditions = ["good", "minor_wear", "damaged"];
        const validTiers = ["low", "medium", "high"];

        if (!validConditions.includes(condition_now)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item condition."
            });
        }

        if (!validTiers.includes(value_tier)) {
            return res.status(400).json({
                success: false,
                message: "Invalid value tier."
            });
        }

        const parsedMaxDays = Number(max_days);
        const parsedPrice = Number(price_per_day ?? 0);

        if (!Number.isInteger(parsedMaxDays) || parsedMaxDays <= 0) {
            return res.status(400).json({
                success: false,
                message: "Maximum borrowing days must be a positive integer."
            });
        }

        if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
            return res.status(400).json({
                success: false,
                message: "Price per day must be a valid non-negative number."
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO items
            (owner_id, title, category, description, image_url,
             condition_now, value_tier, price_per_day, max_days, pickup_location)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.id,
                title.trim(),
                category.trim(),
                description?.trim() || null,
                imageUrl,
                condition_now,
                value_tier,
                parsedPrice,
                parsedMaxDays,
                pickup_location.trim()
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Item listed successfully.",
            itemId: result.insertId
        });

    } catch (error) {
        console.error("Create item error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to list item."
        });
    }
};


// Get item details
export const getItemById = async (req, res) => {
    try {
        const itemId = Number(req.params.id);

        if (!Number.isInteger(itemId) || itemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID."
            });
        }

        const [items] = await pool.execute(
            `SELECT
                items.id,
                items.title,
                items.category,
                items.description,
                items.image_url,
                items.condition_now,
                items.value_tier,
                items.price_per_day,
                items.max_days,
                items.pickup_location,
                items.created_at,
                users.id AS owner_id,
                users.name AS owner_name,
                users.department AS owner_department
            FROM items
            INNER JOIN users ON items.owner_id = users.id
            WHERE items.id = ?
                AND items.is_active = TRUE
                AND users.verification_status = TRUE
                AND users.account_status = 'active'`,
            [itemId]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found or unavailable."
            });
        }

        return res.status(200).json({
            success: true,
            item: items[0]
        });

    } catch (error) {
        console.error("Get item details error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve item details."
        });
    }
};


// Get items listed by the logged-in student
export const getMyItems = async (req, res) => {
    try {
        const [items] = await pool.execute(
            `SELECT *
            FROM items
            WHERE owner_id = ?
            ORDER BY created_at DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        console.error("Get my items error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your listings."
        });
    }
};


// Update an item listing
export const updateMyItem = async (req, res) => {
    try {
        const itemId = Number(req.params.id);

        if (!Number.isInteger(itemId) || itemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID."
            });
        }

        const {
            title,
            category,
            description,
            condition_now,
            value_tier,
            price_per_day,
            max_days,
            pickup_location
        } = req.body;

        const [items] = await pool.execute(
            `SELECT id FROM items
            WHERE id = ? AND owner_id = ?`,
            [itemId, req.user.id]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Listing not found."
            });
        }

        if (
            !title?.trim() ||
            !category?.trim() ||
            !condition_now ||
            !value_tier ||
            max_days === undefined ||
            !pickup_location?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        const validConditions = ["good", "minor_wear", "damaged"];
        const validTiers = ["low", "medium", "high"];

        if (!validConditions.includes(condition_now)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item condition."
            });
        }

        if (!validTiers.includes(value_tier)) {
            return res.status(400).json({
                success: false,
                message: "Invalid value tier."
            });
        }

        const price = Number(price_per_day ?? 0);
        const days = Number(max_days);

        if (!Number.isFinite(price) || price < 0) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid daily price."
            });
        }

        if (!Number.isInteger(days) || days < 1 || days > 365) {
            return res.status(400).json({
                success: false,
                message: "Maximum borrowing duration must be between 1 and 365 days."
            });
        }

        await pool.execute(
            `UPDATE items
            SET title = ?,
                category = ?,
                description = ?,
                condition_now = ?,
                value_tier = ?,
                price_per_day = ?,
                max_days = ?,
                pickup_location = ?
            WHERE id = ? AND owner_id = ?`,
            [
                title.trim(),
                category.trim(),
                description?.trim() || null,
                condition_now,
                value_tier,
                price,
                days,
                pickup_location.trim(),
                itemId,
                req.user.id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Listing updated successfully."
        });

    } catch (error) {
        console.error("Update item error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update listing."
        });
    }
};


// Deactivate an item listing
export const deactivateMyItem = async (req, res) => {
    try {
        const itemId = Number(req.params.id);

        if (!Number.isInteger(itemId) || itemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID."
            });
        }

        const [items] = await pool.execute(
            `SELECT id FROM items
            WHERE id = ? AND owner_id = ?`,
            [itemId, req.user.id]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Listing not found."
            });
        }

        const [activeRequests] = await pool.execute(
            `SELECT id FROM requests
            WHERE item_id = ?
                AND status IN ('approved', 'active')
            LIMIT 1`,
            [itemId]
        );

        if (activeRequests.length > 0) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate an item with an ongoing borrowing."
            });
        }

        await pool.execute(
            `UPDATE items
            SET is_active = FALSE
            WHERE id = ? AND owner_id = ?`,
            [itemId, req.user.id]
        );

        return res.status(200).json({
            success: true,
            message: "Listing removed from marketplace."
        });

    } catch (error) {
        console.error("Deactivate item error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to deactivate listing."
        });
    }
};