
import pool from "../config/db.js";

const isValidDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

// Individual handover confirmation details

const handoverFields = `
  EXISTS (
    SELECT 1 FROM handovers h
    WHERE h.request_id = r.id
    AND h.type = 'pickup'
    AND h.confirmed_by = i.owner_id
  ) AS owner_pickup_confirmed,

  EXISTS (
    SELECT 1 FROM handovers h
    WHERE h.request_id = r.id
    AND h.type = 'pickup'
    AND h.confirmed_by = r.borrower_id
  ) AS borrower_pickup_confirmed,

  EXISTS (
    SELECT 1 FROM handovers h
    WHERE h.request_id = r.id
    AND h.type = 'return'
    AND h.confirmed_by = i.owner_id
  ) AS owner_return_confirmed,

  EXISTS (
    SELECT 1 FROM handovers h
    WHERE h.request_id = r.id
    AND h.type = 'return'
    AND h.confirmed_by = r.borrower_id
  ) AS borrower_return_confirmed
`;

// Create borrow request

export const createBorrowRequest = async (req, res) => {
  let connection;

  try {
    const borrowerId = req.user.id;
    const itemId = Number(req.body.item_id);

    const { start_date, end_date, message } = req.body;

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID."
      });
    }

    if (!isValidDate(start_date) || !isValidDate(end_date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid borrowing dates."
      });
    }

    const today = new Date();

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");

    if (start_date < todayString) {
      return res.status(400).json({
        success: false,
        message: "Borrowing cannot start in the past."
      });
    }

    if (end_date < start_date) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be before start date."
      });
    }

    if (
      message != null &&
      (typeof message !== "string" || message.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must not exceed 500 characters."
      });
    }

    const start = new Date(`${start_date}T00:00:00.000Z`);
    const end = new Date(`${end_date}T00:00:00.000Z`);

    const durationDays =
      Math.round((end - start) / 86400000) + 1;

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [items] = await connection.execute(
      `SELECT id, owner_id, price_per_day, max_days
       FROM items
       WHERE id = ? AND is_active = TRUE
       FOR UPDATE`,
      [itemId]
    );

    if (items.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Item not found or unavailable."
      });
    }

    const item = items[0];

    if (Number(item.owner_id) === Number(borrowerId)) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "You cannot borrow your own item."
      });
    }

    if (durationDays > Number(item.max_days)) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: `Maximum borrowing duration is ${item.max_days} days.`
      });
    }

    const [conflicts] = await connection.execute(
      `SELECT id FROM requests
       WHERE item_id = ?
       AND status IN ('approved', 'active')
       AND start_date <= ?
       AND end_date >= ?
       LIMIT 1`,
      [itemId, end_date, start_date]
    );

    if (conflicts.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        success: false,
        message: "This item is already booked for the selected dates."
      });
    }

    const pricePerDay = Number(item.price_per_day);
    const totalAmount = pricePerDay * durationDays;

    const [result] = await connection.execute(
      `INSERT INTO requests
       (
         item_id,
         borrower_id,
         start_date,
         end_date,
         status,
         message,
         agreed_price_per_day,
         total_amount,
         payment_status
       )
       VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, 'not_applicable')`,
      [
        itemId,
        borrowerId,
        start_date,
        end_date,
        message?.trim() || null,
        pricePerDay,
        totalAmount
      ]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Borrow request submitted successfully.",
      requestId: result.insertId,
      estimatedAmount: totalAmount,
      durationDays
    });

  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("Create request error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit borrow request."
    });

  } finally {
    if (connection) connection.release();
  }
};

// Get borrower requests

export const getMyRequests = async (req, res) => {
  try {
    const borrowerId = req.user.id;

    const [requests] = await pool.execute(
      `SELECT
        r.id,
        r.item_id,
        r.borrower_id,
        r.start_date,
        r.end_date,
        r.status,
        r.message,
        r.agreed_price_per_day,
        r.total_amount,
        r.created_at,

        r.meeting_location,
        r.meeting_time,
        r.meeting_instructions,

        i.title AS item_title,
        i.image_url,
        i.pickup_location,
        i.owner_id,

        u.name AS owner_name,

        CASE
          WHEN r.status IN ('approved', 'active', 'returned')
          THEN u.email
          ELSE NULL
        END AS owner_email,

        ${handoverFields}

       FROM requests r
       INNER JOIN items i ON r.item_id = i.id
       INNER JOIN users u ON i.owner_id = u.id
       WHERE r.borrower_id = ?
       ORDER BY r.created_at DESC`,
      [borrowerId]
    );

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error("Get my requests error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your requests."
    });
  }
};

// Get incoming requests

export const getIncomingRequests = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const [requests] = await pool.execute(
      `SELECT
        r.id,
        r.item_id,
        r.borrower_id,
        r.start_date,
        r.end_date,
        r.status,
        r.message,
        r.agreed_price_per_day,
        r.total_amount,
        r.created_at,

        r.meeting_location,
        r.meeting_time,
        r.meeting_instructions,

        i.title AS item_title,
        i.image_url,
        i.pickup_location,
        i.owner_id,

        u.name AS borrower_name,
        u.department AS borrower_department,

        CASE
          WHEN r.status IN ('approved', 'active', 'returned')
          THEN u.email
          ELSE NULL
        END AS borrower_email,

        ${handoverFields}

       FROM requests r
       INNER JOIN items i ON r.item_id = i.id
       INNER JOIN users u ON r.borrower_id = u.id
       WHERE i.owner_id = ?
       ORDER BY r.created_at DESC`,
      [ownerId]
    );

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error("Incoming requests error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incoming requests."
    });
  }
};

// Approve or reject request

export const updateRequestStatus = async (req, res) => {
  let connection;

  try {
    const requestId = Number(req.params.id);
    const ownerId = req.user.id;

    const {
      status,
      meeting_location,
      meeting_time,
      meeting_instructions
    } = req.body;

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID."
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request status."
      });
    }

    // Meeting details are required only for approval.

    if (status === "approved") {

      if (
        typeof meeting_location !== "string" ||
        meeting_location.trim().length < 5 ||
        meeting_location.trim().length > 255
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Enter an exact meeting location between 5 and 255 characters."
        });
      }

      if (
        typeof meeting_time !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(meeting_time)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid pickup time."
        });
      }

      if (
        meeting_instructions != null &&
        (
          typeof meeting_instructions !== "string" ||
          meeting_instructions.length > 500
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Meeting instructions must not exceed 500 characters."
        });
      }
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [requests] = await connection.execute(
      `SELECT id, item_id, status
       FROM requests
       WHERE id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (requests.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Borrow request not found."
      });
    }

    const request = requests[0];

    const [items] = await connection.execute(
      `SELECT id, owner_id, is_active
       FROM items
       WHERE id = ?
       FOR UPDATE`,
      [request.item_id]
    );

    if (
      items.length === 0 ||
      Number(items[0].owner_id) !== Number(ownerId)
    ) {
      await connection.rollback();

      return res.status(403).json({
        success: false,
        message: "You are not authorized to manage this request."
      });
    }

    if (!items[0].is_active) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This item is no longer available."
      });
    }

    if (request.status !== "pending") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This request has already been processed."
      });
    }

    if (status === "approved") {

      const [conflicts] = await connection.execute(
        `SELECT id FROM requests
         WHERE item_id = ?
         AND id != ?
         AND status IN ('approved', 'active')
         AND start_date <= (
           SELECT end_date FROM requests WHERE id = ?
         )
         AND end_date >= (
           SELECT start_date FROM requests WHERE id = ?
         )
         LIMIT 1`,
        [request.item_id, requestId, requestId, requestId]
      );

      if (conflicts.length > 0) {
        await connection.rollback();

        return res.status(409).json({
          success: false,
          message:
            "This item is already booked for overlapping dates."
        });
      }

      // Save exact meeting arrangements.

      await connection.execute(
        `UPDATE requests
         SET status = 'approved',
             meeting_location = ?,
             meeting_time = ?,
             meeting_instructions = ?
         WHERE id = ?`,
        [
          meeting_location.trim(),
          meeting_time,
          meeting_instructions?.trim() || null,
          requestId
        ]
      );

    } else {

      await connection.execute(
        `UPDATE requests
         SET status = 'rejected'
         WHERE id = ?`,
        [requestId]
      );

    }

    await connection.commit();

    return res.status(200).json({
      success: true,

      message:
        status === "approved"
          ? "Request approved. Pickup details are now available to the borrower."
          : "Borrow request rejected successfully.",

      requestId,
      status,

      ...(status === "approved" && {
        meeting_location: meeting_location.trim(),
        meeting_time,
        meeting_instructions:
          meeting_instructions?.trim() || null
      })
    });

  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("Update request error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update request."
    });

  } finally {
    if (connection) connection.release();
  }
};

// Cancel pending request

export const cancelMyRequest = async (req, res) => {
  let connection;

  try {
    const requestId = Number(req.params.id);
    const borrowerId = req.user.id;

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID."
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [requests] = await connection.execute(
      `SELECT id, borrower_id, status
       FROM requests
       WHERE id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (requests.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Borrow request not found."
      });
    }

    const request = requests[0];

    if (Number(request.borrower_id) !== Number(borrowerId)) {
      await connection.rollback();

      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this request."
      });
    }

    if (request.status !== "pending") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "Only pending requests can be cancelled."
      });
    }

    await connection.execute(
      `UPDATE requests
       SET status = 'cancelled'
       WHERE id = ?`,
      [requestId]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: "Borrow request cancelled successfully.",
      requestId,
      status: "cancelled"
    });

  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("Cancel request error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel borrow request."
    });

  } finally {
    if (connection) connection.release();
  }
};
