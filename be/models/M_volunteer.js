const mongoose = require("mongoose");

const MA_MIEN_BAC = [ "01", "02", "04", "06", "08", "10", "11", "12", "14", "15", "17", "19", "20", "22", "24", "25", "26", "27", "30", "31", "33", "34", "35", "36", "37"];
const MA_MIEN_TRUNG = [ "38", "40", "42", "44", "45", "46", "48", "49", "51", "52", "54", "56", "58", "60", "62", "64", "66", "67", "68"];
const MA_MIEN_NAM = [ "70", "72", "74", "75", "77", "79", "80", "82", "83", "84", "86", "87", "89", "91", "92", "93", "94", "95", "96"];

const VolunteerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: "Campaign", required: true },

  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },

  location: {
    provinceId: { type: String, required: true },
    province: { type: String, required: true },
    district: { type: String, required: true },
    ward: { type: String, required: true },
    detail: { type: String, required: true },
    region: {
      type: String,
      enum: ["Bắc", "Trung", "Nam"],
    },
  },
}, {
  timestamps: true,
  collection: "Volunteers"
});

// Xác định miền Bắc/Trung/Nam trước khi lưu
VolunteerSchema.pre("save", function (next) {
  const provinceId = this.location.provinceId;
  if (!provinceId) return next(new Error("provinceId is required"));

  if (MA_MIEN_TRUNG.includes(provinceId)) {
    this.location.region = "Trung";
  } else if (MA_MIEN_NAM.includes(provinceId)) {
    this.location.region = "Nam";
  } else {
    this.location.region = "Bắc";
  }

  next();
});

module.exports = mongoose.models.Volunteer || mongoose.model("Volunteer", VolunteerSchema);
