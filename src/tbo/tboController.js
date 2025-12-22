const tboService = require("./tboService");

// 🔍 Search Hotels (TBO)
exports.searchHotels = async (req, res) => {
  try {
    const data = await tboService.searchHotels(req.body);

    // Success response from TBO
    res.status(200).json(data);

  } catch (error) {
    // Capture full TBO error
    const tboError = error.response?.data || error.message;

    // Log in terminal
    console.error("❌ TBO Search Error FULL:", JSON.stringify(tboError, null, 2));

    // Send exact error to Postman
    res.status(500).json({
      success: false,
      message: "TBO search failed",
      tboError: tboError
    });
  }
};
