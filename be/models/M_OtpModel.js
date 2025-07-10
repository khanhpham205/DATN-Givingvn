const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

// 2. Tạo schema
const OtpSchema = new Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  expiresAt: { type: Date, required: true },
});

// 3. Export model
const Otp = mongoose.model('Otp', OtpSchema);
module.exports = Otp;
