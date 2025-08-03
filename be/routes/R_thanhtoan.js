const mongoose = require("mongoose");
const crypto = require("crypto");

const { auth } = require("../middlewares/auth");

const C_thanhtoan = require("../controllers/C_thanhtoan");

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


// ╔════MOMO══════════════════════════════════════════════════════════════════╗
router.post("/MOMO/donate", auth, C_thanhtoan.DonateMOMO);
router.get("/MOMO/payment/callback", C_thanhtoan.MOMOReturn);

router.post("/MOMO/deposit", auth, C_thanhtoan.PayDopositMOMO);
router.get("/MOMO/depositreturn", C_thanhtoan.PayDopositMOMOReturn);


// ╔════VNPAY═════════════════════════════════════════════════════════════════╗
// khóa tạm vì ko thể refund khi ko có MÃ SỐ THUẾ
// router.post("/VNPAY/donate", auth, C_thanhtoan.DonateVNPAY);
// router.get("/VNPAY/check-payment-vnpay", C_thanhtoan.VNpayReturn);
// router.post("/VNPAY/deposit", auth, C_thanhtoan.PayDopositVNPAY);
// router.get("/VNPAY/depositreturn", C_thanhtoan.PayDopositVNPAYReturn);

module.exports = router;