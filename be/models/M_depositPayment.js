const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const donationsSchema = new Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    chiendich: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "chienDich",
        required: true,
    },

    amount: { type: Number, required: true },
    content: { type: String },
    isAnonymous: { type: Boolean, default: false },

    status: {
        type: String,
        enum: [ "success", "fail"],
    },

    paymentGateway: {
        type: String,
        enum: ["local", "momo", "vnpay"],
    },
    transactionId:   { type: String,unique: true},
    transactionDate: { type: Date},
},{ 
        timestamps: true,
        collection: 'depositPayment'
}); 

const Donation = mongoose.model("depositPayment", donationsSchema);
module.exports = Donation;
