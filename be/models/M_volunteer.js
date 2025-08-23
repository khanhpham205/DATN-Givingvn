const mongoose = require("mongoose");

const VolunteerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: "Campaign", required: true },

  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
}, {
  timestamps: true,
  collection: "Volunteers"
});

module.exports = mongoose.models.Volunteer || mongoose.model("Volunteer", VolunteerSchema);
