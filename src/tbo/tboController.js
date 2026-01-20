const tboService = require('./tboService');

console.log('✅ TBO Controller loaded');

// TBO Authenticate
exports.authenticateTBO = async (req, res) => {
  try {
    console.log('🎯 === AUTHENTICATE CONTROLLER HIT ===');
    console.log('📥 TBO Authenticate request received');

    const result = await tboService.authenticateTBO();

    res.status(200).json(result);
  } catch (error) {
    console.error('❌ TBO Authenticate Error:', error);
    res.status(500).json({
      success: false,
      message: 'TBO authentication failed',
      error: error.error || error.message
    });
  }
};

// GetAgencyBalance
exports.getAgencyBalance = async (req, res) => {
  try {
    console.log('💰 === TBO GET AGENCY BALANCE CONTROLLER HIT ===');
    console.log('📥 Get Agency Balance request received');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    

    const { 
      tokenId, 
      tokenAgencyId, 
      tokenMemberId,
      clientId,
      endUserIp 
    } = req.body;

    // Validation
    if (!tokenId || !tokenAgencyId || !tokenMemberId) {
      console.log('❌ Validation failed: missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: tokenId, tokenAgencyId, tokenMemberId'
      });
    }

    console.log('✅ Validation passed, calling service...');

    const result = await tboService.getAgencyBalance({ 
      tokenId,
      tokenAgencyId,
      tokenMemberId,
      clientId,
      endUserIp
    });

    res.status(200).json(result);
  } catch (error) {
    console.error('❌ TBO Get Agency Balance Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get agency balance',
      error: error.error || error.message,
      details: error.details
    });
  }
};

// SEARCH HOTELS
exports.searchHotels = async (req, res) => {
  try {
    console.log('🎯 === CONTROLLER HIT ===');
    console.log('📥 Hotel search request received');

    const {
      checkIn,
      checkOut,
      hotelCodes,
      nationality,
      rooms,
      refundable,
      noOfRooms,
      mealType,
      starRating
    } = req.body;

    if (!checkIn || !checkOut || !hotelCodes || !rooms) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: checkIn, checkOut, hotelCodes, rooms'      
      });
    }

    const result = await tboService.searchHotels({
      checkIn,
      checkOut,
      hotelCodes,
      nationality,
      rooms,
      refundable,
      noOfRooms,
      mealType,
      starRating
    });

    res.status(200).json(result);
  } catch (error) {
    console.error('❌ Hotel Search Error:', error);
    res.status(500).json({
      success: false,
      message: 'Hotel search failed',
      error: error.error || error.message
    });
  }
};

// SEARCH MULTIPLE HOTELS
exports.searchMultipleHotels = async (req, res) => {
  try {
    console.log('🎯 === MULTIPLE SEARCH CONTROLLER HIT ===');

    const {
      checkIn,
      checkOut,
      hotelCodesArray,
      nationality,
      rooms,
      refundable,
      noOfRooms,
      mealType,
      starRating
    } = req.body;

    if (!checkIn || !checkOut || !hotelCodesArray || !Array.isArray(hotelCodesArray) || !rooms) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: checkIn, checkOut, hotelCodesArray (array), rooms'
      });
    }

    const result = await tboService.searchMultipleHotels(
      hotelCodesArray,
      {
        checkIn,
        checkOut,
        nationality,
        rooms,
        refundable,
        noOfRooms,
        mealType,
        starRating
      }
    );

    res.status(200).json(result);
  } catch (error) {
    console.error('❌ Multiple Hotel Search Error:', error);
    res.status(500).json({
      success: false,
      message: 'Multiple hotel search failed',
      error: error.error || error.message
    });
  }
};

// LOGOUT
exports.logout = async (req, res) => {
  try {
    console.log('🎯 === TBO LOGOUT CONTROLLER HIT ===');
    console.log('📥 Logout request received');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));

    const { tokenId } = req.body;

    if (!tokenId) {
      console.log('❌ Validation failed: tokenId missing');
      return res.status(400).json({
        success: false,
        message: 'Missing required field: tokenId'
      });
    }

    console.log('✅ Validation passed, calling service...');

    const result = await tboService.logoutTBO(tokenId);

    res.status(200).json(result);
  } catch (error) {
    console.error('❌ TBO Logout Controller Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'TBO logout failed',
      error: error.error || error.message,
      details: error.details
    });
  }
};

//Hotel Details
exports.getHotelDetails = async (req, res) => {
  const { hotelCode, searchId } = req.body;
  const result = await tboService.getHotelDetails(hotelCode, searchId);
  res.json(result);
};


// Add Book Hotel
exports.bookHotel = async (req, res) => {
  try {
    console.log('🏨 === TBO BOOK HOTEL CONTROLLER HIT ===');
    console.log('📥 Book Hotel request received');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    
    const { 
      bookingCode,
      isVoucherBooking,
      guestNationality,
      endUserIp,
      requestedBookingMode,
      netAmount,
      clientReferenceId,
      hotelRoomsDetails,
      tokenId  
    } = req.body;

    // Validation
    if (!bookingCode) {
      console.log('❌ Validation failed: bookingCode is required');
      return res.status(400).json({
        success: false,
        message: 'bookingCode is required (from PreBook response)'
      });
    }

    if (!tokenId) {  
      console.log('❌ Validation failed: tokenId is required');
      return res.status(400).json({
        success: false,
        message: 'tokenId is required (from authenticate response)'
      });
    }

    if (!hotelRoomsDetails || hotelRoomsDetails.length === 0) {
      console.log('❌ Validation failed: hotelRoomsDetails is required');
      return res.status(400).json({
        success: false,
        message: 'hotelRoomsDetails with guest information is required'
      });
    }

    if (!netAmount) {
      console.log('❌ Validation failed: netAmount is required');
      return res.status(400).json({
        success: false,
        message: 'netAmount is required'
      
      });
    }

    console.log('✅ Validation passed, calling service...');

    const result = await tboService.bookHotel({
      ...req.body,
      tokenId  // ✅ PASS tokenId to service
    });

    res.status(200).json(result);
  } catch (error) {
    console.error('❌ TBO Book Hotel Controller Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Hotel booking failed',
      error: error.error || error.message,
      details: error.details
      
    });
  }
};

//NearbyHotels
exports.getNearbyHotels = async (req, res) => {
  try {
    const { checkIn, checkOut, latitude, longitude, radius, rooms } = req.body;

    if (!checkIn || !checkOut || !latitude || !longitude || !rooms) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    const result = await tboService.searchHotels({
      checkIn,
      checkOut,
      latitude,
      longitude,
      radius,
      rooms
    });

    res.json(result);

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Nearby hotel search failed",
      error: err.error || err.message
    });
  }
};


//PopularHotels
exports.getPopularHotels = async (req, res) => {
  try {
    const { checkIn, checkOut, cityCode, rooms } = req.body;

    if (!checkIn || !checkOut || !cityCode || !rooms) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    const result = await tboService.searchHotels({
      checkIn,
      checkOut,
      cityCode,
      rooms
    });

    // Popular = high rating
    
    const popularHotels = result.data
      .filter(h => h.HotelRating >= 4)
      .sort((a, b) => b.HotelRating - a.HotelRating)
      .slice(0, 10);

    res.json({
      success: true,
      data: popularHotels
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Popular hotel search failed",
      error: err.error || err.message
    });
  }
};
