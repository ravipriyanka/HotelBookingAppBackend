const express = require("express");
const router = express.Router();
const tboController = require("./tboController");

router.post("/hotel/search", tboController.searchHotels);

module.exports = router;

