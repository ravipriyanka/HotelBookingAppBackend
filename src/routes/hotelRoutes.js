// src/routes/hotelRoutes.js
const express = require('express');
const router = express.Router();

/**
 * HOME SCREEN
 * GET http://localhost:3000/api/home
 */
router.get('/home', (req, res) => {
  return res.json({
    success: true,
    data: {
      // Top section: greeting + location
      user: {
        name: 'Kiran',
        location: 'Whitefield'
      },

      // Bell icon (red dot + count)
      notifications: {
        unreadCount: 3,
        hasUnread: true
      },

      // Category chips
      categories: ['Popular', 'Modern', 'Beach', 'Mountain'],

      // "Most Popular" carousel
      mostPopular: [
        {
          id: 'HOTEL_1',
          name: 'Burj Al Arab in Dubai',
          city: 'Dubai',
          country: 'UAE',
          pricePerNight: 2799,
          currency: 'INR',
          image: 'https://example.com/burj.jpg',
          rating: 4.6,
          reviewCount: 2184,
          isSaved: false
        },
        {
          id: 'HOTEL_2',
          name: 'New York Marriott',
          city: 'New York',
          country: 'USA',
          pricePerNight: 3499,
          currency: 'INR',
          image: 'https://example.com/ny-marriott.jpg',
          rating: 4.5,
          reviewCount: 1500,
          isSaved: true
        }
      ],

      // "Hotels Near You" list
      nearYou: [
        {
          id: 'HOTEL_3',
          name: 'Grand Continent Hebbal',
          city: 'Bengaluru',
          country: 'India',
          pricePerNight: 2745,
          currency: 'INR',
          image: 'https://example.com/grand-continent.jpg',
          rating: 4.3,
          reviewCount: 980,
          distanceKm: 3.2,
          isSaved: false
        },
        {
          id: 'HOTEL_4',
          name: 'Ibis Hotel',
          city: 'Bengaluru',
          country: 'India',
          pricePerNight: 2599,
          currency: 'INR',
          image: 'https://example.com/ibis.jpg',
          rating: 4.1,
          reviewCount: 640,
          distanceKm: 4.5,
          isSaved: false
        }
      ]
    }
  });
});

/**
 * SAVED SCREEN
 * GET http://localhost:3000/api/saved
 */
router.get('/saved', (req, res) => {
  const savedHotels = [
    {
      id: 'SAVED_1',
      name: 'Williams Beach Retreat',
      location: 'Colva beach Rd, Kolve, Goa',
      rating: 4.2,
      price: 2376,
      currency: 'INR',
      image: 'https://example.com/williams-beach.jpg'
    },
    {
      id: 'SAVED_2',
      name: 'Neemrana’s Three waters',
      location: 'Cabo de rama Fort',
      rating: 4.7,
      price: 10200,
      currency: 'INR',
      image: 'https://example.com/neemrana-three-waters.jpg'
    },
    {
      id: 'SAVED_3',
      name: 'Emirates Grand hotel',
      location: 'Sheikh Zayed Road',
      rating: 4.1,
      price: 7055,
      currency: 'INR',
      image: 'https://example.com/emirates-grand.jpg'
    },
    {
      id: 'SAVED_4',
      name: 'Ibis style goa Calangute resort',
      location: 'Calangute, Goa',
      rating: 4.1,
      price: 6500,
      currency: 'INR',
      image: 'https://example.com/ibis-style-goa.jpg'
    }
  ];

  return res.json({
    success: true,
    data: {
      totalSaved: savedHotels.length,
      hotels: savedHotels
    }
  });
});

// export router so server.js can use it
module.exports = router;
