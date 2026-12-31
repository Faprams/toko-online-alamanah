const { Pool } = require("pg");

// Membuat pool koneksi ke PostgreSQL
const pool = new Pool({
  user: "postgres",        
  host: "localhost",
  database: "toko_online_al_amanah", // Nama database 
  password: "954732", 
  port: 5432,               // Port default PostgreSQL
});

module.exports = pool;