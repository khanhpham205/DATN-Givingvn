const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const schema = new Schema(
    {        
        name: { type: String, required: true },
        balance  : { type: Number },
    },
    {
        timestamps: true,
        collection: "viDoanhNghiep",
    }
);

const Danhmuc = mongoose.model("viDoanhNghiep", schema);
module.exports = Danhmuc;