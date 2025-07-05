const YeuCauKOL = require("../models/M_yeuCauKOL");

const getYeuCauKOL = async (req, res) => {
    if (!req.admin && req.admin.role != "admin") {
        return res
            .status(400)
            .json({ Error: "Bạn không có quyền truy cập nội dung này " });
    }
    try {
        const data = await YeuCauKOL.find()
        .populate({
            path: "user",
            select: "_id email name email avatar info_cccdId info_DateOfExpire info_name",
        })
        .populate({
            path: "nhanVien",
            select: "_id email name role avatar location" 
        });

        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const yeuCauKOL = async (req, res) => {
    const userdt = req.user;
    if (!userdt.flag) {
        return res
            .status(400)
            .json({
                Error: "Bạn chưa xác minh KYC vui lòng xác minh KYC trước khi yêu cầu KOL",
            });
    }
    try {

        const check = await YeuCauKOL.find({user:req.user._id})
        if(!!check){
            check.forEach(e=>{
                if(e.status == "pending"){
                    return res.status(402).json({Error:'Đã có yêu cầu đang chờ xử lý'})
                }
            })
        }
        const newdata = new YeuCauKOL({
            user: userdt._id,
            status: "pending",
        });
        await newdata.save();
        return res.status(200).json({ status: true });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const duyetKOL = async (req, res) => {
    if (!req.admin || req.admin.role != "admin") {
        return res.status(403).json({ Error: "Bạn không có quyền duyệt KOL" });
    }
    const id = req.params.id;
    console.log(id);

    if (!id) {
        return res.status(400).json({ Error: "Thiếu id" });
    }
    try {
        const yeucaukoldata = await YeuCauKOL.findById(id).populate("user");
        if (!yeucaukoldata) {
            return res.status(404).json({ Error: "Yêu cầu KOL không tồn tại" });
        }
        if (yeucaukoldata.status != "pending") {
            return res
                .status(401)
                .json({ Error: "Yêu cầu KOL đã được duyệt hoặc từ chối" });
        }
        yeucaukoldata.status = "approved";
        yeucaukoldata.nhanVien = req.admin._id;
        await yeucaukoldata.user.updateOne({ $set: { role: "kol" } });

        await yeucaukoldata.save();
        return res.status(200).json({ status: true });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const tuchoiKOL = async (req, res) => {
    if (!req.admin || req.admin.role != "admin") {
        return res.status(403).json({ Error: "Bạn không có quyền duyệt KOL" });
    }
    const id = req.params.id;
    if (!id) {
        return res.status(400).json({ Error: "Thiếu id" });
    }
    try {
        const yeucaukoldata = await YeuCauKOL.findById(id).populate("user");
        if (!yeucaukoldata) {
            return res.status(404).json({ Error: "Yêu cầu KOL không tồn tại" });
        }
        if (yeucaukoldata.status != "pending") {
            return res
                .status(401)
                .json({ Error: "Yêu cầu KOL đã được duyệt hoặc từ chối" });
        }
        yeucaukoldata.status = "rejected";
        yeucaukoldata.nhanVien = req.admin._id;

        await yeucaukoldata.save();
        return res.status(200).json({ status: true });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

module.exports = {
    getYeuCauKOL,
    yeuCauKOL,
    duyetKOL,
    tuchoiKOL,
};
