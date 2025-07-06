const M_User = require('../models/M_user')
// const Otp = require('../models/M_OtpModel')
const nodemailer = require('nodemailer')
require('dotenv').config()




const sendotp = async (req, res) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return res.status(500).json({ error: "Email credentials are not set in environment variables" });
    }
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const { email } = req.body;
    
    if (!email) return res.status(400).json({ error: "Thiếu email" });
    
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    
    await M_User.findOneAndUpdate({ email }, { otp, otpExpires });
    
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Mã OTP lấy lại mật khẩu",
        text: `Mã OTP của bạn là: ${otp}. Mã có hiệu lực trong 5 phút.`,
    });
    console.log(email);
    
    return res.status(200).json({ message: "Đã gửi OTP qua email" });
    try {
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

        if (!userdt[0]) return res.status(404).json({
            ERROR: "Không tìm thấy tài khoản"
        })
        if (userdt[0].otp != otp) {
            
            return res.status(401).json({
                ERROR: "Sai mã OTP"
            })
        }
        if (userdt[0].otpExpires < new Date()) return res.status(402).json({
            ERROR: "Mã OTP hết hạn"
        })
        return res.status(200).json({ message: "Xác minh thành công" });
    } catch (err) {
        return res.status(500).json({ error: "Không gửi được email" });
    }
};

// Reset mật khẩu
const resetpassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;
    if (!email || !newPassword || !otp) return res.status(400).json({ error: "Thiếu thông tin" });

    const userdt = await M_User.find({ email })
    if (!userdt[0]) return res.status(404).json({ error: "Không tìm thấy người dùng" });
    if (userdt[0].provider == "Oauth") return res.status(405).json({ error: "tài khoản sử dụng đăng nhập Oauth không có mật khẩu" });
    console.log(userdt);
    
    userdt[0].password = newPassword;
    await userdt[0].save();
    return res.status(200)
    
    // const hashed = await bcrypt.hash(newPassword, 10);
    // const user = await M_User.findOneAndUpdate({ email }, { password: newPassword });
    
    // res.json({ message: "Đặt lại mật khẩu thành công" });
    try {
    } catch (err) {
        return res.status(500).json({ error: "Lỗi server" });
    }
};



module.exports = {
    sendotp,
    verifyotp,
    resetpassword
}
