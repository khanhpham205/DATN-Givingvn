const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MA_MIEN_BAC = [
  "01", "02", "04", "06", "08", "10", "11", "12", "14", "15", "17",
  "19", "20", "22", "24", "25", "26", "27", "30", "31", "33", "34",
  "35", "36", "37"
]; // ✅ 25 tỉnh/thành

const MA_MIEN_TRUNG = [
  "38", "40", "42", "44", "45", "46", "48", "49", "51", "52",
  "54", "56", "58", "60", "62", "64", "66", "67", "68"
]; // ✅ 19 tỉnh/thành

const MA_MIEN_NAM = [
  "70", "72", "74", "75", "77", "79", "80", "82", "83", "84",
  "86", "87", "89", "91", "92", "93", "94", "95", "96"
]; // ✅ 19 tỉnh/thành

const yeuCauNhanTaiTroSchema = new Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    nhanVien: { type: mongoose.Schema.Types.ObjectId, ref: 'Nhanvien'},
    status: { 
        type:String, 
        enum: ['pending','approved', 'rejected'], 
        default: 'pending' 
    },
    location: {
        provinceId: { type: String, required: true }, // mã tỉnh lọc 3 miền
        province:   { type: String, required: true }, // tỉnh | thành phố
        district:   { type: String, required: true }, // quận | huyện
        ward:       { type: String, required: true }, // phường
        detail:     { type: String, required: true }, // số nhà, tên đường...
        region: {
            type: String,
            enum: ["Bắc", "Trung", "Nam"],
        },
    },
},{
    timestamps: true,
    collection: 'yeuCauNhanTaiTro'
});


yeuCauNhanTaiTroSchema.pre("save", function (next) {
    if (!this.isModified("location") && !this.isModified("location.provinceId")) {
         next();
    }
    const provinceId = this.location.provinceId;
    if (!provinceId) return next(new Error("provinceId is required"));

    if(MA_MIEN_TRUNG.includes(String(provinceId))){
        this.location.region = "Trung";
    }else if(MA_MIEN_NAM.includes(String(provinceId))){
        this.location.region = "Nam";
    }else{
        this.location.region = "Bắc";
    }
    next();
});

module.exports = mongoose.model('yeuCauNhanTaiTro', yeuCauNhanTaiTroSchema);