const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const tinTucSchema = new Schema({
    title: { type: String, required: true, unique: true },
    content: { type: String, required: true },
    image: { type: String },
}, {
    timestamps: true,
    collection: 'tinTuc'
});

const TinTuc = mongoose.model('TinTuc', tinTucSchema);
module.exports = TinTuc;
