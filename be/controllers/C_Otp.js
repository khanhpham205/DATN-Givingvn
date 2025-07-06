import nodemailer from "nodemailer";
require('dotenv').config()

import M_User from "../models/M_user";
import Otp from "../models/M_OtpModel";
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});




const router = express.Router();

const sendotp = async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Thiếu email" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    await M_User.findOneAndUpdate({ email }, { otp, otpExpires });

    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Mã OTP lấy lại mật khẩu",
            text: `Mã OTP của bạn là: ${otp}. Mã có hiệu lực trong 5 phút.`,
        });

        res.json({ message: "Đã gửi OTP qua email" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Không gửi được email" });
    }
};

const verifyotp = async (req, res) => {
    // 400 Thiếu email hoặc mã OTP
    // 404 không tìm thấy tài khoản
    // 401 Sai mã OTP
    // 402 Mã OTP hết hạn
    try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ error: "Thiếu email hoặc mã OTP" });
        const userdt = await M_User.find({ email })

        if (!userdt) return res.status(404).json({
            ERROR: "Không tìm thấy tài khoản"
        })
        if (userdt.otp != otp) return res.status(401).json({
            ERROR: "Sai mã OTP"
        })
        if (userdt.otpExpires < new Date()) return res.status(402).json({
            ERROR: "Mã OTP hết hạn"
        })

        // const record = await Otp.findOne({ email, otp });
        // if (!record) return res.status(400).json({ error: "Mã OTP không đúng" });

        // if (record.expiresAt < new Date()) {
        //     await Otp.deleteOne({ _id: record._id });
        //     return res.status(400).json({ error: "Mã OTP đã hết hạn" });
        // }
        // await Otp.deleteOne({ _id: record._id });
        return res.status(200).json({ message: "Xác minh thành công" });

    } catch (err) {
        return res.status(500).json({ error: "Không gửi được email" });
    }
};

// Reset mật khẩu
const resetpassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;
    if (!email || !newPassword || !otp) return res.status(400).json({ error: "Thiếu thông tin" });

    try {
        const userdt = await M_User.find({ email })
        if (!userdt) return res.status(404).json({ error: "Không tìm thấy người dùng" });
        if (userdt.provider == "Oauth") return res.status(405).json({ error: "tài khoản sử dụng đăng nhập Oauth không có mật khẩu" });

        userdt.password = newPassword;
        await userdt.save();
        return res.status(200)

        // const hashed = await bcrypt.hash(newPassword, 10);
        // const user = await M_User.findOneAndUpdate({ email }, { password: newPassword });

        // res.json({ message: "Đặt lại mật khẩu thành công" });
    } catch (err) {
        return res.status(500).json({ error: "Lỗi server" });
    }
};



module.exports = {
    sendotp,
    verifyotp,
    resetpassword
}
