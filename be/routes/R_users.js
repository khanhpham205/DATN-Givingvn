var express = require('express');
var router = express.Router();

const { auth, ckKOL, ckAdminlvl1 } = require('../middlewares/auth')

const fs = require('fs');
const path = require('path');
var multer = require('multer')
const allowedFields = ['f_img', 'b_img', 'video'];

const passport = require('passport');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if(file.fieldname =='avatar'){
            const pa = path.join('public/User',String(req.user._id) )
            cb(null,pa);
        }else{
            const userDir = path.join('upload/KYC', String(req.user._id));
            fs.mkdir(userDir, { recursive: true }, () => {
                cb(null, userDir);
            });        
        }
    },
    filename: function (req, file, cb) {
        if (!allowedFields.includes(file.fieldname)) {
            return cb(new Error('Invalid field name'));
        }
        const ext = path.extname(file.originalname);
        const filename = `${file.fieldname}${ext}`;
        cb(null, filename);
    }
});
const upload = multer({ 
    storage: storage
});
const storage1 = multer.memoryStorage()
const upload1 = multer({ 
    storage: storage1
});


const C_User = require('../controllers/C_user');
const C_OTP = require('../controllers/C_Otp');
const C_yeucauKOL = require('../controllers/C_yeucaukol');
const upload3 = require('../middlewares/upload');



// GG OAuth
router.get('/login/google'   ,
    passport.authenticate('google', {scope: ['profile', 'email']})
);
router.get('/login/google/cb' ,
    passport.authenticate('google', { failureRedirect: '/' }),
    (req, res, next) => {
        // console.log('User authenticated successfully:', req.user);
        next();
    },
    
    C_User.GGOauthsuccess
);

// Facebook OAuth
// router.get('/login/facebook', 
//     passport.authenticate('facebook', { scope: ['email'] })
// );
// router.get('/login/facebook/cb',
//     passport.authenticate('facebook', { failureRedirect: '/' }),
//     C_User.FBOauthsuccess
// );

router.post('/register'  , C_User.register);
router.post('/login'     , C_User.login);
router.get('/check'     , auth, C_User.check);

router.get('/kyccheck' , auth, C_User.KYC_check);

router.post('/userkyc1'  , auth, upload.single('f_img'), C_User.KYC_step1);
router.post('/userkyc2'  , auth, upload1.single('b_img'), C_User.KYC_step2);
router.post('/userkyc3'  , auth, upload1.single('video'), C_User.KYC_step3);

router.put('/update', auth, upload3.single('avatar'), C_User.updateInfo);
router.put('/changepass', auth, C_User.changePassword);
router.get('/favorite', auth, C_User.getFavorites);
router.post('/favorite', auth, C_User.toggleFavorite);
router.post("/volunteer/register", auth, C_User.registerVolunteer);
router.get("/volunteer/:id", C_User.getVolunteersByCampaign);


router.post("/sendotp", C_OTP.sendotp)
router.post("/verify-otp",C_OTP.verifyotp)
router.post("/reset-password", C_OTP.resetpassword)








router.post('/requestKOL', auth, C_yeucauKOL.yeuCauKOL);
router.get('/requestKOL', auth, C_yeucauKOL.getYeuCauKOL);

router.post('/duyetKOL/:id', auth, C_yeucauKOL.duyetKOL);
router.post('/tuchoiKOL/:id', auth, C_yeucauKOL.tuchoiKOL);


router.post("/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword)
    return res.status(400).json({ error: "Thiếu thông tin" });

  try {
    const hashed = await bcrypt.hash(newPassword, 10);
    const user = await M_User.findOneAndUpdate(
      { email },
      { password: hashed }
    );
    if (!user) return res.status(404).json({ error: "Không tìm thấy người dùng" });

    res.json({ message: "Đặt lại mật khẩu thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Lỗi server" });
  }
});


module.exports = router;
