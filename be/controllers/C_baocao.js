require("dotenv").config();
const M_baocao = require("../models/M_baocao");
const M_chiendich = require("../models/M_chiendich");
const M_quyenGop = require("../models/M_quyenGop");
const M_depositPayment = require("../models/M_depositPayment");
const { moduleRefundMOMO, moduleRefundDepositMoMo  } = require('./C_thanhtoan');

const getFilePath = (file) => {
    if (!file?.path) return null;
    return String(file?.path.replace("public", ""));
};

const getdesc = (desc) => {
    if (!desc || desc.length === 0) return [];
    const data = JSON.parse(desc).map((e) => {
        if (String(e.props.url).startsWith("filelocal")) {
            e.props.url =
                process.env.BASE_URL + e.props.url.replace("filelocal", "");
        }
        return e;
    });
    return JSON.stringify(data);
};

const getBaoCaoChienDichById = async (req, res) => {
    try {
        const baocao = await M_baocao.findOne({chienDich: req.params.id});
        if (!baocao) return res.status(404).json({ error: "Không tìm thấy Báo cáo " });
        return res.status(200).json({
            content: getdesc(baocao.content),
        });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const addBaoCao = async (req, res, next) => {
    const { title, desc, fileID } = req.body;
    const id = req.params.id;
    const checkbaocao = await M_baocao.findOne({chienDich: id});
    if(checkbaocao) return res.status(401).json({ error: "Bạn đã có báo cáo" });
    const uploadedFiles = req.files.file?.map(getFilePath) || [];
    
    const chiendich = await M_chiendich.findById(id).populate('tacGia');
    if (!chiendich) {
        return res.status(404).json({ error: "Không tìm thấy chiến dịch" });
    }else if(String(req.user._id) != String(chiendich.tacGia._id)){
        return res.status(400).json({ error: "Bạn không có quyền thêm báo cáo" });
    }

    const fileIds = fileID ? JSON.parse(fileID) : [];    
    let desctmp = [];
    if (desc && desc.length !== 0) {
        desctmp = JSON.parse(desc).map((e) => {
            if (
                ["image", "file", "audio", "video"].includes(e.type) &&
                e.props.url.startsWith("blob:")
            ) {
                const index = fileIds.indexOf(e.props.url);
                console.log(index);
                if (index >= 0) {
                    e.props.url = "filelocal" + uploadedFiles;
                }
                // console.log(e);
            }  
            return e;
        });
    }

    try {
        const newBaoCao = new M_baocao({
            chienDich: id,
            tacGia: req.user._id,
            title,
            content: JSON.stringify(desctmp),
        });
        await newBaoCao.save();
        req.chienDich = chiendich;
        next()
    } catch (error) {
        res.status(500).json({ status: false, error });
    }
};
const hoanThanhChienDich = async (req, res) => {
    // 400 Bạn không có quyền thêm báo cáo
    // 401 Bạn đã có báo cáo
    // 404 Không tìm thấy chiến dịch
    // 500 Lỗi server
    const chiendich = req.chienDich;
    if(chiendich.currentMO > 0){
        // moduleRefundMOMO
        const refundPercent = chiendich.currentMO / chiendich.target * 100;
        refundSauHoanThanh(chiendich._id, refundPercent);
    }
    if(chiendich.deposit > 0){
        // cộng lại tiền cho kol nếu dư
        // chiendich.tacGia.availableBalance += chiendich.deposit;
        moduleRefundDepositMoMo(chiendich._id, chiendich.deposit)
        await chiendich.tacGia.save();
    }
    // if(chiendich.currentMO + chiendich.deposit > 0){
    //     console.log(chiendich.currentMO + chiendich.wallet + chiendich.deposit);
    //     // cộng lại tiền cho kol nếu dư
    //     chiendich.tacGia.appBalance += chiendich.currentMO + chiendich.wallet
    //     // chiendich.tacGia.availableBalance += chiendich.deposit
    //     chiendich.currentMO = 0 ;
    //     chiendich.wallet = 0 ;
    //     chiendich.deposit = 0 ;
    //     await chiendich.tacGia.save()
    // }
    chiendich.status = 'success'
    await chiendich.save()
    res.status(200).json({ success: true });
}

const refundSauHoanThanh = (id , percent) => {
    // sau khi hoafn thanh chiến dịch nếu dư thì refund lại cho các quyên góp thành công
    // id cua chien dich
    // sau khi thành công
    // chiến dịch kêu gọi 100tr sau chiến dịch dư 10tr => 10% 
    // refund lại cho các quyên góp 10% số tiền đã quyên góp
    M_quyenGop.find({
        chiendich: id,
        status: 'success'
    }).then(quyengops => {
        if (quyengops.length > 0) {
            quyengops.forEach((quyengop) => {
                const refundAmount = quyengop.amount * (percent / 100);
                moduleRefundMOMO(quyengop._id, refundAmount);
            });
        }
    }).catch(err => { console.error('Lỗi khi lấy quyên góp:', err)});    
}

module.exports = {
    getBaoCaoChienDichById,
    addBaoCao,
    hoanThanhChienDich,

};