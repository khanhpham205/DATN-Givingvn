const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const upload3 = require('../middlewares/upload');

const C_tinTuc = require('../controllers/C_tinTuc');

router.get('/', C_tinTuc.getTinTuc);
router.get('/byid/:id', C_tinTuc.getTinTucbyid);
router.post('/add', auth, upload3.single("image"), C_tinTuc.addTinTuc);
router.put('/edit/:id', auth, upload3.single('image'), C_tinTuc.editTinTuc);
router.delete('/del/:id', auth, C_tinTuc.delTinTuc);

module.exports = router;
