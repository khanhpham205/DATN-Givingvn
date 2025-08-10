const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt')
const fs = require('fs')
const path = require('path')
const form = require('form-data')
const Favorite = require("../models/M_favorite");
const Volunteer = require("../models/M_volunteer");
const axios = require('axios')
require('dotenv').config()


const User = require("../models/M_user");
const YeuCauKOL = require("../models/M_yeuCauKOL");

const genToken = (user) => {
    return jwt.sign(
        { userId: user._id, role: user.role },
        process.env.JWT_SECRET,
        // { expiresIn: '3d' }
    );
}
//GET


//POST
const check = async (req, res) => {
    try {
        let data = req.user
        // console.log(req.user);
        // console.log(req.admin);
        if (req.admin) {
            return res.status(200).json(req.admin)
        }
        if (req.user) {
            const user = await User.findById(req.user.userId)
                .select('_id name email avatar role flag appBalance availableBalance verification_status phone dob address')

            return res.status(200).json(req.user)
        }
        return res.status(400).json()
    } catch (error) { return res.status(500).json({ status: false, error }) }
}
const register = async (req, res) => {

    const name = req.body.name?.trim()
    const email = req.body.email?.trim()
    const password = req.body.password?.trim()
    const phone = req.body.phone?.trim()


    if (!name || !email || !password || !phone) {
        return res.status(400).json({ error: "Vui lòng không để trống thông tin" });
    }
    try {
        const existingUser = await User.findOne({
            $or: [{ email }, { phone }],
        });

        if (existingUser) {
            return res.status(401).json({ error: "Email hoặc phone đã tồn tại" });
        }
        const newUser = new User({
            name,
            email,
            phone,
            password,
            provider: 'local'
        });
        newUser.save();
        return res.status(200).json({ status: true });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const login = async (req, res) => {
    // 400 thong tin nhap vao ko du
    // 404 khong tim thay user
    // 401 sai mk
    // 500 loi khong xac dinh
    // 200 dn tc

    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: "Missing email or password" });
    }
    try {
        const user = await User.findOne({
            $or: [{ email: email.trim() }, { phone: email.trim() }],
        });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        const isPasswordValid = await bcrypt.compare(password.trim(), user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid password" });
        }

        const token = genToken(user);
        return res.status(200).json(token);
    } catch (error) {
        return res.status(500).json({ error });
    }
};


const updateInfo = async (req, res) => {
    try {
        const { name, phone, dob, address } = req.body;
        const updateData = { name, phone, dob, address };

        if (req.file) {
            updateData.avatar = `/images/${req.file.filename}`;
        }

        await User.findByIdAndUpdate(req.user._id, updateData);
        return res.status(200).json({ message: "Cập nhật thông tin thành công" });
    } catch (err) {
        console.error("Lỗi khi cập nhật:", err);
        return res.status(500).json({ error: "Lỗi máy chủ" });
    }
}
const changePassword = async (req, res) => {
    try {
        const user = req.user;
        const { oldPassword, newPassword, confirmPassword } = req.body;

        if (!oldPassword || !newPassword || newPassword !== confirmPassword) {
            return res.status(400).json({ error: "Dữ liệu không hợp lệ" });
        }

        const existingUser = await User.findById(user._id);
        if (!existingUser || !existingUser.password) {
            return res.status(404).json({ error: "Không tìm thấy tài khoản hoặc không có mật khẩu" });
        }

        const isMatch = await bcrypt.compare(oldPassword, existingUser.password);
        if (!isMatch) {
            return res.status(401).json({ error: "Mật khẩu cũ không chính xác" });
        }
        existingUser.password = newPassword;
        await existingUser.save();

        return res.status(200).json({ message: "Đổi mật khẩu thành công" });
    } catch (err) {
        console.error("Lỗi đổi mật khẩu:", err);
        return res.status(500).json({ error: "Lỗi máy chủ" });
    }
};

const GGOauthsuccess = async (req, res) => {
    const user = req.user;
    // Tạo JWT
    const token = genToken(user);
    return res.redirect(`${process.env.FRONT_END_URL}/account?login=true&token=${token}`);
}
const FBOauthsuccess = async (req, res) => {
    const user = req.user;
    const token = genToken(user);
    return res.redirect(`${process.env.FRONT_END_URL}/account?login=true&token=${token}`);
}

const KYC_check = async (req, res) => {
    try {
        const {
            name,
            email,
            role,
            verification_status,
            flag
        } = req.user;

        return res.status(200).json({
            usercheck: {
                name,
                email,
                role,
                verification_status,
                flag
            }
        })

    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const KYC_step1 = async (req, res) => {
    const user = req.user;

    const filepath = req.file.path.replace('upload', '');
    const fullPath = path.join(__dirname, '../', req.file.path)
    try {
        const formdata = new form();
        formdata.append(
            'image',
            fs.createReadStream(fullPath),
            {
                filename: req.file.originalname,
                contentType: req.file.mimetype
            }
        );
        const a = await axios.post(process.env.KYC_apiurl, formdata, {
            headers: {
                ...formdata.getHeaders(),
                'api_key': process.env.KYC_apikey
            }
        })
        if (a.data.errorCode) {
            return res.status(401).json({ Error: a.data.errorMessage });
        }

        const userdt = await a.data.data[0]
        if (userdt.type != 'chip_front') {
            return res.status(400).json({ Error: 'Vui vòng gửi ảnh CCCD mặt trước' });
        }

        const newinfo = {
            dt_front_cccd: filepath,
            verification_status: 1,

            info_cccdId: userdt.id,
            info_name: userdt.name,
            info_DateOfExpire: userdt.doe,

        }
        await User.findByIdAndUpdate(user._id, newinfo)

        return res.status(200).json({});
    } catch (error) { return res.status(500).json({ error }) }
};
const KYC_step2 = async (req, res) => {
    const user = req.user;

    const formdata = new form();
    formdata.append('image', req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
    });

    const a = await axios.post(process.env.KYC_apiurl, formdata, {
        headers: {
            ...formdata.getHeaders(),
            'api_key': process.env.KYC_apikey
        }
    })
    if (a.data.errorCode) {
        return res.status(400).json({ Error: a.data.errorMessage });
    }

    const userdt = await a.data.data[0]
    if (userdt.type != 'chip_back') {
        return res.status(400).json({ Error: 'Vui vòng gửi ảnh CCCD mặt sau' });
    }
    const checkfront = userdt.mrz_details
    const userolddt = await User.findById(user._id)
    // console.log(userolddt);
    // console.log(checkfront);

    if (
        checkfront.id != userolddt.info_cccdId ||
        checkfront.doe != userolddt.info_DateOfExpire
    ) {
        return res.status(401).json({ Error: 'Thông tin không trùng khớp với CCCD mặt trước' })
    }

    userolddt.verification_status = 2
    await userolddt.save()
    try {

        return res.status(200).json({});
    } catch (error) { return res.status(500).json({ error }) }
};
const KYC_step3 = async (req, res) => {
    const userdt = req.user
    try {
        const fullPath_img = path.join(__dirname, '../upload', String(req.user.dt_front_cccd))
        if (!fullPath_img) {
            return res.status(404).json({ Error: 'không tìm thấy ảnh mặt trước cccd' })
        }
        const filefront = fs.createReadStream(fullPath_img)


        const formdata = new form();
        formdata.append('cmnd', filefront);
        formdata.append('video', req.file.buffer, {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
        });

        const a = await axios.post(process.env.KYC_apiliveness, formdata, {
            headers: {
                ...formdata.getHeaders(),
                'api_key': process.env.KYC_apikey
            }
        })


        const result = a.data.liveness
        // console.log(req.user);
        // console.log(result);

        if (Boolean(result.is_live) && result.code == 200) {
            const checkisset = await User.find({ flag: true, info_cccdId: req.user.info_cccdId })
            if (checkisset.length > 0 && checkisset._id != req.user._id) {
                console.log(checkisset);
                // req.user.flag                 = false;
                // req.user.verification_status  = 0;
                return res.status(402).json({ Error: 'Thông tin CCCD đã được người khác dùng vui lòng thử lại sau' })
            }

            req.user.flag = true
            req.user.verification_status = 3
            await req.user.save()

            fs.unlink(fullPath_img)
            fs.unlink(path.join(__dirname, '../upload', req.user._id.toString()))


            return res.status(200).json({})
        }
        if (result.is_deepfake != 'N/A' && Boolean(result.is_deepfake)) {
            return res.status(405).json({ Error: 'Deepfake detected' })
        }
        return res.status(400).json({ Error: 'Liveness check failed' });

    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const getFavorites = async (req, res) => {
    try {
        const userId = req.user._id;
        const favorites = await Favorite.find({ userId }).populate("campaignId");
        const data = favorites.map(e => {
            e.campaignId.thumbnail = process.env.BASE_URL + e.campaignId.thumbnail
            return e.campaignId
        })




        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ error: "Lỗi server khi lấy danh sách yêu thích" });
    }
};

const toggleFavorite = async (req, res) => {
    const userId = req.user._id;
    const { campaignId } = req.body;

    if (!campaignId) return res.status(400).json({ error: "Thiếu campaignId" });

    try {
        const existing = await Favorite.findOne({ userId, campaignId });

        if (existing) {
            await Favorite.deleteOne({ _id: existing._id });
            return res.status(200).json({ message: "Đã gỡ khỏi yêu thích" });
        }

        const fav = new Favorite({ userId, campaignId });
        await fav.save();
        res.status(201).json({ message: "Đã thêm vào yêu thích" });
    } catch (err) {
        res.status(500).json({ error: "Lỗi khi xử lý yêu thích" });
    }
};

const registerVolunteer = async (req, res) => {
    try {

        const { campaignId, name, email, phone, location } = req.body;
        const userId = req.user._id;

        if (!campaignId || !name || !email || !phone || !location) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
    }

        // Kiểm tra trùng
        const exists = await Volunteer.findOne({ userId, campaignId });
        if (exists) {
            return res.status(400).json({ message: "Bạn đã đăng ký chiến dịch này rồi" });
        }

        // Tạo tình nguyện viên mới
        const newVolunteer = new Volunteer({
            userId,
            campaignId,
            name,
            email,
            phone,
            location,
        });

        await newVolunteer.save();

        res.status(200).json({ message: "Đăng ký thành công", data: newVolunteer });
    } catch (err) {
        console.error("Đăng ký thất bại:", err);
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
}
const getVolunteersByCampaign = async (req, res) => {
    const { id } = req.params; // campaignId

    try {
        const volunteers = await Volunteer.find({ campaignId: id })
            .populate("userId", "name avatar");

        return res.status(200).json(volunteers);
    } catch (err) {
        console.error("Lỗi lấy danh sách tình nguyện viên:", err);
        return res.status(500).json({ status: false, message: "Server error" });
    }
};




module.exports = {
    login,
    register,
    KYC_step1,
    KYC_step2,
    KYC_step3,
    KYC_check,
    GGOauthsuccess,
    FBOauthsuccess,
    check,
    updateInfo,
    changePassword,
    getFavorites,
    toggleFavorite,
    registerVolunteer,
    getVolunteersByCampaign
}
