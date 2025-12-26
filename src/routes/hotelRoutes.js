const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');  // ✅ FIX HERE

const mockHotels = [
  {
    id: 1,
    name: "Grand Hyatt Dubai",
    location: "Dubai Creek, Dubai, UAE",
    rating: 4.5,
    price: 250,
    currency: "USD",
    amenities: ["wifi", "pool", "gym", "spa"]
  }
];

router.get('/hotels', (req, res) => {
  res.json({ success: true, data: mockHotels });
});

router.get('/hotels/:id', (req, res) => {
  const hotel = mockHotels.find(h => h.id === parseInt(req.params.id));
  if (!hotel) {
    return res.status(404).json({ success: false, message: 'Hotel not found' });
  }
  res.json({ success: true, data: hotel });
});

router.post('/hotels', authenticate, (req, res) => {
  const { name, location, rating, price } = req.body;
  
  if (!name || !location) {
    return res.status(400).json({ success: false, message: 'Name and location required' });
  }

  const newHotel = {
    id: mockHotels.length + 1,
    name,
    location,
    rating: rating || 0,
    price: price || 0,
    currency: "USD",
    amenities: []
  };

  mockHotels.push(newHotel);
  res.status(201).json({ success: true, data: newHotel });
});

module.exports = router;
