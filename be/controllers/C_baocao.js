require("dotenv").config();
const M_baocao = require("../models/M_baocao");
const M_chiendich = require("../models/M_chiendich");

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
        const baocao = await M_baocao.find({chienDich: req.params.id});
        if (!baocao)
            return res.status(404).json({ error: "Không tìm thấy tin tức" });
        return res.status(200).json({
            content: getdesc(baocao.content),
        });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const addBaoCao = async (req, res) => {
    const { title, desc, fileID } = req.body;
    const id = req.params.id;

    const uploadedFiles = {
        file: req.files.file?.map(getFilePath) || [],
    };

    const chiendich = await M_chiendich.findById(id);
    if (!chiendich) {
        return res.status(404).json({ error: "Không tìm thấy chiến dịch" });
    }else if(req.user._id != chiendich.tacGia){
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
                
                if (index > 0) {
                    e.props.url = "filelocal" + uploadedFiles.file[index];
                }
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
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ status: false, error });
    }
};

module.exports = {
    getBaoCaoChienDichById,
    addBaoCao
};