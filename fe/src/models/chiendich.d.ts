interface M_chiendich {
    _id: string;
    danhmuc: M_danhmuc;
    author?:{
        _id: string;
        name: string;
        avatar: string;
    } | null
    tacGia?:{
        _id: string;
        name: string;
        avatar: string;
    }| null
    nhanVien?:{
        _id: string;
        name: string;
        avatar: string;
    }| null
    name: string;
    name_unsigned: string;
    desc: string;
    status: string;
    current: number;
    target: number;
    thumbnail: string;
    startDate: string;
    endDate: string;
    location:{
        provinceId:number
        province: string;
        district: string;
        ward: string;
        detail: string;
        region: string;
        regionId: number;
    }
    createdAt: string;
    updatedAt: string;
    deposit:number;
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
