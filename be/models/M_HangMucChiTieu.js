const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const hangMucChiTieuSchema = new Schema({
    chienDich: { type: mongoose.Schema.Types.ObjectId, ref: 'Chiendich', required: true},
    name: { type: String, required: true, unique: true},
    total: { type: Number, required: true},
},{
    timestamps: true,
    collection: 'hangMucChiTieu'
});

const Danhmuc = mongoose.model('hangMucChiTieu', hangMucChiTieuSchema);
module.exports = Danhmuc;