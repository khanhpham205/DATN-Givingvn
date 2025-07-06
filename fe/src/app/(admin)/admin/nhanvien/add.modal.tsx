"use client";

import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";

import dotenv from "dotenv";
import { mutate } from "swr";
import axios from "axios";
dotenv.config();
const apiurl = process.env.NEXT_PUBLIC_API_URL;
console.log(apiurl);

interface Prop {
    ShowUpdateModel: boolean;
    setShowUpdateModel: (value: boolean) => void;
}

export default function Addnhanvien({
    ShowUpdateModel,
    setShowUpdateModel,
}: Prop) {
    const [locationTree, setLocationTree] = useState<ProvinceOption[]>();

    const [name, setname] = useState<string | null>("");
    const [email, setemail] = useState<string | null>("");
    const [password, setpassword] = useState<string | null>("");

    const [provinceId, setprovinceId] = useState<string | null>("");
    const [province, setprovince] = useState<string | null>("");
    const [district, setdistrict] = useState<string | null>("");
    const [ward, setward] = useState<string | null>("");
    const [detail, setdetail] = useState<string | null>("");

    const [SProvinceId, setSProvinceId] = useState<string | null>("");
    const [SDistrict, setSDistrict] = useState<string | null>("");
    const [SWard, setSWard] = useState<string | null>("");

    const handleClose = () => {
        setname(null);
        setemail(null);
        setpassword(null);
        setShowUpdateModel(false);
    };

    const handleSubmit = async () => {
        const dt = {
            name,
            email,
            password,
            provinceId,
            province,
            district,
            ward,
            detail,
        };
        const jwt = localStorage.getItem("JWT");

        const fe = await axios.post(`${apiurl}/nhanvien/add`, dt, {
            headers: {
                authorization: `Bearer ${jwt}`,
            },
        });
        if (fe.status == 200) {
            mutate(`${process.env.NEXT_PUBLIC_API_URL}/nhanvien/`);

            toast.success("Thêm nhân viên thàng công");
            handleClose();
        } else if (fe.status == 400) {
            toast.warning("Vui lòng nhập đủ thông tin");
        } else if (fe.status == 401) {
            toast.warning("Email đã tồn tại");
        } else {
            toast.warning("Thêm nhân viên thất bại");
        }
    };

    useEffect(() => {
        (async () => {
            const fe1 = await axios.get("/json/ABC.json");
            setLocationTree(fe1.data);
        })();
    }, []);

    const provinceOptions: ProvinceOption[] = locationTree ? locationTree : [];
    const SProvinceObj =
        provinceOptions.find((p: ProvinceOption) => p.value === SProvinceId) ||
        null;
    const districtOptions: DistrictOption[] = SProvinceObj
        ? SProvinceObj.districts
        : [];
    const SDistrictObj =
        districtOptions.find((d: DistrictOption) => d.value === SDistrict) ||
        null;
    const wardOptions: WardOption[] = SDistrictObj ? SDistrictObj.wards : [];
    const SWardObj =
        wardOptions.find((w: WardOption) => w.value === SWard) || null;

    return (
        <div
            className="modal show"
            style={{ display: "block", position: "initial" }}
        >
            <Modal
                show={ShowUpdateModel}
                onHide={handleClose}
                backdrop={true}
                keyboard={true}
                size="lg"
            >
                <Modal.Header closeButton>
                    <Modal.Title style={{ color: "var(--secondary)" }}>
                        Thêm nhân viên
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form
                        id="form_edit_book"
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSubmit();
                        }}
                    >
                        <div className="">
                            <label htmlFor="edit_name">Tên nhân viên</label>
                            <input
                                type="text"
                                id="edit_name"
                                name="name"
                                placeholder="Tên nhân viên"
                                onChange={(e) => setname(e.target.value)}
                                required
                            />
                        </div>
                        <div className="">
                            <label htmlFor="edit_name">Email</label>
                            <input
                                type="text"
                                id="edit_name"
                                name="name"
                                placeholder="Email"
                                onChange={(e) => setemail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="">
                            <label htmlFor="edit_name">Password</label>
                            <input
                                type="password"
                                id="edit_name"
                                name="name"
                                placeholder="Password"
                                onChange={(e) => setpassword(e.target.value)}
                                required
                            />
                        </div>

                        {/* thanh pho  */}
                        <div className="col-span-3">
                            <label htmlFor="add_province">
                                Tỉnh/Thành phố:{" "}
                            </label>
                            <Select
                                required
                                id="add_province"
                                options={provinceOptions}
                                value={SProvinceObj}
                                onChange={(option) => {
                                    if (option) {
                                        setSProvinceId(
                                            (option as ProvinceOption).value
                                        );
                                        setprovinceId(
                                            (option as ProvinceOption).value
                                        );
                                        setprovince(
                                            (option as ProvinceOption).label
                                        );
                                    } else {
                                        setSProvinceId(null);
                                        setprovinceId("");
                                        setprovince("");
                                    }
                                    setSDistrict(null);
                                    setSWard(null);
                                    setdistrict("");
                                    setward("");
                                }}
                                placeholder="Chọn tỉnh/thành phố"
                                isClearable
                                menuShouldScrollIntoView={false}
                                maxMenuHeight={210}
                            />
                        </div>

                        {/* quan huyen */}
                        <div className="col-span-3">
                            <label htmlFor="add_district">Quận/Huyện: </label>
                            <Select
                                required
                                id="add_district"
                                options={districtOptions}
                                value={SDistrictObj}
                                onChange={(option) => {
                                    setSDistrict(
                                        option
                                            ? (option as DistrictOption).value
                                            : null
                                    );
                                    setdistrict(
                                        option
                                            ? (option as DistrictOption).value
                                            : ""
                                    );
                                    setSWard(null);
                                    setward("");
                                }}
                                placeholder="Chọn quận/huyện"
                                isClearable
                                isDisabled={!SProvinceId}
                                menuShouldScrollIntoView={false}
                                maxMenuHeight={210}
                            />
                        </div>

                        {/* phuong xa */}
                        <div className="col-span-3">
                            <label htmlFor="add_ward">Phường/Xã: </label>
                            <Select
                                id="add_ward"
                                options={wardOptions}
                                value={SWardObj}
                                onChange={(option) => {
                                    setSWard(
                                        option
                                            ? (option as WardOption).value
                                            : null
                                    );
                                    setward(
                                        option
                                            ? (option as WardOption).value
                                            : ""
                                    );
                                }}
                                placeholder="Chọn phường/xã"
                                isClearable
                                isDisabled={!SDistrict}
                                menuShouldScrollIntoView={false}
                                maxMenuHeight={210}
                                required
                            />
                        </div>

                        {/* địa chỉ chi tiết */}
                        <div className="col-span-3">
                            <label htmlFor="add_detail">
                                Địa chỉ chi tiết:{" "}
                            </label>
                            <input
                                type="text"
                                id="add_detail"
                                name="name"
                                placeholder="Địa chỉ chi tiết"
                                onChange={(e) => setdetail(e.target.value)}
                                required
                            />
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary">
                        <input
                            type="submit"
                            style={{ background: "none" }}
                            value="Thêm"
                            form="form_edit_book"
                        />
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}
