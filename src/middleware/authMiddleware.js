const jwt = require("jsonwebtoken");
const { UserModel } = require("../models/userModel");

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, JWT_SECRET);
    console.log("DECODED TOKEN:", decoded);
    console.log("REQ.USER BEFORE DB:", decoded);

    const user = await UserModel.findById(decoded.id);
    //console.log("USER FROM DB:", user);


    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
     req.user=user;
     next();
  } catch (error) {
   // console.error("AUTH ERROR:", error);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

module.exports = authenticate;
