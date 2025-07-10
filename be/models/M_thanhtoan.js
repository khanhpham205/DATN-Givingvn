const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true
  },
  orderInfo: {
    type: String,
    required: true
  },


  message: {
    type: String
  },
}, { collection: "payments" });

module.exports = mongoose.model("Payment", PaymentSchema);
