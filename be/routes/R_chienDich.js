var express = require('express');
var router = express.Router();
var multer = require('multer')
const mongoose = require('mongoose');
const path = require('path') 
const fs = require('fs');


const { auth } = require('../middlewares/auth')
const C_chiendich = require('../controllers/C_chiendich');
const { disburseChiendich } = require('../controllers/C_chiendich');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        req.body._id = req.params.id;
        // console.log(req.body._id);
        if( !req.body._id ){
            const id = new mongoose.Types.ObjectId();  
            req.body._id = id
        }
        const pathfile =  `public/chiendich/${(!!req.body._id) ? req.body._id : id }`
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
        const filename = `${file.fieldname}${ext}`;
        cb(null, filename);
    }
});

const upload = multer({ 
    storage: storage
});


router.get('/', C_chiendich.getChiendich);
router.get('/active', C_chiendich.getChiendichActive);
router.get('/owner', auth, C_chiendich.getChiendichbyOwner);
router.get('/checkowner/:id', auth, C_chiendich.checkIsOwnerOfChiendich);
router.get('/search', C_chiendich.getChiendichSearch);
router.get('/:id', C_chiendich.getChiendichById);
router.get('/quyengop/:id', C_chiendich.getQuyengopChiendichById);

router.post("/disburse", auth, C_chiendich.disburseChiendich);
router.get("/giaingan/:id", auth, C_chiendich.getGiaiNgan);

router.post('/hangmucchitieu/add/:id', auth, 
    upload.single('hangmucchitieu'), 
    C_chiendich.hangMucChiTieu
)    
    
router.get('/hangmucchitieu/:id', auth, C_chiendich.getHangMucChiTieu)

router.post('/add',auth,
    upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'fileVolunteer', maxCount: 1 },
    { name: 'fileRecipient', maxCount: 1 }, 
    { name: 'filePlan', maxCount: 1 }, 
    { name: 'file'} 
    ]),
    C_chiendich.addChienDich
);

router.post("/accept/:id", auth, C_chiendich.acceptChienDich);
router.post("/ignore/:id", auth, C_chiendich.ignoreChienDich);


module.exports = router;