const mongoose = require("mongoose");
const crypto = require("crypto");

const Chiendich = require("../models/M_chiendich");
const Quyengop = require("../models/M_quyenGop");
const { auth } = require("../middlewares/auth");

const C_thanhtoan = require("../controllers/C_thanhtoan");

const { consoleLogger } = require("vnpay");

const express = require("express");
const router = express.Router();

const momoConfig = {
    accessKey: process.env.MOMO_ACCESS_KEY,
    secretKey: process.env.MOMO_SECRET_KEY,
    partnerCode: process.env.MOMO_PARTNER_CODE,
    redirectUrl: process.env.MOMO_REDIRECT_URL,
    ipnUrl: process.env.MOMO_REDIRECT_URL,
    requestType: process.env.MOMO_REQUEST_TYPE || "payWithMethod",
};
// ___________________MOMO____________________
// Tạo thanh toán
router.post("/MOMO/donate", auth, C_thanhtoan.DonateMOMO);
// Redirect kết quả
router.get("/MOMO/payment/callback", C_thanhtoan.MOMOReturn);
// ___________________VNPAY____________________
// Tạo thanh toán
router.post("/VNPAY/donate", auth, C_thanhtoan.DonateVNPAY);
// Redirect kết quả
router.get("/VNPAY/check-payment-vnpay", C_thanhtoan.VNpayReturn);





// thanh toan tien the chan

router.post("/MOMO/deposit", auth, C_thanhtoan.PayDopositMOMO);
router.get("/MOMO/depositreturn", C_thanhtoan.PayDopositMOMOReturn);

router.post("/VNPAY/deposit", auth, C_thanhtoan.PayDopositVNPAY);
router.get("/VNPAY/depositreturn", C_thanhtoan.PayDopositVNPAYReturn);


module.exports = router;
