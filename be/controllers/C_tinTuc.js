const TinTuc = require("../models/M_tintuc");
require('dotenv').config();

const getTinTuc = async (req, res) => {
    try {
        const news = await TinTuc.find({});
        return res.status(200).json(news);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const getTinTucbyid = async (req, res) => {
    try {
        const news = await TinTuc.find({_id:req.params.id});
        return res.status(200).json(news);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const addTinTuc = async (req, res) => {
    const { title, content } = req.body;
    const image = req.file ? req.file.filename : null;

    if (!title || !content) {
        return res.status(400).json({ Error: 'Vui lòng nhập đầy đủ thông tin' });
    }

    if (!req.admin || req.admin.role !== 'admin') {
        return res.status(401).json({ Error: 'Bạn không có quyền' });
    }

    try {
        const newNews = new TinTuc({ title, content, image });
        await newNews.save();
        return res.status(200).json({});
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const editTinTuc = async (req, res) => {
    const id = req.params.id;

    if (!req.admin) {
        return res.status(401).json({ Error: 'Bạn không có quyền' });
    }

    const { title, content } = req.body;
    let image = req.body.image;

    if (req.file) {
        image = req.file.filename;
    }

    if (!id || !title || !content) {
        return res.status(400).json({ Error: 'Vui lòng nhập đầy đủ thông tin' });
    }

    try {
        await TinTuc.findByIdAndUpdate(id, { title, content, image });
        return res.status(200).json({});
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};


const delTinTuc = async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ Error: 'Thiếu id' });
    }
    if (!req.admin) {
        return res.status(401).json({ Error: 'Bạn không có quyền' });
    }

    try {
        await TinTuc.findByIdAndDelete(id);
        return res.status(200).json({});
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

module.exports = {
    getTinTuc,
    addTinTuc,
    editTinTuc,
    delTinTuc,
    getTinTucbyid,
};
