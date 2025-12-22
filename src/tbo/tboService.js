const axios = require("axios");

// Load credentials from .env
const USERNAME = process.env.TBO_USERNAME;
const PASSWORD = process.env.TBO_PASSWORD;

// TEMP DEBUG (remove later)
console.log("TBO USER:", USERNAME);
console.log("TBO PASS:", PASSWORD);

// STATIC / CERTIFICATION SEARCH ENDPOINT
const TBO_SEARCH_URL =
  "https://api.tbotechnology.in/TBOHolidays_HotelAPI/HotelService.svc/Search";

exports.searchHotels = async (payload) => {
  try {
    const response = await axios.post(
      TBO_SEARCH_URL,
      payload,
      {
        auth: {
          username: USERNAME,
          password: PASSWORD
        },
        headers: {
          "Content-Type": "application/json"
        },
        timeout: 20000
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "TBO Search Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};
