const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const donationsSchema = new Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true,
    },
    campaign: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "charitycampaigns",
        required: true,
    },

    amount: { type: Number, required: true },
    content: { type: String },
    isAnonymous: { type: Boolean, default: false },

    status: {
        type: String,
        default: "pending",
        enum: ["pending", "success", "fail"],
    },

    paymentGateway: {
        type: String,
        enum: ["vnpay", "momo"],
    },
    transactionId:   { type: String },
    transactionDate: { type: Date   },
});

const Donation = mongoose.model("donations", donationsSchema);
module.exports = Donation;
