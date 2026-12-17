import pool from "../config/db.js";

export const confirmHandover = async (req, res) => {
  let connection;

  try {
    const requestId = Number(req.params.requestId);
    const userId = req.user.id;
    const { type } = req.params;
    const { condition_reported, note } = req.body;

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID."
      });
    }

    if (!["pickup", "return"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid handover type."
      });
    }

    const validConditions = ["good", "minor_wear", "damaged"];

    if (!validConditions.includes(condition_reported)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item condition."
      });
    }

    if (note && (typeof note !== "string" || note.length > 500)) {
      return res.status(400).json({
        success: false,
        message: "Note must not exceed 500 characters."
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Lock request to prevent simultaneous status transitions.
    const [requests] = await connection.execute(
      `SELECT
        r.id,
        r.borrower_id,
        r.status,
        i.owner_id
       FROM requests r
       INNER JOIN items i ON r.item_id = i.id
       WHERE r.id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (requests.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Borrowing request not found."
      });
    }

    const request = requests[0];

    // Only the borrower and item owner can confirm.
    const isBorrower = Number(request.borrower_id) === Number(userId);
    const isOwner = Number(request.owner_id) === Number(userId);

    if (!isBorrower && !isOwner) {
      await connection.rollback();

      return res.status(403).json({
        success: false,
        message: "You are not authorized to confirm this handover."
      });
    }

    // Validate current request status.
    if (type === "pickup" && request.status !== "approved") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "Pickup can only be confirmed for approved requests."
      });
    }

    if (type === "return" && request.status !== "active") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "Return can only be confirmed for active requests."
      });
    }

    // Prevent the same participant from confirming twice.
    const [existing] = await connection.execute(
      `SELECT id
       FROM handovers
       WHERE request_id = ?
         AND type = ?
         AND confirmed_by = ?`,
      [requestId, type, userId]
    );

    if (existing.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        success: false,
        message: "You have already confirmed this handover."
      });
    }

    // Save this participant's confirmation.
    await connection.execute(
      `INSERT INTO handovers
       (request_id, type, condition_reported, note, confirmed_by)
       VALUES (?, ?, ?, ?, ?)`,
      [
        requestId,
        type,
        condition_reported,
        note?.trim() || null,
        userId
      ]
    );

    // Count confirmations from both participants.
    const [confirmations] = await connection.execute(
      `SELECT COUNT(DISTINCT confirmed_by) AS total
       FROM handovers
       WHERE request_id = ? AND type = ?`,
      [requestId, type]
    );

    const totalConfirmations = Number(confirmations[0].total);

    let newStatus = request.status;

    // Both parties must confirm before changing request status.
    if (totalConfirmations === 2) {
      newStatus = type === "pickup" ? "active" : "returned";

      await connection.execute(
        `UPDATE requests SET status = ? WHERE id = ?`,
        [newStatus, requestId]
      );
    }

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: totalConfirmations === 2
        ? `${type === "pickup" ? "Pickup" : "Return"} confirmed by both parties.`
        : "Your confirmation has been recorded. Waiting for the other participant.",
      requestId,
      type,
      confirmations: totalConfirmations,
      requiredConfirmations: 2,
      status: newStatus
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Handover confirmation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to confirm handover."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};