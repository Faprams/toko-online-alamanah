// models/userModel.js
const pool = require("../config/db");

// Fungsi mencari user berdasarkan email/username untuk login
const cariUserDiDatabase = async (emailInput) => {
  try {
    const query = "SELECT * FROM users WHERE username = $1 OR nis = $1";
    const result = await pool.query(query, [emailInput]);
    return result.rows[0]; // Mengembalikan data baris pertama jika ada
  } catch (error) {
    console.error("Error pada cariUserDiDatabase:", error.message);
    throw error;
  }
};

module.exports = { cariUserDiDatabase };