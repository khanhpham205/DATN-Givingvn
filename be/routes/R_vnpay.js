const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/C_vnpay');
const { auth } = require("../middlewares/auth");

// ✅ Gắn middleware auth vào route createQR
router.post('/create-qr', auth, paymentController.createQR);

router.get('/ipn', paymentController.vnpayIPN);

router.get('/check-payment-vnpay', paymentController.VNpayReturn);

// ✅ Gắn middleware auth vào route checkPayment

module.exports = router;
