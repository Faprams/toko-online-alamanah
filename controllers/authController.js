const {cariUserDiDataBase} = require("../models/userModel");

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

        // Cari User berdasarkan username atau NIS langsung dari PostgreSQL
        const user = await cariUserDiDatabase(username);
        if (!user) {
            return res.status(401).json({
                status: "Failed",
                message: "Username atau password salah!"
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
            {id: user.id, username: user.username, storeName: user.store_name},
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

module.exports = { login};