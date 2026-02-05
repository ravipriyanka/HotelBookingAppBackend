const express = require('express');
const router = express.Router();
const tboController = require('./tboController');



const axios = require('axios');
const {pool} = require('../config/database'); // ← adjust path if needed
const { getCredentials } = require('./tboController'); // if used
const TBO_URL = "https://affiliate.tektravels.com";


console.log('✅ TBO Routes loaded');

// Middleware to log ALL requests to /api/tbo
router.use((req, res, next) => {
  console.log('🔔 TBO Route Hit!');
  console.log('Method:', req.method);
  console.log('Path:', req.path);
  console.log('Body:', req.body);
  next();
});


const safeJsonParse = (value, fallback = null) => {
  if (!value) return fallback;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch (e) {
    return fallback;
  }
};


// ==================== HOME DASHBOARD ====================
// GET /api/tbo/home
router.get('/home', async (req, res) => {
    try {
        console.log('🏠 Loading home page...');

        // Return a beautiful home page with offers and destinations
        // We'll add real hotels when TBO credentials are fixed

        
        const checkIn = new Date();
        checkIn.setDate(checkIn.getDate() + 7);
        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + 2);
        
        const formatDate = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
            
        };

        res.json({
            success: true,
            message: 'Home page loaded successfully',
            data: {
                greeting: 'Hello Kiran!👋',
                subtitle: 'Find your best hotel',
                location: 'Whitefield',
                searchDates: {
                    checkIn: formatDate(checkIn),
                    checkOut: formatDate(checkOut),
                    nights: 2
                },
                categories: [
                    { name: 'Popular', active: true },
                    { name: 'Modern', active: false },
                    { name: 'Beach', active: false },
                    { name: 'Mountain', active: false }
                ],
                mostPopular: [
                    {
                        hotelCode: 'DXB001',
                        hotelName: 'Burj Al Arab Jumeirah',
                        location: 'Dubai, UAE',
                        city: 'Dubai',
                        country: 'UAE',
                        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
                        price: 5598,
                        pricePerNight: 2799,
                        currency: 'USD',
                        starRating: 5
                    },
                    {
                        hotelCode: 'DXB002',
                        hotelName: 'Atlantis The Palm',
                        location: 'Dubai, UAE',
                        city: 'Dubai',
                        country: 'UAE',
                        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
                        price: 4500,
                        pricePerNight: 2250,
                        currency: 'USD',
                        starRating: 5
                        
                    },
                    {
                        hotelCode: 'NYC001',
                        hotelName: 'New York Marriott Marquis',
                        location: 'New York, USA',
                        city: 'New York',
                        country: 'USA',
                        image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
                        price: 6800,
                        pricePerNight: 3400,
                        currency: 'USD',
                        starRating: 4
                    },
                    {
                        hotelCode: 'LON001',
                        hotelName: 'The Savoy London',
                        location: 'London, UK',
                        city: 'London',
                        country: 'UK',
                        image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
                        price: 7200,
                        pricePerNight: 3600,
                        currency: 'GBP',
                        starRating: 5
                        
                    },
                    {
                        hotelCode: 'PAR001',
                        hotelName: 'Hotel Plaza Athénée',
                        location: 'Paris, France',
                        city: 'Paris',
                        country: 'France',
                        image: 'https://images.unsplash.com/photo-1549294413-26f195200c16?w=800',
                        price: 6400,
                        pricePerNight: 3200,
                        currency: 'EUR',
                        starRating: 5
                    }
                ],
                hotelsNearYou: [
                    {
                        hotelCode: 'BLR001',
                        hotelName: 'Grand Continent Hebbal',
                        location: 'Bengaluru, India',
                        city: 'Bengaluru',
                        country: 'India',
                        image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
                        price: 5490,
                        pricePerNight: 2745,
                        currency: 'INR',
                        starRating: 4
                    },
                    {
                        hotelCode: 'BLR002',
                        hotelName: 'ibis Bengaluru Hosur Road',
                        location: 'Bengaluru, India',
                        city: 'Bengaluru',
                        country: 'India',
                        image: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?w=800',
                        price: 4200,
                        pricePerNight: 2100,
                        currency: 'INR',
                        starRating: 3
                    },
                    {
                        hotelCode: 'MUM001',
                        hotelName: 'The Taj Mahal Palace',
                        location: 'Mumbai, India',
                        city: 'Mumbai',
                        country: 'India',
                        image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
                        price: 15000,
                        pricePerNight: 7500,
                        currency: 'INR',
                        starRating: 5
                    },
                    {
                        hotelCode: 'DEL001',
                        hotelName: 'The Leela Palace New Delhi',
                        location: 'New Delhi, India',
                        city: 'New Delhi',
                        country: 'India',
                        image: 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800',
                        price: 12000,
                        pricePerNight: 6000,
                        currency: 'INR',
                        starRating: 5
                    },
                    {
                        hotelCode: 'BLR003',
                        hotelName: 'Radisson Blu Bengaluru',
                        location: 'Bengaluru, India',
                        city: 'Bengaluru',
                        country: 'India',
                        image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
                        price: 6500,
                        pricePerNight: 3250,
                        currency: 'INR',
                        starRating: 4
                    }
                ],
                popularDestinations: [
                    { name: 'Dubai', cityCode: '27513', country: 'UAE', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400' },
                    { name: 'Mumbai', cityCode: '130443', country: 'India', image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400' },
                    { name: 'Bangkok', cityCode: '143352', country: 'Thailand', image: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=400' },
                    { name: 'Singapore', cityCode: '102545', country: 'Singapore', image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=400' },
                    { name: 'Maldives', cityCode: '77997', country: 'Maldives', image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400' }
                ],
                offers: [
                    { 
                        id: 1, 
                        title: '20% Off on First Booking', 
                        code: 'FIRST20', 
                        discount: 20,
                        validUntil: '2026-12-31',
                        minAmount: 200,
                        terms: 'Valid for bookings above $200',
                        description: 'Get 20% off on your first hotel booking'
                    },
                    { 
                        id: 2, 
                        title: 'Weekend Special', 
                        code: 'WEEKEND15', 
                        discount: 15,
                        validUntil: '2026-06-30',
                        minAmount: 150,
                        terms: 'Valid for Friday-Sunday stays',
                        description: 'Save 15% on weekend getaways'
                    },
                    { 
                        id: 3, 
                        title: 'Summer Sale', 
                        code: 'SUMMER25', 
                        discount: 25,
                        validUntil: '2026-08-31',
                        minAmount: 300,
                        terms: 'Valid for stays between June-August',
                        description: 'Enjoy 25% off on summer vacations'
                    }
                ],
                quickLinks: [
                    { 
                        name: 'Last Minute Deals', 
                        icon: 'clock',
                        description: 'Book today, travel tomorrow',
                        link: '/search?type=lastminute'
                    },
                    { 
                        name: 'Top Rated Hotels', 
                        icon: 'star',
                        description: '4.5+ star rated properties',
                        link: '/search?minRating=4.5'
                    },
                    { 
                        name: 'Budget Friendly', 
                        icon: 'dollar',
                        description: 'Great stays under $100',
                        link: '/search?maxPrice=100'
                    },
                    { 
                        name: 'Luxury Stays', 
                        icon: 'crown',
                        description: '5-star luxury experience',
                        link: '/search?minRating=5'
                    }
                ]
            }
        });

    } catch (error) {
        console.log('❌ Error:', error.message);
        res.status(500).json({ 
            success: false, 
            error: error.message
        });
    }
});

// Test endpoint
router.post('/test', (req, res) => {
  console.log('✅ Test endpoint reached!');
  res.json({
    success: true,
    message: 'TBO test route is working!',
    receivedData: req.body
  });
});

// TBO Authenticate
router.post('/authenticate', tboController.authenticateTBO);

// Single Hotel Search
router.post('/search', tboController.searchHotels);

// Multiple Hotels Search
router.post('/search-multiple', tboController.searchMultipleHotels);

// TBO Logout
router.post('/logout', tboController.logout);

// Getagencybalance
router.post('/get-agency-balance', tboController.getAgencyBalance);

// Hotel Book
router.post('/book', tboController.bookHotel);

//HotelDetails
router.post('/details', tboController.getHotelDetails);









// ==================== SEARCH HOTELS BY CITY ====================
// POST /api/tbo/search-by-city
router.post('/search-by-city', async (req, res) => {
  try {
    const { cityCode, checkIn, checkOut, rooms, nationality = 'IN' } = req.body;

    if (!cityCode || !checkIn || !checkOut || !rooms) {
      return res.status(400).json({
        success: false,
        message: 'cityCode, checkIn, checkOut and rooms are required'
      });
    }

    const requestBody = {
      Credentials: getCredentials(),
      CityCode: cityCode,
      CheckInDate: checkIn,
      CheckOutDate: checkOut,
      GuestNationality: nationality,
      PaxRooms: rooms.map(room => ({
        Adults: room.adults,
        
        Children: room.children || 0,
        ChildrenAges: room.childrenAges || []
      })),
      ResponseTime: 30,
      IsDetailedResponse: true
      
    };

    const response = await axios.post(`${TBO_URL}/HotelAPI/Search`, requestBody);

    const hotels = (response.data.Hotels || []).map(hotel => ({
      hotelCode: hotel.HotelCode,
      name: hotel.HotelName,
      starRating: hotel.StarRating,
      address: hotel.HotelAddress,
      city: hotel.CityName,
      country: hotel.CountryName,
      price: hotel.MinPrice,
      currency: hotel.Currency,
      image: hotel.MainImage,
      amenities: hotel.Facilities || [],
      rating: hotel.TripAdvisorRating,
      reviewCount: hotel.TripAdvisorReviewCount
      
      
      
      
    }));

    res.json({
      success: true,
      searchId: response.data.SearchId,
      count: hotels.length,
      data: hotels
      
      
      
    });

  } catch (error) {
    console.log('City hotel search error:', error.message);
    res.status(500).json({
      success: false,
      message: 'City hotel search failed',
      error: error.message
    });
  }
});


// router.post('/cities', async (req, res) => {
//   try {
//     const { countryCode = 'IN', q = '' } = req.body;

//     const response = await axios.post(
//       'http://api.tbotechnology.in/TBOHolidays_HotelAPI/CityList',
//       { countryCode },
//       {
//         auth: {
//           username: 'TBOStaticAPITest',
//           password: 'Tbo@11530818'
//         }
//       }
//     );

//     const list = response.data?.CityList || [];
//     const search = q.trim().toLowerCase();

//     const cities = list.filter(city => {
//       const words = city.Name.toLowerCase().replace(/[,()]/g, '').split(/\s+/);
//       return words.some(word => word.startsWith(search));
//     });

//     res.json({
//       success: true,
//       count: cities.length,
//       data: cities.slice(0, 10)
//     });

//   } catch (err) {
//     console.error('TBO City API error:', err.response?.data || err.message);
//     res.status(500).json({ success: false, message: 'Failed to fetch cities' });
//   }
// });





router.post('/sync/cities', async (req, res) => {
  try {
    const response = await axios.post(
      'http://api.tbotechnology.in/TBOHolidays_HotelAPI/CityList',
      { countryCode: 'IN' },
      {
        auth: {
          username: 'TBOStaticAPITest',
          password: 'Tbo@11530818'
        }
      }
    );

    const cities = response.data?.CityList || [];

    for (const city of cities) {
      await pool.query(
        `INSERT INTO tbo_cities (tbo_city_code, city_name, country_code)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE city_name = VALUES(city_name)`,
        [city.CityCode || city.Code, city.Name, city.CountryCode]
      );
    }

    res.json({ success: true, message: "Cities synced successfully" });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: "Sync failed" });
  }
});



router.post('/cities', async (req, res) => {
  const { q = '' } = req.body;
  const search = `%${q.toLowerCase()}%`;

  const [rows] = await pool.query(
    `SELECT tbo_city_code, city_name, country_code 
     FROM tbo_cities 
     WHERE LOWER(city_name) LIKE ? 
     LIMIT 10`,
    [search]
  );

  res.json({
    success: true,
    count: rows.length,
    data: rows
  });
});


router.post('/sync/hotels', async (req, res) => {
  try {
    console.log("=== STARTING HOTEL CODE SYNC ===");

    const response = await axios.get(
      "https://api.tbotechnology.in/TBOHolidays_HotelAPI/HotelCodeList",
      {
        auth: {
          username: 'TBOStaticAPITest',
          password: 'Tbo@11530818'
        }
      }
    );

    const hotelCodes = response.data?.HotelCodes || [];

    console.log(`Hotel codes received from TBO: ${hotelCodes.length}`);

    if (hotelCodes.length === 0) {
      return res.status(400).json({
        success: false,
        message: "TBO returned 0 hotel codes"
      });
    }

    // Insert only hotel codes first
    for (const code of hotelCodes) {
      await pool.query(
        `INSERT IGNORE INTO tbo_hotels (tbo_hotel_code)
         VALUES (?)`,
        [code]
      );
    }

    console.log("=== HOTEL CODE SYNC FINISHED ===");

    res.json({ 
      success: true, 
      message: `Stored ${hotelCodes.length} hotel codes successfully` 
    });

  } catch (err) {
    console.error("Hotel sync error:", err.response?.data || err.message);
    res.status(500).json({ 
      success: false, 
      message: "Sync failed", 
      error: err.message 
    });
  }
});





router.post('/sync/tbo-hotel-codes', async (req, res) => {
  try {
const [cities] = await pool.query(
  "SELECT DISTINCT tbo_city_code FROM tbo_cities"
);



    console.log("Fetching TBO hotel codes for cities:", cities);

    let totalInserted = 0;

    for (const city of cities) {
      console.log(`\n🔵 Fetching hotels for city: ${city.tbo_city_code}`);

      const response = await axios.post(
        "http://api.tbotechnology.in/TBOHolidays_HotelAPI/TBOHotelCodeList",
        {
          CityCode: Number(city.tbo_city_code),
          Language: "EN"
        },
        {
          headers: { "Content-Type": "application/json" },
          auth: {
            username: "TBOStaticAPITest",
            password: "Tbo@11530818"
          }
        }
      );

      const hotels = response.data?.Hotels || [];

      console.log(
        `🟢 Hotels returned for city ${city.tbo_city_code}: ${hotels.length}`
      );

      if (hotels.length === 0) {
        console.log(`⚠️ No hotels found for city ${city.tbo_city_code}`);
        continue;
      }

      for (const h of hotels) {
        await pool.query(
          `INSERT INTO tbo_hotels 
           (tbo_hotel_code, hotel_name, city_code, latitude, longitude)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE 
             hotel_name = VALUES(hotel_name),
             latitude = VALUES(latitude),
             longitude = VALUES(longitude)`,
          [
            h.HotelCode,
            h.HotelName,
            city.tbo_city_code,
            h.Latitude || null,
            h.Longitude || null
          ]
        );

        totalInserted++;
      }
    }

    console.log(`\n✅ Total hotels synced: ${totalInserted}`);

    res.json({
      success: true,
      message: `City-wise hotel codes synced. Total inserted: ${totalInserted}`
    });

  } catch (err) {
    console.error(
      "❌ TBO HotelCodeList error:",
      err.response?.data || err.message
    );
    res.status(500).json({ success: false, message: "Sync failed" });
  }
});








router.post('/sync/hotel-details', async (req, res) => {
  try {
    console.log("=== STARTING HOTEL DETAILS SYNC (STATIC FLOW) ===");

    const BATCH_SIZE = 700;

const [hotels] = await pool.query(`
  SELECT tbo_hotel_code 
  FROM tbo_hotels 
  WHERE city_code IN (
    SELECT tbo_city_code 
    FROM tbo_cities 
    WHERE 
      city_name LIKE '%Bangalore%'
      OR city_name LIKE '%Gujarat%'
  )
  ORDER BY tbo_hotel_code
  LIMIT ${BATCH_SIZE}
`);


    console.log(`Found ${hotels.length} hotels to sync details`);

    let inserted = 0;

    for (const h of hotels) {
      try {
        console.log(`\nFetching details for hotel: ${h.tbo_hotel_code}`);

        const detailsRes = await axios.post(
          "http://api.tbotechnology.in/TBOHolidays_HotelAPI/Hoteldetails",
          {
            HotelCodes: Number(h.tbo_hotel_code),
            Language: "EN"
          },
          {
            headers: { "Content-Type": "application/json" },
            auth: {
              username: "TBOStaticAPITest",
              password: "Tbo@11530818"
            }
          }
        );

        const hd = detailsRes.data?.HotelDetails?.[0];

        if (!hd) {
          console.log(`⚠️ No HotelDetails returned for ${h.tbo_hotel_code}`);
          continue;
        }

        // ---- Parse Map (lat | lng) ----
        let latitude = null;
        let longitude = null;

        if (typeof hd.Map === "string") {
          const parts = hd.Map.split("|");
          if (parts.length === 2) {
            latitude = parseFloat(parts[0]);
            longitude = parseFloat(parts[1]);
          }
        }

        if (!latitude || !longitude) {
          console.log(`⚠️ Skipping ${h.tbo_hotel_code} — invalid Map`);
          continue;
        }

        // ---- Prepare JSON fields ----
        const imagesJson = Array.isArray(hd.Images)
          ? JSON.stringify(hd.Images)
          : null;

        const facilitiesJson = Array.isArray(hd.HotelFacilities)
          ? JSON.stringify(hd.HotelFacilities)
          : null;

        const mapDataJson = JSON.stringify({
          raw: hd.Map,
          latitude,
          longitude
        });

        const feesJson = hd.HotelFees
          ? JSON.stringify(hd.HotelFees)
          : null;

        // ---- FINAL INSERT (ALL FIELDS) ----
        await pool.query(
          `INSERT INTO tbo_hotel_details 
           (tbo_hotel_code, hotel_name, description, facilities, images,
            latitude, longitude, map_data, star_rating, address, pin_code,
            city_id, city_name, country_name, country_code,
            phone, email, website, fax, check_in_time, check_out_time, hotel_fees)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             hotel_name = VALUES(hotel_name),
             description = VALUES(description),
             facilities = VALUES(facilities),
             images = VALUES(images),
             latitude = VALUES(latitude),
             longitude = VALUES(longitude),
             map_data = VALUES(map_data),
             star_rating = VALUES(star_rating),
             address = VALUES(address),
             pin_code = VALUES(pin_code),
             city_id = VALUES(city_id),
             city_name = VALUES(city_name),
             country_name = VALUES(country_name),
             country_code = VALUES(country_code),
             phone = VALUES(phone),
             email = VALUES(email),
             website = VALUES(website),
             fax = VALUES(fax),
             check_in_time = VALUES(check_in_time),
             check_out_time = VALUES(check_out_time),
             hotel_fees = VALUES(hotel_fees)`,
          [
            hd.HotelCode || h.tbo_hotel_code,
            hd.HotelName || null,
            hd.Description || null,
            facilitiesJson,
            imagesJson,
            latitude,
            longitude,
            mapDataJson,
            hd.HotelRating || null,
            hd.Address || null,
            hd.PinCode || null,
            hd.CityId || null,
            hd.CityName || null,
            hd.CountryName || null,
            hd.CountryCode || null,
            hd.PhoneNumber || null,
            hd.Email || null,
            hd.HotelWebsiteUrl || null,
            hd.FaxNumber || null,
            hd.CheckInTime || null,
            hd.CheckOutTime || null,
            feesJson
          ]
        );

        inserted++;
        console.log(`✅ Inserted details for ${h.tbo_hotel_code}`);

      } catch (innerErr) {
        console.log(`❌ Skipping hotel ${h.tbo_hotel_code}:`, innerErr.message);
      }
    }

    res.json({
      success: true,
      message: `Synced details for ${inserted} hotels`
    });

  } catch (err) {
    console.error('❌ Hotel details sync error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Sync failed',
      error: err.message
    });
  }
});






router.post('/search-nearby', async (req, res) => {
  const { lat, lng, radiusKm = 5 } = req.body;

  // 1️⃣ Get nearby hotel codes using Haversine
  const [hotels] = await pool.query(`
    SELECT tbo_hotel_code
    FROM tbo_hotel_details
    WHERE (
      6371 * acos(
        cos(radians(?)) * cos(radians(latitude)) *
        cos(radians(longitude) - radians(?)) +
        sin(radians(?)) * sin(radians(latitude))
      )
    ) <= ?
  `, [lat, lng, lat, radiusKm]);

  if (hotels.length === 0) {
    return res.json({
      success: true,
      count: 0,
      data: []
    });
  }

  const hotelCodes = hotels.map(h => h.tbo_hotel_code);

  // 2️⃣ Fetch full details for those hotels
  const placeholders = hotelCodes.map(() => "?").join(",");

  const [rows] = await pool.query(
    `SELECT 
       tbo_hotel_code,
       latitude,
       longitude,
       star_rating,
       address,
       images
     FROM tbo_hotel_details
     WHERE tbo_hotel_code IN (${placeholders})`,
    hotelCodes
  );

  res.json({
    success: true,
    count: rows.length,
    data: rows
  });
});



// get hotel by id

router.get('/hotel/:hotelCode', async (req, res) => {
  try {
    const { hotelCode } = req.params;

    const [rows] = await pool.query(
      `SELECT 
         tbo_hotel_code,
         hotel_name,
         description,
         facilities,
         images,
         latitude,
         longitude,
         map_data,
         star_rating,
         address,
         pin_code,
         city_id,
         city_name,
         country_name,
         country_code,
         phone,
         email,
         website,
         fax,
         check_in_time,
         check_out_time,
         hotel_fees,
         created_at,
         updated_at
       FROM tbo_hotel_details
       WHERE tbo_hotel_code = ?`,
      [hotelCode]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Hotel not found for code ${hotelCode}`
      });
    }

    const hotel = rows[0];

    // ---- SAFE JSON PARSER ----
    const safeJsonParse = (value, fallback = null) => {
      if (!value) return fallback;
      if (typeof value === "object") return value;
      try {
        return JSON.parse(value);
      } catch (e) {
        return fallback;
      }
    };

    const response = {
      ...hotel,
      facilities: safeJsonParse(hotel.facilities, []),
      images: safeJsonParse(hotel.images, []),
      map_data: safeJsonParse(hotel.map_data, null),
      hotel_fees: safeJsonParse(hotel.hotel_fees, null)
    };

    res.json({
      success: true,
      data: response
    });

  } catch (err) {
    console.error('Error fetching hotel profile:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hotel profile',
      error: err.message
    });
  }
});


const formatTboDate = (date) => {
  if (!date) return null;

  const parts = date.split("-");

  // If already DD-MM-YYYY, return as-is
  if (parts[0].length === 2) {
    return date;
  }

  // Convert YYYY-MM-DD → DD-MM-YYYY
  const [year, month, day] = parts;
  return `${day}-${month}-${year}`;
};

router.post('/search-nearby-with-price', async (req, res) => {
  try {
    console.log("\n================== START: /search-nearby-with-price ==================");
    console.log("TIME:", new Date().toISOString());
    console.log("BODY:", JSON.stringify(req.body, null, 2));

    const {
      lat,
      lng,
      radiusKm = 5,
      checkIn,
      checkOut,
      rooms,
      nationality = "IN"
    } = req.body;

    // ---------- VALIDATION ----------
    if (!lat || !lng || !checkIn || !checkOut || !rooms) {
      return res.status(400).json({
        success: false,
        message: "lat, lng, checkIn, checkOut and rooms are required"
      });
    }

    // ---------- GET NEARBY HOTELS FROM DB ----------
    let nearbyHotels;
    try {
      [nearbyHotels] = await pool.query(`
        SELECT 
          tbo_hotel_code,
          latitude,
          longitude,
          star_rating,
          address,
          images,
          hotel_name,
          city_name
        FROM tbo_hotel_details
        WHERE (
          6371 * acos(
            cos(radians(?)) * cos(radians(latitude)) *
            cos(radians(longitude) - radians(?)) +
            sin(radians(?)) * sin(radians(latitude))
          )
        ) <= ?
      `, [lat, lng, lat, radiusKm]);

      console.log(`Found ${nearbyHotels.length} nearby hotels`);

    } catch (dbErr) {
      console.error("DB ERROR:", dbErr.message);
      return res.status(500).json({
        success: false,
        message: "Database error while fetching nearby hotels",
        error: dbErr.message
      });
    }

    if (nearbyHotels.length === 0) {
      return res.json({ success: true, count: 0, data: [] });
    }

    // ---------- HELPERS ----------

    // 🔹 Always convert to YYYY-MM-DD (TBO-safe)
    const formatTboDateForSearch = (date) => {
      if (!date) return null;

      // Already in YYYY-MM-DD → keep it
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return date;
      }

      // Convert DD-MM-YYYY → YYYY-MM-DD
      const [day, month, year] = date.split("-");
      return `${year}-${month}-${day}`;
    };

    const clientIp =
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.ip ||
      "127.0.0.1";

    console.log("Using EndUserIp:", clientIp);

    // ---------- SKIP BULK SEARCH (TBO unreliable for India) ----------
    console.log("⚠️ Skipping bulk search — using single-hotel fallback only");

    const priceMap = {};

    // ---------- FALLBACK SEARCH (PER HOTEL) ----------
    for (let hotel of nearbyHotels) {
      const code = String(hotel.tbo_hotel_code);

      console.warn(`Fallback search for hotel ${code}`);

      const singleHotelSearchBody = {
        CheckIn: formatTboDateForSearch(checkIn),
        CheckOut: formatTboDateForSearch(checkOut),
        GuestNationality: nationality,
        EndUserIp: clientIp,

        PaxRooms: rooms.map(r => ({
          Adults: r.adults,
          Children: r.children || 0,
          ChildrenAges: r.childrenAges || []
        })),

        ResponseTime: 30,
        IsDetailedResponse: true,
        PreferredCurrency: "INR",
        HotelCodes: code   // MUST be STRING for single-hotel search
      };

      try {
        const fallbackRes = await axios.post(
          `${TBO_URL}/HotelAPI/Search`,
          singleHotelSearchBody,
          {
            auth: {
              username: "Goodweeks",
              password: "Goodweeks@12"
            },
            headers: { "Content-Type": "application/json" },
            timeout: 30000,
            validateStatus: status => true
          }
        );

        const hotelResult = fallbackRes.data?.HotelResult?.[0];

        if (hotelResult?.Rooms?.length) {
          const bestPrice = Math.min(
            ...hotelResult.Rooms.map(r => r.TotalFare || Infinity)
          );

          priceMap[code] = {
            price: bestPrice,
            currency: hotelResult.Currency || "INR"
          };

          console.log(`✅ Price found for ${code}:`, priceMap[code]);
        } else {
          console.warn(`⚠️ No rooms found for ${code}`);
        }

      } catch (e) {
        console.error(`❌ Fallback failed for ${code}:`, e.message);
      }
    }

    console.log("Final priceMap:", priceMap);

    // ---------- MERGE DB + PRICES ----------
    const finalHotels = nearbyHotels.map(hotel => {
      const code = String(hotel.tbo_hotel_code);
      const priceInfo = priceMap[code] || {};

      return {
        tbo_hotel_code: hotel.tbo_hotel_code,
        hotel_name: hotel.hotel_name,
        latitude: Number(hotel.latitude),
        longitude: Number(hotel.longitude),
        star_rating: hotel.star_rating,
        address: hotel.address,
        city_name: hotel.city_name,
        images: safeJsonParse(hotel.images, []),
        price: priceInfo.price || null,
        currency: priceInfo.currency || null,
        available: priceInfo.price ? true : false
      };
    });

    // ---------- RETURN ONLY AVAILABLE HOTELS ----------
    const availableHotels = finalHotels.filter(h => h.price !== null);

    console.log("FINAL RESULT COUNT (available):", availableHotels.length);
    console.log("================== END: /search-nearby-with-price ==================\n");

    res.json({
      success: true,
      count: availableHotels.length,
      data: availableHotels
    });

  } catch (err) {
    console.error("CRITICAL ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch nearby hotels with price",
      error: err.message
    });
  }
});



router.post('/most-popular-hotels', async (req, res) => {
  try {
    console.log("\n================== START: /most-popular-hotels ==================");
    console.log("TIME:", new Date().toISOString());
    console.log("BODY:", JSON.stringify(req.body, null, 2));

    const {
      lat,
      lng,
      radiusKm = 10,
      checkIn,
      checkOut,
      rooms,
      nationality = "IN"
    } = req.body;

    // ---------- VALIDATION ----------
    if (!lat || !lng || !checkIn || !checkOut || !rooms) {
      return res.status(400).json({
        success: false,
        message: "lat, lng, checkIn, checkOut and rooms are required"
      });
    }

    // ---------- GET NEARBY HOTELS ----------
    let nearbyHotels;
    try {
      [nearbyHotels] = await pool.query(`
        SELECT 
          tbo_hotel_code,
          latitude,
          longitude,
          star_rating,
          address,
          images,
          hotel_name,
          city_name
        FROM tbo_hotel_details
        WHERE (
          6371 * acos(
            cos(radians(?)) * cos(radians(latitude)) *
            cos(radians(longitude) - radians(?)) +
            sin(radians(?)) * sin(radians(latitude))
          )
        ) <= ?
      `, [lat, lng, lat, radiusKm]);

      console.log(`Found ${nearbyHotels.length} nearby hotels`);

    } catch (dbErr) {
      console.error("DB ERROR:", dbErr.message);
      return res.status(500).json({
        success: false,
        message: "Database error while fetching nearby hotels",
        error: dbErr.message
      });
    }

    if (nearbyHotels.length === 0) {
      return res.json({ success: true, count: 0, data: [] });
    }

    // ---------- HELPER: SAFE TBO DATE FORMATTER (SAME AS OTHER API) ----------
    const formatTboDate = (date) => {
      if (!date) return null;

      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return date;
      }

      const [day, month, year] = date.split("-");
      return `${year}-${month}-${day}`;
    };

    const clientIp =
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.ip ||
      "127.0.0.1";

    console.log("Using EndUserIp:", clientIp);

    // ---------- FALLBACK SEARCH PER HOTEL (RELIABLE) ----------
    const priceMap = {};

    for (let hotel of nearbyHotels) {
      const code = String(hotel.tbo_hotel_code);

      const singleHotelSearchBody = {
        CheckIn: formatTboDate(checkIn),
        CheckOut: formatTboDate(checkOut),
        GuestNationality: nationality,
        EndUserIp: clientIp,

        PaxRooms: rooms.map(r => ({
          Adults: r.adults,
          Children: r.children || 0,
          ChildrenAges: r.childrenAges || []
        })),

        ResponseTime: 30,
        IsDetailedResponse: true,
        PreferredCurrency: "INR",
        HotelCodes: code   // MUST be string
      };

      try {
        const fallbackRes = await axios.post(
          `${TBO_URL}/HotelAPI/Search`,
          singleHotelSearchBody,
          {
            auth: {
              username: "Goodweeks",
              password: "Goodweeks@12"
            },
            headers: { "Content-Type": "application/json" },
            timeout: 30000,
            validateStatus: status => true
          }
        );

        const hotelResult = fallbackRes.data?.HotelResult?.[0];

        if (hotelResult?.Rooms?.length) {
          const bestPrice = Math.min(
            ...hotelResult.Rooms.map(r => r.TotalFare || Infinity)
          );

          priceMap[code] = {
            price: bestPrice,
            currency: hotelResult.Currency || "INR"
          };

          console.log(`✅ Price found for ${code}:`, priceMap[code]);
        } else {
          console.warn(`⚠️ No rooms found for ${code}`);
        }

      } catch (e) {
        console.error(`❌ TBO failed for ${code}:`, e.message);
      }
    }

    console.log("Final priceMap:", priceMap);

    // ---------- CALCULATE DISTANCE + POPULARITY SCORE ----------
    const finalHotels = nearbyHotels.map(hotel => {
      const code = String(hotel.tbo_hotel_code);
      const priceInfo = priceMap[code] || {};

      // Calculate distance
      const distanceKm = (
        6371 * Math.acos(
          Math.cos((lat * Math.PI) / 180) *
          Math.cos((hotel.latitude * Math.PI) / 180) *
          Math.cos(((hotel.longitude - lng) * Math.PI) / 180) +
          Math.sin((lat * Math.PI) / 180) *
          Math.sin((hotel.latitude * Math.PI) / 180)
        )
      );

      // Popularity Score Logic
      let popularityScore = 0;

      if (priceInfo.price) popularityScore += 50;      // Has TBO price
      popularityScore += (hotel.star_rating || 0) * 5; // Star rating
      popularityScore += Math.max(0, 30 - distanceKm); // Closer = better

      return {
        tbo_hotel_code: hotel.tbo_hotel_code,
        hotel_name: hotel.hotel_name,
        latitude: Number(hotel.latitude),
        longitude: Number(hotel.longitude),
        star_rating: hotel.star_rating,
        address: hotel.address,
        city_name: hotel.city_name,
        images: safeJsonParse(hotel.images, []),
        price: priceInfo.price || null,
        currency: priceInfo.currency || null,
        distanceKm: Number(distanceKm.toFixed(2)),
        popularityScore: Number(popularityScore.toFixed(2)),
        available: priceInfo.price ? true : false   // ✅ IMPORTANT FIX
      };
    });

    // ---------- SORT BY MOST POPULAR FIRST ----------
    finalHotels.sort((a, b) => b.popularityScore - a.popularityScore);

    console.log("FINAL MOST POPULAR COUNT:", finalHotels.length);
    console.log("================== END: /most-popular-hotels ==================\n");

    res.json({
      success: true,
      count: finalHotels.length,
      data: finalHotels
    });

  } catch (err) {
    console.error("CRITICAL ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch most popular hotels",
      error: err.message
    });
  }
});


module.exports = router;