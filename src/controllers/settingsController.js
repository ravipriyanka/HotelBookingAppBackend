const { pool } = require('../config/database');

// GET all settings
exports.getSettings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM admin_settings LIMIT 1'
    );
    res.json(rows[0] || {});
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch settings' });
  }
};

// UPDATE settings
exports.updateSettings = async (req, res) => {
  try {
    const data = req.body;

    await pool.query(
      `UPDATE admin_settings SET 
        instant_booking = ?,
        same_day_booking = ?,
        advance_booking_days = ?,
        auto_cancel_hours = ?,
        payment_gateway = ?,
        razorpay_key = ?,
        razorpay_secret = ?,
        booking_confirmation = ?,
        booking_reminder = ?,
        cancellation_notification = ?,
        payment_receipt = ?,
        sms_enabled = ?,
        primary_color = ?,
        secondary_color = ?,
        accent_color = ?,
        success_color = ?,
        terms_conditions = ?,
        privacy_policy = ?,
        refund_policy = ?
      WHERE id = 1`,
      [
        data.instant_booking,
        data.same_day_booking,
        data.advance_booking_days,
        data.auto_cancel_hours,
        data.payment_gateway,
        data.razorpay_key,
        data.razorpay_secret,
        data.booking_confirmation,
        data.booking_reminder,
        data.cancellation_notification,
        data.payment_receipt,
        data.sms_enabled,
        data.primary_color,
        data.secondary_color,
        data.accent_color,
        data.success_color,
        data.terms_conditions,
        data.privacy_policy,
        data.refund_policy
        
      ]
    );

    res.json({ success: true, message: 'Settings updated successfully' });
  } catch (err) {
    console.error(err);

    res.status(500).json({ message: 'Failed to update settings' });
    
  }
};
