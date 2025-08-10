const { removeVietnameseTones } = require("../utils/string");
const mongoose = require("mongoose");

const disbursementSchema = new mongoose.Schema({
    phase1: { type: Boolean, default: false }, // Giai đoạn 1 - Mua sắm
    phase2: { type: Boolean, default: false }, // Giai đoạn 2 - Thực hiện
    phase3: { type: Boolean, default: false }, // Giai đoạn 3 - Phát sinh

    detail: [
        {
            phase: { type: Number, enum: [1, 2, 3], required: true },
            title: { type: String, required: true },
            amount: { type: Number, required: true },
            note: { type: String },
            date: { type: Date, default: Date.now },
        },
    ],
});

// const MA_MIEN_BAC = [
//   "01", "02", "04", "06", "08", "10", "11", "12", "14", "15", "17",
//   "19", "20", "22", "24", "25", "26", "27", "30", "31", "33", "34",
//   "35", "36", "37"
// ]; // ✅ 25 tỉnh/thành

const MA_MIEN_TRUNG = [
    "38",
    "40",
    "42",
    "44",
    "45",
    "46",
    "48",
    "49",
    "51",
    "52",
    "54",
    "56",
    "58",
    "60",
    "62",
    "64",
    "66",
    "67",
    "68",
]; // ✅ 19 tỉnh/thành

const MA_MIEN_NAM = [
    "70",
    "72",
    "74",
    "75",
    "77",
    "79",
    "80",
    "82",
    "83",
    "84",
    "86",
    "87",
    "89",
    "91",
    "92",
    "93",
    "94",
    "95",
    "96",
]; // ✅ 19 tỉnh/thành

const ChiendichSchema = new mongoose.Schema(
    {
        danhmuc: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "danhMuc",
            required: true,
        },
        tacGia: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        nhanVien: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "nhanVien",
        },

        name: { type: String, required: true, unique: true },
        name_unsigned: { type: String },
        desc: { type: String, required: true },

        target: { type: Number, required: true },
        current: { type: Number, default: 0 },
        currentMO: { type: Number, default: 0 },
        deposit: { type: Number, default: 0 },
        wallet: { type: Number, default: 0 },

        thumbnail: { type: String, required: true }, //ảnh bìa chiến dịch

        status: {
            type: String,
            default: "pending",
            enum: [
                "pending",
                "canceled",
                "depositWaiting",
                "inProcess",
                "waitDisbursement1",
                "waitDisbursement2",
                "waitDisbursement3",
                "waitReport",
                "success",
                "fail",
            ],
        },
        startDate: { type: Date },
        endDate: { type: Date },

        file_Recipient: { type: String, requiref: true },
        file_Volunteer: { type: String, requiref: true },
        file_Plan: { type: String, requiref: true },

        location: {
            provinceId: { type: String, required: true }, // mã tỉnh lọc 3 miền
            province: { type: String, required: true }, // tỉnh | thành phố
            district: { type: String, required: true }, // quận | huyện
            ward: { type: String, required: true }, // phường
            detail: { type: String, required: true }, // số nhà, tên đường...
            region: {
                type: String,
                enum: ["Bắc", "Trung", "Nam"],
            },
        },
    },
    {
        timestamps: true,
        collection: "chienDich",
    }
);

ChiendichSchema.pre("save", function (next) {
    if (this.isModified("name")) {
        this.name_unsigned = removeVietnameseTones(this.name);
    }

    if (
        !this.isModified("location") &&
        !this.isModified("location.provinceId")
    ) {
        next();
    }

    const provinceId = this.location.provinceId;
    if (!provinceId) return next(new Error("provinceId is required"));

    if (MA_MIEN_TRUNG.includes(String(provinceId))) {
        this.location.region = "Trung";
    } else if (MA_MIEN_NAM.includes(String(provinceId))) {
        this.location.region = "Nam";
    } else {
        this.location.region = "Bắc";
    }
    next();
});

const Chiendich =
    mongoose.models.chienDich || mongoose.model("chienDich", ChiendichSchema);
module.exports = Chiendich;
