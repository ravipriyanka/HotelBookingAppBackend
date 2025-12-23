const { pool } = require('../config/database');

//  Get all tickets
exports.getAllTickets = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT * FROM support_tickets ORDER BY created_at DESC`
  );
  res.json(rows);
};

//  Ticket detail
exports.getTicketById = async (req, res) => {
  const ticketId = req.params.id;

  const [ticket] = await pool.query(
    'SELECT * FROM support_tickets WHERE id = ?',
    [ticketId]
  );

  const [messages] = await pool.query(
    'SELECT * FROM support_messages WHERE ticket_id = ?',
    [ticketId]
  );

  const [notes] = await pool.query(
    'SELECT * FROM support_notes WHERE ticket_id = ?',
    [ticketId]
  );

  res.json({
    ticket: ticket[0],
    messages,
    notes
  });
};

//  Update ticket status / assign
exports.updateTicketStatus = async (req, res) => {
  const { status, assigned_to } = req.body;

  await pool.query(
    'UPDATE support_tickets SET status = ?, assigned_to = ? WHERE id = ?',
    [status, assigned_to, req.params.id]
  );

  res.json({ message: 'Ticket updated successfully' });
};

//  Add chat message
exports.addMessage = async (req, res) => {
  const { message } = req.body;

  await pool.query(
    'INSERT INTO support_messages (ticket_id, sender, message) VALUES (?, "admin", ?)',
    [req.params.id, message]
  );

  res.json({ message: 'Message sent' });
};

//  Add internal note
exports.addNote = async (req, res) => {
  const { note, admin_name } = req.body;

  await pool.query(
    'INSERT INTO support_notes (ticket_id, admin_name, note) VALUES (?, ?, ?)',
    [req.params.id, admin_name, note]
  );

  res.json({ message: 'Note added' });
};

//  Categories
exports.getCategories = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM support_categories');
  res.json(rows);
};

exports.createCategory = async (req, res) => {
  await pool.query(
    'INSERT INTO support_categories (name) VALUES (?)',
    [req.body.name]
  );
  res.json({ message: 'Category created' });
};

exports.updateCategory = async (req, res) => {
  await pool.query(
    'UPDATE support_categories SET name = ? WHERE id = ?',
    [req.body.name, req.params.id]
  );
  res.json({ message: 'Category updated' });
};

exports.deleteCategory = async (req, res) => {
  await pool.query(
    'DELETE FROM support_categories WHERE id = ?',
    [req.params.id]
  );
  res.json({ message: 'Category deleted' });
};
