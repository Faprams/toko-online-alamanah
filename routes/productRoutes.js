const express = require("express");
const router = express.Router();
const { registerSeller, approveSeller, addProduct, getCatalog,login} = require("../controllers/storeController");

// Endpoint pendaftaran siswa (Penjual) dengan Validasi NIS
router.post("/register-seller", registerSeller);

// Endpoint Admin menyetujui akun penjual
router.put("/admin/approve-sell/:sellerId", approveSeller);

// Endpoint penjual menambah produk (wajib foto & approved)
router.post("/product/add", addProduct);

// EndPoint Publik melihat katalog + tombol whatshapp
router.get("/product/catalog", getCatalog);

// EndPoint Login untuk mendapatkan JWT Token
router.post("/login", login)

module.exports = router;