const axios = require("axios");

console.log("✅ TBO Service loaded");

// ================= CONFIG =================
const TBO_BASE_URL = process.env.TBO_BASE_URL || "https://affiliate.tektravels.com";
const TBO_USERNAME = process.env.TBO_USERNAME || "Goodweeks";
const TBO_PASSWORD = process.env.TBO_PASSWORD || "Goodweeks@12";

const SHARED_DATA_URL = "https://sharedapi.tektravels.com";

const HOTEL_SEARCH_URL = `${TBO_BASE_URL}/HotelAPI/Search`;
const AUTHENTICATE_URL = `${SHARED_DATA_URL}/SharedData.svc/rest/Authenticate`;
const LOGOUT_URL = `${SHARED_DATA_URL}/SharedData.svc/rest/Logout`;
const GET_AGENCY_BALANCE_URL = `${SHARED_DATA_URL}/SharedData.svc/rest/GetAgencyBalance`;
const HOTEL_BOOK_URL = "https://HotelBE.tektravels.com/hotelservice.svc/rest/book";
const VOUCHER_URL = "https://hotelbe.tektravels.com/hotelservice.svc/rest/GenerateVoucher";
const HOTEL_DETAILS_URL = "https://hotelbe.tektravels.com/hotelservice.svc/rest/HotelDetails";

// ================= AUTH =================
const authenticateTBO = async () => {
  const authPayload = {
    ClientId: "ApiIntegrationNew",
    UserName: TBO_USERNAME,
    Password: TBO_PASSWORD,
    EndUserIp: "192.168.11.120"
  };

  const response = await axios.post(AUTHENTICATE_URL, authPayload, {
    headers: { "Content-Type": "application/json" }
  });

  if (response.data?.Status === 1 && response.data.TokenId) {
    return {
      success: true,
      data: {
        tokenId: response.data.TokenId,
        tokenAgencyId: response.data.Member?.TokenAgencyId || 8428,
        tokenMemberId: response.data.Member?.TokenMemberId || 9611
      }
    };
  }

  throw new Error("Authentication failed");
};

// ================= AGENCY BALANCE =================
const getAgencyBalance = async (tokenData) => {
  const payload = {
    ClientId: "ApiIntegrationNew",
    EndUserIp: "192.168.11.120",
    TokenAgencyId: tokenData.tokenAgencyId,
    TokenMemberId: tokenData.tokenMemberId,
    TokenId: tokenData.tokenId
  };

  const response = await axios.post(GET_AGENCY_BALANCE_URL, payload, {
    headers: { "Content-Type": "application/json" }
  });

  return response.data;
};

// ================= SEARCH HOTELS (FINAL FIXED) =================
// ================= SEARCH HOTELS =================
const searchHotels = async (searchParams) => {
  try {
    if (!searchParams.checkIn || !searchParams.checkOut || !searchParams.rooms) {
      throw new Error("Missing required fields");
    }

    const requestBody = {
      CheckIn: searchParams.checkIn,
      CheckOut: searchParams.checkOut,
      GuestNationality: searchParams.nationality || "IN",

      PaxRooms: searchParams.rooms.map(r => ({
        Adults: r.adults,
        Children: r.children || 0,
        ChildrenAges: r.childrenAges || []
      })),

      ResponseTime: 23.0,
      IsDetailedResponse: true
    };

    if (searchParams.hotelCodes) {
      requestBody.HotelCodes = searchParams.hotelCodes;
    }

    if (searchParams.latitude && searchParams.longitude) {
      requestBody.Latitude = searchParams.latitude;
      requestBody.Longitude = searchParams.longitude;
      requestBody.Radius = searchParams.radius || 10;
    }

    if (searchParams.cityCode) {
      requestBody.CityCode = searchParams.cityCode;
    }

    // 🔥 DEBUG LOG BEFORE AXIOS
    console.log("======================================");
    console.log("🚀 TBO FINAL REQUEST PAYLOAD:");
    console.log(JSON.stringify(requestBody, null, 2));
    console.log("======================================");

    const response = await axios.post(HOTEL_SEARCH_URL, requestBody, {
      auth: {
        username: TBO_USERNAME,
        password: TBO_PASSWORD
      },
      headers: { "Content-Type": "application/json" },
      timeout: 30000,
      validateStatus: () => true
    });

    // 🔥 DEBUG LOG AFTER RESPONSE
    console.log("======================================");
    console.log("📥 TBO RAW RESPONSE:");
    console.log(JSON.stringify(response.data, null, 2));
    console.log("======================================");

    if (response.data?.Status?.Code !== 200) {
      throw new Error(response.data?.Status?.Description || "TBO API Error");
    }

    return {
      success: true,
      data: response.data.HotelResult || []
    };

  } catch (error) {
    console.log("======================================");
    console.log("❌ TBO SEARCH ERROR:");
    console.log(error.response?.data || error.message);
    console.log("======================================");

    throw {
      success: false,
      message: "TBO hotel search failed",
      error: error.message,
      details: error.response?.data || error.message
    };
  }
};


// ================= VOUCHER =================
const generateVoucher = async (bookingId) => {
  const payload = { BookingId: bookingId, EndUserIp: "192.168.1.1" };
  const res = await axios.post(VOUCHER_URL, payload, {
    headers: {
      UserName: TBO_USERNAME,
      Password: TBO_PASSWORD,
      "Content-Type": "application/json"
    }
  });
  return res.data.GenerateVoucherResult;
};

// ================= MULTI SEARCH =================
const searchMultipleHotels = async (hotelCodesArray, commonParams) => {
  const chunkSize = 100;
  const chunks = [];

  for (let i = 0; i < hotelCodesArray.length; i += chunkSize) {
    chunks.push(hotelCodesArray.slice(i, i + chunkSize));
  }

  const results = await Promise.all(
    chunks.map(chunk =>
      searchHotels({ ...commonParams, hotelCodes: chunk.join(",") })
    )
  );

  let allHotels = [];
  results.forEach(r => {
    if (r.success) allHotels = allHotels.concat(r.data);
  });

  return { success: true, results: allHotels };
};

// ================= LOGOUT =================
const logoutTBO = async (tokenId) => {
  const payload = {
    ClientId: "ApiIntegrationNew",
    EndUserIp: "192.168.11.120",
    TokenAgencyId: 8428,
    TokenMemberId: 9611,
    TokenId: tokenId
  };

  const response = await axios.post(LOGOUT_URL, payload, {
    headers: { "Content-Type": "application/json" }
  });

  return response.data;
};

// ================= HOTEL DETAILS =================
const getHotelDetails = async (hotelCode, searchId) => {
  const payload = { HotelCode: hotelCode, SearchId: searchId, EndUserIp: "192.168.1.1" };

  const response = await axios.post(HOTEL_DETAILS_URL, payload, {
    headers: {
      UserName: TBO_USERNAME,
      Password: TBO_PASSWORD,
      "Content-Type": "application/json"
    }
  });

  return response.data;
};

// ================= BOOK HOTEL =================
const bookHotel = async (bookingData) => {
  const response = await axios.post(HOTEL_BOOK_URL, bookingData, {
    headers: {
      UserName: TBO_USERNAME,
      Password: TBO_PASSWORD,
      "Content-Type": "application/json"
    }
  });

  return response.data;
};

// ================= EXPORT =================
module.exports = {
  authenticateTBO,
  searchHotels,
  searchMultipleHotels,
  logoutTBO,
  getAgencyBalance,
  bookHotel,
  generateVoucher,
  getHotelDetails
};
