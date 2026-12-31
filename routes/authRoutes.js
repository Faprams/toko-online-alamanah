const express = require("express");
const router = express.Router();
const { login } = require("../controllers/authController");

// EndPoint login
router.post("/login",login);

module.exports = router;
