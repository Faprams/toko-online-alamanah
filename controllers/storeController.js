const bcrypt = require("bcryptjs");
const { registeredNIS, users, products } = require("../models/storeModel");
const jwt = require("jsonwebtoken");

const JWT_SECRET = "rahasia_sekolah_al_amanah_123";

// 1. Siswa Mendaftar sebagai Penjual (Wajib NIS Dan Nama Toko)
const registerSeller = async (req, res) => {
    try {
        console.log("Permintaan Masuk ke registerSeller", req.body);
        const { nis, username, password, storeName, whatsappNumber } = req.body;

        // Validasi Input Wajib
        if (!nis || !username || !password || !storeName || !whatsappNumber) {
            return res.status(400).json({
                status: "Failed",
                message: "Semua Kolom (NIS, username, password, nama toko, no WA) wajib diisi"
            });
        }


        // Validasi NIS ke database sekolah
        if (!registeredNIS.includes(nis)) {
            return res.status(400).json({
                status: "Failed",
                message: "NIS tidak terdaftar di sistem sekolah!"
            });
        }

        // Cek duplikasi NIS atau Username
        const existingUser = users.find(u => u.nis === nis || u.username === username);
        if (existingUser) {
            return res.status(400).json({
                status: "Failed",
                message: "NIS atau Username sudah terdaftar"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newSeller = {
            id: users.length + 1,
            nis,
            username,
            password: hashedPassword,
            storeName,
            whatsappNumber, // <--- Sudah diperbaiki dari whatshappNumber
            isApproved: false // Status awal menunggu persetujuan dari admin
        };

        users.push(newSeller);

        return res.status(201).json({
            status: "Success", // <--- Konsisten huruf besar
            message: "Registrasi Berhasil. Menunggu Persetujuan dari admin.",
            data: { id: newSeller.id, storeName: newSeller.storeName, isApproved: newSeller.isApproved }
        });

    } catch (error) {
        console.log("Terjadi error di server:", error.message);
        return res.status(500).json({ status: "Failed", message: error.message });
    }
};

// 2. Admin Menyetujui Akun Penjual
const approveSeller = (req, res) => {
    try {
        const { sellerId } = req.params;
        const seller = users.find(u => u.id === parseInt(sellerId));

        if (!seller) {
            return res.status(404).json({ status: "Failed", message: "Penjual tidak ditemukan" });
        }
        seller.isApproved = true;

        return res.status(200).json({
            status: "Success",
            message: `Toko '${seller.storeName}' berhasil disetujui (Approved) oleh Admin`
        });
    } catch (error) {
        return res.status(500).json({ status: "Failed", message: error.message });
    }
};

// 3. Penjual Menambah Produk
const addProduct = (req, res) => {
    try {
        const { sellerId, name, price, stock, description, imageUrl } = req.body;

        const seller = users.find(u => u.id === parseInt(sellerId));
        if (!seller || !seller.isApproved) {
            return res.status(403).json({
                status: "Failed",
                message: "Akses ditolak. Toko belum disetujui Admin atau tidak valid."
            });
        }

        if (!name || !price || !imageUrl) {
            return res.status(400).json({
                status: "Failed",
                message: "Nama Barang, harga, dan minimal 1 foto produk (imageUrl) wajib diisi"
            });
        }

        const newProduct = {
            id: products.length + 1,
            sellerId: seller.id,
            name,
            price,
            stock: stock || 0,
            description: description || "",
            imageUrl
        };

        products.push(newProduct);

        return res.status(201).json({
            status: "Success",
            message: "Produk Berhasil ditambahkan ke showcase",
            data: newProduct
        });

    } catch (error) {
        return res.status(500).json({ status: "Failed", message: error.message });
    }
};

// 4. PUBLIK: MENAMPILKAN KATALOG PRODUK + TOMBOL WHATSAPP PENJUAL
const getCatalog = (req, res) => {
    try {
        const approvedSellerIds = users.filter(u => u.isApproved).map(u => u.id);

        const catalog = products
            .filter(p => approvedSellerIds.includes(p.sellerId))
            .map(p => {
                const seller = users.find(u => u.id === p.sellerId);
                return {
                    id: p.id,
                    productName: p.name,
                    price: p.price,
                    stock: p.stock,
                    description: p.description,
                    imageUrl: p.imageUrl,
                    storeName: seller ? seller.storeName : "Toko",
                    whatsappUrl: seller ? `https://wa.me/${seller.whatsappNumber}?text=halo%20saya%20mau%20pesan%20${encodeURIComponent(p.name)}` : "#"
                };
            });

        return res.status(200).json({
            status: "Success",
            total: catalog.length,
            data: catalog
        });
    } catch (error) {
        return res.status(500).json({ status: "Failed", message: error.message });
    }
};

// 5.Fungsi Login untuk Admin atau Penjual
const login = async (req,res) => {
    try {
        const { username, password} = req.body;

        // Validasi input wajib
        if (!username || !password) {
            return res.status(400).json({
                status: "Failed",
                message: "Username dan password wajib diisi!"
            });
        }

        // Cari User berdasarkan username di array users
        const user = users.find(u => u.username === username);
        if (!user) {
            return res.status(401).json({
                status:"Failed",
                message:"Username atau password salah!"
            });
        }

        // Compare password yang dikirimkan dengan password yang terenkripsi di database
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                status: "Failed",
                message: "Username atau password salah!"
            });
        }

        // Buat Token JWT yang berisi data ringkas user (Payload)
        // Token ini berlaku selama 1 hari (1d)
        const token = jwt.sign(
            {id: user.id, username: user.username, storeName: user.storeName},
            JWT_SECRET,
            { expiresIn: "1d"}
        );

        return res.status(200).json({
            status: "Succes",
            message:" Login Berhasil!",
            token: token
        });

} catch (error) {
    console.log(" Error saat login:", error.message);
    return res.status(500).json({status: "Failed", message: error.message});
    }
};



module.exports = { registerSeller, approveSeller, addProduct, getCatalog,login};

