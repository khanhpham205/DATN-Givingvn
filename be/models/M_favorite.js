const mongoose = require("mongoose");

const FavoriteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: "chienDich", required: true },
}, {
  timestamps: true,
  collection: "Favorites"
});

module.exports = mongoose.model("Favorite", FavoriteSchema);
