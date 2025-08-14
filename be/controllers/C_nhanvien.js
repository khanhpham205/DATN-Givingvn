const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt')
require('dotenv').config()
const Nhanvien = require("../models/M_nhanvien");

const genToken = (user) => {
    return jwt.sign(
        { userId: user._id, role: user.role },
        process.env.JWT_SECRET,
        // { expiresIn: '3d' }
    );
}

const admin_login = async(req,res)=>{
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: "Missing email or password" });
    }

    try {
        const admin = await Nhanvien.findOne({email: email.trim()});
        if (!admin) {return res.status(404).json({ error: "Admin not found" });}
        const isPasswordValid = await bcrypt.compare(password.trim(), admin.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid password" });
        }
        const token = genToken(admin);
        return res.status(200).json(token);
    } catch (error) {
        return res.status(500).json({ error });
    }
}



const addNhanVien = async(req,res)=>{
    //them admin khu vuc
    const {
        name, 
        email,
        password,

        provinceId, 
        province, 
        district, 
        ward, 
        detail
    } = req.body

    if(
        !name || !email ||
        !password || !provinceId ||
        !province || !district ||
        !ward || !detail
    ){return res.status(400).json({Error:'vui lòng nhập đủ thông tin'})}

    // if(req.admin.role != 'admin' )  {return res.status(401).json({Error:'Bạn không có quyền thay đổi nội dung này'})}
    try{

        const existingNhanvien = await Nhanvien.findOne({ email });
        console.log(existingNhanvien);
        
        if (!!existingNhanvien) {
            return res.status(401).json({ Error: "Email đã tồn tại" });
        }

        const newNhanvien = new Nhanvien({
            name, email, password,
            location:{
                provinceId,
                province,
                district,
                ward,
                detail
            }
        })
        await newNhanvien.save()
        return res.status(200).json({})
    }catch(error){return res.status(500).json({status:false, error })}
}


const editNhanVien = async(req,res)=>{
    const id = req.params.id
    const {name,desc} = req.body
    console.log(id,name,desc,req.body);
    

    if(!id || !name || !desc) {return res.status(400).json({Error:'vui lòng nhập đủ thông tin'})}
    // if(!req.admin)  {return res.status(401).json({Error:'Bạn không có quyền thay đổi nội dung này'})}
    try{
        await Danhmuc.findByIdAndUpdate(id,{name,desc})
        return res.status(200).json({})
    }catch(error){return res.status(500).json({status:false, error })}
}

const delNhanVien = async(req,res)=>{
    const {id} = req.params

    if(!id)         {return res.status(400).json({Error:'vui lòng nhập đủ thông tin'})}
    if(!req.admin)  {return res.status(401).json({Error:'Bạn không có quyền thay đổi nội dung này'})}

    try{
        if((await Chiendich.find({danhmuc:id})).length > 0){
            return res.status(400).json({Error:'Không thể xóa danh mục đang chứa chiến dịch'})
        }
        await Danhmuc.findByIdAndDelete(id)

        return res.status(200).json({})
    }catch(error){return res.status(500).json({status:false, error })}
}

const getNhanVien = async(req,res)=>{
    // if(req.admin.role !='admin'){
    //     return res.status(400).json({})
    // }
    try{
        const newDM = await Nhanvien.find({})

        return res.status(200).json(newDM)
    }catch(error){return res.status(500).json({status:false, error})}
}
const changePassNhanVien = async(req,res)=>{
    try{
        const {oldpass, newpass} = req.body   
        console.log(newpass);
        if(!oldpass || !newpass) return res.status(400).json({message:'vui lòng nhập đủ thông tin'})
        if(!req.admin) return res.status(404).json({message:'Không tìm thấy nhân viên'})

        const isPasswordValid = await bcrypt.compare(oldpass.trim(), req.admin.password);
        console.log('123',isPasswordValid);
        if(!isPasswordValid) return res.status(401).json({message:'Mật khẩu cũ không chính xác'})
        // const a = await Nhanvien.findById('6867ba6b167e3dd5ea438d43')
        // a.password=newpass
        // await a.save()
        req.admin.password = newpass
        await req.admin.save()
        return res.status(200).json(req.admin)
    }catch(error){return res.status(500).json({status:false, error})}
}


module.exports = {
    addNhanVien,
    getNhanVien,
    admin_login,

    editNhanVien,
    delNhanVien,
    changePassNhanVien,
}
