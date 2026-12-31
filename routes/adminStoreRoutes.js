const express = require("express");
const router = express.Router();
const { approveSeller } = require("../controllers/storeController");

// Endpoin Admin Menyetujui akun penjual
// path lengkapnya nanti otomatis menjadi: /admin/store/aprrove-sell/:sellerId
router.put("/approve-sell/:sellerId", approveSeller);

module.exports = router;