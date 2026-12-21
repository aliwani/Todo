const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");
const { success } = require("zod");

async function signup(req, res) {
  const { username, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await userModel.create({
    username,
    email,
    password: hashedPassword,
  });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  res.cookie("token", token, {
    httpOnly: true, // JS se read nahi hoti (XSS safe)
    secure: process.env.NODE_ENV === "production", // production me sirf HTTPS
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 din
  });

  res.status(201).json({
    success: true,
    message: "User created succesfully!",
    user,
    token,
  });
}
async function signin(req, res) {
  const { email, password } = req.body;

  const userFound = await userModel
    .findOne({
      email: email,
    })
    .select("+password");

  const passwordMatched =
    userFound && (await bcrypt.compare(password, userFound.password));
  if (!passwordMatched) throw new ApiError(401, "Invalid email or password");

  const token = jwt.sign({ id: userFound._id }, process.env.JWT_SECRET);

  res.cookie("token", token, {
    httpOnly: true, // JS se read nahi hoti (XSS safe)
    secure: process.env.NODE_ENV === "production", // production me sirf HTTPS
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 din
  });

  res.status(200).json({
    success: true,
    message: "Welcome back!",
    data: userFound,
    token,
  });
}
module.exports = { signup, signin };
