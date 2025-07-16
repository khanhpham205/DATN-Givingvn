const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const hangMucChiTieuSchema = new Schema({
    chienDich: { type: mongoose.Schema.Types.ObjectId, ref: 'chienDich', required: true},
    title: { type: String, required: true},
    detail: { type: String},
    price: {type: Number, required: true},
    quantity: {type: Number, required: true},

    total: { type: Number},
},{
    timestamps: true,
    collection: 'hangMucChiTieu'
});

hangMucChiTieuSchema.pre('save',function(next){
    if (this.isModified("price") || this.isModified("quantity")) {
        this.total = this.price * this.quantity;
    }
    next();

})

const Danhmuc = mongoose.model('hangMucChiTieu', hangMucChiTieuSchema);
module.exports = Danhmuc;