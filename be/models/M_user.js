const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true},
        email: { type: String, required: true, unique: true },
        password: { type: String },
        otp:{ type: String },
        otpExpires:{ type: Date },
        role: {
            type: String,
            default: "user",
            enum: [
                "user", 
                "kol",
            ],
        },

        googleId:   { type: String, unique: true, sparse: true },
        facebookId: { type: String, unique: true, sparse: true },
        avatar:     { type: String },
        phone:      { type: String },
        dob:        { type: String },
        address:    { type: String },

        provider: {
            type: String,
            enum: ["local", "Oauth"],
            required: true,
        },

        flag:                   { type: Boolean, default: false, required: true },
        verification_status:    { type: Number, default: 0, require: true },
        dt_front_cccd:          { type: String },
        dt_vid:                 { type: String },

        availableBalance:       { type: Number, default: 0 },
        appBalance:             { type: Number, default: 0 },

        info_cccdId:            { type: String },
        info_DateOfExpire:      { type: String },
        info_name:              { type: String },
    },
    { 
        timestamps: true, 
        collection: "Users" 
    }
);

UserSchema.pre("save", async function (next) {
    if (!this.isModified("password") || !this.password) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});
module.exports = mongoose.models.User || mongoose.model("User", UserSchema);
// const User = mongoose.model("User", UserSchema);
// module.exports = User;