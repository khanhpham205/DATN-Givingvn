const crypto = require("crypto");
const qs = require("qs");
const mongoose = require("mongoose");
// const https = require("https");
const axios = require("axios");
const form = require("form-data");
const nodemailer = require('nodemailer')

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

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
}); 

const config = {
    frontEndUrl: process.env.FRONT_END_URL,

    returnUrl: `${process.env.BASE_URL}/VNPAY/check-payment-vnpay`,
    depositReturnUrl: `${process.env.BASE_URL}/VNPAY/depositreturn`,
};

const momoConfig = {
    accessKey: process.env.MOMO_ACCESS_KEY,
    secretKey: process.env.MOMO_SECRET_KEY,
    partnerCode: process.env.MOMO_PARTNER_CODE,
    requestType: "payWithMethod",

    refundUrl: "https://test-payment.momo.vn/v2/gateway/api/refund",

    redirectUrl: `${process.env.BASE_URL}/MOMO/payment/callback`,
    ipnUrl: `${process.env.BASE_URL}/MOMO/payment/callback`,
    depositReturnUrl: `${process.env.BASE_URL}/MOMO/depositreturn`,
};

const vnpay = new VNPay({
    tmnCode: process.env.VNPAY_TMN_CODE,
    secureSecret: process.env.VNPAY_HASH_SECRET,
    vnpayHost: "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
    testMode: true,
    hashAlgorithm: "SHA512",
    loggerFn: ignoreLogger,
});

const DonateMOMO = async (req, res) => {
    // 401 Chiến dịch đã đủ tiền quyên góp
    // 402 Chiến dịch không hợp lệ hoặc đã kết thúc
    // 400 Thiếu amount hoặc campaignId
    // 404 Chiến dịch không tồn tại

    const { amount, campaignId, paymentCode } = req.body;
    if (!amount || !campaignId)
        return res
            .status(400)
            .json({ message: "Thiếu amount hoặc campaignId" });

    const chiendich = await Chiendich.findById(campaignId);
    if (!chiendich) {
        return res.status(404).json({ message: "Chiến dịch không tồn tại" });
    } else if (chiendich.current >= chiendich.target) {
        return res
            .status(401)
            .json({ message: "Chiến dịch đã đủ số tiền quyên góp" });
    } else if (chiendich.status != "inProcess") {
        return res
            .status(402)
            .json({
                message: "Chiến dịch đang không trong trạng thái kêu gọi",
            });
    }

    // const orderId = momoConfig.partnerCode + Date.now();
    const orderId = new mongoose.Types.ObjectId();
    const requestId = orderId;
    const orderInfo = "Thanh toán với MoMo";

    const extraData = Buffer.from(
        JSON.stringify({ campaignId, userId: req.user._id.toString() })
    ).toString("base64");

    const rawSignature =
        `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=${extraData}` +
        `&ipnUrl=${momoConfig.ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}` +
        `&partnerCode=${momoConfig.partnerCode}&redirectUrl=${momoConfig.redirectUrl}` +
        `&requestId=${requestId}&requestType=${momoConfig.requestType}`;

    const signature = crypto
        .createHmac("sha256", momoConfig.secretKey)
        .update(rawSignature)
        .digest("hex");

    const requestBody = JSON.stringify({
        partnerCode: momoConfig.partnerCode,
        partnerName: "GivingVn",
        storeId: "GivingStore",
        requestId,
        amount: amount.toString(),
        orderId,
        orderInfo,
        redirectUrl: momoConfig.redirectUrl,
        ipnUrl: momoConfig.ipnUrl,
        lang: "vi",
        requestType: momoConfig.requestType,
        autoCapture: true,
        extraData,
        orderGroupId: "",
        signature,
        ...(paymentCode ? { paymentCode } : {}),
    });
    try {
        const momoRes = await axios.post(
            "https://test-payment.momo.vn/v2/gateway/api/create",
            JSON.parse(requestBody),
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );
        const response = momoRes.data;
        return res.status(200).json({
            message: "Request sent successfully",
            resultCode: response.resultCode,
            messageFromMoMo: response.message,
            payUrl: response.payUrl || response.deeplink || null,
            orderId: response.orderId,
            requestId: response.requestId,
            data: response,
        });
    } catch (e) {
        console.error("MoMo error:", e.message);
        return res.status(500).json({
            message: "Lỗi khi tạo yêu cầu thanh toán MoMo",
            error: e.message,
        });
    }
};
const MOMOReturn = async (req, res) => {
    try {
        const { 
            orderId, 
            amount, 
            extraData, 
            resultCode, 
            signature, 
            ...others            
        } =
            req.query;

        console.log(req.query);
        

        const rawSignature =
            `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=${extraData}` +
            `&message=${others.message}&orderId=${orderId}&orderInfo=${others.orderInfo}&orderType=${others.orderType}` +
            `&partnerCode=${others.partnerCode}&payType=${others.payType}&requestId=${others.requestId}` +
            `&responseTime=${others.responseTime}&resultCode=${resultCode}&transId=${others.transId}`;

        const expectedSignature = crypto
            .createHmac("sha256", momoConfig.secretKey)
            .update(rawSignature)
            .digest("hex");

        if (expectedSignature !== signature)
            return res.status(400).json({ message: "Invalid signature" });

        const donateAmount = parseInt(amount);
        const extra = JSON.parse(Buffer.from(extraData, "base64").toString());
        const campaignId = extra.campaignId;
        const userId = extra.userId;

        if (!campaignId || !userId) {
            return res
                .status(400)
                .json({ message: "Thiếu campaignId hoặc userId" });
        }

        const newDonation = new Quyengop({
            _id: orderId,
            user: userId,
            chiendich: campaignId,
            amount: donateAmount,
            content: "Ủng hộ qua MoMo",
            isAnonymous: false,
            status: "success",
            paymentGateway: "momo",
            transactionId: others.transId,
            transactionDate: new Date(),
        });

        // Cập nhật chiến dịch
        const campaign = await Chiendich.findByIdAndUpdate(
            campaignId,
            { $inc: { current: donateAmount, currentMO: donateAmount } },
            { new: true }
        );

        if (campaign.current >= campaign.target) {
            campaign.status = "waitDisbursement1";
            await campaign.save();
        }

        await newDonation.save();
        return res.redirect(
            `${process.env.FRONT_END_URL}/chiendich/${campaignId}?success=${resultCode}`
        );
    } catch (err) {
        return res
            .status(500)
            .json({ message: "Lỗi xử lý callback", error: err.message });
    }
};

const PayDopositMOMO = async (req, res) => {
    const chiendichId = req.body.chiendichId;
    if (!chiendichId)
        return res.status(404).json({ message: "Không tìm thấy chiến dịch" });

    const { paymentCode } = req.body;
    const chiendich = await Chiendich.findById(chiendichId);

    if (!chiendich)
        return res.status(404).json({ message: "Không tìm thấy chiến dịch" });
    if (chiendich.deposit >= chiendich.target * 0.3)
        return res
            .status(400)
            .json({ message: "Chiến dịch đã đủ tiền thế chân" });

    const amount = chiendich.target * 0.3 - chiendich.deposit;

    const orderId = momoConfig.partnerCode + Date.now();
    const orderInfo = "Thanh toán với MoMo";

    const extraData = Buffer.from(
        JSON.stringify({ chiendichId, userId: req.user._id.toString() })
    ).toString("base64");

    const rawSignature = [
        `accessKey=${momoConfig.accessKey}`,
        `amount=${amount}`,
        `extraData=${extraData}`,
        `ipnUrl=${momoConfig.depositReturnUrl}`,
        `orderId=${orderId}`,
        `orderInfo=${orderInfo}`,
        `partnerCode=${momoConfig.partnerCode}`,
        `redirectUrl=${momoConfig.depositReturnUrl}`,
        `requestId=${orderId}`,
        `requestType=${momoConfig.requestType}`,
    ].join("&");

    const signature = crypto
        .createHmac("sha256", momoConfig.secretKey)
        .update(rawSignature)
        .digest("hex");

    const requestBody = JSON.stringify({
        partnerName: "GivingVn",
        storeId: "GivingStore",

        partnerCode: momoConfig.partnerCode,
        amount: amount.toString(),

        requestId: orderId,
        orderId,
        orderInfo,
        redirectUrl: momoConfig.depositReturnUrl,
        ipnUrl: momoConfig.depositReturnUrl,
        lang: "vi",
        requestType: momoConfig.requestType,
        autoCapture: true,
        extraData,
        orderGroupId: "",
        signature,
        ...(paymentCode ? { paymentCode } : {}),
    });

    // const options = {
    //     hostname: "test-payment.momo.vn",
    //     port: 443,
    //     path: "/v2/gateway/api/create",
    //     method: "POST",
    //     headers: {
    //         "Content-Type": "application/json",
    //         "Content-Length": Buffer.byteLength(requestBody),
    //     },
    // };

    // const momoReq = https.request(options, (momoRes) => {
    //     let data = "";
    //     momoRes.on("data", (chunk) => (data += chunk));
    //     momoRes.on("end", () => {
    //         const response = JSON.parse(data);
    //         // console.log("✅ MoMo response:", response);
    //         res.status(200).json({
    //             message: "Request sent successfully",
    //             resultCode: response.resultCode,
    //             messageFromMoMo: response.message,
    //             payUrl: response.payUrl || response.deeplink || null,
    //             orderId: response.orderId,
    //             requestId: response.requestId,
    //             data: response,
    //         });
    //     });
    // });

    // momoReq.on("error", (e) => {
    //     console.error("MoMo error:", e.message);
    //     res.status(500).json({
    //         message: "Lỗi khi gửi yêu cầu MoMo",
    //         error: e.message,
    //     });
    // });
    // momoReq.write(requestBody);
    // momoReq.end();

    // Thay thế đoạn gửi request MoMo bằng axios
    try {
        const momoResponse = await axios.post(
            "https://test-payment.momo.vn/v2/gateway/api/create",
            JSON.parse(requestBody),
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );
        const response = momoResponse.data;
        res.status(200).json({
            message: "Request sent successfully",
            resultCode: response.resultCode,
            messageFromMoMo: response.message,
            payUrl: response.payUrl || response.deeplink || null,
            orderId: response.orderId,
            requestId: response.requestId,
            data: response,
        });
    } catch (e) {
        console.error("MoMo error:", e.message);
        res.status(500).json({
            message: "Lỗi khi gửi yêu cầu MoMo",
            error: e.message,
        });
    }
};
const PayDopositMOMOReturn = async (req, res) => {
    const { orderId, amount, extraData, resultCode, signature, ...others } =
        req.query;

    const rawSignature =
        `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=${extraData}` +
        `&message=${others.message}&orderId=${orderId}&orderInfo=${others.orderInfo}&orderType=${others.orderType}` +
        `&partnerCode=${others.partnerCode}&payType=${others.payType}&requestId=${others.requestId}` +
        `&responseTime=${others.responseTime}&resultCode=${resultCode}&transId=${others.transId}`;

    const expectedSignature = crypto
        .createHmac("sha256", momoConfig.secretKey)
        .update(rawSignature)
        .digest("hex");

    if (expectedSignature !== signature)
        return res.status(400).json({ message: "Invalid signature" });

    const extra = JSON.parse(Buffer.from(extraData, "base64").toString());
    console.log(extra);

    const { chiendichId, userId } = extra;
    const existing = await Deposit.findOne({
        transactionId: others.transId,
    });
    if (existing) {
        return res.redirect(
            `${config.frontEndUrl}chiendich/quanly/${chiendichId}?success=0`
        );
    }

    if (!chiendichId || !userId) {
        return res
            .status(400)
            .json({ message: "Thiếu campaignId hoặc userId" });
    }

    // Cập nhật chiến dịch
    const chiendich = await Chiendich.findByIdAndUpdate(
        chiendichId,
        { $inc: { deposit: parseInt(amount) } },
        { new: true }
    );

    if (chiendich.deposit >= chiendich.target * 0.3) {
        chiendich.status = "inProcess"; // Cập nhật trạng thái chiến dịch nếu đã đạt mục tiêu
        await chiendich.save();
    }

    const depositpay = new Deposit({
        user: userId,
        chiendich: chiendichId,
        amount: parseInt(amount),
        status: "success",
        paymentGateway: "momo",
        transactionId: others.transId,
        transactionDate: new Date(),
    });
    await depositpay.save();
    try {
        return res.redirect(
            `${process.env.FRONT_END_URL}/chiendich/quanly/${chiendichId}?success=${resultCode}`
        );
    } catch (err) {
        return res
            .status(500)
            .json({ message: "Lỗi xử lý callback", error: err.message });
    }
};

// ____________________VNPAY____________________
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
        if (chiendich.status != "inProcess") {
            return res
                .status(401)
                .json({
                    message: "Chiến dịch đang không trong trạng thái kêu gọi",
                });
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
const VNpayReturn = async (req, res) => {
    const verify = vnpay.verifyReturnUrl(req.query);
    console.log(verify);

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

            if (!verify.vnp_TxnRef) {
                return res.redirect(
                    `${config.frontEndUrl}/chiendich/${chiendichId}?success=0`
                );
            }

            const donation = new Quyengop({
                _id: verify.vnp_TxnRef,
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

            const data = await Chiendich.findByIdAndUpdate(
                chiendichId,
                {
                    $inc: {
                        current: parseInt(amount),
                        currentMO: parseInt(amount),
                    },
                },
                { new: true }
            );
            await donation.save();

            if (data.current >= data.target) {
                data.status = "waitDisbursement1"; // Cập nhật trạng thái chiến dịch nếu đã đạt mục tiêu
                await data.save();
            }
            return res.redirect(
                `${config.frontEndUrl}/chiendich/${chiendichId}?success=0`
            );
        }

        // console.warn("❌ Giao dịch thất bại hoặc bị huỷ");
        return res.redirect(`${config.frontEndUrl}/?success=02`);
    } catch (err) {
        console.error("❌ Lỗi xử lý VNpayReturn:", err);
        return res.redirect(`${config.frontEndUrl}/?success=99`);
    }
};

const PayDopositVNPAY = async (req, res) => {
    // 400 Chiến dịch đã đủ tiền thế chân

    const { chiendichId } = req.body;
    const userId = req.user._id;
    if (!chiendichId)
        return res.status(404).json({ message: "Không tìm thấy chiến dịch" });

    try {
        const chiendich = await Chiendich.findById(chiendichId);
        // console.log("Chiến dịch:", chiendich);

        if (!chiendich) {
            return res
                .status(404)
                .json({ message: "Không tìm thấy chiến dịch" });
        }
        if (chiendich.deposit >= chiendich.target * 0.3)
            return res.status(400).json({
                message: "Chiến dịch đã đủ tiền thế chân",
            });

        const amount = chiendich.target * 0.3 - chiendich.deposit;
        // Deposit

        const txnRef = new mongoose.Types.ObjectId().toString();
        const orderInfo = Buffer.from(
            JSON.stringify({ userId, chiendichId, amount })
        ).toString("base64");

        const expire = new Date();
        expire.setMinutes(expire.getMinutes() + 15);

        const paymentUrl = vnpay.buildPaymentUrl({
            vnp_Amount: amount,
            vnp_IpAddr: req.ip || "127.0.0.1",
            vnp_TxnRef: txnRef,
            vnp_OrderInfo: orderInfo,
            vnp_OrderType: ProductCode.Other,
            vnp_ReturnUrl: config.depositReturnUrl,
            vnp_Locale: VnpLocale.VN,
            vnp_CreateDate: dateFormat(new Date()),
            vnp_ExpireDate: dateFormat(expire),
        });
        // console.log(paymentUrl);

        return res.status(201).json({ paymentUrl });
    } catch (err) {
        console.error("❌ Lỗi createQR:", err);
        return res.status(500).json({ message: "Lỗi tạo thanh toán VNPAY" });
    }
};
const PayDopositVNPAYReturn = async (req, res) => {
    const verify = vnpay.verifyReturnUrl(req.query);
    // console.log("🔍 Kết quả xác thực VNPay Return:", verify);
    try {
        const params = { ...req.query };
        if (!verify.isVerified)
            return res.redirect(`${config.frontEndUrl}/?success=97`);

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
                    `${config.frontEndUrl}chiendich/quanly/${chiendichId}?success=0`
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
                `${config.frontEndUrl}/chiendich/quanly/${chiendichId}?success=0`
            );
        }

        console.warn("❌ Giao dịch thất bại hoặc bị huỷ");
        return res.redirect(`${config.frontEndUrl}/?success=02`);
    } catch (err) {
        return res.redirect(`${config.frontEndUrl}/?success=99`);
    }
};

// ____________________REFUND____________________
// {
//     partnerCode: 'MOMO',
//     orderId: '688a2e90ffdf66b2579cf262',
//     requestId: '688a2e90ffdf66b2579cf262',
//     amount: '50000',
//     orderInfo: 'Thanh toán với MoMo',
//     orderType: 'momo_wallet',
//     transId: '4554556265',
//     resultCode: '0',
//     message: 'Thành công.',
//     payType: 'qr',
//     responseTime: '1753886378109',
//     extraData: 'eyJjYW1wYWlnbklkIjoiNjg4OWIxNjFkMDhlNjc2YWUxODY0NGE2IiwidXNlcklkIjoiNjg2ZmM0MDc4N2RjNmEyYmY0N2I2MzY1In0=',
//     signature: '9e7b1e36980ada861d0a56f31c89d290905e82246e279c987d65162f5ec3b3d4'
// }
// {
//     partnerCode: 'MOMO',
//     orderId: '688a2ef69beafdb676f0a846',
//     requestId: '688a2ef69beafdb676f0a846',
//     amount: '50000',
//     orderInfo: 'Thanh toán với MoMo',
//     orderType: 'momo_wallet',
//     transId: '4554556403',
//     resultCode: '0',
//     message: 'Thành công.',
//     payType: 'qr',
//     responseTime: '1753886484668',
//     extraData: 'eyJjYW1wYWlnbklkIjoiNjg4OWIxNjFkMDhlNjc2YWUxODY0NGE2IiwidXNlcklkIjoiNjg2ZmM0MDc4N2RjNmEyYmY0N2I2MzY1In0=',
//     signature: 'a11e6eb5d8ec40e6e4010f4fbfa28986312f88277bfcabc085055e53c320094c'
//   }
const moduleRefundMOMO = async (id,amount) => {
    // id : _id của bản ghi quyên góp (được lưu thay thế vnp_TmnCode(VNPAY)
    // return false;
    const quyengop = await Quyengop.findById(id).populate('chiendich').populate('user');
    if (!quyengop) return false;
    else if(!amount) return false;
    else if (quyengop.paymentGateway != "momo") return false;
    else if(quyengop.status == "refunded") return false

    // const amount = Number(quyengop.amount);
    // accessKey=***
    // amount=500000
    // description=
    // orderId=688a1c8ee6ca11afda21b205
    // partnerCode=MOMO
    // requestId=688a1c8ee6ca11afda21b205
    // transId=4554549180.

    const rawSignature = [
        `accessKey=${momoConfig.accessKey}`,
        `amount=${String(amount)}`,
        `description=`,
        `orderId=${quyengop._id + String(new Date().getTime())}`,
        `partnerCode=${momoConfig.partnerCode}`,
        `requestId=${quyengop._id}`,
        `transId=${quyengop.transactionId}`,
    ].join("&");
    // console.log(rawSignature);

    const signature = crypto
        .createHmac("sha256", momoConfig.secretKey)
        .update(rawSignature)
        .digest("hex");

    try {
        const response = await axios.post(momoConfig.refundUrl, {
            partnerCode: momoConfig.partnerCode,
            accessKey: momoConfig.accessKey,
            amount: amount,
            requestId: String(quyengop._id),
            orderId: String(quyengop._id + new Date().getTime()),
            transId: String(quyengop.transactionId),
            orderInfo: "Refund",
            signature: signature,
        });
        // console.log(response.data);
        if (response.status == 200) {
            quyengop.status = "refunded";
            await quyengop.save();
            const chiendich = await Chiendich.findById(quyengop.chiendich);
            chiendich.current -= amount;
            await chiendich.save();
            
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: quyengop.user.email,
                subject: `Hoàn tiền từ chiến dịch ${quyengop.chiendich.name}`,
                text: `Hoàn tiền từ chiến dịch ${quyengop.chiendich.name}\nSố tiền: ${quyengop.amount} VNĐ\nMã truy cứu: ${response.data.transId}\nNgày: ${new Date().toLocaleDateString()}\nThời gian: ${new Date().toLocaleTimeString()}
                `,
            });

            
            return true;
        } else return false;
    } catch (error) {
        console.log(error);
    }
};
// const moduleRefundMOMO = async (id) => {
//     // id : _id của bản ghi quyên góp (được lưu thay thế vnp_TmnCode(VNPAY)
//     // return false;
//     const quyengop = await Quyengop.findById(id).populate('chiendich').populate('user');
//     if (!quyengop) return false;
//     else if (quyengop.paymentGateway != "momo") return false;
//     else if(quyengop.status == "refunded") return false

//     const amount = Number(quyengop.amount);
//     // accessKey=***
//     // amount=500000
//     // description=
//     // orderId=688a1c8ee6ca11afda21b205
//     // partnerCode=MOMO
//     // requestId=688a1c8ee6ca11afda21b205
//     // transId=4554549180.

//     const rawSignature = [
//         `accessKey=${momoConfig.accessKey}`,
//         `amount=${String(amount)}`,
//         `description=`,
//         `orderId=${quyengop._id + String(new Date().getTime())}`,
//         `partnerCode=${momoConfig.partnerCode}`,
//         `requestId=${quyengop._id}`,
//         `transId=${quyengop.transactionId}`,
//     ].join("&");
//     // console.log(rawSignature);

//     const signature = crypto
//         .createHmac("sha256", momoConfig.secretKey)
//         .update(rawSignature)
//         .digest("hex");

//     try {
//         const response = await axios.post(momoConfig.refundUrl, {
//             partnerCode: momoConfig.partnerCode,
//             accessKey: momoConfig.accessKey,
//             amount: amount,
//             requestId: String(quyengop._id),
//             orderId: String(quyengop._id + new Date().getTime()),
//             transId: String(quyengop.transactionId),
//             orderInfo: "Refund",
//             signature: signature,
//         });
//         console.log(response.data);
//         if (response.status == 200) {
//             quyengop.status = "refunded";
//             await quyengop.save();
//             const chiendich = await Chiendich.findById(quyengop.chiendich);
//             chiendich.current -= amount;
//             await chiendich.save();
            
//             transporter.sendMail({
//                 from: process.env.EMAIL_USER,
//                 to: quyengop.user.email,
//                 subject: `Hoàn tiền từ chiến dịch ${quyengop.chiendich.name}`,
//                 text: `Hoàn tiền từ chiến dịch ${quyengop.chiendich.name}\nSố tiền: ${quyengop.amount} VNĐ\nMã truy cứu: ${response.data.transId}\nNgày: ${new Date().toLocaleDateString()}\nThời gian: ${new Date().toLocaleTimeString()}
//                 `,
//             });

            
//             return true;
//         } else return false;
//     } catch (error) {
//         console.log(error);
//     }
// };


module.exports = {
    DonateMOMO,
    MOMOReturn,

    DonateVNPAY,
    VNpayReturn,

    PayDopositMOMO,
    PayDopositMOMOReturn,

    PayDopositVNPAY,
    PayDopositVNPAYReturn,

    moduleRefundMOMO,
};
