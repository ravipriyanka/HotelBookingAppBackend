const db = require('../config/database');

const createAccommodationTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS accommodations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255),
      city VARCHAR(100),
      address TEXT,
      status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
      is_deleted BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      
    
    )
  `;
  await db.query(sql);

};

module.exports = { createAccommodationTable };
