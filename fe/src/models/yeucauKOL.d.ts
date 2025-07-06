interface M_yeucauKOL {
    _id: string;
    user?:{
        _id: string;
        name: string;
        info_cccdId: string;
        info_name: string;
        avatar: string;
        email: string;
        info_DateOfExpire: string;
    }| null
    nhanVien?:{
        _id: string;
        name: string;
        avatar: string;
        location:{
            provinceId:number
            province: string;
            district: string;
            ward: string;
            detail: string;
            region: string;
            regionId: number;
        }
    }| null
    status: string;
    createdAt: string;
    updatedAt: string;
}
