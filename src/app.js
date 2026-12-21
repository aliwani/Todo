require("dotenv").config({quiet:true});
const express = require("express");
const app = express();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const todoRoute = require("./routes/todo.routes")
const authRoute = require("./routes/auth.routes")
const {notFound, errorHandling} = require("./middleware/errorHandling")
app.use(express.json());
app.use(cors());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Server is running...!",
  });
});
app.use("/api/todo",todoRoute)
app.use("/api/auth",authRoute)

app.use(notFound)

app.use(errorHandling)

module.exports = app;
