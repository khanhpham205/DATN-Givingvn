const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const disbursementSchema = new mongoose.Schema({
    nhanVien: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "nhanVien",
    },
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    chienDich: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "chienDich",
        required: true,
    },

    type: {
        type: String,
        enum: ["hienvat", "thuchien" ,"phatsinh"],
    },
    status: {
        type: String,
        enum: ["pending", "success", "fail"],
        default: "pending",
    },
    message: {
        type: String,
        default: "",
    },

    amount: {
        type: Number,
        required: true,
    },
    STKUser: {
        type: String,
        required: true,
    },
    VerifyFilePath: {
        type: String
    },
    UsedFilePath:[{
        type: String
    }]
},
{
    timestamps: true,
    collection: "yeuCauGiaiNgan",
});

const Danhmuc = mongoose.model("yeuCauGiaiNgan", disbursementSchema);
module.exports = Danhmuc;
