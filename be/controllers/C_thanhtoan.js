const crypto = require("crypto");
const qs = require("qs");
const mongoose = require("mongoose");
const {
    VNPay,
    ignoreLogger,
    ProductCode,
    VnpLocale,
    dateFormat,
    VerifyReturnUrl,
} = require("vnpay");

const Quyengop = require("../models/M_quyenGop");
const Chiendich = require("../models/M_chiendich");
const Deposit = require("../models/M_depositPayment");

const config = {
    tmnCode: process.env.VNPAY_TMN_CODE,
    secureSecret: process.env.VNPAY_HASH_SECRET,
    vnpayHost: "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
    returnUrl: process.env.VNPAY_RETURN_URL,
    frontEndUrl: process.env.FRONT_END_URL,
};
const vnpay = new VNPay({
    tmnCode: config.tmnCode,
    secureSecret: config.secureSecret,
    vnpayHost: config.vnpayHost,
    testMode: true,
    hashAlgorithm: "SHA512",
    loggerFn: ignoreLogger,
});

const DonateVNPAY = async (req, res) => {
    try {
        const { amount, content, chiendichId } = req.body;
        const userId = req.user._id;
        const chiendich = await Chiendich.findById(chiendichId);

        if (!chiendich) {
            return res
                .status(404)
                .json({ message: "Chiến dịch không tồn tại" });
        }

        // ✅ B2: Kiểm tra đã đủ tiền chưa
        if (chiendich.current >= chiendich.goal) {
            return res
                .status(400)
                .json({ message: "Chiến dịch đã đủ số tiền quyên góp" });
        }

        if (!amount || !chiendichId)
            return res.status(400).json({ message: "Thiếu thông tin" });

        const txnRef = new mongoose.Types.ObjectId().toString();

        const orderInfo = Buffer.from(
            JSON.stringify({ userId, chiendichId, amount, content })
        ).toString("base64");

        const expire = new Date();
        expire.setMinutes(expire.getMinutes() + 15);

        const paymentUrl = await vnpay.buildPaymentUrl({
            vnp_Amount: amount,
            vnp_IpAddr: req.ip || "127.0.0.1",
            vnp_TxnRef: txnRef,
            vnp_OrderInfo: orderInfo,
            vnp_OrderType: ProductCode.Other,
            vnp_ReturnUrl: config.returnUrl,
            vnp_Locale: VnpLocale.VN,
            vnp_CreateDate: dateFormat(new Date()),
            vnp_ExpireDate: dateFormat(expire),
        });

        return res.status(201).json({ paymentUrl });
    } catch (err) {
        console.error("❌ Lỗi createQR:", err);
        return res.status(500).json({ message: "Lỗi tạo thanh toán VNPAY" });
    }
};

const PayDopositVNPAY = async (req, res) => {
    // 400 Chiến dịch đã đủ tiền thế chân
    
    const { chiendichId } = req.body;
    const userId = req.user._id;
    if (!chiendichId) return res.status(404).json({ message: "Không tìm thấy chiến dịch" });

    try {
        const chiendich = await Chiendich.findById(chiendichId);
        if (!chiendich) {
            return res
                .status(404)
                .json({ message: "Không tìm thấy chiến dịch" });
        }
        if(chiendich.deposit >= chiendich.target * 0.3) return res.status(400).json({
            message: "Chiến dịch đã đủ tiền thế chân"
        });
        const amount = chiendich.target * 0.3 - chiendich.deposit;
        // Deposit

        const txnRef = new mongoose.Types.ObjectId().toString();
        const orderInfo = Buffer.from(
            JSON.stringify({ userId, chiendichId, amount })
        ).toString("base64");

        const expire = new Date();
        expire.setMinutes(expire.getMinutes() + 15);

        const paymentUrl = await vnpay.buildPaymentUrl({
            vnp_Amount: amount,
            vnp_IpAddr: req.ip || "127.0.0.1",
            vnp_TxnRef: txnRef,
            vnp_OrderInfo: orderInfo,
            vnp_OrderType: ProductCode.Other,
            vnp_ReturnUrl: config.returnUrl,
            vnp_Locale: VnpLocale.VN,
            vnp_CreateDate: dateFormat(new Date()),
            vnp_ExpireDate: dateFormat(expire),
        });

        return res.status(201).json({ paymentUrl });
    } catch (err) {
        console.error("❌ Lỗi createQR:", err);
        return res.status(500).json({ message: "Lỗi tạo thanh toán VNPAY" });
    }
};

const PayDopositVNPAYReturn = async (req, res) => {
    const verify = vnpay.verifyReturnUrl(req.query);
    console.log("🔍 Kết quả xác thực VNPay Return:", verify);
    try {
        const params = { ...req.query };
        if (!verify.isVerified) return res.redirect(`${config.frontEndUrl}/?success=97`);

        // Tiến hành xử lý giao dịch nếu thành công
        if (verify.isSuccess) {
            const decoded = JSON.parse(
                Buffer.from(params.vnp_OrderInfo, "base64").toString()
            );
            const { userId, chiendichId, amount } = decoded;

            const existing = await Deposit.findOne({
                transactionId: params.vnp_TransactionNo,
            });
            if (existing) {
                console.warn("⚠️ Giao dịch đã được xử lý trước đó.");
                return res.redirect(
                    `${config.frontEndUrl}/quanly/chiendich/${chiendichId}?success=0`
                );
            }

            const depositpay = new Deposit({
                user: userId,
                chiendich: chiendichId,
                amount: parseInt(amount),
                status: "success",
                paymentGateway: "vnpay",
                transactionId: params.vnp_TransactionNo,
                transactionDate: new Date(
                    `${params.vnp_PayDate.slice(
                        0,
                        4
                    )}-${params.vnp_PayDate.slice(
                        4,
                        6
                    )}-${params.vnp_PayDate.slice(
                        6,
                        8
                    )}T${params.vnp_PayDate.slice(
                        8,
                        10
                    )}:${params.vnp_PayDate.slice(
                        10,
                        12
                    )}:${params.vnp_PayDate.slice(12, 14)}+07:00`
                ),
            });
            await depositpay.save();
            const data = await Chiendich.findByIdAndUpdate(
                chiendichId,
                { $inc: { deposit: parseInt(amount) } },
                { new: true }
            );

            if (data.deposit >= data.target * 0.3) {
                data.status = "inProcess"; // Cập nhật trạng thái chiến dịch nếu đã đạt mục tiêu
                await data.save();
            }
            return res.redirect(
                `${config.frontEndUrl}/chiendich/${chiendichId}?success=0`
            );
        }

        console.warn("❌ Giao dịch thất bại hoặc bị huỷ");
        return res.redirect(`${config.frontEndUrl}/?success=02`);
    } catch (err) {return res.redirect(`${config.frontEndUrl}/?success=99`)}
};
const VNpayReturn = async (req, res) => {
    const verify = vnpay.verifyReturnUrl(req.query);
    console.log("🔍 Kết quả xác thực VNPay Return:", verify);
    try {
        const params = { ...req.query };
        if (!verify.isVerified) {
            console.warn("❌ Sai chữ ký VNPAY");
            return res.redirect(`${config.frontEndUrl}/?success=97`);
        }
        // Tiến hành xử lý giao dịch nếu thành công
        if (verify.isSuccess) {
            const decoded = JSON.parse(
                Buffer.from(params.vnp_OrderInfo, "base64").toString()
            );
            const { userId, chiendichId, amount, content } = decoded;

            const existing = await Quyengop.findOne({
                transactionId: params.vnp_TransactionNo,
            });
            if (existing) {
                console.warn("⚠️ Giao dịch đã được xử lý trước đó.");
                return res.redirect(
                    `${config.frontEndUrl}/chiendich/${chiendichId}?success=0`
                );
            }

            const donation = new Quyengop({
                user: userId,
                chiendich: chiendichId,
                amount: parseInt(amount),
                content,
                isAnonymous: false,
                status: "success",
                paymentGateway: "vnpay",
                transactionId: params.vnp_TransactionNo,
                transactionDate: new Date(
                    `${params.vnp_PayDate.slice(
                        0,
                        4
                    )}-${params.vnp_PayDate.slice(
                        4,
                        6
                    )}-${params.vnp_PayDate.slice(
                        6,
                        8
                    )}T${params.vnp_PayDate.slice(
                        8,
                        10
                    )}:${params.vnp_PayDate.slice(
                        10,
                        12
                    )}:${params.vnp_PayDate.slice(12, 14)}+07:00`
                ),
            });
            await donation.save();

            const data = await Chiendich.findByIdAndUpdate(
                chiendichId,
                { $inc: { current: parseInt(amount) } },
                { new: true }
            );

            if (data.current >= data.target) {
                data.status = "isDisbursement"; // Cập nhật trạng thái chiến dịch nếu đã đạt mục tiêu
                await data.save();
            }
            return res.redirect(
                `${config.frontEndUrl}/chiendich/${chiendichId}?success=0`
            );
        }

        console.warn("❌ Giao dịch thất bại hoặc bị huỷ");
        return res.redirect(`${config.frontEndUrl}/?success=02`);
    } catch (err) {
        console.error("❌ Lỗi xử lý VNpayReturn:", err);
        return res.redirect(`${config.frontEndUrl}/?success=99`);
    }
};
module.exports = {
    DonateVNPAY,
    VNpayReturn,
};
