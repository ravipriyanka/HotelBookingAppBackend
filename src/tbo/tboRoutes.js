const express = require('express');
const router = express.Router();
const tboController = require('./tboController');

console.log('✅ TBO Routes loaded');

// Middleware to log ALL requests to /api/tbo
router.use((req, res, next) => {
  console.log('🔔 TBO Route Hit!');
  console.log('Method:', req.method);
  console.log('Path:', req.path);
  console.log('Body:', req.body);
  next();
});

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

module.exports = router;
