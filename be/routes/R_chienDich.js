var express = require('express');
var router = express.Router();
var multer = require('multer');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const { auth } = require('../middlewares/auth');
const C_chiendich = require('../controllers/C_chiendich');
const C_baocao = require('../controllers/C_baocao');

// ╔════UPLOAD CONFIG════════════════════════════════════════════════╗
const upload = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            // req.body._id = req.params.id;
            if (!req.body._id) {
                const id = new mongoose.Types.ObjectId();
                req.body._id = id;
            }
            const pathfile = `public/chiendich/${
                !!req.body._id ? req.body._id : id
            }`;
            fs.mkdir(pathfile, { recursive: true }, (err) => {
                if (err) {
                    return cb(err, pathfile);
                }
                cb(null, pathfile);
            });
        },
        filename: function (req, file, cb) {
            // console.log('file', file);

            const ext = path.extname(file.originalname);
            const filename = `${file.fieldname}${
                req.yeucau ? req.yeucau.type : ''
            }${ext}`;
            cb(null, filename);
        },
    }),
});
const uploadfilechuyenkhoan = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            const pathfile = `public/chiendich/${req.params.id}`;
            fs.mkdir(pathfile, { recursive: true }, (err) => {
                if (err) {
                    return cb(err, pathfile);
                }
                cb(null, pathfile);
            });
        },
        filename: function (req, file, cb) {
            const ext = path.extname(file.originalname);
            const filename = `${file.fieldname}${
                req.yeucau ? req.yeucau.type : ''
            }${ext}`;
            cb(null, filename);
        },
    }),
});
const uploadfilesudungtien = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            if (!req.params.id) return cb(null, null);

            const pathfile = `public/chiendich/${req.params.id}`;
            fs.mkdir(pathfile, { recursive: true }, (err) => {
                if (err) {
                    return cb(err, pathfile);
                }
                cb(null, pathfile);
            });
        },
        filename: function (req, file, cb) {
            const ext = path.extname(file.originalname);
            const filename = `filesudung-${
                req.filesudung
            }-${Date.now()}.${ext}`;
            cb(null, filename);
        },
    }),
});
const uploadfilebaocao = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            if (!req.params.id) return cb(null, null);

            const pathfile = `public/chiendich/${req.params.id}`;
            fs.mkdir(pathfile, { recursive: true }, (err) => {
                if (err) {
                    return cb(err, pathfile);
                }
                cb(null, pathfile);
            });
        },
        filename: function (req, file, cb) {
            const ext = path.extname(file.originalname);
            const filename = `filebaocao-${file.fieldname}-${Date.now()}${ext}`;
            cb(null, filename);
        },
    }),
});

// ╔════ADD, Duyệt, Từ chối══════════════════════════════════════════╗
router.post(
    '/add',
    auth,
    upload.fields([
        { name: 'thumbnail', maxCount: 1 },
        // { name: 'fileRecipient', maxCount: 1 },
        // { name: 'filePlan', maxCount: 1 },
        { name: 'file' },
    ]),
    C_chiendich.addChienDichv2,
);
router.post('/accept/:id', auth, C_chiendich.acceptChienDich);
router.post('/ignore/:id', auth, C_chiendich.ignoreChienDich);

// ╔════GET══════════════════════════════════════════════════════════╗
router.get('/', C_chiendich.getChiendich);
router.get('/active', C_chiendich.getChiendichActive);
router.get('/inprocess', C_chiendich.getChiendichInProcess);
router.get('/owner', auth, C_chiendich.getChiendichbyOwner);
router.get('/checkowner/:id', auth, C_chiendich.checkIsOwnerOfChiendich);
router.get('/search', C_chiendich.getChiendichSearch);
router.get('/:id', C_chiendich.getChiendichById);
router.get('/quyengop/:id', C_chiendich.getQuyengopChiendichById);

// ╔════HANG MỤC CHI TIÊU════════════════════════════════════════════╗
router.post(
    '/hangmucchitieu/add/:id',
    auth,
    uploadfilechuyenkhoan.single('hangmucchitieu'),
    C_chiendich.hangMucChiTieu,
);
router.get('/hangmucchitieu/:id', auth, C_chiendich.getHangMucChiTieu);

// ╔════GIẢI NGÂN════════════════════════════════════════════════════╗
router.get('/giaingan/all', auth, C_chiendich.getyeucauGiaiNgan);
router.get('/giaingan/:id', auth, C_chiendich.getGiaiNgan);

router.post('/giaingan/tuchoi/:id', auth, C_chiendich.tuchoiyeucauGiaiNgan);
router.post(
    '/giaingan/duyet/:id',
    auth,
    C_chiendich.duyetcheckyeucauGiaiNgan,
    uploadfilechuyenkhoan.single('fileduyet'),
    C_chiendich.duyetyeucauGiaiNgan,
);
router.post(
    '/giaingan/:id',
    auth,
    C_chiendich.preCreateGiaiNgan,
    uploadfilesudungtien.fields([{ name: 'filesudung' }]),
    C_chiendich.createGiaiNgan,
);

// ╔════BÁO CÁO═════════════════════════════════════════════════════╗
router.post(
    '/baocao/:id',
    auth,
    uploadfilebaocao.fields([{ name: 'file' }]),
    C_baocao.addBaoCao,
    C_baocao.hoanThanhChienDich,
);
router.get('/baocao/:id', C_baocao.getBaoCaoChienDichById);

// ╔════PAUSE/RESUME/BAN═══════════════════════════════════════════╗
router.post('/pause/:id', auth, C_chiendich.pauseChienDich);
router.post('/resume/:id', auth, C_chiendich.resumeChienDich);
router.post('/ban/:id', auth, C_chiendich.banChienDich);

module.exports = router;
