const express = require("express");
const validate = require("../middleware/validate");
const { signupSchema,signinSchema } = require("../validators/auth.validator");
const { signup, signin } = require("../controllers/auth.controller");

const router = express.Router();


router.post("/signup", validate(signupSchema), signup);
router.post("/login", validate(signinSchema), signin);

module.exports = router;
