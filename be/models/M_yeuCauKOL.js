const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const yeucauKOLSchema = new Schema({
    user: { type: mongoose.Schema.Types.ObjectId , ref: 'User', required: true},
    nhanVien: { type: mongoose.Schema.Types.ObjectId, ref: 'nhanVien'},
    status: { 
        type:String, 
        enum: ['pending', 'approved', 'rejected'], 
        default: 'pending' 
    },
},{
    timestamps: true,
    collection: 'yeuCauKOL'
});

const YeuCauKOL = mongoose.model('yeuCauKOL', yeucauKOLSchema);
module.exports = YeuCauKOL;