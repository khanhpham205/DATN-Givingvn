require('dotenv').config()
const {removeVietnameseTones} = require('../utils/string')
const mongoose = require('mongoose')

const Chiendich = require('../models/M_chiendich')
const HangMucChiTieu = require('../models/M_HangMucChiTieu')
const Deposit = require('../models/M_depositPayment')
const User = require('../models/M_user')
const Volunteer = require("../models/M_volunteer");
const Quyengop = require("../models/M_quyenGop");



const getdesc = (desc) => {
    if(!desc || desc.length == 0) return [];
    const a = JSON.parse(desc).map(e=>{
        if(String(e.props.url).startsWith('filelocal')){           
            e.props.url = e.props.url.replace('filelocal',`${process.env.BASE_URL}`)           
        }
        return e;
    }
    )    
    return JSON.stringify(a);
}
const getFilePath = (file) => {
    if (!file?.path) return null;
    
    return String(file?.path.replace('public',''));



};


const addChienDich = async( req, res )=>{
    // 401 Thiếu thông tin đầu vào 
    // 400 Thiếu ảnh bìa
    // 402 Tên chiến dịch đã tồn tại
    // 200 Thanh cong

    const uploadedFiles = {
        thumbnail: getFilePath(req.files.thumbnail?.[0]),
        fileVolunteer: getFilePath(req.files.fileVolunteer?.[0]),
        fileRecipient: getFilePath(req.files.fileRecipient?.[0]),
        filePlan: getFilePath(req.files.filePlan?.[0]),
        file: req.files.file?.map(getFilePath) || []
    };
    if(!uploadedFiles.thumbnail){
        return res.status(400).json({Error:'Vui lòng tải lên ảnh bìa'})
    }
    const {
        danhmuc,
        name,
        desc,
        target,
        endDate,

        provinceId,
        province,
        district,
        ward,
        detail,

        deposit,    
        wallet,

        fileID

    } = req.body;
    const location = {
        provinceId, // mã tỉnh | thành phố dùng để lọc 3 miền
        province,   // tỉnh | thành phố
        district,   // quận | huyện 
        ward,       // phường
        detail,     // số nhà, tên đường...   
    }

    if(!name || !desc || !target || !danhmuc || !location || !endDate) return res.status(401).json({Error:'Vui lòng nhập đủ thông tin'})
        const check = await Chiendich.findOne({name})
        if(check) return res.status(402).json({Error:'Tên chiến dịch đã tồn tại'})
        // console.log(req.user?._id || req.admin?._id);

        const fileIds = fileID!=undefined? JSON.parse(fileID) : [];
        let desctmp;
        if(desc.length != 0){
            desctmp = JSON.parse(desc).map(e=>{
                if(e.type=='audio'|| e.type=='video' ||e.type == "file" || e.type == "image" && String(e.props.url).includes('blob')){
                    const indexfile = fileIds.indexOf(e.props.url)
                    e.props.url = 'filelocal' + uploadedFiles.file[indexfile]
                    console.log(e.props.url);
                }
                return e;
            })
        }else{
            desctmp = [
                {
                    type: 'text',
                    props: {
                        text: 'Chiến dịch này chưa có mô tả'
                    }
                }
            ]
        }

        const newChiendich = new Chiendich({
            _id : req.body._id,
            tacGia : req.user?._id ,
            danhmuc,

            name,
            desc: JSON.stringify(desctmp),
            target,

            wallet: wallet ,
            deposit: deposit ,

            file_Recipient: uploadedFiles.fileVolunteer,
            file_Volunteer: uploadedFiles.fileRecipient,
            file_Plan: uploadedFiles.filePlan,
            thumbnail : uploadedFiles.thumbnail,

            location,
            endDate
        })
        
        if(req.admin){
            // add thẳng vào ko cần chờ xác nhận ( do admin | admin khu vuc tạo )
            newChiendich.status    = 'inProcess'
            newChiendich.nhanVien  = req.admin._id
            newChiendich.startDate = new Date()
        }
        

        if((wallet || deposit)){
            const userdt = await User.findById(req.user._id);
            if(wallet > 0 ){
                userdt.appBalance -= wallet;
                newChiendich.wallet = wallet;
            }
            if(deposit > 0){
                userdt.vailableBalance -= deposit;
                newChiendich.deposit = deposit;
                const newDeposit = new Deposit({
                    user: req.user._id,
                    chiendich: newChiendich._id,
                    amount: deposit,
                    isAnonymous: false,
                    status: 'success',
                    paymentGateway: 'local',
                    transactionDate: new Date(),
                });
                await newDeposit.save()
            }
        }
        await newChiendich.save();
    try {

        return res.status(200).json({})
    } catch (error) {return res.status(500).json({ status: false, error })}
}

const acceptChienDich = async( req, res )=>{
    // 400 ko co role 
    // 404 ko tim thay chien dich 
    // 401 Chiến dịch đã được duyệt hoặc không cần duyệt
    // 402 Bạn không thể duyệt chiến dịch ngoài vùng quản lý
    // 403 Bạn không có quyền duyệt chiến dịch này
    let accept = false;
    const chiendichID = req.params.id;
    const nhanvien    = req.admin;
    
    if(!nhanvien) return res.status(400).json({Error:'Bạn không có quyền sử dụng chức năng này '})    
    if(!chiendichID)return res.status(404).json({Error:'Chiến dịch không tồn tại'})

    try {
        const chiendich = await Chiendich.findById(chiendichID);
        if(!chiendich)return res.status(404).json({Error:'Chiến dịch không tồn tại'})
                    
        console.log(chiendich);
        if(chiendich.status != 'pending') return res.status(401).json({Error:'Chiến dịch đã được duyệt hoặc không cần duyệt'})
        
        
        if(req.admin.role == 'admin'){
            accept = true;
        }else if (chiendich.location.region == admin.location.region){
            accept = true;
        }else{
            return res.status(402).json({Error:'Bạn không thể duyệt chiến dịch ngoài vùng quản lý'})
        }
        
        if(accept){
            if(chiendich.deposit >= (chiendich.target * 0.3)){
                chiendich.status    = 'inProcess';
            }else{
                chiendich.status    = 'depositWaiting';
            }
            chiendich.nhanVien  = req.admin._id ;
            await chiendich.save();
            return res.status(200).json({})
        }
        return res.status(403).json({Error:'Bạn không có quyền duyệt chiến dịch này'});
    } catch (error) {return res.status(500).json({ status: false, error })}
}
const ignoreChienDich = async( req, res )=>{
    // 400 ko co role 
    // 404 ko tim thay chien dich 
    // 401 Chiến dịch đã được duyệt hoặc không cần duyệt
    // 402 Bạn không thể duyệt chiến dịch ngoài vùng quản lý
    // 403 Bạn không có quyền duyệt chiến dịch này
    let ignore = false;
    const chiendichID = req.params.id;
    const nhanvien    = req.admin;
    if(!nhanvien) return res.status(400).json({Error:'Bạn không có quyền sử dụng chức năng này '})    
    if(!chiendichID)return res.status(404).json({Error:'Chiến dịch không tồn tại'})

    try {
        const chiendich = await Chiendich.findById(chiendichID);
        if(!chiendich)return res.status(404).json({Error:'Chiến dịch không tồn tại'})
                    
        console.log(chiendich);
        if(chiendich.status != 'pending') return res.status(401).json({Error:'Chiến dịch đã được duyệt hoặc không cần duyệt'})
        
        if(req.admin.role == 'admin'){
            ignore = true;
        }else if (chiendich.location.region == admin.location.region){
            ignore = true;
        }else{
            return res.status(402).json({Error:'Bạn không thể duyệt chiến dịch ngoài vùng quản lý'})
        }
        if(ignore){
            chiendich.status    = 'canceled';
            chiendich.nhanVien  = req.admin._id ;
            await chiendich.save();
            return res.status(200).json({})
        }
        return res.status(403).json({Error:'Bạn không có quyền duyệt chiến dịch này'});
    } catch (error) {return res.status(500).json({ status: false, error })}
}

const getChiendich = async( req, res )=>{
    // const chiendich = await Chiendich.find({}).populate('author', 'name avatar').sort({createdAt: -1});
    
    const chiendich = await Chiendich.find()
    .populate('danhmuc')
    .populate('tacGia', 'name avatar info_name role')
    .populate('nhanVien', 'name avatar')
    chiendich.map(e=>{
        e.thumbnail = process.env.BASE_URL + e.thumbnail
        return e
    })
    try {
        return res.status(200).json(chiendich);
    } catch (error) {return res.status(500).json({ status: false, error })}
}
const getChiendichbyOwner = async( req, res )=>{
    
    const filter = req.admin ? 
    { nhanVien: req.admin._id }: 
    { tacGia:  req.user._id };
    
    const chiendich = await Chiendich.find(filter)
    .populate('danhmuc')
    .populate('tacGia', '_id name avatar')
    .populate('nhanVien', '_id name avatar')   
    .sort({createdAt: -1});


    chiendich.map(e=>{
        e.thumbnail = process.env.BASE_URL + e.thumbnail
        return e
    })
    try {
        return res.status(200).json(chiendich);
    } catch (error) {return res.status(500).json({ status: false, error })}
}
const checkIsOwnerOfChiendich = async( req, res )=>{
    // 403 Bạn không có quyền truy cập chiến dịch này
    // 404 Chiến dịch không tồn tại
    // 200 Chiến dịch tồn tại và bạn có quyền truy cập

    const chiendichID = req.params.id;
    const userid = req.user._id || req.admin._id
    const type = req.admin? 'local' : 'kol'

    if(!chiendichID) return res.status(404).json({Error:'Chiến dịch không tồn tại'})
        const chiendich = await Chiendich.findById(chiendichID)
    .populate('danhmuc')
    .populate('tacGia', 'name avatar')
    .populate('nhanVien', 'name avatar')
    chiendich.thumbnail = process.env.BASE_URL + chiendich.thumbnail
    chiendich.desc = getdesc(chiendich.desc)
    
    const volunteers = await Volunteer.find({chiendich: chiendichID})
    const donations = await Quyengop.find({chiendich: chiendichID})
    // console.log(type, chiendich.tacGia, chiendich.nhanVien);
    // console.log(req.user);
    if(!chiendich) return res.status(404).json({Error:'Chiến dịch không tồn tại'})

    if(type == 'kol' && chiendich.tacGia && String(chiendich.tacGia._id) !=  String(userid) ){
        
        return res.status(403).json({Error:'Bạn không có quyền truy cập chiến dịch này'})
    }else if(type == 'local' && chiendich.nhanVien && String(chiendich.nhanVien._id) != String(userid)){
        //local usser (chien dich do nhan vien tao)
        console.log(123);
        
        return res.status(403).json({Error:'Bạn không có quyền truy cập chiến dịch này'})
    }
    
    try {
        return res.status(200).json({status: true, chiendich, volunteers ,donations});
    } catch (error) {return res.status(500).json({ status: false, error })}
}
const getChiendichSearch = async( req, res )=>{
    try {
        const q = req.query.searchname
        const keyword = removeVietnameseTones(q.trim().toLowerCase());
        const parts = keyword.split(/\s+/);
        const orderedRegex = parts.join('.*?');    
        const chiendich = await Chiendich.find({
            name_unsigned: { $regex: orderedRegex, $options: 'i' },
        })
        .select(' name name_unsigned target status startDate _id endDate current thumbnail status location nhanVien tacGia  danhmuc')
        .populate('danhmuc')
        .populate('tacGia', 'name avatar')
        .populate('nhanVien', 'name avatar')
        const data = chiendich.filter(e => {
            return ['inProcess','success'].includes(e.status)
        })
        
        return res.status(200).json(data.slice(0, 5).map((e,i) => {
            e.thumbnail = process.env.BASE_URL + e.thumbnail
            return e
        }));
    } catch (error) {return res.status(500).json({ status: false, error })}
}

const getIsPendingChiendich = async( req, res )=>{
    if(!req.admin){
        return res.status(401).json({Error:'Bạn không có quyền truy cập'})
    }
    // const chiendich = await Chiendich.find({}).populate('author', 'name avatar').sort({createdAt: -1});
    
    const chiendich = await Chiendich.find({status: 'pending'})
    .populate('danhmuc')
    .populate('tacGia', 'name avatar')

    chiendich.map(e=>{
        e.thumbnail = process.env.BASE_URL + e.thumbnail
        if(!req.query.region){
            return e
        }else{
            return (e.location.region == req.query.region || e.location.region==req.admin.location.region) ?  e : null ;
        }
    })
    try {
        return res.status(200).json(chiendich);
    } catch (error) {return res.status(500).json({ status: false, error })}
}

const getIsProcessChiendich = async( req, res )=>{
    // const chiendich = await Chiendich.find({}).populate('author', 'name avatar').sort({createdAt: -1});
    const chiendich = await Chiendich.find({status: 'inProcess'})
    .populate('danhmuc')
    .populate('tacGia', 'name avatar')
    .populate('nhanVien', 'name avatar')

    chiendich.map(e=>{
        e.thumbnail = process.env.BASE_URL + e.thumbnail
        return e
    })
    try {
        return res.status(200).json(chiendich);
    } catch (error) {return res.status(500).json({ status: false, error })}
}

const getChiendichById = async( req, res )=>{
    const chiendichID = req.params.id;
    if(!chiendichID){
        return res.status(400).json({Error:'Vui lòng nhập đủ thông tin'})
    }
    try {
    
        const chiendich = await Chiendich.findById(chiendichID)
        .populate('danhmuc')
        .populate('tacGia', 'name avatar')
        .populate('nhanVien', 'name avatar')
        chiendich.thumbnail = process.env.BASE_URL + chiendich.thumbnail
    
        chiendich.desc = getdesc(chiendich.desc)
        

        if(!chiendich){
            return res.status(400).json({Error:'Chiến dịch không tồn tại'})
        }
        
        // if(chiendich.status == 'pending' && !req.admin){
        //     return res.status(401).json({Error:'Chiến dịch chưa được duyệt'})
        // }
   
        return res.status(200).json(chiendich);
    } catch (error) {return res.status(500).json({ status: false, error })}
}





const addHangMucChiTieu =  async( req, res )=>{
    // 400 Thiếu thông tin input
    // 404 Ko tìm thấy chiến dịch
    // 401 Bạn không có quyền truy cập, chỉnh sửa chiến dịch này


    const id = req.params.id
    const {
        title,
        price,
        quantity,
        detail
    } = req.body


    if(!title || !price || !quantity || !detail || price < 0  || quantity < 0 || !id){
        return res.status(400).json({Error:'Vui lòng nhập thông tin đầy đủ, chính xác'})
    }
    try {

        const chiendich = await Chiendich.findById(id)
        const userdt = String(req.user._id) || String(req.admin._id)
        if(!chiendich) return res.status(404).json({Error:'Không tìm thấy chiến dịch'})

        // console.log(String(chiendich.nhanVien) != userdt && String(chiendich.tacGia) != userdt );
        
        if(String(chiendich.nhanVien) != userdt && String(chiendich.tacGia) != userdt ){
            return res.status(401).json({Error:'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này'})
        }

        const newhangmucchitieu = new HangMucChiTieu({
            title,
            chienDich:id,
            price,
            quantity,
            detail
        })
        await newhangmucchitieu.save()

        return res.status(200).json({})               
    } catch (error) {return res.status(500).json({ status: false, error })}
}
const getHangMucChiTieu =  async( req, res )=>{
    // 400 Thiếu thông tin input
    // 404 Ko tìm thấy chiến dịch
    // 401 Bạn không có quyền truy cập, chỉnh sửa chiến dịch này


    const id = req.params.id

    if(!id){
        return res.status(400).json({Error:'Vui lòng nhập thông tin đầy đủ, chính xác'})
    }
    try {
        const chiendich = await Chiendich.findById(id)
        const userdt = String(req.user._id) || String(req.admin._id)
        if(!chiendich) return res.status(404).json({Error:'Không tìm thấy chiến dịch'})

        // console.log(String(chiendich.nhanVien) != userdt && String(chiendich.tacGia) != userdt );
        
        if(String(chiendich.nhanVien) != userdt && String(chiendich.tacGia) != userdt ){
            return res.status(401).json({Error:'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này'})
        }

        const data = await HangMucChiTieu.find({chienDich:id})
        

        return res.status(200).json({data})               
    } catch (error) {return res.status(500).json({ status: false, error })}
}



// ________________QuyenGop____________________
const getQuyengopChiendichById = async( req, res )=>{
    const chiendichID = req.params.id;
    if(!chiendichID){
        return res.status(400).json({Error:'Vui lòng nhập đủ thông tin'})
    }
    const quyengop = await Quyengop.find({chiendich: chiendichID,status: 'success'})
    .populate('user', 'name info_name')
    
    // const multiplied = Array.from({ length: 25 }, () => quyengop).flat();
    
    try {
        return res.status(200).json(quyengop)
    } catch (error) {
        return res.status(500).json({ status: false, error })
    }
}

const disburseChiendich = async (req, res) => {
    const { chiendichId, phase, title: inputTitle, amount: inputAmount, note: inputNote } = req.body;
    const userId = req.user?._id || req.admin?._id;

    if (!chiendichId || ![1, 2, 3].includes(phase)) {
        return res.status(400).json({ message: "Thiếu thông tin hoặc giai đoạn không hợp lệ" });
    }

    try {
        const chiendich = await Chiendich.findById(chiendichId);
        if (!chiendich) return res.status(404).json({ message: "Không tìm thấy chiến dịch" });

        const isOwner =
            (chiendich.tacGia && String(chiendich.tacGia) === String(userId)) ||
            (chiendich.nhanVien && String(chiendich.nhanVien) === String(userId));
        if (!isOwner) return res.status(403).json({ message: "Không có quyền giải ngân" });

        if (!chiendich.disbursement) {
            chiendich.disbursement = { phase1: false, phase2: false, phase3: false, detail: [] };
        }
        if (!Array.isArray(chiendich.disbursement.detail)) {
            chiendich.disbursement.detail = [];
        }

        if (chiendich.disbursement[`phase${phase}`]) {
            return res.status(400).json({ message: `Giai đoạn ${phase} đã được giải ngân trước đó` });
        }

        let amount = inputAmount;
        let title = inputTitle;
        let note = inputNote;

        if (phase === 1) {
            // 👉 Lấy hạng mục chi tiêu
            const hangMuc = await HangMucChiTieu.find({ chienDich: chiendichId });
            if (!hangMuc.length) {
                return res.status(400).json({ message: "Không có hạng mục chi tiêu để giải ngân" });
            }

            amount = 0;
            let noteChiTiet = "";

            hangMuc.forEach(item => {
                const itemTotal = item.price * item.quantity;
                amount += itemTotal;
                noteChiTiet += `• ${item.title} | Giá: ${item.price.toLocaleString()} | SL: ${item.quantity} | Tổng: ${itemTotal.toLocaleString()}\n`;
            });

            noteChiTiet += `Tổng cộng: ${amount.toLocaleString()}`;

            title = "Giải ngân hạng mục chi tiêu";
            note = noteChiTiet;
        } else {
            // Giai đoạn 2 và 3 yêu cầu người dùng nhập đủ
            if (typeof inputTitle !== "string" || inputTitle.trim() === "") {
                return res.status(400).json({ message: "Thiếu hoặc sai title" });
            }
            if (typeof inputAmount !== "number" || isNaN(inputAmount) || inputAmount < 0) {
                return res.status(400).json({ message: "Amount không hợp lệ" });
            }
        }

        // Kiểm tra phase trước đó
        if (phase === 2 && !chiendich.disbursement.phase1) {
            return res.status(400).json({ message: "Chưa giải ngân giai đoạn 1" });
        }
        if (phase === 3 && !chiendich.disbursement.phase2) {
            return res.status(400).json({ message: "Chưa giải ngân giai đoạn 2" });
        }

        // Cập nhật
        chiendich.disbursement[`phase${phase}`] = true;
        chiendich.disbursement.detail.push({
            phase,
            title: title.trim(),
            amount,
            note: note?.trim() || "",
            date: new Date(),
        });

        await chiendich.save();

        return res.status(200).json({ message: `Giải ngân giai đoạn ${phase} thành công` });
    } catch (err) {
        console.error("❌ Lỗi khi giải ngân:", err);
        return res.status(500).json({ message: "Lỗi server khi giải ngân" });
    }
};










module.exports ={
    addChienDich,
    getChiendich,
    getIsPendingChiendich,
    getChiendichById,
    getChiendichSearch,
    getChiendichbyOwner,
    checkIsOwnerOfChiendich,

    disburseChiendich,
    
    acceptChienDich,
    ignoreChienDich,

    getQuyengopChiendichById,
    
    addHangMucChiTieu,
    getHangMucChiTieu
    
    

}
