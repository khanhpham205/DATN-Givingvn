const jwt = require('jsonwebtoken');

const dotenv = require('dotenv');
dotenv.config();
const JWTSECRET = process.env.JWT_SECRET;

const User = require('../models/M_user')
const Nhanvien = require('../models/M_nhanvien')
// Middleware xác thực người dùng
function auth(req, res, next) {
    const token = req.headers['authorization']?.split(' ')[1];
    // console.log(token);
    
    if (!token) return res.status(401).json({ error: 'vui long dang nhap' });
    
    jwt.verify(token, JWTSECRET, async(err, user) => {        
        if (!!err) return res.status(402).json({ error: 'tai khoang khong ton tai' });
        // console.log(user);
        
        if(['user','kol'].includes(user.role)){
            const userdata = await User.findById(user.userId)
                .select('_id name email avatar role flag appBalance availableBalance verification_status dt_front_cccd info_cccdId')

            if(!userdata) return res.status(402).json({ error: 'tai khoang khong ton tai' });
            req.user = userdata;
        }else if (['admin','admin_zone'].includes(user.role)){
            const admindata = await Nhanvien.findById(user.userId)
            if(!admindata) return res.status(402).json({ error: 'tai khoang khong ton tai' });
            req.admin = admindata;
        }
        next();
    });
}

module.exports = { auth };