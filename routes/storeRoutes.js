const express = require("express");
const router = express.Router();
const { registerSeller, addProduct, getCatalog} = require("../controllers/storeController");

// Endpoint pendaftaran siswa (Penjual) dengan Validasi NIS
router.post("/register-seller", registerSeller);

// Endpoint penjual menambah produk (wajib foto & approved)
router.post("/product/add", addProduct);

// EndPoint Publik melihat katalog + tombol whatshapp
router.get("/product/catalog", getCatalog);

module.exports = router;