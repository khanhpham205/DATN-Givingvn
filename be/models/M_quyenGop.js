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
    isAnonymous: { type: Boolean, default: false },

    status: {
        type: String,
        enum: [ "success", "fail"],
    },

    paymentGateway: {
        type: String,
        enum: ["vnpay", "momo"],
    },
    transactionId:   { type: String,unique: true},
    transactionDate: { type: Date   },
    
},{ 
        timestamps: true,
        collection: 'quyenGop'
}); 

const Donation = mongoose.model("quyenGop", donationsSchema);
module.exports = Donation;
