interface M_chiendich {
    _id: string;
    danhmuc: M_danhmuc;
    author?: {
        _id: string;
        name: string;
        avatar: string;
    } | null;
    tacGia?: {
        _id: string;
        name: string;
        info_name?: string;
        avatar: string;
        role: string;
    } | null;
    nhanVien?: {
        _id: string;
        name: string;
        avatar: string;
    } | null;
    name: string;
    name_unsigned: string;
    desc: string;
    status: string;
    current: number;
    currentMO: number;
    target: number;
    thumbnail: string;
    startDate: string;
    endDate: string;
    location: {
        provinceId: number;
        province: string;
        district: string;
        ward: string;
        detail: string;
        region: string;
        regionId: number;
    };
    createdAt: string;
    updatedAt: string;
    deposit: number;
    wallet: number;
}
interface M_Volunteer {
    _id: string;
    campaignId: string;
    userId: {
        _id: string;
        name: string;
        avatar?: string;
    };
}
interface M_Donation {
    _id: string;
    amount: number;
    transactionDate: string;
    user: {
        _id: string;
        name: string;
        info_name?: string;
    };
}
interface M_HangMucChiTieu {
    _id: string;
    title: string;
    price: number;
    quantity: number;
    total: number;
    chienDich: string;
}
interface M_YeuCauGiaiNgan {
    _id: string;
    chienDich: M_chiendich;
    user: M_user;
    STKUser: string;
    type: string;
    message: string;
    amount: number;
    status: string;
    createdAt: string;
    UsedFilePath?: string[];
    updatedAt: string;
}

interface WardOption {
    label: string;
    value: string;
}
interface DistrictOption {
    label: string;
    value: string;
    wards: WardOption[];
}
interface ProvinceOption {
    label: string;
    value: string;
    districts: DistrictOption[];
}
