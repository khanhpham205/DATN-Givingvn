var express = require('express');
var router = express.Router();
const { auth } = require('../middlewares/auth')

const C_thongke = require('../controllers/C_thongke');

router.get( '/'          , C_thongke.getThongke)
router.get( '/:type'          , C_thongke.getThongke)
 
module.exports = router;
