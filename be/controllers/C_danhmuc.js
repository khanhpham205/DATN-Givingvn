const Danhmuc = require("../models/M_danhmuc");
const Chiendich = require("../models/M_chiendich");
require('dotenv').config()

const addDanhMuc = async(req,res)=>{
    const {name,desc} = req.body

    if(!name,!desc) {return res.status(400).json({Error:'vui lòng nhập đủ thông tin'})}
    if(req.admin.role != 'admin' )  {return res.status(401).json({Error:'Bạn không có quyền thay đổi nội dung này'})}

    try{
        const newDanhMuc = new Danhmuc({
            name,
            desc
        })
        await newDanhMuc.save()
        return res.status(200).json({})
    }catch(error){return res.status(500).json({status:false, error })}
}

const editDanhMuc = async(req,res)=>{
    const id = req.params.id
    const {name,desc} = req.body
    console.log(id,name,desc,req.body);
    

    if(!id || !name || !desc) {return res.status(400).json({Error:'vui lòng nhập đủ thông tin'})}
    if(!req.admin)  {return res.status(401).json({Error:'Bạn không có quyền thay đổi nội dung này'})}
    try{
        await Danhmuc.findByIdAndUpdate(id,{name,desc})
        return res.status(200).json({})
    }catch(error){return res.status(500).json({status:false, error })}
}

const delDanhMuc = async(req,res)=>{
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

const getDanhMuc = async(req,res)=>{
    try{
        // const newDM = await Danhmuc.find({})
        const data = await Danhmuc.aggregate([
            {
                $lookup: {
                    from: "chienDich", // tên collection của chiến dịch
                    localField: "_id",
                    foreignField: "danhmuc", // field lưu id danh mục trong chiến dịch
                    as: "chiendich_list"
                }
            },
            {
                $addFields: {
                    count: { $size: "$chiendich_list" }
                }
            },
            {
                $project: {
                    chiendich_list: 0 // ẩn danh sách, chỉ lấy số lượng
                }
            }
        ]);
        // console.log(data);
        

        return res.status(200).json(data)
    }catch(error){return res.status(500).json({status:false, error})}
}




module.exports = {
    getDanhMuc,
    addDanhMuc,
    editDanhMuc,
    delDanhMuc,
}
