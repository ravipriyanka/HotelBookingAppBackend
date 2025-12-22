const axios = require("axios");

// 🔍 DEBUG ENV (TEMPORARY) 
console.log("TBO USER:", process.env.TBO_USERNAME);
console.log("TBO PASS:", process.env.TBO_PASSWORD);


const TBO_BASE_URL = process.env.TBO_BASE_URL;
const USERNAME = process.env.TBO_USERNAME;
const PASSWORD = process.env.TBO_PASSWORD;


// 🔍 Search Hotels
exports.searchHotels = async (payload) => {
  try {
    const response = await axios.post(
      `${TBO_BASE_URL}/Hotel/Search`,
      payload,
      {
        auth: {
          username: USERNAME,
          password: PASSWORD
        },
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "TBO Search Error FULL:",
      error.response?.data || error.message
    );
    throw error;
  }
};
