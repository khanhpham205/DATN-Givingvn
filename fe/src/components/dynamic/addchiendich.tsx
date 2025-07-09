/* eslint-disable @next/next/no-img-element */

"use client";

// import dotenv from "dotenv";
// dotenv.config();
const apiurl = process.env.NEXT_PUBLIC_API_URL;
// ...existing code...

import { useAuth } from "@/Authcontext";
import { Button } from "@mui/material";
import { Dock, SendHorizontal, Wallet } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";

import "@blocknote/mantine/style.css";
import "@blocknote/core/fonts/inter.css";

import Select from "react-select";
import VNInput from "@/components/VNCurrencyInput";

interface M_danhmucOptions {
    label: string;
    value: string;
}

interface descfile {
    id: string;
    file: File;
}

const getfileicon = (e: File) => {
    const word = ["doc", "docx"];
    const excel = ["xlsx", "xls"];

    const filetype = e?.name.split(".").pop();
    if (word.includes(filetype!)) {
        return "/docs.png";
    } else if (excel.includes(filetype!)) {
        return "/excel.png";
    } else if (filetype == "pdf") {
        return "/pdf.png";
    } else {
        return "/nonefile.png";
    }
};

export default function AddCampaignPage() {
    const [danhmucs, setdanhmucs] = useState<M_danhmucOptions[]>();
    const [locationTree, setLocationTree] = useState<ProvinceOption[]>();
    const [depositwarn, setdepositwarn] = useState<string>("asdkhjfgasd");
    const { user, canadd } = useAuth();

    const [availableBalancetmp, setavailableBalancetmp] = useState<number>(0);
    const [appBalancetmp, setappBalancetmp] = useState<number>(0);

    //input info stage
    const [name, setname] = useState("");
    const [amount, setamount] = useState<string>("1.000.000");
    const [img, setimg] = useState<File | null>(null);
    const [danhmuc, setdanhmuc] = useState<string>("");
    const [endDate, setendDate] = useState<string>("");

    const [current, setcurrent] = useState<string>("0");
    const [deposit, setdeposit] = useState<string>("0");

    const [fileVolunteer, setfileVolunteer] = useState<File | null>(null);
    const [fileRecipient, setfileRecipient] = useState<File | null>(null);
    const [filePlan, setfilePlan] = useState<File | null>(null);

    const [provinceId, setprovinceId] = useState<string | null>("");
    const [province, setprovince] = useState<string | null>("");
    const [district, setdistrict] = useState<string | null>("");
    const [ward, setward] = useState<string | null>("");
    const [detail, setdetail] = useState<string | null>("");

    const [SProvinceId, setSProvinceId] = useState<string | null>("");
    const [SDistrict, setSDistrict] = useState<string | null>("");
    const [SWard, setSWard] = useState<string | null>("");

    const [descfiles, setdescfiles] = useState<descfile[]>([]);

    //blocknote editor danh cho mo ta chien dich
    const editor = useCreateBlockNote({
        uploadFile: async (file) => {
            console.log("uploadFile", file);
            const url = URL.createObjectURL(file);
            // if (file.type.startsWith("image/")) {

            setdescfiles((prev) => [...prev, { id: url, file: file }]);
            return url;
        },
    });

    const bar = Math.round(
        current
            ? (parseInt(current.replace(/\./g, ""), 10) /
                  parseInt(amount.replace(/\./g, ""), 10)) *
                  100
            : 0
    );
    const bardeposit = Math.round(
        deposit
            ? (parseInt(deposit.replace(/\./g, ""), 10) /
                  (parseInt(amount.replace(/\./g, ""), 10) * 0.3)) *
                  100
            : 0
    );

    const handleSubmit = async () => {
        const formdata = new FormData();
        console.clear();
        const a: string[] = [];

        if (descfiles.length > 0) {
            editor.document
                .filter(
                    (e) =>
                        e.type == "audio" ||
                        e.type == "video" ||
                        e.type == "file" ||
                        e.type == "image"
                )
                .map((e) => {
                    const index = descfiles.findIndex(
                        (_) => _.id === e.props.url
                    );

                    if (index >= 0) {
                        console.log(index);
                        formdata.append("file", descfiles[index].file);
                        a.push(e.props.url);
                    }
                });
            formdata.append("fileID", JSON.stringify(a));
        }

        formdata.append("provinceId", provinceId!);
        formdata.append("province", province!);
        formdata.append("district", district!);
        formdata.append("ward", ward!);
        formdata.append("detail", detail!);

        formdata.append("fileVolunteer", fileVolunteer!);
        formdata.append("fileRecipient", fileRecipient!);
        formdata.append("filePlan", filePlan!);
        formdata.append("thumbnail", img!);

        formdata.append("name", name);
        formdata.append("endDate", endDate);
        formdata.append("danhmuc", danhmuc);

        formdata.append("desc", JSON.stringify(editor.document));

        formdata.append(
            "target",
            String(parseInt(amount.replace(/\./g, ""), 10))
        );

        formdata.append(
            "current",
            String(parseInt(current.replace(/\./g, ""), 10))
        );
        formdata.append(
            "deposit",
            String(parseInt(deposit.replace(/\./g, ""), 10))
        );

        const fe = await axios.post(`${apiurl}/chiendich/add`, formdata, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("JWT")}`,
            },
        });

        switch (fe.status) {
            case 200:
                toast.success("Tạo chiến dịch thành công");
                // window.location.href = "/chiendich";
                break;
            case 400:
                toast.warning("Vui lòng nhập đủ thông tin");
                break;
            case 401:
                toast.warning("Bạn không có quyền tạo chiến dịch");
                break;
            default:
                toast.warning("Tạo chiến dịch thất bại");
                break;
        }
    };

    const handleChangeImg = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setimg(file);
        }
    };
    const changefilevolunteer = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!!file) setfileVolunteer(file);
    };
    const changefilevrecipient = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!!file) setfileRecipient(file);
    };
    const changefileplan = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!!file) setfilePlan(file);
    };

    useEffect(() => {
        (async () => {
            if (!canadd) {
                window.location.href = "/chiendich";
            }

            const feDM = await axios.get(`${apiurl}/danhmuc/`);
            const options: M_danhmucOptions[] = feDM.data.map(
                (e: M_danhmuc) => ({
                    label: String(e.name),
                    value: String(e._id),
                })
            );
            setdanhmucs(options);
            const fe1 = await axios.get("/json/ABC.json");
            setLocationTree(fe1.data);
        })();
        // Mount();
    }, []);

    useEffect(() => {
        if (!user) return;

        setappBalancetmp(user.appBalance);
        setavailableBalancetmp(user.availableBalance);
        setappBalancetmp(
            () => user.appBalance - (parseInt(current.replace(/\./g, "")) || 0)
        );
        setavailableBalancetmp(
            () =>
                user.availableBalance -
                (parseInt(deposit.replace(/\./g, "")) || 0)
        );
        if (
            (parseInt(deposit.replace(/\./g, "")) || 0) >
            parseInt(amount.replace(/\./g, "")) * 0.3
        ) {
            setdeposit(
                (parseInt(amount.replace(/\./g, "")) * 0.3)
                    .toLocaleString("vi", {
                        style: "currency",
                        currency: "VND",
                    })
                    .replace("₫", "")
            );
        }
        if (
            parseInt(amount.replace(/\./g, "")) * 0.3 <=
            (parseInt(current.replace(/\./g, "")) || 0)
        ) {
            setdeposit("0");
            setdepositwarn("Bạn không cần đóng thế chân");
        } else {
            setdepositwarn("");
        }
    }, [user, current, amount, deposit]);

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
        <div className="gridsys ">
            <h4 className="fullcol mt-3 text-center">Tạo chiến dịch</h4>

            <form
                id="addform"
                className="fullcol gridsys"
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                }}
            >
                {/* img preview */}
                <div className=" self-start preimg relative col-span-3 row-span-3">
                    <label
                        className=" relative w-full h-full flex justify-center items-center"
                        htmlFor="img"
                    >
                        <img
                            className="aspect-square object-cover w-full h-full rounded-lg"
                            src={
                                img ? URL.createObjectURL(img) : "/blankimg.png"
                            }
                            alt="imgpreview"
                        />

                        <div
                            className="
                                absolute top-[50%] left-[50%] -translate-1/2 border-blue-700 h-fit w-fit px-3 py-1 rounded 
                                text-blue-700 border-1 font-bold
                                hover:bg-blue-700 hover:text-white 
                        "
                        >
                            Ảnh bìa
                        </div>
                    </label>
                    <input
                        onChange={handleChangeImg}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        id="img"
                        hidden
                        required
                    />
                </div>

                {/* name */}
                <div className="col-span-6">
                    <label htmlFor="inp_name">Tiêu đề chiến dịch: </label>
                    <input
                        className="m-0"
                        id="inp_name"
                        type="text"
                        placeholder="Tiêu đề chiến dịch"
                        required
                        value={name}
                        onChange={(e) => setname(e.target.value)}
                    />
                </div>

                {/* Thời gian kết thúc kêu gọi */}
                <div className="col-span-3">
                    <label htmlFor="add_endDate">
                        {" "}
                        Thời gian kết thúc kêu gọi:{" "}
                    </label>
                    <input
                        className="m-0"
                        type="date"
                        id="add_endDate"
                        placeholder="Thời gian kết thúc"
                        onChange={(e) => setendDate(e.target.value)}
                        required
                        min={new Date().toISOString().split("T")[0]}
                    />
                </div>

                {/* danhmuc */}
                <div className="col-span-3">
                    <label htmlFor="inp_danhmuc">Danh mục: </label>
                    <Select<M_danhmucOptions>
                        id="inp_danhmuc"
                        options={danhmucs || []}
                        value={
                            danhmucs?.find((opt) => opt.value === danhmuc) ||
                            null
                        }
                        onChange={(selected) =>
                            setdanhmuc(selected ? selected.value : "")
                        }
                        isClearable
                        required
                    />
                </div>

                {/* amount */}
                <div className="col-span-6">
                    <label htmlFor="inp_amount">Số tiền của chiến dịch: </label>
                    <VNInput
                        max={1000000000000}
                        min={1000000}
                        step={1000000}
                        value={amount}
                        onChange={setamount}
                    />
                </div>

                {/* file kế hoạch và chi tiêu */}
                <div className="col-span-3 flex flex-col">
                    <label htmlFor="file_plan">Kế hoạch và chi tiêu:</label>

                    <label
                        htmlFor="file_plan"
                        className="!flex gap-2 overflow-hidden bg-gray-200 px-3 py-1 rounded cursor-pointer"
                    >
                        <Image
                            height="25"
                            width="25"
                            src={getfileicon(filePlan!)}
                            alt=""
                        />
                        <p className="!line-clamp-1 text-start">
                            {!!filePlan ? filePlan.name : "Chưa chọn file"}
                        </p>
                    </label>

                    <input
                        type="file"
                        id="file_plan"
                        onChange={changefileplan}
                        accept=".xlsx,.xls,.doc,.docx,.pdf"
                        hidden
                        required
                    />
                </div>

                {/* file người tham gia */}
                <div className="col-span-3 flex flex-col">
                    <label htmlFor="file_volunteer">
                        Danh sách người tham gia:
                    </label>

                    <label
                        htmlFor="file_volunteer"
                        className="!flex gap-2 overflow-hidden bg-gray-200 px-3 py-1 rounded cursor-pointer"
                    >
                        <Image
                            height="25"
                            width="25"
                            alt=""
                            src={getfileicon(fileVolunteer!)}
                        />

                        <p className="!line-clamp-1 text-start">
                            {!!fileVolunteer
                                ? fileVolunteer.name
                                : "Chưa chọn file"}
                        </p>
                    </label>

                    <input
                        type="file"
                        hidden
                        required
                        id="file_volunteer"
                        onChange={changefilevolunteer}
                        accept=".xlsx,.xls,.doc,.docx,.pdf"
                    />
                </div>

                {/* file danh sách thụ hưởng */}
                <div className="col-span-3 flex flex-col">
                    <label htmlFor="file_recipient">Danh sách thụ hưởng:</label>

                    <label
                        htmlFor="file_recipient"
                        className="!flex gap-2 overflow-hidden bg-gray-200 px-3 py-1 rounded cursor-pointer"
                    >
                        <Image
                            height="25"
                            width="25"
                            src={getfileicon(fileRecipient!)}
                            alt=""
                        />
                        <p className="!line-clamp-1 text-start">
                            {!!fileRecipient
                                ? fileRecipient.name
                                : "Chưa chọn file"}
                        </p>
                    </label>

                    <input
                        type="file"
                        hidden
                        required
                        id="file_recipient"
                        onChange={changefilevrecipient}
                        accept=".xlsx,.xls,.doc,.docx,.pdf"
                    />
                </div>

                {/* preview địa chỉ */}
                <div className="col-span-12 text-bold border-b-1">
                    <h5 className="flex gap-2">
                        Địa chỉ:
                        <p className="font-thin">
                            {!!detail && detail + ", "}
                            {!!ward && ward + ", "}
                            {!!district && district + ", "}
                            {!!province && province}
                        </p>
                    </h5>
                </div>

                {/* thanh pho  */}
                <div className="col-span-3">
                    <label htmlFor="add_province">Tỉnh/Thành phố: </label>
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
                                setprovinceId((option as ProvinceOption).value);
                                setprovince((option as ProvinceOption).label);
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
                                option ? (option as DistrictOption).value : null
                            );
                            setdistrict(
                                option ? (option as DistrictOption).value : ""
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
                                option ? (option as WardOption).value : null
                            );
                            setward(option ? (option as WardOption).value : "");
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
                    <label htmlFor="add_detail">Địa chỉ chi tiết: </label>
                    <input
                        type="text"
                        id="add_detail"
                        name="name"
                        placeholder="Địa chỉ chi tiết"
                        onChange={(e) => setdetail(e.target.value)}
                        required
                    />
                </div>

                {/* mô tả giới thiệu chiến dịch */}
                <div className=" fullcol select-none ">
                    <h5>Mô tả / giới thiệu chiến dịch: </h5>
                    {/* <BlockNoteView editor={editor} /> */}
                    {editor && <BlockNoteView editor={editor} />}
                </div>

                {/* user balance */}

                {!!user &&
                    (user.appBalance > 0 || user.availableBalance > 0) && (
                        <div className="col-span-4  bg-gray-200 flex h-full items-center rounded px-3 py-1">
                            <Image
                                className="rounded-full m-2"
                                src={user.avatar}
                                alt="useravatar"
                                height={100}
                                width={100}
                            />
                            <div className="w-full ">
                                <h5>{user.name}</h5>

                                <div className="flex flex-col justify-start items-start ml-1 ">
                                    <p className=" select-text whitespace-nowrap text-green-700 flex justify-center items-center">
                                        <Wallet />{" "}
                                        {availableBalancetmp
                                            .toLocaleString("vi", {
                                                style: "currency",
                                                currency: "VND",
                                            })
                                            .replace("₫", "VND")}
                                    </p>
                                    <p className="text-gray-500 select-text flex justify-center items-center">
                                        <Dock />{" "}
                                        {appBalancetmp
                                            .toLocaleString("vi", {
                                                style: "currency",
                                                currency: "VND",
                                            })
                                            .replace("₫", "VND")}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                {/* tien the chan */}
                {!!user?.availableBalance && (
                    <div className="col-span-4 relative">
                        <label htmlFor="">Tiền thế chân: </label>

                        <VNInput
                            max={parseInt(amount.replace(/\./g, "")) * 0.3}
                            min={0}
                            step={1000000}
                            value={deposit}
                            onChange={setdeposit}
                        />

                        <div className="h-3 w-full mt-1 bg-gray-200 rounded-full flex overflow-hidden ">
                            <div
                                className="bg-blue-400 h-full rounded"
                                style={{ width: `${bardeposit}%` }}
                            ></div>
                            <p className="pl-1 text-xs h-full flex justify-center items-center">
                                {" "}
                                {bardeposit}%{" "}
                            </p>
                        </div>
                        <div className="flex justify-between">
                            <p>{deposit || 0}đ</p>
                            <p>
                                {(parseInt(amount.replace(/\./g, "")) * 0.3)
                                    .toLocaleString("vi", {
                                        style: "currency",
                                        currency: "VND",
                                    })
                                    .replace("₫", "")}
                                đ
                            </p>
                        </div>
                        <p className=" !justify-start">
                            Bạn cần chuyển thêm:{" "}
                            {(
                                parseInt(amount.replace(/\./g, "")) * 0.3 -
                                (parseInt(deposit.replace(/\./g, "")) || 0)
                            )
                                .toLocaleString("vi", {
                                    style: "currency",
                                    currency: "VND",
                                })
                                .replace("₫", "")}
                            đ
                        </p>

                        <div
                            className="
                                w-full h-full absolute top-0 left-0 bg-gray-200/90 
                                rounded
                                flex items-center justify-center
                                font-bold
                                text-lg
                            "
                            hidden={!depositwarn ? true : false}
                        >
                            {" "}
                            {depositwarn}{" "}
                        </div>
                    </div>
                )}
                {/* tien hien co cua chien dich */}
                {!!user?.appBalance && (
                    <div className="col-span-4 self-start">
                        <label htmlFor="">
                            {" "}
                            Số tiền hiện có cho chiến dịch:{" "}
                        </label>

                        <VNInput
                            max={
                                user?.appBalance >
                                parseInt(amount.replace(/\./g, ""))
                                    ? parseInt(amount.replace(/\./g, ""))
                                    : user?.appBalance
                            }
                            min={0}
                            step={1000000}
                            value={current}
                            onChange={setcurrent}
                        />
                        <div className="bg-gray-200 h-3 mt-1 rounded flex overflow-hidden">
                            {/* process */}
                            <div
                                className="bg-blue-400 h-full rounded "
                                style={{
                                    width: `${bar}%`,
                                }}
                            ></div>
                            <p className="pl-1 items-center text-xs h-full flex justify-center items-center">
                                {bar}%
                            </p>
                        </div>
                        <div className="flex justify-between">
                            <p>{current || 0}đ</p>
                            <p>{amount}đ</p>
                        </div>
                    </div>
                )}
                <Button
                    variant="contained"
                    type="submit"
                    className="col-start-11 col-span-2 row-start-8"
                    endIcon={<SendHorizontal />}
                >
                    {" "}
                    Xác nhận{" "}
                </Button>
            </form>
        </div>
    );
}
