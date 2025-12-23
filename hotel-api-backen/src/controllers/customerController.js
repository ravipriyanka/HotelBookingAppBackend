const { pool } = require("../config/database");

exports.getAllCustomers = async (req, res) => {
  res.json([]);
};

exports.getCustomerById = async (req, res) => {
  res.json({});
};

exports.getCustomerBookings = async (req, res) => {
  res.json([]);
};

exports.updateCustomerStatus = async (req, res) => {
  res.json({ message: "updated" });
};
