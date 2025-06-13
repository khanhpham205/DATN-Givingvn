const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const catalogsSchema = new Schema({
    name: { type: String, required: true, unique: true},
    desc: { type: String, required: true},
},{
    timestamps: true,
    collection: 'danhMuc'
});

const Danhmuc = mongoose.model('danhMuc', catalogsSchema);
module.exports = Danhmuc;