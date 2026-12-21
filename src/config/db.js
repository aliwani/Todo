const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB Connected Successfully!!");
  } catch (err) {
    console.error("Mongo DB Connection failed",err)
    process.exit(1)
  }
}

module.exports = connectDB
