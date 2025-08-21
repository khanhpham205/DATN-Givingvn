const Chiendich = require("../models/M_chiendich");
const HangMucChiTieu = require("../models/M_HangMucChiTieu");
const Deposit = require("../models/M_depositPayment");
const User = require("../models/M_user");
const Quyengop = require("../models/M_quyenGop");
const M_viDoanhNghiepTransaction = require("../models/M_viDoanhNghiepTransaction");
const M_viDoanhNghiep = require("../models/M_viDoanhNghiep");



const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay() === 0 ? 7 : d.getDay(); // Chủ nhật là 7
    d.setDate(d.getDate() - (day - 1));
    d.setHours(0, 0, 0, 0);
    return d;
};
const getEndOfWeek = (date) => {
    const d = getStartOfWeek(date);
    d.setDate(d.getDate() + 6);
    d.setHours(23, 59, 59, 999);
    return d;
};
const getStartOfMonth = (date) => {
    const d = new Date(date);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
};
const getEndOfMonth = (date) => {
    const d = new Date(date);
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    d.setHours(23, 59, 59, 999);
    return d;
};
// Hàm lấy quý và năm từ một ngày
const getQuarterAndYear = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const quarter = Math.floor(d.getMonth() / 3) + 1;
    return { quarter, year };
};
const getStartOfQuarter = (date) => {
    const d = new Date(date);
    const quarter = Math.floor(d.getMonth() / 3);
    d.setMonth(quarter * 3, 1);
    d.setHours(0, 0, 0, 0);
    return d;
};
const getEndOfQuarter = (date) => {
    const d = new Date(date);
    const quarter = Math.floor(d.getMonth() / 3);
    d.setMonth(quarter * 3 + 3, 0); // ngày cuối cùng của tháng cuối quý
    d.setHours(23, 59, 59, 999);
    return d;
};

const getThongke = async (req, res) => {
    // daily(ngày), weekly(tuần), monthly(tháng), quarterly(quý), yearly(năm)
    // daily lấy 7 ngày gần nhất
    // weekly lấy 7 tuần gần nhất
    // monthly lấy 7 tháng gần nhất
    // quarterly lấy 7 quý gần nhất
    // yearly lấy 7 năm gần nhất
    const type = req.params.type || "daily";
    const typecd = req.query.typecd || "daily";
    console.log(typecd);
    

    if (req.admin) {
        return res.status(403).json({
            message: "Bạn không có quyền truy cập",
        });
    }

    const startDate = new Date();
    const endDate = new Date();

    // let data = [];

    switch (type) {
        case "daily":
            startDate.setDate(startDate.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);
            break;
        case "weekly":
            // Lấy ngày đầu tuần của tuần hiện tại
            {
                const now = new Date();
                const day = now.getDay() === 0 ? 7 : now.getDay(); // Chủ nhật là 7
                // Tuần hiện tại là tuần thứ 0, lùi về 6 tuần trước
                startDate.setDate(now.getDate() - (day - 1) - 6 * 7);
                startDate.setHours(0, 0, 0, 0);
            }
            break;
        case "monthly":
            // Lấy ngày đầu tháng của tháng hiện tại, lùi về 6 tháng trước
            {
                const now = new Date();
                startDate.setMonth(now.getMonth() - 6, 1);
                startDate.setHours(0, 0, 0, 0);
            }
            break;
        case "quarterly":
            // Lấy quý hiện tại, lùi về 6 quý trước
            {
                const now = new Date();
                const currentQuarter = Math.floor(now.getMonth() / 3);
                const startQuarter = currentQuarter - 6;
                const startMonth = (startQuarter >= 0 ? startQuarter : 0) * 3;
                const startYear =
                    now.getFullYear() + Math.floor(startQuarter / 4);
                startDate.setFullYear(startYear, startMonth, 1);
                startDate.setHours(0, 0, 0, 0);
            }
            break;
        case "yearly":
            // Lấy ngày đầu năm của năm hiện tại, lùi về 6 năm trước
            const now = new Date();
            startDate.setFullYear(now.getFullYear() - 6, 0, 1);
            startDate.setHours(0, 0, 0, 0);
            break;
        default:
            startDate.setDate(startDate.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);
            break;
    }

    const startDateCD = new Date();
    startDateCD.setHours(0, 0, 0, 0);

    switch (typecd) {
        case "daily":
            // trong ngày
            startDateCD.setDate(startDateCD.getDate());
            break;
        case "weekly":
            const day = startDateCD.getDay() === 0 ? 7 : startDateCD.getDay(); // Chủ nhật là 7
            startDateCD.setDate(startDateCD.getDate() - (day - 1) );
            break;
        case "monthly":
            startDateCD.setMonth(startDateCD.getMonth(), 1);
            break;
        case "quarterly":
            // Lấy quý hiện tại
            
            const now = new Date();
            const currentQuarter = Math.floor(now.getMonth() / 3);
            const startQuarter = currentQuarter - 6;
            const startMonth = (startQuarter >= 0 ? startQuarter : 0) * 3;
            const startYear = now.getFullYear() + Math.floor(startQuarter / 4);
            startDateCD.setFullYear(startYear, startMonth, 1);
            
            break;
        case "yearly":
            startDateCD.setFullYear(startDateCD.getFullYear(), 1, 1);
            break;
        default:
            startDate.setDate(startDate.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(23, 59, 59, 999);
            break;
    }

    const data = await Quyengop.find({
        createdAt: {
            $gte: startDate,
            $lte: endDate,
        },
    }).select("createdAt amount");
   
    const data1 = await Quyengop.aggregate([
        {
            $match: {
                createdAt: { $gte: startDateCD, $lte: endDate },
            },
        },
        {
            $lookup: {
                from: "chienDich", // tên collection MongoDB
                localField: "chiendich", // field trong Quyengop
                foreignField: "_id", // field trong ChienDich
                as: "chienDichInfo",
            },
        },
        { $unwind: "$chienDichInfo" },
        {
            $group: {
                _id: {
                    id: "$chienDichInfo._id",
                    name: "$chienDichInfo.name", // hoặc trường bạn đặt tên
                }, // group theo tên chiến dịch
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 },
            },
        },
        {
            $sort: { totalAmount: -1 },
        },
    ]);
    // console.log(data1);

    const fillterdaily = (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - index);
        // lấy tổng
        const value = data.reduce((acc, item) => {
            if (
                item.createdAt.toISOString().split("T")[0] ===
                date.toISOString().split("T")[0]
            ) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        return {
            label: date.toISOString().split("T")[0],
            value: value || 0,
        };
    };
    const fillterweekly = (_, index) => {
        // Hàm này sẽ lấy tổng số tiền donate cho từng tuần trong 7 tuần gần nhất.
        // index = 0 là tuần hiện tại, index = 1 là tuần trước, v.v.
        const now = new Date();
        const weekStart = getStartOfWeek(
            new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() - index * 7
            )
        );
        const weekEnd = getEndOfWeek(weekStart);

        // Lọc và tính tổng amount trong tuần đó
        const value = data.reduce((acc, item) => {
            const created = new Date(item.createdAt);
            if (created >= weekStart && created <= weekEnd) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        const formatLabel = (date) => {
            const d = new Date(date);
            const month = (d.getMonth() + 1).toString().padStart(2, "0");
            const day = d.getDate().toString().padStart(2, "0");
            return `${month}-${day}`;
        };
        const label = `${formatLabel(weekStart)} - ${formatLabel(weekEnd)}`;
        return {
            label,
            value: value || 0,
        };
    };
    const filltermonthly = (_, index) => {
        // Lấy tổng số tiền donate cho từng tháng trong 7 tháng gần nhất.
        const now = new Date();
        const monthDate = new Date(
            now.getFullYear(),
            now.getMonth() - index,
            1
        );
        const monthStart = getStartOfMonth(monthDate);
        const monthEnd = getEndOfMonth(monthDate);
        // Lọc và tính tổng amount trong tháng đó
        const value = data.reduce((acc, item) => {
            const created = new Date(item.createdAt);
            if (created >= monthStart && created <= monthEnd) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        const formatLabel = (date) => {
            const d = new Date(date);
            const month = (d.getMonth() + 1).toString().padStart(2, "0");
            const year = d.getFullYear();
            return `${month}-${year}`;
        };
        const label = formatLabel(monthStart);

        return {
            label,
            value: value || 0,
        };
    };
    const fillterquarterly = (_, index) => {
        // Lấy tổng số tiền donate cho từng quý trong 7 quý gần nhất.
        const now = new Date();
        const currentQuarter = Math.floor(now.getMonth() / 3);
        const quarterDate = new Date(now.getFullYear(), currentQuarter * 3, 1);
        quarterDate.setMonth(quarterDate.getMonth() - index * 3);

        const quarterStart = getStartOfQuarter(quarterDate);
        const quarterEnd = getEndOfQuarter(quarterDate);

        // Lọc và tính tổng amount trong quý đó
        const value = data.reduce((acc, item) => {
            const created = new Date(item.createdAt);
            if (created >= quarterStart && created <= quarterEnd) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        // Định dạng nhãn quý
        const { quarter, year } = getQuarterAndYear(quarterStart);
        const label = `Q${quarter}-${year}`;

        return {
            label,
            value: value || 0,
        };
    };
    const fillteryearly = (_, index) => {
        // Lấy năm cần thống kê (năm hiện tại trừ đi index)
        const year = endDate.getFullYear() - index;
        const yearStart = new Date(year, 0, 1, 0, 0, 0, 0);
        const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

        // Lọc và tính tổng amount trong năm đó
        const value = data.reduce((acc, item) => {
            const created = new Date(item.createdAt);

            if (created >= yearStart && created <= yearEnd) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        return {
            label: String(year),
            value: value || 0,
        };
    };

    const dataThongke = new Array(7)
    .fill(0)
    .map(
        type === "daily"
            ? fillterdaily
            : type === "weekly"
            ? fillterweekly
            : type === "monthly"
            ? filltermonthly
            : type === "quarterly"
            ? fillterquarterly
            : type === "yearly"
            ? fillteryearly
            : fillterdaily
    );

    const tongtienchiendich = await Chiendich.find().select(
        "deposit wallet current status"
    );
    const user = await User.find();
    const quyengop = await Quyengop.find().select("amount");

    const tongDoanhThu = await M_viDoanhNghiep.findOne({name:'GivingVn'})

    return res.status(200).json({
        startDate,
        endDate,
        data: dataThongke.reverse(),
        sochiendichkeugoi: tongtienchiendich.filter(
            (e) => e.status == "inProcess"
        ).length,
        sochiendichhoatdong: tongtienchiendich.filter((e) =>
            [
                "waitDisbursement1",
                "waitDisbursement2",
                "waitDisbursement3",
            ].includes(e.status)
        ).length,
        soluotquyengop: quyengop.length,
        songuoidung: user.length,
        chiendichTopDonate: data1,

        tongDoanhThu,
    });
};
const getDoanhThu = async (req, res) => {
    // daily(ngày), weekly(tuần), monthly(tháng), quarterly(quý), yearly(năm)
    // daily lấy 7 ngày gần nhất
    // weekly lấy 7 tuần gần nhất
    // monthly lấy 7 tháng gần nhất
    // quarterly lấy 7 quý gần nhất
    // yearly lấy 7 năm gần nhất
    const type = req.params.type || "daily";
    const typecd = req.query.typecd || "daily";
    console.log(typecd);
    

    if (req.admin) {
        return res.status(403).json({
            message: "Bạn không có quyền truy cập",
        });
    }

    const startDate = new Date();
    const endDate = new Date();

    // let data = [];

    switch (type) {
        case "daily":
            startDate.setDate(startDate.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);
            break;
        case "weekly":
            // Lấy ngày đầu tuần của tuần hiện tại
            {
                const now = new Date();
                const day = now.getDay() === 0 ? 7 : now.getDay(); // Chủ nhật là 7
                // Tuần hiện tại là tuần thứ 0, lùi về 6 tuần trước
                startDate.setDate(now.getDate() - (day - 1) - 6 * 7);
                startDate.setHours(0, 0, 0, 0);
            }
            break;
        case "monthly":
            // Lấy ngày đầu tháng của tháng hiện tại, lùi về 6 tháng trước
            {
                const now = new Date();
                startDate.setMonth(now.getMonth() - 6, 1);
                startDate.setHours(0, 0, 0, 0);
            }
            break;
        case "quarterly":
            // Lấy quý hiện tại, lùi về 6 quý trước
            {
                const now = new Date();
                const currentQuarter = Math.floor(now.getMonth() / 3);
                const startQuarter = currentQuarter - 6;
                const startMonth = (startQuarter >= 0 ? startQuarter : 0) * 3;
                const startYear =
                    now.getFullYear() + Math.floor(startQuarter / 4);
                startDate.setFullYear(startYear, startMonth, 1);
                startDate.setHours(0, 0, 0, 0);
            }
            break;
        case "yearly":
            // Lấy ngày đầu năm của năm hiện tại, lùi về 6 năm trước
            const now = new Date();
            startDate.setFullYear(now.getFullYear() - 6, 0, 1);
            startDate.setHours(0, 0, 0, 0);
            break;
        default:
            startDate.setDate(startDate.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);
            break;
    }

    const startDateCD = new Date();
    startDateCD.setHours(0, 0, 0, 0);

    switch (typecd) {
        case "daily":
            // trong ngày
            startDateCD.setDate(startDateCD.getDate());
            break;
        case "weekly":
            const day = startDateCD.getDay() === 0 ? 7 : startDateCD.getDay(); // Chủ nhật là 7
            startDateCD.setDate(startDateCD.getDate() - (day - 1) );
            break;
        case "monthly":
            startDateCD.setMonth(startDateCD.getMonth(), 1);
            break;
        case "quarterly":
            // Lấy quý hiện tại
            
            const now = new Date();
            const currentQuarter = Math.floor(now.getMonth() / 3);
            const startQuarter = currentQuarter - 6;
            const startMonth = (startQuarter >= 0 ? startQuarter : 0) * 3;
            const startYear = now.getFullYear() + Math.floor(startQuarter / 4);
            startDateCD.setFullYear(startYear, startMonth, 1);
            
            break;
        case "yearly":
            startDateCD.setFullYear(startDateCD.getFullYear(), 1, 1);
            break;
        default:
            startDate.setDate(startDate.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);
            endDate.setHours(23, 59, 59, 999);
            break;
    }

    const data = await Quyengop.find({
        createdAt: {
            $gte: startDate,
            $lte: endDate,
        },
    }).select("createdAt amount");
   
    const data1 = await Quyengop.aggregate([
        {
            $match: {
                createdAt: { $gte: startDateCD, $lte: endDate },
            },
        },
        {
            $lookup: {
                from: "chienDich", // tên collection MongoDB
                localField: "chiendich", // field trong Quyengop
                foreignField: "_id", // field trong ChienDich
                as: "chienDichInfo",
            },
        },
        { $unwind: "$chienDichInfo" },
        {
            $group: {
                _id: {
                    id: "$chienDichInfo._id",
                    name: "$chienDichInfo.name", // hoặc trường bạn đặt tên
                }, // group theo tên chiến dịch
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 },
            },
        },
        {
            $sort: { totalAmount: -1 },
        },
    ]);
    // console.log(data1);

    const fillterdaily = (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - index);
        // lấy tổng
        const value = data.reduce((acc, item) => {
            if (
                item.createdAt.toISOString().split("T")[0] ===
                date.toISOString().split("T")[0]
            ) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        return {
            label: date.toISOString().split("T")[0],
            value: value || 0,
        };
    };
    const fillterweekly = (_, index) => {
        // Hàm này sẽ lấy tổng số tiền donate cho từng tuần trong 7 tuần gần nhất.
        // index = 0 là tuần hiện tại, index = 1 là tuần trước, v.v.
        const now = new Date();
        const weekStart = getStartOfWeek(
            new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() - index * 7
            )
        );
        const weekEnd = getEndOfWeek(weekStart);

        // Lọc và tính tổng amount trong tuần đó
        const value = data.reduce((acc, item) => {
            const created = new Date(item.createdAt);
            if (created >= weekStart && created <= weekEnd) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        const formatLabel = (date) => {
            const d = new Date(date);
            const month = (d.getMonth() + 1).toString().padStart(2, "0");
            const day = d.getDate().toString().padStart(2, "0");
            return `${month}-${day}`;
        };
        const label = `${formatLabel(weekStart)} - ${formatLabel(weekEnd)}`;
        return {
            label,
            value: value || 0,
        };
    };
    const filltermonthly = (_, index) => {
        // Lấy tổng số tiền donate cho từng tháng trong 7 tháng gần nhất.
        const now = new Date();
        const monthDate = new Date(
            now.getFullYear(),
            now.getMonth() - index,
            1
        );
        const monthStart = getStartOfMonth(monthDate);
        const monthEnd = getEndOfMonth(monthDate);
        // Lọc và tính tổng amount trong tháng đó
        const value = data.reduce((acc, item) => {
            const created = new Date(item.createdAt);
            if (created >= monthStart && created <= monthEnd) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        const formatLabel = (date) => {
            const d = new Date(date);
            const month = (d.getMonth() + 1).toString().padStart(2, "0");
            const year = d.getFullYear();
            return `${month}-${year}`;
        };
        const label = formatLabel(monthStart);

        return {
            label,
            value: value || 0,
        };
    };
    const fillterquarterly = (_, index) => {
        // Lấy tổng số tiền donate cho từng quý trong 7 quý gần nhất.
        const now = new Date();
        const currentQuarter = Math.floor(now.getMonth() / 3);
        const quarterDate = new Date(now.getFullYear(), currentQuarter * 3, 1);
        quarterDate.setMonth(quarterDate.getMonth() - index * 3);

        const quarterStart = getStartOfQuarter(quarterDate);
        const quarterEnd = getEndOfQuarter(quarterDate);

        // Lọc và tính tổng amount trong quý đó
        const value = data.reduce((acc, item) => {
            const created = new Date(item.createdAt);
            if (created >= quarterStart && created <= quarterEnd) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        // Định dạng nhãn quý
        const { quarter, year } = getQuarterAndYear(quarterStart);
        const label = `Q${quarter}-${year}`;

        return {
            label,
            value: value || 0,
        };
    };
    const fillteryearly = (_, index) => {
        // Lấy năm cần thống kê (năm hiện tại trừ đi index)
        const year = endDate.getFullYear() - index;
        const yearStart = new Date(year, 0, 1, 0, 0, 0, 0);
        const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

        // Lọc và tính tổng amount trong năm đó
        const value = data.reduce((acc, item) => {
            const created = new Date(item.createdAt);

            if (created >= yearStart && created <= yearEnd) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        return {
            label: String(year),
            value: value || 0,
        };
    };

    const dataThongke = new Array(7)
        .fill(0)
        .map(
            type === "daily"
                ? fillterdaily
                : type === "weekly"
                ? fillterweekly
                : type === "monthly"
                ? filltermonthly
                : type === "quarterly"
                ? fillterquarterly
                : type === "yearly"
                ? fillteryearly
                : fillterdaily
        );
    // lay các nguồn tiền (từ user, từ chiến dịch, các khoản donate chưa được giải ngân|refund )
    // lấy tổng available balance và appbalance của user làm tiền user đang giữ
    // lấy tổng wallet, deposit của chiến dịch làm tiền chiến dịch đang giữ
    // lấy tổng donate chưa được giải ngân|refund làm tiền đang giữ ( tổng current của tất cả chiến dịch active)

    const tongtienUser = await User.find().select(
        "availableBalance appBalance"
    );
    const tongtienchiendich = await Chiendich.find().select(
        "deposit wallet current status"
    );
    const quyengop = await Quyengop.find().select("amount");

    const tongtienUserSum = tongtienUser.reduce(
        (acc, item) => acc + (item.availableBalance + item.appBalance || 0),
        0
    );
    const tongtienchiendichSum = tongtienchiendich.reduce(
        (acc, item) => acc + (item.deposit + item.wallet || 0),
        0
    );
    const tongtienQuyenGopSum = tongtienchiendich.reduce(
        (acc, item) => acc + (item.current || 0),
        0
    );

    // lấy 7 chiến dịch top donate
    // lấy 7 chiến dịch có tổng donate lớn nhất
    const fillterdailyCD = (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - index);
        const value = data.reduce((acc, item) => {
            if (
                item.createdAt.toISOString().split("T")[0] ===
                date.toISOString().split("T")[0]
            ) {
                return acc + item.amount;
            }
            return acc;
        }, 0);

        return {
            label: date.toISOString().split("T")[0],
            value: value || 0,
        };
    };
    return res.status(200).json({
        startDate,
        endDate,
        data: dataThongke.reverse(),
        tongtienUser: tongtienUserSum,
        tongtienChiendich: tongtienchiendichSum,
        tongtienQuyenGop: tongtienQuyenGopSum,
        sochiendichkeugoi: tongtienchiendich.filter(
            (e) => e.status == "inProcess"
        ).length,
        sochiendichhoatdong: tongtienchiendich.filter((e) =>
            [
                "waitDisbursement1",
                "waitDisbursement2",
                "waitDisbursement3",
            ].includes(e.status)
        ).length,
        soluotquyengop: quyengop.length,
        songuoidung: tongtienUser.length,
        chiendichTopDonate: data1,
    });
};

module.exports = {
    getThongke,
    getDoanhThu
};
