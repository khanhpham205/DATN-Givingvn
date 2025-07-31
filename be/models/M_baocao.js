const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const baoCaobaoCaoSchema = new Schema({
    tacGia: { type: mongoose.Schema.Types.ObjectId, ref: 'nhanVien' },
    chienDich: { type: mongoose.Schema.Types.ObjectId, ref: 'chiendich' },
    title: { type: String, required: true, unique: true },
    content: { type: String, required: true },
    
    status: { type: String, required: true, default: 'pending' },
}, {
    timestamps: true,
    collection: 'baoCao'
});

const TinTuc = mongoose.model('baoCao', baoCaobaoCaoSchema);
module.exports = TinTuc;
