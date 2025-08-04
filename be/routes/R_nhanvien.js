var express = require('express');
var router = express.Router();
const { auth } = require('../middlewares/auth')

const C_Nhanvien = require('../controllers/C_nhanvien');

router.get( '/'          , C_Nhanvien.getNhanVien)
router.post('/login'     , C_Nhanvien.admin_login)
router.post('/add'       , auth,  C_Nhanvien.addNhanVien)
router.post('/changepass', auth, C_Nhanvien.changePassNhanVien)
// router.put( '/edit/:id'  , auth, C_Nhanvien.editNhanVien)
// router.delete('/del/:id' , auth, C_Nhanvien.delNhanVien)

module.exports = router;
