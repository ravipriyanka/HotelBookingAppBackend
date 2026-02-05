const axios = require('axios');

console.log('✅ TBO Service loaded');

// TBO API Configuration
const TBO_BASE_URL = process.env.TBO_BASE_URL || 'https://affiliate.tektravels.com';
const TBO_USERNAME = process.env.TBO_USERNAME || 'Goodweeks';
const TBO_PASSWORD = process.env.TBO_PASSWORD || 'Goodweeks@12';

// SharedData API Base URL
const SHARED_DATA_URL = 'https://sharedapi.tektravels.com';

// API Endpoints
const HOTEL_SEARCH_URL = `${TBO_BASE_URL}/HotelAPI/Search`;
const AUTHENTICATE_URL = `${SHARED_DATA_URL}/SharedData.svc/rest/Authenticate`;
const LOGOUT_URL = `${SHARED_DATA_URL}/SharedData.svc/rest/Logout`;
const GETAGENCYBALANCE_URL = `${SHARED_DATA_URL}/SharedData.svc/rest/GetAgencyBalance`;
const HOTEL_BOOK_URL = 'https://HotelBE.tektravels.com/hotelservice.svc/rest/book';



/**
 * Authenticate with TBO to get session token
 * @returns {Promise<Object>} Authentication result with token
 */
const authenticateTBO = async () => {
  try {
    console.log('🔐 TBO Authenticate Service called');

    const authPayload = {
      ClientId: 'ApiIntegrationNew',
      UserName: 'Goodweeks',        // ✅ USE GOODWEEKS
      Password: 'Goodweeks@12',      // ✅ USE GOODWEEKS
      EndUserIp: '127.0.0.1'
    };

    console.log('🔍 TBO Auth Request:', JSON.stringify(authPayload, null, 2));

    const response = await axios.post(AUTHENTICATE_URL, authPayload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    console.log('📥 TBO Auth Response:', JSON.stringify(response.data, null, 2));

    if (response.data && response.data.Status === 1 && response.data.TokenId) {
      console.log('✅ Authentication Success');
      return {
        success: true,
        message: 'Authenticated successfully',
        data: {
          tokenId: response.data.TokenId,
          tokenAgencyId: response.data.Member?.TokenAgencyId || 8428,
          tokenMemberId: response.data.Member?.TokenMemberId || 9611
        }
      };
    } else {
      throw new Error('Authentication failed');
    }

  } catch (error) {
    console.error('❌ Auth Error:', error.message);
    throw {
      success: false,
      message: 'TBO authentication failed',
      error: error.message
      
    };
  }
};

// Add this constant at the top with other URLs
const GET_AGENCY_BALANCE_URL = `${SHARED_DATA_URL}/SharedData.svc/rest/GetAgencyBalance`;

// Add this function before module.exports
/**
 * Get Agency Balance
 * @param {Object} tokenData - Token data from authenticate response
 * @returns {Promise<Object>} Balance information
 * 
 */
const getAgencyBalance = async (tokenData) => {
  try {
    console.log('💰 TBO Get Agency Balance Service called');
    console.log('Token Data:', tokenData);

    const balancePayload = {
      ClientId: tokenData.clientId || 'ApiIntegrationNew',
      EndUserIp: tokenData.endUserIp || '127.0.0.1',
      TokenAgencyId: tokenData.tokenAgencyId,
      TokenMemberId: tokenData.tokenMemberId,
      TokenId: tokenData.tokenId
    };

    console.log('🔍 TBO Get Agency Balance Request:');
    console.log('URL:', GET_AGENCY_BALANCE_URL);
    console.log('Body:', JSON.stringify(balancePayload, null, 2));

    const response = await axios.post(GET_AGENCY_BALANCE_URL, balancePayload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000,
      validateStatus: function (status) {
        return true;
      }
    });

    console.log('📥 TBO Get Agency Balance Response Status:', response.status);
    console.log('📥 TBO Get Agency Balance Response Data:', response.data);

    if (response.data && response.data.Status === 1) {
      console.log('✅ TBO Get Agency Balance Success');
      return {
        success: true,
        message: 'Agency balance retrieved successfully',
        data: {
          agencyType: response.data.AgencyType,
          cashBalance: response.data.CashBalance,
          creditBalance: response.data.CreditBalance,
          error: response.data.Error
        }
      };
    } else {
      throw new Error(response.data?.Error?.ErrorMessage || 'Failed to get agency balance');
    }

  } catch (error) {
    console.error('❌ TBO Get Agency Balance Error:', error.response?.data || error.message);
    
    throw {
      success: false,
      message: 'Failed to get agency balance',
      error: error.response?.data?.Error?.ErrorMessage || error.message,
      details: error.response?.data

    };
  }
};

/**
 * Search Hotels
 * @param {Object} searchParams - Search parameters
 * @returns {Promise<Object>} Search results
 */
const searchHotels = async (searchParams) => {
  try {
    const requestBody = {
      CheckIn: searchParams.checkIn,
      CheckOut: searchParams.checkOut,
      HotelCodes: searchParams.hotelCodes,
      GuestNationality: searchParams.nationality || 'IN',
      PaxRooms: searchParams.rooms.map(room => ({
        Adults: room.adults,
        Children: room.children || 0,
        ChildrenAges: room.childrenAges || null
      })),
      ResponseTime: 23.0,
      IsDetailedResponse: true,
      Filters: {
        Refundable: searchParams.refundable !== undefined ? searchParams.refundable : false,
        NoOfRooms: searchParams.noOfRooms || 0,
        MealType: searchParams.mealType || '',
        StarRating: searchParams.starRating || ''
      }
    };

    console.log('🔍 TBO Request:');
    console.log('URL:', HOTEL_SEARCH_URL);
    console.log('Auth:', TBO_USERNAME);
    console.log('Body:', JSON.stringify(requestBody, null, 2));

    const response = await axios.post(HOTEL_SEARCH_URL, requestBody, {
      auth: {
        username: TBO_USERNAME,
        password: TBO_PASSWORD
      },
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000,
      validateStatus: function (status) {
        return true;
      }
    });

    console.log('📥 TBO Response Status:', response.status);
    console.log('📥 TBO Response Data:', response.data);

    if (!response.data) {
      throw new Error(`TBO returned empty response. Status: ${response.status}. Please check your TBO credentials.`);
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error('Invalid TBO credentials. Please contact TBO support to get valid API username and password.');
    }

    if (response.data?.Status?.Code !== 200) {
      const errorMsg = response.data?.Status?.Description || 'Unknown TBO API error';
      throw new Error(errorMsg);
    }

    console.log('✅ TBO Response Success');

    return {
      success: true,
      status: response.data.Status,
      data: response.data.HotelResult || []
    };

  } catch (error) {
    console.error('❌ TBO Error Details:');
    console.error('Status:', error.response?.status);
    console.error('Status Text:', error.response?.statusText);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
    
    let errorMessage = error.message;
    if (error.response?.status === 401 || error.message.includes('credentials')) {
      errorMessage = 'Invalid TBO credentials. Contact TBO support for valid API username/password.';
    } else if (error.code === 'ECONNREFUSED') {
      errorMessage = 'Cannot connect to TBO API. Check your internet connection.';
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = 'TBO API request timeout. Try again later.';
    }

    throw {
      success: false,
      message: 'TBO hotel search failed',
      error: errorMessage,
      details: error.response?.data || error.message
    };
  }
};

const VOUCHER_URL = 'https://hotelbe.tektravels.com/hotelservice.svc/rest/GenerateVoucher';

exports.generateVoucher = async (bookingId) => {
  const payload = { BookingId: bookingId, EndUserIp: '127.0.0.1' };
  const res = await axios.post(VOUCHER_URL, payload, {
    headers: {
      'UserName': 'Goodweeks',
      'Password': 'Goodweeks@12',
      'Content-Type': 'application/json'
    }
  });
  return res.data.GenerateVoucherResult;  // VoucherStatus: true
};


/**
 * Search Multiple Hotels (Parallel Processing)
 * @param {Array} hotelCodesArray - Array of hotel codes
 * @param {Object} commonParams - Common search parameters
 * @returns {Promise<Object>} Aggregated search results
 */
const searchMultipleHotels = async (hotelCodesArray, commonParams) => {
  try {
    const chunkSize = 100;
    
    console.log(`🔄 Searching ${hotelCodesArray.length} hotels (chunks of ${chunkSize})...`);

    // Split hotel codes into chunks
    const chunks = [];
    for (let i = 0; i < hotelCodesArray.length; i += chunkSize) {
      chunks.push(hotelCodesArray.slice(i, i + chunkSize));
    }

    console.log(`📦 Created ${chunks.length} chunks`);

    // Search all chunks in parallel
    const searchPromises = chunks.map((chunk, index) => {
      const hotelCodesString = chunk.join(',');
      console.log(`🔍 Chunk ${index + 1}: ${chunk.length} hotels`);
      
      return searchHotels({
        ...commonParams,
        hotelCodes: hotelCodesString
      }).catch(err => ({
        success: false,
        chunkIndex: index,
        error: err.message || err.error
        
      }));
    });

    const results = await Promise.all(searchPromises);
    const successCount = results.filter(r => r.success).length;

    console.log(`✅ Completed: ${successCount}/${results.length} chunks successful`);
    

    // Aggregate all successful results
    let allHotels = [];
    results.forEach(result => {
      if (result.success && result.data) {
        allHotels = allHotels.concat(result.data);
        
      }
    });

    return {
      success: true,
      totalChunks: results.length,
      successfulChunks: successCount,
      failedChunks: results.length - successCount,
      totalHotels: allHotels.length,
      results: allHotels,
      chunkDetails: results
    };

  } catch (error) {
    console.error('❌ Parallel Search Error:', error);
    throw {
      success: false,
      message: 'Multiple hotel search failed',
      error: error.message
    };
  }
};

/**
 * Logout from TBO (Invalidate Session Token)
 * @param {String} tokenId - TBO session token ID
 * @returns {Promise<Object>} Logout result
 */
const logoutTBO = async (tokenId) => {
  try {
    console.log('🔓 TBO Logout Service called');
    console.log('TokenId:', tokenId);

    const logoutPayload = {
      ClientId: 'ApiIntegrationNew',
      EndUserIp: '127.0.0.1',
      TokenAgencyId: 8428,
      TokenMemberId: 9611,
      TokenId: tokenId
    };

    console.log('🔍 TBO Logout Request:');
    console.log('URL:', LOGOUT_URL);
    console.log('Body:', JSON.stringify(logoutPayload, null, 2));

    const response = await axios.post(LOGOUT_URL, logoutPayload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000,
      validateStatus: function (status) {
        return true;
      }
    });

    console.log('📥 TBO Logout Response Status:', response.status);
    console.log('📥 TBO Logout Response Data:', response.data);
    


    if (response.data.Status === 1) {
      console.log('✅ TBO Logout Success');
      return {
        success: true,
        message: 'Logged out successfully from TBO',
        data: response.data
        
      };
    } else {
      throw new Error(response.data.Error?.ErrorMessage || 'Logout failed');
    }

  } catch (error) {
    console.error('❌ TBO Logout Error:', error.response?.data || error.message);
    
    throw {
      success: false,
      message: 'TBO logout failed',
      error: error.response?.data?.Error?.ErrorMessage || error.message,
      details: error.response?.data
      

    };
  }
};
const HOTEL_DETAILS_URL = 'https://hotelbe.tektravels.com/hotelservice.svc/rest/HotelDetails';

exports.getHotelDetails = async (hotelCode, searchId) => {
  const payload = {
    HotelCode: hotelCode,
    SearchId: searchId,
    EndUserIp: '127.0.0.1'
  };
  
  const response = await axios.post(HOTEL_DETAILS_URL, payload, {
    headers: {
      'UserName': 'Goodweeks',
      'Password': 'Goodweeks@12',
      'Content-Type': 'application/json'
    },
    timeout: 30000
  });
  
  return {
    success: true,
    data: response.data.HotelDetailsResult || response.data
  };
};



/**
 * Book Hotel
 * @param {Object} bookingData - Complete booking details
 * @returns {Promise<Object>} Booking confirmation
 */
const bookHotel = async (bookingData) => {
  try {
    console.log('🏨 TBO Book Hotel Service called');
    console.log('Booking Data:', JSON.stringify(bookingData, null, 2));

    const bookPayload = {
      TokenId: bookingData.tokenId,
      BookingCode: bookingData.bookingCode,
      IsVoucherBooking: bookingData.isVoucherBooking !== undefined ? bookingData.isVoucherBooking : true,
      GuestNationality: bookingData.guestNationality || 'IN',
      EndUserIp: bookingData.endUserIp || '127.0.0.1',
      RequestedBookingMode: bookingData.requestedBookingMode || 5,
      NetAmount: bookingData.netAmount,
      ClientReferenceId: bookingData.clientReferenceId,
      HotelRoomsDetails: bookingData.hotelRoomsDetails.map(room => ({
        HotelPassenger: room.hotelPassenger.map(passenger => ({
          Title: passenger.title,
          FirstName: passenger.firstName,
          MiddleName: passenger.middleName || '',
          LastName: passenger.lastName,
          Email: passenger.email || null,
          PaxType: passenger.paxType || 1,
          LeadPassenger: passenger.leadPassenger !== undefined ? passenger.leadPassenger : false,
          Age: passenger.age || 0,
          PassportNo: passenger.passportNo || null,
          PassportIssueDate: passenger.passportIssueDate || null,
          PassportExpDate: passenger.passportExpDate || null,
          Phoneno: passenger.phoneno || null,
          PaxId: passenger.paxId || 0,
          GSTCompanyAddress: passenger.gstCompanyAddress || null,
          GSTCompanyContactNumber: passenger.gstCompanyContactNumber || null,
          GSTCompanyName: passenger.gstCompanyName || null,
          GSTNumber: passenger.gstNumber || null,
          GSTCompanyEmail: passenger.gstCompanyEmail || null,
          PAN: passenger.pan || 'SSSSSSSSSSSSS'
        }))
      }))
    };

    console.log('🔍 TBO Book Hotel Request:');
    console.log('URL:', HOTEL_BOOK_URL);
    console.log('Body:', JSON.stringify(bookPayload, null, 2));
  

    const response = await axios.post(HOTEL_BOOK_URL, bookPayload, {
  headers: {
    'Content-Type': 'application/json',
    'UserName': TBO_USERNAME,
    'Password': TBO_PASSWORD
  },
  timeout: 30000,
  validateStatus: function (status) {
    return true;
  }
});


    console.log('📥 TBO Book Hotel Response Status:', response.status);
    console.log('📥 TBO Book Hotel Full Response:', JSON.stringify(response.data, null, 2));

    if (!response.data) {
      throw new Error('No response data received from TBO');
    }

    if (response.data.BookResult) {
      const bookResult = response.data.BookResult;
      
      console.log('BookResult Status:', bookResult.ResponseStatus);
      console.log('BookResult Error:', bookResult.Error);

      if (bookResult.ResponseStatus === 1 || bookResult.ResponseStatus === 2) {
        console.log('✅ TBO Hotel Booking Success/Pending');
        return {
          success: true,
          message: bookResult.ResponseStatus === 1 ? 'Hotel booked successfully' : 'Booking is pending confirmation',
          data: {
            voucherStatus: bookResult.VoucherStatus,
            responseStatus: bookResult.ResponseStatus,
            error: bookResult.Error,
            traceId: bookResult.TraceId,
            status: bookResult.Status,
            hotelBookingStatus: bookResult.HotelBookingStatus,
            invoiceNumber: bookResult.InvoiceNumber,
            confirmationNo: bookResult.ConfirmationNo,
            bookingRefNo: bookResult.BookingRefNo,
            bookingId: bookResult.BookingId,
            isPriceChanged: bookResult.IsPriceChanged,
            isCancellationPolicyChanged: bookResult.IsCancellationPolicyChanged
          }
        };
      } else {
        throw new Error(bookResult.Error?.ErrorMessage || `Booking failed with status ${bookResult.ResponseStatus}`);
      }
    } else if (response.data.Error) {
      throw new Error(response.data.Error.ErrorMessage || 'Booking failed');
    } else {
      console.error('❌ Unexpected TBO response format:', response.data);
      throw new Error('Unexpected response format from TBO');
    }

  } catch (error) {
    console.error('❌ TBO Book Hotel Error:', error.response?.data || error.message);
    
    throw {
      success: false,
      message: 'Hotel booking failed',
      error: error.response?.data?.BookResult?.Error?.ErrorMessage || 
             error.response?.data?.Error?.ErrorMessage || 
             error.message,
      details: error.response?.data || error.message
    };
  }
};


// Export all functions
module.exports = {
  authenticateTBO,  
  searchHotels,
  searchMultipleHotels,
  logoutTBO,
  getAgencyBalance,
  bookHotel
};