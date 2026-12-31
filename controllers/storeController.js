const bcrypt = require("bcryptjs");
const { 
    registeredNIS, 
    findUserByNisOrUsername, 
    insertUser, 
    findUserById, 
    approveUserById, 
    insertProduct, 
    getApprovedCatalog 
} = require("../models/storeModel");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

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

        // Cek duplikasi NIS atau Username di PostgreSQL
        const existingUser = await findUserByNisOrUsername(nis, username);
        if (existingUser) {
            return res.status(400).json({
                status: "Failed",
                message: "NIS atau Username sudah terdaftar"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Simpan ke PostgreSQL via model
        const newSeller = await insertUser(nis, username, hashedPassword, storeName, whatsappNumber);

        return res.status(201).json({
            status: "Success", 
            message: "Registrasi Berhasil. Menunggu Persetujuan dari admin.",
            data: { id: newSeller.id, storeName: newSeller.store_name, isApproved: newSeller.is_approved }
        });

    } catch (error) {
        console.log("Terjadi error di server:", error.message);
        return res.status(500).json({ status: "Failed", message: error.message });
    }
};

// 2. Admin Menyetujui Akun Penjual
const approveSeller = async (req, res) => {
    try {
        const { sellerId } = req.params;
        const seller = await findUserById(parseInt(sellerId));

        if (!seller) {
            return res.status(404).json({ status: "Failed", message: "Penjual tidak ditemukan" });
        }
        
        const updatedSeller = await approveUserById(parseInt(sellerId));

        return res.status(200).json({
            status: "Success",
            message: `Toko '${updatedSeller.store_name}' berhasil disetujui (Approved) oleh Admin`
        });
    } catch (error) {
        return res.status(500).json({ status: "Failed", message: error.message });
    }
};

// 3. Penjual Menambah Produk
const addProduct = async (req, res) => {
    try {
        const { sellerId, name, price, stock, description, imageUrl } = req.body;

        const seller = await findUserById(parseInt(sellerId));
        if (!seller || !seller.is_approved) {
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

        const newProduct = await insertProduct(
            seller.id, 
            name, 
            price, 
            stock || 0, 
            description || "", 
            imageUrl
        );

        return res.status(201).json({
            status: "Success",
            message: "Produk Berhasil ditambahkan ke showcase",
            data: {
                id: newProduct.id,
                sellerId: newProduct.seller_id,
                name: newProduct.name,
                price: newProduct.price,
                stock: newProduct.stock,
                description: newProduct.description,
                imageUrl: newProduct.image_url
            }
        });

    } catch (error) {
        return res.status(500).json({ status: "Failed", message: error.message });
    }
};

// 4. PUBLIK: MENAMPILKAN KATALOG PRODUK + TOMBOL WHATSAPP PENJUAL
const getCatalog = async (req, res) => {
    try {
        const rows = await getApprovedCatalog();

        const catalog = rows.map(p => {
            return {
                id: p.product_id,
                productName: p.product_name,
                price: p.price,
                stock: p.stock,
                description: p.description,
                imageUrl: p.image_url,
                storeName: p.store_name ? p.store_name : "Toko",
                whatsappUrl: p.whatsapp_number ? `https://wa.me/${p.whatsapp_number}?text=halo%20saya%20mau%20pesan%20${encodeURIComponent(p.product_name)}` : "#"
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

module.exports = { registerSeller, approveSeller, addProduct, getCatalog };