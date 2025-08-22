const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const donationsSchema = new Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    chiendich: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "chienDich",
        required: true,
    },

    amount: { type: Number, required: true },
    content: { type: String },
    status: {
        type: String,
        enum: [ "success", "refunded"],
    },

    paymentGateway: {
        type: String,
        enum: ["momo", "vnpay"], // ko dùng vnpay vì ko thể refund
    },
    transactionId:   { type: String },
    transactionDate: { type: Date},
},{ 
    timestamps: true,
    collection: 'depositPayment'
}); 

const Donation = mongoose.model("depositPayment", donationsSchema);
module.exports = Donation;
