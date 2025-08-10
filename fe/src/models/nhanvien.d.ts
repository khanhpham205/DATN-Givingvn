interface M_nhanvien {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  location: {
    provinceId: string;
    province: string;
    district: string;
    ward: string;
    detail: string;
    region: string;
    regionId: string;
  };
}
