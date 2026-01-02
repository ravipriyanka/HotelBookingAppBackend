const express = require('express');
const axios = require('axios');
const config = require('../config/config');

const router = express.Router();

// Google API base URL and key
const GOOGLE_BASE_URL = config.google.baseUrl;
const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

// Check if using mock data
const USE_MOCK = !API_KEY;

// Mock data for testing (only used if no API key)
const mockData = {
    hotels: [
        { 
            place_id: 'mock_1', 
            name: 'Grand Hyatt Dubai', 
            formatted_address: 'Dubai Creek, Dubai, UAE', 
            rating: 4.5, 
            user_ratings_total: 2500, 
            price_level: 4,
            geometry: { location: { lat: 25.2285, lng: 55.3273 } },
            types: ['lodging', 'hotel'],
            photos: [{ photo_reference: 'photo_1' }]
        }
    ],
    suggestions: [
        { place_id: 'city_1', description: 'Dubai, United Arab Emirates' }
    ],
    offers: [
        { id: 1, title: '20% Off on First Booking', code: 'FIRST20', discount: 20, validUntil: '2026-12-31' }
    ]
};


// ==================== HOME WITH ONLY REAL GOOGLE DATA ====================
router.get('/home', async (req, res) => {
    try {
        console.log('🏠 Loading home page with ONLY real Google data...');
        
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        
        if (!apiKey) {
            console.log('❌ Google API key not found!');
            return res.status(500).json({
                success: false,
                error: 'Google API key not configured in .env file',
                message: 'Please add GOOGLE_PLACES_API_KEY to your .env file'
            });
        }

        console.log('✅ API Key found! Fetching REAL hotels from Google Places API...');

        // Fetch Dubai hotels
        const dubaiResponse = await axios.get(
            'https://maps.googleapis.com/maps/api/place/textsearch/json',
            {
                params: {
                    query: 'luxury hotels in Dubai UAE',
                    key: apiKey
                }
            }
        );

        console.log(`✅ Dubai hotels fetched: ${dubaiResponse.data.results.length} hotels`);

        // Fetch Mumbai hotels
        const mumbaiResponse = await axios.get(
            'https://maps.googleapis.com/maps/api/place/textsearch/json',
            {
                params: {
                    query: 'hotels in Mumbai India',
                    key: apiKey
                }
            }
        );

        console.log(`✅ Mumbai hotels fetched: ${mumbaiResponse.data.results.length} hotels`);

        // Fetch Bangkok hotels
        const bangkokResponse = await axios.get(
            'https://maps.googleapis.com/maps/api/place/textsearch/json',
            {
                params: {
                    query: 'hotels in Bangkok Thailand',
                    key: apiKey
                }
            }
        );

        console.log(`✅ Bangkok hotels fetched: ${bangkokResponse.data.results.length} hotels`);

        // Format Dubai hotels
        const dubaiHotels = dubaiResponse.data.results.slice(0, 10).map(hotel => ({
            hotelCode: hotel.place_id,
            hotelName: hotel.name,
            location: hotel.formatted_address,
            latitude: hotel.geometry.location.lat,
            longitude: hotel.geometry.location.lng,
            image: hotel.photos ? 
                `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${hotel.photos[0].photo_reference}&key=${apiKey}` 
                : null,
            starRating: Math.round(hotel.rating || 0),
            rating: hotel.rating || 0,
            totalReviews: hotel.user_ratings_total || 0,
            priceLevel: hotel.price_level || 0,
            types: hotel.types || [],
            businessStatus: hotel.business_status,
            openNow: hotel.opening_hours?.open_now
        }));

        // Format Mumbai hotels
        const mumbaiHotels = mumbaiResponse.data.results.slice(0, 10).map(hotel => ({
            hotelCode: hotel.place_id,
            hotelName: hotel.name,
            location: hotel.formatted_address,
            latitude: hotel.geometry.location.lat,
            longitude: hotel.geometry.location.lng,
            image: hotel.photos ? 
                `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${hotel.photos[0].photo_reference}&key=${apiKey}` 
                : null,
            starRating: Math.round(hotel.rating || 0),
            rating: hotel.rating || 0,
            totalReviews: hotel.user_ratings_total || 0,
            priceLevel: hotel.price_level || 0,
            types: hotel.types || [],
            businessStatus: hotel.business_status,
            openNow: hotel.opening_hours?.open_now
        }));

        // Format Bangkok hotels
        const bangkokHotels = bangkokResponse.data.results.slice(0, 10).map(hotel => ({
            hotelCode: hotel.place_id,
            hotelName: hotel.name,
            location: hotel.formatted_address,
            latitude: hotel.geometry.location.lat,
            longitude: hotel.geometry.location.lng,
            image: hotel.photos ? 
                `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${hotel.photos[0].photo_reference}&key=${apiKey}` 
                : null,
            starRating: Math.round(hotel.rating || 0),
            rating: hotel.rating || 0,
            totalReviews: hotel.user_ratings_total || 0,
            priceLevel: hotel.price_level || 0,
            types: hotel.types || [],
            businessStatus: hotel.business_status,
            openNow: hotel.opening_hours?.open_now
        }));

        console.log('✅ All hotels formatted successfully!');

        res.json({
            success: true,
            message: '✅ 100% Real data from Google Places API - No hardcoded data!',
            source: 'Google Places API',
            timestamp: new Date().toISOString(),
            totalResults: {
                dubai: dubaiHotels.length,
                mumbai: mumbaiHotels.length,
                bangkok: bangkokHotels.length,
                total: dubaiHotels.length + mumbaiHotels.length + bangkokHotels.length
            },
            data: {
                dubaiHotels,
                mumbaiHotels,
                bangkokHotels,
                allHotels: [...dubaiHotels, ...mumbaiHotels, ...bangkokHotels]
            }
        });

    } catch (error) {
        console.log('❌ Error fetching hotels:', error.message);
        console.log('Error details:', error.response?.data || error);
        
        res.status(500).json({
            success: false,
            error: error.message,
            details: error.response?.data || 'Failed to fetch hotels from Google',
            timestamp: new Date().toISOString()
        });
    }
});


// ==================== SEARCH WITH FILTERS ====================
router.get('/search', async (req, res) => {
    try {
        const { query, location, minRating, maxPrice, type } = req.query;

        if (!query && !location) {
            return res.status(400).json({ 
                success: false, 
                message: 'Query or location is required' 
            });
        }

        if (USE_MOCK) {
            let hotels = [...mockData.hotels];

            if (minRating) {
                hotels = hotels.filter(h => h.rating >= parseFloat(minRating));
            }

            return res.json({
                success: true,
                message: 'Hotels found (MOCK DATA - Add API key for real data)',
                mock: true,
                count: hotels.length,
                data: hotels
            });
        }

        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        const searchQuery = query ? `${query} ${location || ''}` : `hotels in ${location}`;

        const response = await axios.get(
            'https://maps.googleapis.com/maps/api/place/textsearch/json',
            {
                params: {
                    query: searchQuery.trim(),
                    type: type || 'lodging',
                    key: apiKey
                }
            }
        );

        let hotels = response.data.results || [];

        // Apply filters
        if (minRating) {
            hotels = hotels.filter(h => (h.rating || 0) >= parseFloat(minRating));
        }
        if (maxPrice) {
            hotels = hotels.filter(h => (h.price_level || 0) <= parseInt(maxPrice));
        }

        // Format hotels
        const formattedHotels = hotels.map(hotel => ({
            hotelCode: hotel.place_id,
            hotelName: hotel.name,
            location: hotel.formatted_address,
            latitude: hotel.geometry.location.lat,
            longitude: hotel.geometry.location.lng,
            image: hotel.photos ? 
                `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${hotel.photos[0].photo_reference}&key=${apiKey}` 
                : null,
            starRating: Math.round(hotel.rating || 0),
            rating: hotel.rating || 0,
            totalReviews: hotel.user_ratings_total || 0,
            priceLevel: hotel.price_level || 0,
            types: hotel.types || [],
            businessStatus: hotel.business_status,
            openNow: hotel.opening_hours?.open_now
        }));

        res.json({
            success: true,
            message: 'Hotels found from Google Places API',
            source: 'Google Places API',
            searchQuery: searchQuery.trim(),
            filters: { minRating, maxPrice, type },
            count: formattedHotels.length,
            data: formattedHotels
        });

    } catch (error) {
        console.log('Error in search:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to search', 
            error: error.message 
        });
    }
});


// ==================== AUTOCOMPLETE / SUGGESTIONS ====================
router.get('/autocomplete', async (req, res) => {
    try {
        const { input } = req.query;

        if (!input) {
            return res.status(400).json({ 
                success: false, 
                message: 'Input is required' 
            });
        }

        if (USE_MOCK) {
            const filtered = mockData.suggestions.filter(s => 
                s.description.toLowerCase().includes(input.toLowerCase())
            );
            return res.json({
                success: true,
                message: 'Suggestions found (MOCK DATA)',
                mock: true,
                data: filtered
            });
        }

        const apiKey = process.env.GOOGLE_PLACES_API_KEY;

        const response = await axios.get(
            'https://maps.googleapis.com/maps/api/place/autocomplete/json',
            {
                params: {
                    input: input,
                    types: '(cities)',
                    key: apiKey
                }
            }
        );

        const suggestions = response.data.predictions.map(item => ({
            placeId: item.place_id,
            description: item.description,
            mainText: item.structured_formatting?.main_text,
            secondaryText: item.structured_formatting?.secondary_text
        }));

        res.json({
            success: true,
            message: 'Suggestions found from Google Places API',
            source: 'Google Places API',
            count: suggestions.length,
            data: suggestions
        });

    } catch (error) {
        console.log('Error in autocomplete:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to get suggestions', 
            error: error.message 
        });
    }
});


// ==================== HOTEL DETAILS PAGE ====================
router.get('/details/:placeId', async (req, res) => {
    try {
        const { placeId } = req.params;

        if (!placeId) {
            return res.status(400).json({
                success: false,
                message: 'Place ID is required'
            });
        }

        if (USE_MOCK) {
            const hotel = mockData.hotels[0];
            return res.json({
                success: true,
                message: 'Hotel details (MOCK DATA)',
                mock: true,
                data: hotel
            });
        }

        const apiKey = process.env.GOOGLE_PLACES_API_KEY;

        const response = await axios.get(
            'https://maps.googleapis.com/maps/api/place/details/json',
            {
                params: {
                    place_id: placeId,
                    fields: 'name,formatted_address,geometry,rating,user_ratings_total,photos,reviews,website,formatted_phone_number,opening_hours,price_level,types,url',
                    key: apiKey
                }
            }
        );

        const place = response.data.result;

        if (!place) {
            return res.status(404).json({
                success: false,
                message: 'Hotel not found'
            });
        }

        res.json({
            success: true,
            message: 'Hotel details found from Google Places API',
            source: 'Google Places API',
            data: {
                placeId: placeId,
                hotelName: place.name,
                location: place.formatted_address,
                latitude: place.geometry?.location.lat,
                longitude: place.geometry?.location.lng,
                rating: place.rating || 0,
                totalReviews: place.user_ratings_total || 0,
                priceLevel: place.price_level || 0,
                photos: place.photos?.map(p => ({
                    reference: p.photo_reference,
                    url: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${p.photo_reference}&key=${apiKey}`,
                    width: p.width,
                    height: p.height
                })) || [],
                reviews: place.reviews?.map(r => ({
                    author: r.author_name,
                    authorPhoto: r.profile_photo_url,
                    rating: r.rating,
                    text: r.text,
                    time: r.time,
                    relativeTime: r.relative_time_description
                })) || [],
                contact: {
                    phone: place.formatted_phone_number,
                    website: place.website
                },
                openingHours: place.opening_hours?.weekday_text || [],
                isOpen: place.opening_hours?.open_now,
                types: place.types || [],
                googleMapsUrl: place.url
            }
        });

    } catch (error) {
        console.log('Error in details:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to get hotel details', 
            error: error.message 
        });
    }
});


// ==================== NEARBY HOTELS ====================
router.get('/nearby', async (req, res) => {
    try {
        const { lat, lng, radius = 5000 } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({ 
                success: false, 
                message: 'Latitude and longitude are required' 
            });
        }

        if (USE_MOCK) {
            return res.json({
                success: true,
                message: 'Nearby hotels (MOCK DATA)',
                mock: true,
                count: mockData.hotels.length,
                data: mockData.hotels
            });
        }

        const apiKey = process.env.GOOGLE_PLACES_API_KEY;

        const response = await axios.get(
            'https://maps.googleapis.com/maps/api/place/nearbysearch/json',
            {
                params: {
                    location: `${lat},${lng}`,
                    radius: radius,
                    type: 'lodging',
                    key: apiKey
                }
            }
        );

        const hotels = response.data.results.map(hotel => ({
            hotelCode: hotel.place_id,
            hotelName: hotel.name,
            location: hotel.vicinity,
            latitude: hotel.geometry.location.lat,
            longitude: hotel.geometry.location.lng,
            image: hotel.photos ? 
                `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${hotel.photos[0].photo_reference}&key=${apiKey}` 
                : null,
            rating: hotel.rating || 0,
            totalReviews: hotel.user_ratings_total || 0,
            priceLevel: hotel.price_level || 0,
            types: hotel.types || [],
            businessStatus: hotel.business_status,
            isOpen: hotel.opening_hours?.open_now
        }));

        res.json({
            success: true,
            message: 'Nearby hotels found from Google Places API',
            source: 'Google Places API',
            searchLocation: { lat: parseFloat(lat), lng: parseFloat(lng) },
            radius: parseInt(radius),
            count: hotels.length,
            data: hotels
        });

    } catch (error) {
        console.log('Error in nearby:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to find nearby hotels', 
            error: error.message 
        });
    }
});


// ==================== GET PHOTO ====================
router.get('/photo', async (req, res) => {
    try {
        const { reference, maxwidth = 400 } = req.query;

        if (!reference) {
            return res.status(400).json({ 
                success: false, 
                message: 'Photo reference is required' 
            });
        }

        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxwidth}&photoreference=${reference}&key=${apiKey}`;

        res.json({
            success: true,
            message: 'Photo URL generated',
            data: { url: photoUrl }
        });

    } catch (error) {
        console.log('Error in photo:', error.message);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to get photo', 
            error: error.message 
        });
    }
});


module.exports = router;
