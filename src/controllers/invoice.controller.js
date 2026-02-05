//invoice.controller.js

const createInvoicePDF = require('../utils/createInvoicePDF');

exports.generateInvoice = async (req, res) => {
  try {
    const fileUrl = await createInvoicePDF(req.body);

    res.json({
      success: true,
      fileUrl,
    });
  } catch (error) {
    console.error('Invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Invoice generation failed',
    });
  }
};