var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var app = express();
var mongoose = require("./models/DB");
const passport = require('./configs/passport');


const { moduleRefundMOMO } = require('./controllers/C_thanhtoan');
const cron = require('node-cron');


const session = require('express-session');
const cors = require('cors');
require('dotenv').config()
// ________________________________
app.use(cors())

cron.schedule('0 */12 * * *', async () => {
    // Lập lịch chạy hàm kiểm tra chiến dịch mỗi 12h
    // Cú pháp: 'phút giờ ngày_trong_tháng tháng ngày_trong_tuần'
    // */1 * * * *          :1 phút
    // */10 * * * * *       :10s
    // 0 * * * *            :1h    
    // 0 */12 * * *         :12h

    // gán tạm 10s để demo

    // demo tạm mỗi 10s sẽ thực thi hàm 

    console.log('Đang kiểm tra các chiến dịch ...');
    try {
        // moduleRefundMOMO('688b1f10607fc5170ec46c73')
        // demo tạm refund quyên góp vừa tạo 

        const M_chiendich = require('./models/M_chiendich');
        const M_quyengop = require('./models/M_quyenGop');
        const endedCampaigns = await M_chiendich.find({
            endTime: { $lte: new Date() },
            status: 'inProcess'
        });
        // lấy các chiến dịch đã kết thúc 

        if (endedCampaigns.length === 0) {
            console.log('Không có chiến dịch nào đã kết thúc.');
        } else {
            endedCampaigns.forEach(async (chiendich) => {
                const quyengop = await M_quyengop.find({
                    chiendichId: chiendich._id,
                    status: 'success',
                });
                // lấy các quyên góp của chiến dịch đó 
                if (quyengop.length > 0) {
                    quyengop.forEach((quyengop) => {
                        // refund cho quyên góp đó 
                        moduleRefundMOMO(quyengop._id, quyengop.amount);
                    });
                }
            });
            console.log(endedCampaigns);
        }
    } catch (error) {
        console.error('Lỗi khi kiểm tra chiến dịch:', error);
    } finally {
        console.log('Đã kiểm tra các chiến dịch.');
    }
});


app.use(express.json());
app.use(express.urlencoded({ extended: true })); 
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(logger("dev"));

app.use(session({ secret: 'secret', resave: false, saveUninitialized: false }));
app.use(passport.initialize());
app.use(passport.session({
    resave: false,
    saveUninitialized: true,
}));

// ________________________________
var r_User = require("./routes/R_users");
var r_chiendich = require("./routes/R_chienDich");
var r_danhmuc = require("./routes/R_danhMuc");
var r_nhanvien = require("./routes/R_nhanvien");
var r_tintuc = require("./routes/R_tinTuc");
var r_thongke = require("./routes/R_thongke");

var r_payment = require("./routes/R_thanhtoan");

app.use("/user", r_User);
app.use("/chiendich", r_chiendich);
app.use("/danhmuc", r_danhmuc);
app.use("/nhanvien", r_nhanvien);
app.use("/tintuc", r_tintuc);
app.use("/thongke", r_thongke);

app.use(r_payment);

app.use(function (req, res, next) {
    next(createError(404));
});

app.use(function (err, req, res, next) {
    res.locals.message = err.message;
    res.locals.error = req.app.get("env") === "development" ? err : {};

    res.status(err.status || 500);
});

module.exports = app;
