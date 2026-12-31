const pool = require("../config/db");

// 1. Data array NIS yang diizinkan untuk mendaftar
const registeredNIS = ["12345", "12346", "12347"];

// 2. Cek duplikasi NIS atau Username di PostgreSQL
const findUserByNisOrUsername = async (nis, username) => {
  const query = "SELECT * FROM users WHERE nis = $1 OR username = $2";
  const result = await pool.query(query, [nis, username]);
  return result.rows[0];
};

// 3. Mencari user berdasarkan ID (Wajib untuk validasi Admin & Produk)
const findUserById = async (id) => {
  const query = "SELECT * FROM users WHERE id = $1";
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// 4. Mendaftarkan penjual baru ke database
const insertUser = async (nis, username, hashedPassword, storeName, whatsappNumber) => {
  const query = `
    INSERT INTO users (nis, username, password, store_name, whatsapp_number, is_approved) 
    VALUES ($1, $2, $3, $4, $5, FALSE) 
    RETURNING id, store_name, is_approved;
  `;
  const values = [nis, username, hashedPassword, storeName, whatsappNumber];
  const result = await pool.query(query, values);
  return result.rows[0];
};

// 5. Admin menyetujui akun penjual
const approveUserById = async (sellerId) => {
  const query = `
    UPDATE users 
    SET is_approved = TRUE 
    WHERE id = $1 
    RETURNING id, store_name, is_approved;
  `;
  const result = await pool.query(query, [sellerId]);
  return result.rows[0];
};

// 6. Menambahkan produk baru ke database
const insertProduct = async (sellerId, name, price, stock, description, imageUrl) => {
  const query = `
    INSERT INTO products (seller_id, name, price, stock, description, image_url) 
    VALUES ($1, $2, $3, $4, $5, $6) 
    RETURNING *;
  `;
  const values = [sellerId, name, price, stock || 0, description || "", imageUrl];
  const result = await pool.query(query, values);
  return result.rows[0];
};

// 7. Mengambil katalog publik (hanya toko yang sudah di-approve)
const getApprovedCatalog = async () => {
  const query = `
    SELECT 
      p.id AS product_id, p.name AS product_name, p.price, p.stock, p.description, p.image_url,
      u.id AS seller_id, u.store_name, u.whatsapp_number
    FROM products p
    JOIN users u ON p.seller_id = u.id
    WHERE u.is_approved = TRUE;
  `;
  const result = await pool.query(query);
  return result.rows;
};

// Ekspor semua fungsi dan data agar bisa dipanggil di Controller
module.exports = {
  registeredNIS,
  findUserByNisOrUsername,
  findUserById,
  insertUser,
  approveUserById,
  insertProduct,
  getApprovedCatalog
};