// models/M_volunteer.js
const mongoose = require("mongoose");

const VolunteerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    campaignId: { type: mongoose.Schema.Types.ObjectId, ref: "chienDich", required: true },
  },
  { timestamps: true, collection: "Volunteers" }
);

module.exports = mongoose.models.Volunteer || mongoose.model("Volunteer", VolunteerSchema);
