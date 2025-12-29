const tekTravelsService = require('../services/tekTravelsService');

const searchHotels = async (req, res) => {
  try {
    const searchData = {
      "CheckIn": req.body.checkIn,
      "CheckOut": req.body.checkOut,
      "HotelCodes": req.body.hotelCodes,
      "GuestNationality": req.body.guestNationality || "IN",
      "PaxRooms": req.body.paxRooms,
      "ResponseTime": 23,
      "IsDetailedResponse": true
    };

    const results = await tekTravelsService.searchHotels(searchData);
    
    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { searchHotels };
