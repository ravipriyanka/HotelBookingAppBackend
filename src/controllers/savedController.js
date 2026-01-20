const { pool } = require('../config/database.js');


// ================================
// GET FAVORITES
// ================================
exports.getSaved = async (req, res) => {
  try {
    const userId = req.user.id;

  const [rows] = await pool.query(
  `SELECT 
    hotel_code AS id,
    hotel_name AS name,
    hotel_image AS image,
    city,
    country,
    price,
    rating,
    location
   FROM favorites
   WHERE user_id = ?
   ORDER BY created_at DESC`,
  [userId]
);

    res.json({
      success: true,
      message: 'Wishlist fetched',
      data: rows
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wishlist',
      error: err.message
    });
  }
};

// ================================
// ADD FAVORITE
// ================================
exports.addSaved = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id, name, image, city, country } = req.body;

    if (!id) {
      return res.status(400).json({ success: false, message: 'Hotel id required' });
    }

    await pool.query(
      `INSERT IGNORE INTO favorites 
       (user_id, hotel_code, hotel_name, hotel_image, city, country)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, id, name, image, city, country]
    );

    res.json({ success: true, message: 'Hotel saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};



exports.toggleSaved = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id, name, image, city, country, price, rating, location } = req.body;


    if (!id) {
      return res.status(400).json({ success: false, message: 'Hotel id required' });
    }

    // Check if already exists
    const [rows] = await pool.query(
      'SELECT id FROM favorites WHERE user_id = ? AND hotel_code = ?',
      [userId, id]
    );

    if (rows.length) {
      // Remove
      await pool.query(
        'DELETE FROM favorites WHERE user_id = ? AND hotel_code = ?',
        [userId, id]
      );

      return res.json({
        success: true,
        action: 'removed'
      });
    }

    // Add
   await pool.query(
  `INSERT INTO favorites 
   (user_id, hotel_code, hotel_name, hotel_image, city, country, price, rating, location)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [userId, id, name, image, city, country, price, rating, location]
);


    res.json({
      success: true,
      action: 'added'
    });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};


// ================================
// REMOVE FAVORITE
// ================================
exports.removeSaved = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.body;

    await pool.query(
      'DELETE FROM favorites WHERE user_id = ? AND hotel_code = ?',
      [userId, id]
    );

    res.json({ success: true, message: 'Hotel removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};