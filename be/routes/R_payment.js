const mongoose = require("mongoose");

const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const https = require('https');
const Payment = require('../models/M_thanhtoan');
const Chiendich = require("../models/M_chiendich");
const Quyengop = require('../models/M_quyenGop');
const { auth } = require('../middlewares/auth');
const { consoleLogger } = require("vnpay");

const router = express.Router();

const momoConfig = {
  accessKey: process.env.MOMO_ACCESS_KEY,
  secretKey: process.env.MOMO_SECRET_KEY,
  partnerCode: process.env.MOMO_PARTNER_CODE,
  redirectUrl: process.env.MOMO_REDIRECT_URL,
  ipnUrl: process.env.MOMO_IPN_URL,
  requestType: process.env.MOMO_REQUEST_TYPE || 'payWithMethod',
};

// Tạo thanh toán
router.post('/api/payment', auth, async (req, res) => {
  const { amount, campaignId, paymentCode } = req.body;

  if (!amount || !campaignId) return res.status(400).json({ message: 'Thiếu amount hoặc campaignId' });

  const orderId = momoConfig.partnerCode + Date.now();
  const requestId = orderId;
  const orderInfo = 'Thanh toán với MoMo';

  const extraData = Buffer.from(JSON.stringify({ campaignId, userId: req.user._id.toString() })).toString('base64');

  const rawSignature =
    `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=${extraData}` +
    `&ipnUrl=${momoConfig.ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}` +
    `&partnerCode=${momoConfig.partnerCode}&redirectUrl=${momoConfig.redirectUrl}` +
    `&requestId=${requestId}&requestType=${momoConfig.requestType}`;

    

  const signature = crypto.createHmac('sha256', momoConfig.secretKey).update(rawSignature).digest('hex');

  const requestBody = JSON.stringify({
    partnerCode: momoConfig.partnerCode,
    partnerName: 'GivingVn',
    storeId: 'GivingStore',
    requestId,
    amount: amount.toString(),
    orderId,
    orderInfo,
    redirectUrl: momoConfig.redirectUrl,
    ipnUrl: momoConfig.ipnUrl,
    lang: 'vi',
    requestType: momoConfig.requestType,
    autoCapture: true,
    extraData,
    orderGroupId: '',
    signature,
    ...(paymentCode ? { paymentCode } : {})
  });

  const options = {
    hostname: 'test-payment.momo.vn',
    port: 443,
    path: '/v2/gateway/api/create',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(requestBody)
    }
  };

  const momoReq = https.request(options, momoRes => {
    let data = '';
    momoRes.on('data', chunk => data += chunk);
    momoRes.on('end', () => {
      const response = JSON.parse(data);
      console.log('✅ MoMo response:', response);
      res.status(200).json({
        message: 'Request sent successfully',
        resultCode: response.resultCode,
        messageFromMoMo: response.message,
        payUrl: response.payUrl || response.deeplink || null,
        orderId: response.orderId,
        requestId: response.requestId,
        data: response
      });
    });
  });

  momoReq.on('error', e => {
    console.error('MoMo error:', e.message);
    res.status(500).json({ message: 'Lỗi khi gửi yêu cầu MoMo', error: e.message });
  });

  momoReq.write(requestBody);
  momoReq.end();
});

// Trạng thái giao dịch
router.post('/api/payment/status', async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: 'Missing orderId' });

    const requestId = orderId;
    const rawSignature =
      `accessKey=${momoConfig.accessKey}&orderId=${orderId}&partnerCode=${momoConfig.partnerCode}&requestId=${requestId}`;

    const signature = crypto.createHmac('sha256', momoConfig.secretKey).update(rawSignature).digest('hex');

    const requestBody = {
      partnerCode: momoConfig.partnerCode,
      requestId,
      orderId,
      signature,
      lang: 'vi',
    };

    const momoRes = await axios.post(
      'https://test-payment.momo.vn/v2/gateway/api/query',
      requestBody,
      { headers: { 'Content-Type': 'application/json' } }
    );

    return res.status(200).json({
      message: 'Trạng thái giao dịch truy vấn thành công',
      result: momoRes.data
    });
  } catch (err) {
    console.error('❌ Lỗi khi kiểm tra giao dịch:', err.response?.data || err.message);
    return res.status(500).json({
      message: 'Lỗi khi truy vấn trạng thái giao dịch',
      error: err.response?.data || err.message
    });
  }
});

// Redirect kết quả

router.get('/api/payment/callback', async (req, res) => {
  
  try {
    const {
      orderId, amount, extraData, resultCode, signature, ...others
    } = req.query;
      const success = resultCode === '0';


    const rawSignature = `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=${extraData}` +
      `&message=${others.message}&orderId=${orderId}&orderInfo=${others.orderInfo}&orderType=${others.orderType}` +
      `&partnerCode=${others.partnerCode}&payType=${others.payType}&requestId=${others.requestId}` +
      `&responseTime=${others.responseTime}&resultCode=${resultCode}&transId=${others.transId}`;

    const expectedSignature = crypto.createHmac('sha256', momoConfig.secretKey)
      .update(rawSignature)
      .digest('hex');

    if (expectedSignature !== signature) {
      return res.status(400).json({ message: 'Invalid signature' });
    }

    const donateAmount = parseInt(amount);
    let campaignId = null;
    let userId = null;


    const extra = JSON.parse(Buffer.from(extraData, 'base64').toString());
    campaignId = extra.campaignId;
    userId = extra.userId;


    if (!campaignId || !userId) {
      return res.status(400).json({ message: 'Thiếu campaignId hoặc userId' });
    }

    // Cập nhật chiến dịch
    const campaign = await Chiendich.findByIdAndUpdate(
  campaignId,
  { $inc: { current: donateAmount } },
  { new: true }
);

if (campaign.current >= campaign.target) {
  campaign.status = "isDisbursement";
  await campaign.save();
  console.log("✅ Chiến dịch đã hoàn thành!");
};


    if (!campaign) {
      console.warn("⚠️ Không tìm thấy chiến dịch với ID:", campaignId);
    }

    // Lưu quyên góp

    const newDonation = new Quyengop({
      user: userId,
      chiendich: campaignId,
      amount: donateAmount,
      content: "Ủng hộ qua MoMo",
      isAnonymous: false,
      status: "success",
      paymentGateway: "momo",
      transactionId: others.transId,
      transactionDate: new Date()
    });

    await newDonation.save();
  return res.redirect(`${process.env.FRONT_END_URL}/chiendich/${campaignId}?success=${resultCode}`);

  } catch (err) {
    console.error("❌ Callback lỗi:", err);
    return res.status(500).json({ message: 'Lỗi xử lý callback', error: err.message });
  }
});



module.exports = router;
