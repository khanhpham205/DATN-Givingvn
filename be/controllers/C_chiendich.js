require('dotenv').config();
const { removeVietnameseTones } = require('../utils/string');
const mongoose = require('mongoose');
const XLSX = require('xlsx');
const nodemailer = require('nodemailer');
const { moduleRefundMOMO, moduleRefundDepositMoMo } = require('./C_thanhtoan');

const Chiendich = require('../models/M_chiendich');
const HangMucChiTieu = require('../models/M_HangMucChiTieu');
const Deposit = require('../models/M_depositPayment');
const User = require('../models/M_user');
const Volunteer = require('../models/M_volunteer');
const Quyengop = require('../models/M_quyenGop');
const YeuCauGiaNgan = require('../models/M_yeuCauGiaiNgan');
const Baocao = require('../models/M_baocao');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const getdesc = (desc) => {
    if (!desc || desc.length == 0) return [];
    const a = JSON.parse(desc).map((e) => {
        if (String(e.props.url).startsWith('filelocal')) {
            e.props.url = e.props.url.replace(
                'filelocal',
                `${process.env.BASE_URL}`,
            );
        }
        return e;
    });
    return JSON.stringify(a);
};
const getFilePath = (file) => {
    if (!file?.path) return null;
    return String(file?.path.replace('public', ''));
};
const readExcelFile = (filePath) => {
    const checker = [
        [
            'Hướng dẫn viết các hạng mục chi tiêu (Không thay đổi nội dung trong khung này)',
        ],
        ['STT: nhập số thứ tự của hạng mục của bạn (Không bắt buộc)'],
        [
            'Tên hạng mục: nhập tên hạng mục chi tiêu (bắt buộc) (Ví dụ: mua bút, mua sách)',
        ],
        ['Giá: Giá tiền cho mỗi món (chưa tính theo số lương)'],
        ['Số lượng: số lượng cần phải mua'],
        ['Ghi chú: ghi chú về hạng mục (không bắt buộc)'],
        ['STT', 'Tên hạng mục', 'Giá', 'Số lượng', 'Ghi chú'],
    ];

    try {
        const workbook = XLSX.readFile(filePath, {
            cellStyles: true,
            codepage: 65001,
        });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Chuyển sheet thành JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        const dataRows = jsonData.slice(7);

        if (jsonData.slice(0, 7).join(',') != checker.join(',')) {
            throw new Error('File sai định dạng');
        }
        if (jsonData.length <= 1) {
            throw new Error('File không có dữ liệu hợp lệ');
        }

        const mappedData = dataRows
            .map((row) => {
                if (row.length == 0) {
                    return {
                        STT: null,
                        name: '',
                        price: null,
                        quantity: null,
                        desc: '',
                    };
                }

                // Kiểm tra các trường bắt buộc
                if (!row[1] || row[2] === undefined || row[3] === undefined) {
                    throw new Error(
                        'Thiếu trường bắt buộc (Tên hạng mục, Giá hoặc Số lượng) tại hàng ' +
                            (dataRows.indexOf(row) + 8),
                    );
                }

                return {
                    STT: row[0] !== undefined ? Number(row[0]) : null, // Không bắt buộc, có thể null
                    name: row[1] || '',
                    price: Number(row[2]), // Bắt buộc, chuyển thành số
                    quantity: Number(row[3]), // Bắt buộc, chuyển thành số
                    desc: row[4] || '', // Không bắt buộc, để trống nếu không có
                };
            })
            .filter((row) => row['name']); // Loại bỏ hàng trống

        return mappedData;
    } catch (error) {
        console.log(error.message);
        throw error;
    }
};

const addChienDich = async (req, res) => {
    // 400 Thiếu ảnh bìa
    // 401 Thiếu thông tin đầu vào
    // 402 Tên chiến dịch đã tồn tại
    // 403 Số dư tài khoản không đủ
    // 200 Thanh cong

    const uploadedFiles = {
        thumbnail: getFilePath(req.files.thumbnail?.[0]),
        // fileRecipient: getFilePath(req.files.fileRecipient?.[0]),
        // filePlan: getFilePath(req.files.filePlan?.[0]),
        file: req.files.file?.map(getFilePath) || [],
    };
    if (!uploadedFiles.thumbnail) {
        return res.status(400).json({ Error: 'Vui lòng tải lên ảnh bìa' });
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

        fileID,
    } = req.body;
    const location = {
        provinceId, // mã tỉnh | thành phố dùng để lọc 3 miền
        province, // tỉnh | thành phố
        district, // quận | huyện
        ward, // phường
        detail, // số nhà, tên đường...
    };

    if (!name || !desc || !target || !danhmuc || !location || !endDate)
        return res.status(401).json({ Error: 'Vui lòng nhập đủ thông tin' });

    try {
        const check = await Chiendich.findOne({ name });
        if (check)
            return res.status(402).json({ Error: 'Tên chiến dịch đã tồn tại' });
        // console.log(req.user?._id || req.admin?._id);

        const fileIds = fileID != undefined ? JSON.parse(fileID) : [];
        let desctmp;
        if (desc.length != 0) {
            desctmp = JSON.parse(desc).map((e) => {
                if (
                    e.type == 'audio' ||
                    e.type == 'video' ||
                    e.type == 'file' ||
                    (e.type == 'image' && String(e.props.url).includes('blob'))
                ) {
                    const indexfile = fileIds.indexOf(e.props.url);
                    e.props.url = 'filelocal' + uploadedFiles.file[indexfile];
                    // console.log(e.props.url);
                }
                return e;
            });
        } else {
            desctmp = [
                {
                    type: 'text',
                    props: {
                        text: 'Chiến dịch này chưa có mô tả',
                    },
                },
            ];
        }

        const newChiendich = new Chiendich({
            _id: req.body._id,
            tacGia: req.user?._id,
            danhmuc,

            name,
            desc: JSON.stringify(desctmp),
            target,

            // wallet: wallet ,
            // deposit: deposit ,

            // file_Recipient: uploadedFiles.fileRecipient,
            // file_Plan: uploadedFiles.filePlan,
            thumbnail: uploadedFiles.thumbnail,

            location,
            endDate,
        });

        if (req.admin) {
            // add thẳng vào ko cần chờ xác nhận ( do admin | admin khu vuc tạo )
            newChiendich.status = 'inProcess';
            newChiendich.nhanVien = req.admin._id;
            newChiendich.startDate = new Date();
        }

        // if((wallet || deposit)){
        //     const userdt = await User.findById(req.user._id);
        //     if(
        //         (wallet > 0 && wallet > userdt.appBalance) ||
        //         (deposit > 0 && deposit > userdt.availableBalance)
        //     ){
        //         return res.status(403).json({Error:'Số dư tài khoản không đủ'})
        //     }
        //     if( wallet > 0 ){
        //         if(wallet > userdt.appBalance){
        //             return res.status()
        //         }
        //         userdt.appBalance -= wallet;
        //         newChiendich.wallet = wallet;
        //     }
        //     if(deposit > 0){
        //         userdt.availableBalance -= deposit;
        //         newChiendich.deposit = deposit;
        //         const newDeposit = new Deposit({
        //             user: req.user._id,
        //             chiendich: newChiendich._id,
        //             amount: deposit,
        //             isAnonymous: false,
        //             status: 'success',
        //             paymentGateway: 'local',
        //             transactionDate: new Date(),
        //         });
        //         await newDeposit.save()
        //     }
        //     await userdt.save()
        // } // ko dùng số dư local nữa
        await newChiendich.save();
        return res.status(200).json({});
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const addChienDichv2 = async (req, res) => {
    // 400 Thiếu ảnh bìa
    // 401 Thiếu thông tin đầu vào
    // 402 Tên chiến dịch đã tồn tại
    // 403 Số dư tài khoản không đủ
    // 200 Thanh cong

    const uploadedFiles = {
        thumbnail: getFilePath(req.files.thumbnail?.[0]),
        file: req.files.file?.map(getFilePath) || [],
    };
    if (!uploadedFiles.thumbnail) {
        return res.status(400).json({ Error: 'Vui lòng tải lên ảnh bìa' });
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

        fileID,
    } = req.body;
    const location = {
        provinceId, // mã tỉnh | thành phố dùng để lọc 3 miền
        province, // tỉnh | thành phố
        district, // quận | huyện
        ward, // phường
        detail, // số nhà, tên đường...
    };

    if (!name || !desc || !target || !danhmuc || !location || !endDate)
        return res.status(401).json({ Error: 'Vui lòng nhập đủ thông tin' });

    try {
        const check = await Chiendich.findOne({ name });
        if (check)
            return res.status(402).json({ Error: 'Tên chiến dịch đã tồn tại' });

        const fileIds = fileID != undefined ? JSON.parse(fileID) : [];
        let desctmp;
        if (desc.length != 0) {
            desctmp = JSON.parse(desc).map((e) => {
                if (
                    e.type == 'audio' ||
                    e.type == 'video' ||
                    e.type == 'file' ||
                    (e.type == 'image' && String(e.props.url).includes('blob'))
                ) {
                    const indexfile = fileIds.indexOf(e.props.url);
                    e.props.url = 'filelocal' + uploadedFiles.file[indexfile];
                }
                return e;
            });
        } else {
            desctmp = [
                {
                    type: 'text',
                    props: {
                        text: 'Chiến dịch này chưa có mô tả',
                    },
                },
            ];
        }

        const newChiendich = new Chiendich({
            _id: req.body._id,
            tacGia: req.user?._id,
            danhmuc,

            name,
            desc: JSON.stringify(desctmp),
            target,
            thumbnail: uploadedFiles.thumbnail,

            location,
            endDate,
        });

        if (req.admin) {
            // add thẳng vào ko cần chờ xác nhận ( do admin | admin khu vuc tạo )
            newChiendich.status = 'inProcess';
            newChiendich.nhanVien = req.admin._id;
            newChiendich.startDate = new Date();
        }

        await newChiendich.save();
        return res.status(200).json({ id: newChiendich._id });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const acceptChienDich = async (req, res) => {
    // 400 ko co role
    // 404 ko tim thay chien dich
    // 401 Chiến dịch đã được duyệt hoặc không cần duyệt
    // 402 Bạn không thể duyệt chiến dịch ngoài vùng quản lý
    // 403 Bạn không có quyền duyệt chiến dịch này
    let accept = false;
    const chiendichID = req.params.id;
    const nhanvien = req.admin;

    if (!nhanvien)
        return res
            .status(400)
            .json({ Error: 'Bạn không có quyền sử dụng chức năng này ' });
    if (!chiendichID)
        return res.status(404).json({ Error: 'Chiến dịch không tồn tại' });

    try {
        const chiendich = await Chiendich.findById(chiendichID);
        if (!chiendich)
            return res.status(404).json({ Error: 'Chiến dịch không tồn tại' });

        console.log(chiendich);
        if (chiendich.status != 'pending')
            return res.status(401).json({
                Error: 'Chiến dịch đã được duyệt hoặc không cần duyệt',
            });

        if (req.admin.role == 'admin') {
            accept = true;
        } else if (chiendich.location.region == admin.location.region) {
            accept = true;
        } else {
            return res.status(402).json({
                Error: 'Bạn không thể duyệt chiến dịch ngoài vùng quản lý',
            });
        }

        if (accept) {
            if (chiendich.deposit >= chiendich.target * 0.3) {
                chiendich.status = 'inProcess';
            } else {
                chiendich.status = 'depositWaiting';
            }
            chiendich.nhanVien = req.admin._id;
            await chiendich.save();
            return res.status(200).json({});
        }
        return res
            .status(403)
            .json({ Error: 'Bạn không có quyền duyệt chiến dịch này' });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const ignoreChienDich = async (req, res) => {
    // 400 ko co role
    // 404 ko tim thay chien dich
    // 401 Chiến dịch đã được duyệt hoặc không cần duyệt
    // 402 Bạn không thể duyệt chiến dịch ngoài vùng quản lý
    // 403 Bạn không có quyền duyệt chiến dịch này

    let ignore = false;
    const chiendichID = req.params.id;
    const nhanvien = req.admin;
    if (!nhanvien)
        return res
            .status(400)
            .json({ Error: 'Bạn không có quyền sử dụng chức năng này ' });
    if (!chiendichID)
        return res.status(404).json({ Error: 'Chiến dịch không tồn tại' });

    try {
        const chiendich = await Chiendich.findById(chiendichID);
        if (!chiendich)
            return res.status(404).json({ Error: 'Chiến dịch không tồn tại' });

        console.log(chiendich);
        if (chiendich.status != 'pending')
            return res.status(401).json({
                Error: 'Chiến dịch đã được duyệt hoặc không cần duyệt',
            });

        if (req.admin.role == 'admin') {
            ignore = true;
        } else if (chiendich.location.region == admin.location.region) {
            ignore = true;
        } else {
            return res.status(402).json({
                Error: 'Bạn không thể duyệt chiến dịch ngoài vùng quản lý',
            });
        }

        if (ignore) {
            chiendich.status = 'canceled';
            chiendich.nhanVien = req.admin._id;
            if (chiendich.deposit > 0 || chiendich.wallet > 0) {
                // vì chỉ có kol mới có thể chọn số tiền hiện có hoặc số tiền deposit nên ko cần check chiến dịch nội bộ
                const userdt = await User.findById(chiendich.tacGia);
                userdt.appBalance += chiendich.wallet;
                userdt.availableBalance += chiendich.deposit;
                await userdt.save();
            }

            await chiendich.save();
            return res.status(200).json({});
        }
        return res
            .status(403)
            .json({ Error: 'Bạn không có quyền duyệt chiến dịch này' });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const pauseChienDich = async (req, res) => {
    if (!req.admin)
        return res
            .status(400)
            .json({ Error: 'Bạn không có quyền sử dụng chức năng này' });
    const chiendichID = req.params.id;
    const message = req.body.message;
    const chiendich = await Chiendich.findById(chiendichID).populate('tacGia');
    if (chiendich.status == 'inProcess') {
        // pause chiến dịch
        chiendich.status = 'pausing';
        await chiendich.save();
        // gửi mail cho chủ chiến dịch
        transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: chiendich.tacGia.email,
            subject: 'Tạm dừng chiến dịch',
            text: `Chiến dịch ${chiendich.name} của bạn đã bị tạm dừng.\nLý do: ${message}`,
        });
        return res.status(200).json({});
    } else {
        return res.status(401).json({ Error: 'Chiến dịch không thể tạm dừng' });
    }
    try {
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const resumeChienDich = async (req, res) => {
    if (!req.admin)
        return res
            .status(400)
            .json({ Error: 'Bạn không có quyền sử dụng chức năng này' });

    const chiendichID = req.params.id;
    const chiendich = await Chiendich.findById(chiendichID).populate('tacGia');
    try {
        if (chiendich.status == 'pausing') {
            chiendich.status = 'inProcess';
            await chiendich.save();
            // resume chiến dịch
            // gửi mail cho chủ chiến dịch
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: chiendich.tacGia.email,
                subject: 'Tiếp tục diễn ra chiến dịch',
                text: `Chiến dịch ${chiendich.name} của bạn đã được tiếp tục diễn ra.`,
            });
            return res.status(200).json({});
        }
        return res.status(401).json({ Error: 'Chiến dịch đang hoạt động' });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const banChienDich = async (req, res) => {
    if (!req.admin)
        return res
            .status(400)
            .json({ Error: 'Bạn không có quyền sử dụng chức năng này' });
    const chiendichID = req.params.id;
    const message = req.body.message;
    try {
        const chiendich = await Chiendich.findById(chiendichID).populate(
            'tacGia',
        );
        if (chiendich.status == 'pausing') {
            // ban chiến dịch
            chiendich.status = 'canceled';
            await chiendich.save();

            // gửi mail cho chủ chiến dịch
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: chiendich.tacGia.email,
                subject: 'Hủy chiến dịch',
                text: `Chiến dịch ${chiendich.name} của bạn đã bị hủy.\nLý do: ${message}\n Số tiền của chiến dịch sẽ được hoàn trả.
                `,
            });
            // refund cho mọi donation của chiến dịch
            Quyengop.find({ chiendich: chiendichID }).then((quyengop) => {
                quyengop.forEach((e, i) => {
                    moduleRefundMOMO(e._id, e.amount);
                });
            });
            // refund cho khoản tiền deposit của chủ chiến dịch
            moduleRefundDepositMoMo(chiendichID, chiendich.deposit);
            return res.status(200).json({});
        }
        return res.status(401).json({ Error: 'Chiến dịch đang hoạt động' });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const getChiendich = async (req, res) => {
    // const chiendich = await Chiendich.find({}).populate('author', 'name avatar').sort({createdAt: -1});

    const chiendich = await Chiendich.find()
        .populate('danhmuc')
        .populate('tacGia', 'name avatar info_name role')
        .populate('nhanVien', 'name avatar');
    chiendich.map((e) => {
        e.thumbnail = process.env.BASE_URL + e.thumbnail;
        return e;
    });
    try {
        return res.status(200).json(chiendich);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const getChiendichbyOwner = async (req, res) => {
    const filter = req.admin
        ? { nhanVien: req.admin._id }
        : { tacGia: req.user._id };

    const chiendich = await Chiendich.find(filter)
        .populate('danhmuc')
        .populate('tacGia', '_id name avatar')
        .populate('nhanVien', '_id name avatar')
        .sort({ createdAt: -1 });

    chiendich.map((e) => {
        e.thumbnail = process.env.BASE_URL + e.thumbnail;
        return e;
    });
    try {
        return res.status(200).json(chiendich);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const checkIsOwnerOfChiendich = async (req, res) => {
    // 403 Bạn không có quyền truy cập chiến dịch này
    // 404 Chiến dịch không tồn tại
    // 200 Chiến dịch tồn tại và bạn có quyền truy cập

    const chiendichID = req.params.id;
    const userid = req.user ? req.user._id : req.admin._id;
    const type = req.admin ? 'local' : 'kol';

    if (!chiendichID)
        return res.status(404).json({ Error: 'Chiến dịch không tồn tại' });
    const chiendich = await Chiendich.findById(chiendichID)
        .populate('danhmuc')
        .populate('tacGia', 'name avatar')
        .populate('nhanVien', 'name avatar');

    chiendich.thumbnail = process.env.BASE_URL + chiendich.thumbnail;
    chiendich.desc = getdesc(chiendich.desc);

    const volunteers = await Volunteer.find({ chiendich: chiendichID });
    const donations = await Quyengop.find({ chiendich: chiendichID });
    if (!chiendich)
        return res.status(404).json({ Error: 'Chiến dịch không tồn tại' });

    if (
        type == 'kol' &&
        chiendich.tacGia &&
        String(chiendich.tacGia._id) != String(userid)
    ) {
        return res
            .status(403)
            .json({ Error: 'Bạn không có quyền truy cập chiến dịch này' });
    } else if (
        type == 'local' &&
        chiendich.nhanVien &&
        String(chiendich.nhanVien._id) != String(userid)
    ) {
        return res
            .status(403)
            .json({ Error: 'Bạn không có quyền truy cập chiến dịch này' });
    }
    try {
        return res.status(200).json({
            status: true,
            chiendich,
            volunteers,
            donations,
        });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const getChiendichSearch = async (req, res) => {
    try {
        const q = req.query.searchname;
        const keyword = removeVietnameseTones(q.trim().toLowerCase());
        const parts = keyword.split(/\s+/);
        const orderedRegex = parts.join('.*?');
        const chiendich = await Chiendich.find({
            name_unsigned: { $regex: orderedRegex, $options: 'i' },
        })
            .select(
                ' name name_unsigned target status startDate _id endDate current thumbnail status location nhanVien tacGia  danhmuc',
            )
            .populate('danhmuc')
            .populate('tacGia', 'name avatar')
            .populate('nhanVien', 'name avatar');
        const data = chiendich.filter((e) => {
            return ['inProcess', 'success'].includes(e.status);
        });

        return res.status(200).json(
            data.slice(0, 5).map((e, i) => {
                e.thumbnail = process.env.BASE_URL + e.thumbnail;
                return e;
            }),
        );
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const getChiendichActive = async (req, res) => {
    try {
        const chiendich = await Chiendich.find({
            status: {
                $in: [
                    'inProcess',
                    'waitDisbursement1',
                    'waitDisbursement2',
                    'waitDisbursement3',
                    'success',
                    'fail',
                ],
            },
        })
            .populate('danhmuc')
            .populate('tacGia', 'name avatar');

        chiendich.map((e) => {
            e.thumbnail = process.env.BASE_URL + e.thumbnail;
            return e;
        });
        return res.status(200).json(chiendich);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const getChiendichInProcess = async (req, res) => {
    try {
        const limit = Number(req.query.limit);
        const chiendich = await Chiendich.find({ status: 'inProcess' })
            .populate('danhmuc')
            .populate('tacGia', 'name avatar')
            .limit(limit || 0);

        chiendich.map((e) => {
            e.thumbnail = process.env.BASE_URL + e.thumbnail;
            return e;
        });
        return res.status(200).json(chiendich);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const getChiendichById = async (req, res) => {
    const chiendichID = req.params.id;
    if (!chiendichID) {
        return res.status(400).json({ Error: 'Vui lòng nhập đủ thông tin' });
    }
    try {
        const chiendich = await Chiendich.findById(chiendichID)
            .populate('danhmuc')
            .populate('tacGia', 'name avatar info_name role')
            .populate('nhanVien', 'name avatar');
        chiendich.thumbnail = process.env.BASE_URL + chiendich.thumbnail;

        chiendich.desc = getdesc(chiendich.desc);

        if (!chiendich) {
            return res.status(400).json({ Error: 'Chiến dịch không tồn tại' });
        }

        // if(chiendich.status == 'pending' && !req.admin){
        //     return res.status(401).json({Error:'Chiến dịch chưa được duyệt'})
        // }

        return res.status(200).json(chiendich);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

// ________________HangMucChiTieu____________________
const addHangMucChiTieu = async (req, res) => {
    // 400 Thiếu thông tin input
    // 404 Ko tìm thấy chiến dịch
    // 401 Bạn không có quyền truy cập, chỉnh sửa chiến dịch này

    const id = req.params.id;
    const { title, price, quantity, detail } = req.body;

    if (
        !title ||
        !price ||
        !quantity ||
        !detail ||
        price < 0 ||
        quantity < 0 ||
        !id
    ) {
        return res
            .status(400)
            .json({ Error: 'Vui lòng nhập thông tin đầy đủ, chính xác' });
    }
    try {
        const chiendich = await Chiendich.findById(id);
        const userdt = String(req.user._id) || String(req.admin._id);
        if (!chiendich)
            return res.status(404).json({ Error: 'Không tìm thấy chiến dịch' });

        // console.log(String(chiendich.nhanVien) != userdt && String(chiendich.tacGia) != userdt );

        if (
            String(chiendich.nhanVien) != userdt &&
            String(chiendich.tacGia) != userdt
        ) {
            return res.status(401).json({
                Error: 'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này',
            });
        }

        const newhangmucchitieu = new HangMucChiTieu({
            title,
            chienDich: id,
            price,
            quantity,
            detail,
        });
        await newhangmucchitieu.save();

        return res.status(200).json({});
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const hangMucChiTieu = async (req, res) => {
    // 400 Thiếu thông tin input
    // 404 Ko tìm thấy chiến dịch
    // 401 Bạn không có quyền truy cập, chỉnh sửa chiến dịch này
    // 402 chiến dịch đã hoàn thành giải ngân GD1 || kết thúc

    const id = req.params.id;
    const file = req.file;

    if (!file) {
        return res
            .status(400)
            .json({ Error: 'Vui lòng nhập thông tin đầy đủ, chính xác' });
    }
    try {
        const chiendich = await Chiendich.findById(id);
        const userdt = String(req.user._id) || String(req.admin._id);

        if (!chiendich)
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy chiến dịch',
            });
        if (
            String(chiendich.nhanVien) != userdt &&
            String(chiendich.tacGia) != userdt
        ) {
            return res.status(401).json({
                success: false,
                message:
                    'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này',
            });
        }

        if (
            [
                'waitDisbursement2',
                'waitDisbursement3',
                'success',
                'fail',
            ].includes(chiendich.status)
        ) {
            return res.status(402).json({
                success: false,
                message: 'Chiến dịch không thể thay đổi hạng mục chi tiêu',
            });
        }

        const data = readExcelFile(file.path);
        // xu ly file excel
        if (data.length == 0) {
            return res.status(400).json({
                success: false,
                message: 'File rỗng hoặc không hợp lệ',
            });
        }

        const chiendichbalance = chiendich.target + chiendich.deposit;
        const tmpArray = [];
        let total = 0;
        data.forEach(async (e) => {
            const newhangmucchitieu = new HangMucChiTieu({
                title: e.name,
                chienDich: id,
                price: e.price,
                quantity: e.quantity,
                detail: e.desc,
            });
            total += Number(e.price) * Number(e.quantity);
            tmpArray.push(newhangmucchitieu);
        });
        if (total > chiendichbalance) {
            return res.status(405).json({
                success: false,
                message:
                    'Tổng tiền các hạng mục vượt quá mức cho phép của chiến dịch',
            });
        }
        await HangMucChiTieu.deleteMany({ chienDich: id });
        tmpArray.map(async (e) => {
            await e.save();
        });
        return res.status(200).json({
            success: true,
            message: 'Thêm/Đổi hạng mục thành công',
        });
    } catch (error) {
        return res.status(500).json({ status: false, error: error.message });
    }
};
const getHangMucChiTieu = async (req, res) => {
    // 400 Thiếu thông tin input
    // 404 Ko tìm thấy chiến dịch
    // 401 Bạn không có quyền truy cập, chỉnh sửa chiến dịch này

    const id = req.params.id;
    const userdt = req.user ? String(req.user._id) : String(req.admin._id);

    if (!id) {
        return res
            .status(400)
            .json({ Error: 'Vui lòng nhập thông tin đầy đủ, chính xác' });
    }
    const chiendich = await Chiendich.findById(id);
    if (!chiendich)
        return res.status(404).json({ Error: 'Không tìm thấy chiến dịch' });

    try {
        // console.log(String(chiendich.nhanVien) != userdt && String(chiendich.tacGia) != userdt );
        if (String(chiendich.tacGia) == userdt || req.admin) {
            //early return
            const data = await HangMucChiTieu.find({ chienDich: id });
            return res.status(200).json({ data });
        }
        return res.status(401).json({
            Error: 'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này',
        });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

// ________________QuyenGop____________________
const getQuyengopChiendichById = async (req, res) => {
    const chiendichID = req.params.id;
    if (!chiendichID) {
        return res.status(400).json({ Error: 'Vui lòng nhập đủ thông tin' });
    }
    const quyengop = await Quyengop.find({
        chiendich: chiendichID,
        status: 'success',
    }).populate('user', 'name info_name');

    // const multiplied = Array.from({ length: 25 }, () => quyengop).flat();

    try {
        return res.status(200).json(quyengop);
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

// ________________GiaiNgan____________________
const getyeucauGiaiNgan = async (req, res) => {
    const admin = req.admin;
    if (!admin)
        return res.status(401).json({ Error: 'Bạn không có quyền truy cập' });

    try {
        const yeucau = await YeuCauGiaNgan.find()
            .populate('chienDich', 'name location')
            .populate('user', 'name');

        yeucau.map((e) => {
            if (e.UsedFilePath == []) return e;
            const data = e.UsedFilePath.map((file) =>
                String(process.env.BASE_URL + file),
            );
            e.UsedFilePath = data;
            // console.log(e.UsedFilePath);

            return e;
        });

        return res.status(200).json({ yeucau });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const getGiaiNgan = async (req, res) => {
    const chiendichId = req.params.id;
    const userdt = req.user
        ? String(req.user._id)
        : String(req.admin._id) || '';

    try {
        const chiendich = await Chiendich.findById(chiendichId);
        if (!chiendich)
            return res.status(404).json({ Error: 'Không tìm thấy chiến dịch' });
        if (
            String(chiendich.nhanVien) != userdt &&
            String(chiendich.tacGia) != userdt
        ) {
            return res.status(401).json({
                Error: 'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này',
            });
        }
        if (
            [
                'pending',
                'inProcess',
                'depositWaiting',
                'success',
                'fail',
            ].includes(chiendich.status)
        ) {
            return res
                .status(402)
                .json({ Error: 'Chiến dịch không thể giải ngân' });
        }

        const stage =
            chiendich.status == 'waitDisbursement1'
                ? 1
                : chiendich.status == 'waitDisbursement2'
                ? 2
                : chiendich.status == 'waitDisbursement3'
                ? 3
                : null;
        let amount = 0;
        if (stage == 1) {
            const hangMuc = await HangMucChiTieu.find({
                chienDich: chiendichId,
            });
            amount = hangMuc
                .map((e) => e.total)
                .reduce((acc, item) => acc + item, 0);
        }

        return res.status(200).json({
            stage,
            amount,
            current: chiendich.currentMO + chiendich.wallet,
            depositholding: chiendich.deposit,
        });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const preCreateGiaiNgan = async (req, res, next) => {
    // 400 Thiếu thông tin input
    // 404 Không tìm thấy chiến dịch
    // 401 Bạn không có quyền truy cập, chỉnh sửa chiến dịch này
    // 402 Chiến dịch không thể giải ngân
    // 403 Số tiền giải ngân không hợp lệ
    // 405 Bạn đã có yêu cầu giải ngân đang chờ xử lý, Vui lòng chờ xử lý

    const chiendichId = req.params.id;
    // const userdt = String(req.user._id) || String(req.admin._id)
    const userdt = req.user
        ? String(req.user._id)
        : String(req.admin._id) || '';

    try {
        const chiendich = await Chiendich.findById(chiendichId);

        if (!chiendich)
            return res.status(404).json({ Error: 'Không tìm thấy chiến dịch' });
        if (
            String(chiendich.nhanVien) != userdt &&
            String(chiendich.tacGia) != userdt
        ) {
            return res.status(401).json({
                Error: 'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này',
            });
        }
        req.chiendich = chiendich;
        if (
            [
                'pending',
                'inProcess',
                'success',
                'fail',
                'canceled',
                'depositWaiting',
            ].includes(chiendich.status)
        ) {
            return res
                .status(402)
                .json({ Error: 'Chiến dịch không thể giải ngân' });
        }
        const stage =
            chiendich.status == 'waitDisbursement1'
                ? 1
                : chiendich.status == 'waitDisbursement2'
                ? 2
                : chiendich.status == 'waitDisbursement3'
                ? 3
                : null;
        const giaingantype =
            chiendich.status == 'waitDisbursement1'
                ? 'hienvat'
                : chiendich.status == 'waitDisbursement2'
                ? 'thuchien'
                : chiendich.status == 'waitDisbursement3'
                ? 'phatsinh'
                : null;

        req.stage = stage;
        req.giaingantype = giaingantype;

        if (giaingantype == null || stage == null)
            return res
                .status(402)
                .json({ Error: 'Chiến dịch không thể giải ngân' });

        const checker = await YeuCauGiaNgan.findOne({
            chienDich: chiendichId,
            user: userdt,
            type: giaingantype,
            status: 'pending',
        });
        // console.log(checker);

        if (checker)
            return res.status(405).json({
                Error: 'Bạn đã có yêu cầu giải ngân đang chờ xử lý, Vui lòng chờ xử lý',
            });
        // console.log('123123',req.file);

        req.filesudung =
            chiendich.status == 'waitDisbursement2'
                ? 'hienvat'
                : chiendich.status == 'waitDisbursement3'
                ? 'thuchien'
                : null;
        // đặt tên file xác thực sử dụng số tiền cho lần giải ngân trước

        next();
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const createGiaiNgan = async (req, res) => {
    // 400 Thiếu thông tin input
    // 404 Không tìm thấy chiến dịch
    // 401 Bạn không có quyền truy cập, chỉnh sửa chiến dịch này
    // 402 Chiến dịch không thể giải ngân
    // 403 Số tiền giải ngân không hợp lệ
    // 405 Bạn đã có yêu cầu giải ngân đang chờ xử lý, Vui lòng chờ xử lý

    const { amountinput } = req.body;
    const stk = req.body.stk;
    const chiendichId = req.params.id;
    const userdt = req.user
        ? String(req.user._id)
        : String(req.admin._id) || '';
    // const userdt = String(req.user._id) || String(req.admin._id)
    // console.log( !req.body.stk || (req.stage !=1 && !req.files))
    if (!req.body.stk || (req.stage != 1 && !req.files)) {
        return res
            .status(400)
            .json({ Error: 'Vui lòng nhập thông tin đầy đủ, chính xác' });
    }
    // if(!req.body.stk) return res.status(400).json({Error:'Vui lòng nhập thông tin đầy đủ, chính xác'})

    if (
        (!!amountinput && amountinput < 0) ||
        amountinput >
            req.chiendich.current + req.chiendich.wallet + req.chiendich.deposit
    ) {
        return res
            .status(403)
            .json({ Error: 'Số tiền giải ngân không hợp lệ' });
    }

    let amount = amountinput || 0;
    let filesudung = req.files?.filesudung
        ? req.files.filesudung.map(getFilePath)
        : [];

    if (req.stage == 1) {
        const hangMuc = await HangMucChiTieu.find({ chienDich: chiendichId });
        amount = hangMuc
            .map((e) => e.total)
            .reduce((acc, item) => acc + item, 0);
        console.log(amount);
        if (amount == 0)
            return res
                .status(406)
                .json({ Error: 'Vui lòng nhập các hạng mục chi tiêu trước' });
    }

    // console.log(typeof filesudung);
    const newGiaiNgan = new YeuCauGiaNgan({
        chienDich: chiendichId,
        user: userdt,
        STKUser: stk,
        status: 'pending',
        amount: amount,
        type: req.giaingantype,
        UsedFilePath: filesudung.map(String),
    });

    await newGiaiNgan.save();
    return res.status(200).json({
        message: 'Tạo yêu cầu giải ngân thành công',
        stage: req.stage,
        amount,
    });
    try {
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

const tuchoiyeucauGiaiNgan = async (req, res) => {
    if (!req.admin)
        return res.status(401).json({ Error: 'Bạn không có quyền truy cập' });
    // 400 Thiếu thông tin input
    // 401 Bạn không có quyền truy cập
    // 402 Yêu cầu giải ngân đã được duyệt hoặc từ chối
    // 404 Không tìm thấy yêu cầu giải ngân
    const message = req.body.message;
    const { id } = req.params;
    const userdt = String(req.admin._id);
    if (!message || !id)
        return res
            .status(400)
            .json({ Error: 'Vui lòng nhập thông tin đầy đủ, chính xác' });

    try {
        const yeucau = await YeuCauGiaNgan.findById(id).populate({
            path: 'chienDich',
            populate: { path: 'tacGia' },
        });
        if (
            req.admin.role != 'admin' &&
            yeucau.chienDich.location.region != req.admin.location.region
        ) {
            return res
                .status(401)
                .json({ Error: 'Bạn không có quyền truy cập' });
        }

        if (!yeucau)
            return res
                .status(404)
                .json({ Error: 'Không tìm thấy yêu cầu giải ngân' });
        if (yeucau.status != 'pending')
            return res.status(402).json({
                Error: 'Yêu cầu giải ngân đã được duyệt hoặc từ chối',
            });

        yeucau.message = message;
        yeucau.status = 'fail';
        await yeucau.save();
        console.log(yeucau.chienDich.tacGia);

        if (yeucau.chienDich.tacGia.email) {
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: yeucau.chienDich.tacGia.email,
                subject: 'Yêu cầu giải ngân đã được từ chối',
                text: `Yêu cầu giải ngân của chiến dịch ${yeucau.chienDich.name} của bạn đã được từ chối.\nLý do: ${message} 
                `,
            });
        }
        return res
            .status(200)
            .json({ message: 'Từ chối yêu cầu giải ngân thành công' });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const duyetcheckyeucauGiaiNgan = async (req, res, next) => {
    const id = req.params.id;
    if (!req.admin)
        return res.status(401).json({ Error: 'Bạn không có quyền truy cập' });
    if (!id)
        return res
            .status(400)
            .json({ Error: 'Vui lòng nhập thông tin đầy đủ, chính xác' });
    try {
        const yeucau = await YeuCauGiaNgan.findById(id).populate({
            path: 'chienDich',
            populate: { path: 'tacGia' },
        });
        if (!yeucau)
            return res
                .status(404)
                .json({ Error: 'Không tìm thấy yêu cầu giải ngân' });
        if (yeucau.status != 'pending')
            return res.status(402).json({
                Error: 'Yêu cầu giải ngân đã được duyệt hoặc từ chối',
            });

        if (
            req.admin.role != 'admin' &&
            yeucau.chienDich.location.region != req.admin.location.region
        ) {
            return res
                .status(401)
                .json({ Error: 'Bạn không có quyền truy cập' });
        }
        req.yeucau = yeucau;
        req.body._id = yeucau.chienDich;
        next();
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};
const duyetyeucauGiaiNgan = async (req, res) => {
    // 404 Không tìm thấy yêu cầu giải ngân
    // 401 Bạn không có quyền truy cập
    // 402 Yêu cầu giải ngân đã được duyệt hoặc từ chối
    // 403 Số tiền giải ngân không hợp lệ
    // 405 Bạn đã có yêu cầu giải ngân đang chờ xử lý, Vui lòng chờ xử lý

    const file = req.file;
    const userdt = String(req.admin._id);

    if (!file)
        return res
            .status(400)
            .json({ Error: 'Vui lòng nhập thông tin đầy đủ, chính xác' });
    if (!userdt)
        return res.status(401).json({ Error: 'Bạn không có quyền truy cập' });

    const yeucau = req.yeucau;
    const stage =
        req.yeucau.type == 'hienvat'
            ? 'waitDisbursement2'
            : req.yeucau.type == 'thuchien'
            ? 'waitDisbursement3'
            : 'waitReport';
    yeucau.status = 'success';
    yeucau.nhanVien = userdt;
    yeucau.VefiryFilePath = getFilePath(file);
    yeucau.chienDich.status = stage;

    if (yeucau.amount > yeucau.chienDich.currentMO + yeucau.chienDich.deposit) {
        yeucau.status = 'fail';
        yeucau.message = 'Số tiền giải ngân không hợp lệ';
        await yeucau.save();
        if (yeucau.chienDich.tacGia.email) {
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: yeucau.chienDich.tacGia.email,
                subject: 'Yêu cầu giải ngân đã bị từ chối',
                text: `Yêu cầu giải ngân của chiến dịch ${yeucau.chienDich.name} của bạn đã bị từ chối\nLý do: số tiền không hợp lệ`,
            });
        }
        return res.status(400);
    }

    // tru tien wallet
    // neu current < 0 thi tru tien deposit, gan lai current = 0
    // ket qua ra ko có số tiền âm
    yeucau.chienDich.currentMO -= yeucau.amount;
    if (yeucau.chienDich.currentMO < 0) {
        yeucau.chienDich.deposit += yeucau.chienDich.currentMO;
        yeucau.chienDich.currentMO = 0;
    }

    await yeucau.save();
    await yeucau.chienDich.save();

    try {
        if (yeucau.chienDich.tacGia.email) {
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: yeucau.chienDich.tacGia.email,
                subject: 'Yêu cầu giải ngân đã được duyệt',
                text: `Yêu cầu giải ngân của chiến dịch ${
                    yeucau.chienDich.name
                } của bạn đã được duyệt và chuyển khoản.\nSố tiền còn lại của chiến dịch là:\n   - Wallet: ${
                    yeucau.chienDich.wallet
                }\n   - Current: ${yeucau.chienDich.current}\n   - Deposit: ${
                    yeucau.chienDich.deposit
                }\n    Total: ${
                    yeucau.chienDich.current +
                    yeucau.chienDich.wallet +
                    yeucau.chienDich.deposit
                }`,
                attachments: [
                    {
                        filename: file.filename,
                        path: file.path,
                        contentType: file.mimetype,
                    },
                ],
            });
        }
        return res
            .status(200)
            .json({ message: 'Duyệt yêu cầu giải ngân thành công' });
    } catch (error) {
        return res.status(500).json({ status: false, error });
    }
};

module.exports = {
    addChienDich,
    addChienDichv2,

    getChiendich,
    getChiendichActive,
    getChiendichById,
    getChiendichSearch,
    getChiendichbyOwner,
    getChiendichInProcess,

    checkIsOwnerOfChiendich,

    acceptChienDich,
    ignoreChienDich,
    pauseChienDich,
    resumeChienDich,
    banChienDich,

    getQuyengopChiendichById,

    addHangMucChiTieu,
    hangMucChiTieu,
    getHangMucChiTieu,

    getGiaiNgan,
    getyeucauGiaiNgan,

    preCreateGiaiNgan,
    createGiaiNgan,

    tuchoiyeucauGiaiNgan,
    duyetcheckyeucauGiaiNgan,
    duyetyeucauGiaiNgan,
};
