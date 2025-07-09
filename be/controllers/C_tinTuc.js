const TinTuc = require("../models/M_tintuc");
require("dotenv").config();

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

const getTinTuc = async (req, res) => {
    try {
        const result = await TinTuc.find({});
        return res.status(200).json({ data: result });
    } catch (err) {
        console.error("error", err);
        return res
            .status(500)
            .json({ message: "Server error", error: err.message });
    }
};

const getTinTucById = async (req, res) => {
    try {
        const news = await TinTuc.findById(req.params.id);
        if (!news)
            return res.status(404).json({ error: "Không tìm thấy tin tức" });
        return res.status(200).json({
            ...news._doc,
            content: getdesc(news.content),
        });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const addTinTuc = async (req, res) => {
    const { title, desc, fileID } = req.body;

    const uploadedFiles = {
        thumbnail: req.files.thumbnail?.[0]?.path.replace("public", ""),
        // file: req.files.file?.map((f) => f.path.replace("public", "")) || [],
        file: req.files.file?.map(getFilePath) || [],
    };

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
        const newTinTuc = new TinTuc({
            title,
            content: JSON.stringify(desctmp),
            image: uploadedFiles.thumbnail,
        });
        await newTinTuc.save();
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ status: false, error });
    }
};


const editTinTuc = async (req, res) => {
    const id = req.params.id;
    const { title, desc, fileID } = req.body;

    try {
        const old = await TinTuc.findById(id);
        if (!old)
            return res.status(404).json({ error: "Không tìm thấy tin tức" });

        const uploadedFiles = {
            thumbnail:
                req.files.thumbnail?.[0]?.path.replace("public", "") ||
                old.image,
            file:
                req.files.file?.map((f) => f.path.replace("public", "")) || [],
        };
        const fileIds = fileID ? JSON.parse(fileID) : [];

        let desctmp = [];
        if (desc && desc.length !== 0) {
            desctmp = JSON.parse(desc).map((e) => {
                if (
                    ["image", "file", "audio", "video"].includes(e.type) &&
                    e.props.url.startsWith("blob:")
                ) {
                    const index = fileIds.indexOf(e.props.url);
                    if (index !== 0) {
                        e.props.url = "filelocal" + uploadedFiles.file[index];
                    }
                }
                return e;
            });
        }

        await TinTuc.findByIdAndUpdate(id, {
            title,
            content: JSON.stringify(desctmp),
            image: uploadedFiles.thumbnail,
        });

        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ status: false, error });
    }
};

const deleteTinTuc = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await TinTuc.findByIdAndDelete(id);
        if (!deleted) {
            return res
                .status(404)
                .json({ status: false, message: "Không tìm thấy tin tức" });
        }

        return res.status(200).json({ status: true, message: "Đã xoá" });
    } catch (err) {
        console.error("Lỗi xoá:", err);
        return res.status(500).json({ status: false, message: "Lỗi server" });
    }
};

module.exports = {
    getTinTuc,
    getTinTucById,
    addTinTuc,
    editTinTuc,
    deleteTinTuc,
};
