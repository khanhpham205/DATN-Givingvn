const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const hangMucChiTieuSchema = new Schema(
    {   
        content : { type: String },
        amount: { type: Number },
        type: {
            type: String, 
            enum: ["thu", "chi"],
            required: true,
        },
    },
    {
        timestamps: true,
        collection: "viDoanhNghiepTransaction",
    }
);

const Danhmuc = mongoose.model("viDoanhNghiepTransaction", hangMucChiTieuSchema);
module.exports = Danhmuc;
