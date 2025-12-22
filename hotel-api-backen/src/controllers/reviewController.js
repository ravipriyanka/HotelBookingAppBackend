const { pool } = require('../config/database');

//  All Reviews
exports.getAllReviews = async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM reviews ORDER BY created_at DESC'
  );
  res.json(rows);
};

//  Flagged Reviews
exports.getFlaggedReviews = async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM reviews WHERE is_flagged = true'
  );
  res.json(rows);
};

// 🔄 Update Review Status (approve / reject / hide / spam)
exports.updateReviewStatus = async (req, res) => {
  const { status } = req.body;

  await pool.query(
    'UPDATE reviews SET status=? WHERE id=?',
    [status, req.params.id]
  );

  res.json({ success: true, message: `Review ${status}` });
};

// ❌ Delete Review
exports.deleteReview = async (req, res) => {
  await pool.query('DELETE FROM reviews WHERE id=?', [req.params.id]);
  res.json({ success: true });
};

//  Reply to Review
exports.replyToReview = async (req, res) => {
  const { reply_text, reply_type } = req.body;

  await pool.query(
    `INSERT INTO review_replies (review_id, reply_text, reply_type, admin_name)
     VALUES (?,?,?,?)`,
    [req.params.id, reply_text, reply_type, req.user.email]
  );

  res.json({ success: true });
};

//  Settings
exports.getSettings = async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM review_settings WHERE id=1'
  );
  res.json(rows[0]);
};

exports.updateSettings = async (req, res) => {
  const {
    allow_after_checkout,
    auto_publish,
    moderation_enabled,
    min_characters,
    allow_images
  } = req.body;

  await pool.query(
    `UPDATE review_settings SET
      allow_after_checkout=?,
      auto_publish=?,
      moderation_enabled=?,
      min_characters=?,
      allow_images=?
     WHERE id=1`,
    [
      allow_after_checkout,
      auto_publish,
      moderation_enabled,
      min_characters,
      allow_images
    ]
  );

  res.json({ success: true });
};
