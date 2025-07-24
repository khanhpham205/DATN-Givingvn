const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const disbursementSchema = new mongoose.Schema({
    nhanVien: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "nhanVien",
    },

    chienDich: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "chienDich",
        required: true,
    },
    cacHangMucChiTieu: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "hangMucChiTieu",
        },
    ],
    type: {
        type: String,
        enum: ["hienvat", "thuchien" ,"phatsinh"],
    },

    amount: {
        type: Number,
        required: true,
    },
    filePath: {
        type: String,
    },
    VefiryFilePath:{
        type:String
    }
},
{
    timestamps: true,
    collection: "yeuCauGiaiNgan",
});

const Danhmuc = mongoose.model("yeuCauGiaiNgan", disbursementSchema);
module.exports = Danhmuc;
