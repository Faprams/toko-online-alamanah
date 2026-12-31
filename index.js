const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors")

const app = express();
const PORT = 3000;

// Middleware Global
app.use(express.json());
app.use(cookieParser());
app.use(cors());

// 1. Impor rute produk DAN rute autentikasi
const authRoutes = require("./routes/authRoutes");
const storeRoutes = require("./routes/storeRoutes"); 
const adminStoreRoutes = require("./routes/adminStoreRoutes");

// 2.Daftarkan rute dengan prefix /api untuk Auth & Toko Umum
app.use("/api", authRoutes); //EndPoint login jadi /api/login
app.use("/api", storeRoutes); //EndPoint register-seller, addProduct.

// 3.Daftarkan rute khusus Admin dengan Router Group Prefix
app.use("/admin/store", adminStoreRoutes); //EndPoint menjadi: /admin/store/approve-sell/:sellerId



app.get("/", (req, res) => {
    res.json({ status: "Success", message: "Server backend berhasil dijalankan di sistem toko online Al-Amanah" });
});

app.listen(PORT, () => {
    console.log(`Server dijalankan di http://localhost:${PORT}`);
});