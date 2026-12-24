const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const cookieParser = require("cookie-parser");
const productRoutes = require("./routes/productRoutes");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());
app.use("/api", productRoutes);

app.get("/", (req,res) => {
    res.json({status:"Succes",message:"Server backend berhasil dijalankan di sistem toko online Al-Amanah"});
});

app.listen(PORT, () => {
    console.log(`Server dijalankan di http://localhost:${PORT}`);
});

