"use client";

import { useState, useEffect } from "react";
import { Button, TextField, MenuItem } from "@mui/material";
import axios from "axios";
import { toast } from "react-toastify";

export default function VolunteerForm({
  campaignId,
  onClose,
}: {
  campaignId: string;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    province: "",
    district: "",
    ward: "",
    detail: "",
  });

  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [wards, setWards] = useState<any[]>([]);

  // Load Tỉnh/TP
  useEffect(() => {
    axios
      .get("https://provinces.open-api.vn/api/p/")
      .then((res) => setProvinces(res.data))
      .catch((err) => console.error("Lỗi load tỉnh/thành:", err));
  }, []);

  // Load Quận/Huyện khi chọn Tỉnh/TP
  useEffect(() => {
    if (!form.province) return;
    axios
      .get(`https://provinces.open-api.vn/api/p/${form.province}?depth=2`)
      .then((res) => setDistricts(res.data.districts))
      .catch((err) => console.error("Lỗi load quận/huyện:", err));
  }, [form.province]);

  // Load Phường/Xã khi chọn Quận/Huyện
  useEffect(() => {
    if (!form.district) return;
    axios
      .get(`https://provinces.open-api.vn/api/d/${form.district}?depth=2`)
      .then((res) => setWards(res.data.wards))
      .catch((err) => console.error("Lỗi load phường/xã:", err));
  }, [form.district]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const jwt = localStorage.getItem("JWT");
    if (!jwt) {
      toast.error("Bạn cần đăng nhập để tiếp tục");
      return;
    }

    const provinceObj = provinces.find((p) => p.code == form.province);
    const districtObj = districts.find((d) => d.code == form.district);
    const wardObj = wards.find((w) => w.code == form.ward);

    const location = {
      provinceId: form.province,
      province: provinceObj?.name || "",
      district: districtObj?.name || "",
      ward: wardObj?.name || "",
      detail: form.detail,
    };

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/user/volunteer/register`,
        {
          campaignId,
          name: form.name,
          email: form.email,
          phone: form.phone,
          location,
        },
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        }
      );

      toast.success("Đăng ký tình nguyện viên thành công");
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Đăng ký thất bại");
      console.error("Lỗi gửi đăng ký:", err.response?.data || err);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-4 w-[500px]">
      <h3 className="text-lg font-semibold">Đăng ký tình nguyện viên</h3>

      <TextField
        name="name"
        label="Họ và tên"
        fullWidth
        value={form.name}
        onChange={handleChange}
      />
      <TextField
        name="email"
        label="Email"
        type="email"
        fullWidth
        value={form.email}
        onChange={handleChange}
      />
      <TextField
        name="phone"
        label="Số điện thoại"
        fullWidth
        value={form.phone}
        onChange={handleChange}
      />

      <TextField
        select
        label="Tỉnh/Thành phố"
        name="province"
        fullWidth
        value={form.province}
        onChange={handleChange}
      >
        {provinces.map((p) => (
          <MenuItem key={p.code} value={p.code}>
            {p.name}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Quận/Huyện"
        name="district"
        fullWidth
        value={form.district}
        onChange={handleChange}
        disabled={!form.province}
      >
        {districts.map((d) => (
          <MenuItem key={d.code} value={d.code}>
            {d.name}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Phường/Xã"
        name="ward"
        fullWidth
        value={form.ward}
        onChange={handleChange}
        disabled={!form.district}
      >
        {wards.map((w) => (
          <MenuItem key={w.code} value={w.code}>
            {w.name}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        name="detail"
        label="Số nhà, tên đường..."
        fullWidth
        value={form.detail}
        onChange={handleChange}
      />

      <div className="flex justify-end gap-2 mt-2">
        <Button variant="text" color="error" onClick={onClose}>
          Hủy
        </Button>
        <Button variant="contained" onClick={handleSubmit}>
          Gửi
        </Button>
      </div>
    </div>
  );
}
