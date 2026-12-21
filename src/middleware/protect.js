const userModel = require("../models/user.model");
const ApiError = require("../utils/ApiError");
const jwt = require("jsonwebtoken");

async function protect(req, res, next) {
   let token = req.cookies?.token;

  if (!token) {
    const header = req.headers.authorization;
    if (header && header.startsWith("Bearer ")) token = header.split(" ")[1];
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new ApiError(401, "Invalid or missing token");
  }
  const user = await userModel.findById(decoded.id);
  if (!user) throw new ApiError(401, "User no longer exists");
  req.user = user;
  next();
}
module.exports = protect;
