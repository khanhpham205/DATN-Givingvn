const M_User = require('../models/M_user');
const nodemailer = require('nodemailer');
require('dotenv').config();

// Khởi tạo transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// ========================== GỬI OTP ========================== //
const sendotp = async (req, res) => {
    const { email } = req.body;

    if (!email) return res.status(400).json({ error: "Thiếu email" });

    try {
        const user = await M_User.findOne({ email });
        if (!user) return res.status(404).json({ error: "Email không tồn tại trong hệ thống" });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // Hết hạn sau 5 phút

        await M_User.findOneAndUpdate({ email }, { otp, otpExpires });

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Mã OTP lấy lại mật khẩu",
            text: `Mã OTP của bạn là: ${otp}. Mã có hiệu lực trong 5 phút.`,
        });

        return res.status(200).json({ message: "Đã gửi OTP qua email" });
    } catch (err) {
        console.error("Lỗi gửi OTP:", err);
        return res.status(500).json({ error: "Không gửi được email" });
    }
};

// ======================= XÁC MINH OTP ======================= //
    // 400 Thiếu email hoặc mã OTP
    // 404 không tìm thấy tài khoản
    // 401 Sai mã OTP
    // 402 Mã OTP hết hạn
const verifyotp = async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp)
        return res.status(400).json({ error: "Thiếu email hoặc mã OTP" });

    try {
        const user = await M_User.findOne({ email });
        if (!user) return res.status(404).json({ error: "Không tìm thấy tài khoản" });

        if (user.otp !== otp)
            return res.status(401).json({ error: "Sai mã OTP" });

        if (user.otpExpires < new Date())
            return res.status(402).json({ error: "Mã OTP đã hết hạn" });

        return res.status(200).json({ message: "Xác minh thành công" });
    } catch (err) {
        console.error("Lỗi xác minh OTP:", err);
        return res.status(500).json({ error: "Lỗi xác minh OTP" });
    }
};

// ===================== ĐẶT LẠI MẬT KHẨU ===================== //
const resetpassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword)
        return res.status(400).json({ error: "Thiếu thông tin" });

    try {
        const user = await M_User.findOne({ email });

        if (!user)
            return res.status(404).json({ error: "Không tìm thấy người dùng" });

        if (user.provider === "Oauth")
            return res.status(405).json({ error: "Tài khoản sử dụng đăng nhập Oauth không có mật khẩu" });

        if (user.otp !== otp)
            return res.status(401).json({ error: "Sai mã OTP" });

        if (user.otpExpires < new Date())
            return res.status(402).json({ error: "Mã OTP đã hết hạn" });

        user.password = newPassword;
        user.otp = null;
        user.otpExpires = null;
        await user.save();

        return res.status(200).json({ message: "Đặt lại mật khẩu thành công" });
    } catch (err) {
        console.error("Lỗi reset mật khẩu:", err);
        return res.status(500).json({ error: "Lỗi server khi đặt lại mật khẩu" });
    }
};

module.exports = {
    sendotp,
    verifyotp,
    resetpassword
};
