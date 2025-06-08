var express = require('express');
var router = express.Router();
const { auth } = require('../middlewares/auth')

const C_Danhmuc = require('../controllers/C_danhmuc');

router.get( '/'          , C_Danhmuc.getDanhMuc)
router.post('/add'       , auth, C_Danhmuc.addDanhMuc)
router.put( '/edit/:id'  , auth, C_Danhmuc.editDanhMuc)
router.delete('/del/:id' , auth, C_Danhmuc.delDanhMuc)
 
module.exports = router;
