/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import axios from "axios";
import { use, useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@mui/material";
import Loading from "@/components/loadingPage";
import VNInput from "@/components/VNCurrencyInput";
import Blocknotereader from "@/components/blocknotereader";
import { Bookmark } from "lucide-react";
import { toast } from "react-toastify";
import { Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { useAuth } from "@/Authcontext";

import { useCreateBlockNote } from "@blocknote/react";

const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";

interface Prop {
    params: Promise<{ id: string }>;
}

type BlockProps = {
    url?: string;
    [key: string]: unknown; // các props khác nếu có
};

interface Block {
    type: string;
    props?: BlockProps;
    content?: Array<{ text: string; styles?: Record<string, unknown> }>;
};

export default function Chiendichdetail({ params }: Prop) {
    // const editor = await useCreateBlockNote();

    // const { id } =  params;  
    const { id } = use(params);
    const { user } = useAuth();



    // const [desc, setdesc] = useState<string>("");

    const [loaded, setloaded] = useState<boolean>(false);
    const [chiendich, setChiendich] = useState<M_chiendich>();
    const [amount, setAmount] = useState<number>(0);
    const [owner, setowner] = useState<{ _id: string; name: string; avatar: string; }>({ _id: "", name: "", avatar: "" });
    const [isFavorite, setIsFavorite] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogContent, setDialogContent] = useState<React.ReactNode>(null);
    const [volunteers, setVolunteers] = useState<Array<{
        _id: string;
        campaignId: string;
        userId: {
            _id: string;
            name: string;
            avatar?: string;
        };
    }>>([]);

    // const Mount = async () => {
    //     const data = await axios.get(
    //         `${process.env.NEXT_PUBLIC_API_URL}/chiendich/${id}`
    //     );
    //     console.log(data.data);


    //     setChiendich(data.data);
    //     setloaded(true);
    //     setowner(data.data.tacGia || data.data.nhanVien);
    // };

    useEffect(() => {
        // Mount();
        (async () => {
            const data = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/chiendich/${id}`
            );
            // console.log(data.data);

            setChiendich(data.data);
            setloaded(true);
            setowner(data.data.tacGia || data.data.nhanVien);
            const token = localStorage.getItem("JWT");
            if (token) {
                try {
                    const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user/favorite`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const exists = res.data.some((f: any) => f._id === data.data._id);
                    setIsFavorite(exists);
                } catch (err) {
                    console.error("Lỗi khi kiểm tra yêu thích:", err);
                }
            }
        })();
        (async () => {
            try {
                const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user/volunteer/${id}`);
                console.log("Volunteers:", res.data);
                setVolunteers(res.data.slice(0, 4));
            } catch (err) {
                console.error("Lỗi khi lấy tình nguyện viên:", err);
            }
        })();
    }, []);

    const donate = async () => {
        const jwt = localStorage.getItem("JWT");
        const fe = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL}/donation/donate/${id}`,
            {
                amount,
                content: "thanh toan",
            },
            {
                headers: {
                    authorization: `Bearer ${jwt}`,
                },
            }
        );

        window.location.href = fe.data;
    };
    // return <div className="">{chiendich?._id}</div>
    const toggleFavorite = async () => {
        const token = localStorage.getItem("JWT");
        if (!token) return toast.error("Vui lòng đăng nhập để sử dụng tính năng này");

        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/user/favorite`,
                { campaignId: id },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            setIsFavorite((prev) => !prev);
            toast.success(isFavorite ? "Đã gỡ khỏi yêu thích" : "Đã thêm vào yêu thích");
        } catch (err) {
            console.error("Lỗi toggle yêu thích:", err);
            toast.error("Thao tác không thành công");
        }
    };
    const volunteer = () => {
        const jwt = localStorage.getItem("JWT");
        if (!jwt) return toast.error("Vui lòng đăng nhập");

        if (!user) {
            toast.error("Không tìm thấy thông tin người dùng");
            return;
        }
        // Kiểm tra nếu user đã là tình nguyện viên
        const isAlreadyVolunteer = volunteers.some(
            (v) => v.userId._id === user._id
        );

        if (isAlreadyVolunteer) {
            toast.info("Bạn đã là tình nguyện viên chiến dịch này rồi");
            return;
        }


        const isKol = user.role === "kol";
        const isKycVerified = user.flag === true;

        if (isKol || isKycVerified) {
            setDialogContent(
                <>
                    <DialogTitle>Xác nhận tình nguyện</DialogTitle>
                    <DialogContent>
                        Bạn có chắc chắn muốn đăng ký làm tình nguyện viên cho chiến dịch này?
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenDialog(false)}>Hủy</Button>
                        <Button
                            onClick={async () => {
                                try {
                                    await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/user/volunteer/register`, { campaignId: id },
                                        {
                                            headers: {
                                                Authorization: `Bearer ${jwt}`,
                                            }
                                        });
                                    toast.success("Đăng ký tình nguyện viên thành công");
                                    setOpenDialog(false);
                                } catch (error) {
                                    toast.error("Đăng ký thất bại");
                                    console.error(error);
                                }
                            }}
                            variant="contained"
                        >
                            Xác nhận
                        </Button>
                    </DialogActions>
                </>
            );
        } else {
            setDialogContent(
                <>
                    <DialogTitle>Chưa xác thực KYC</DialogTitle>
                    <DialogContent>
                        Tài khoản của bạn chưa xác thực KYC. Bạn có muốn chuyển đến trang KYC để xác minh không?
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenDialog(false)}>Để sau</Button>
                        <Button
                            onClick={() => {
                                setOpenDialog(false);
                                window.location.href = "/account/KYC";
                            }}
                            variant="contained"
                        >
                            Đi đến xác minh KYC
                        </Button>
                    </DialogActions>
                </>
            );
        }

        setOpenDialog(true);
    };


    return (
        <>
            {loaded && chiendich ?
                <div className="gridsys mt-3">
                    <img
                        className=" col-span-6 border-1 border-gray-200 bg-gray-200 rounded w-full object-cover aspect-square"
                        src={chiendich.thumbnail}
                        alt="asd"
                    />
                    <div className="h-full col-span-6 flex flex-col items-start justify-between">
                        {/* thong tin chung */}
                        <div className="flex items-center justify-between w-full">
                            <h1 className="text-xl font-bold">{chiendich.name}</h1>
                            <div
                                onClick={toggleFavorite}
                                className="cursor-pointer bg-white p-1 rounded-full shadow ml-2"
                                title={isFavorite ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
                            >
                                <Bookmark
                                    size={24}
                                    color={isFavorite ? "#2563eb" : "gray"}
                                    fill={isFavorite ? "#2563eb" : "none"}
                                />
                            </div>
                        </div>

                        {/* thong tin chi tiet du an */}
                        <div className="w-full flex flex-col gap-2">
                            <div className="w-full flex flex-col p-6 gap-2 items-center rounded bg-gray-200 ">
                                {/* thong tin nha tu thien */}
                                <div className="flex w-full flex-row items-center gap-3">

                                    <Image
                                        className="rounded-full w-15 border "
                                        width={300}
                                        height={300}
                                        src={owner.avatar ? owner.avatar : "/user.png"}
                                        alt="anh"
                                    />
                                    <h5>{owner.name}</h5>
                                </div>

                                <div className=" w-full flex justify-between">
                                    <p>Mục tiêu chiến dịch: </p>
                                    <p className="text-red-400 underline-offset-1">
                                        {formatVND(chiendich.target)}
                                    </p>
                                </div>

                                {/* process bar */}
                                <div className="flex relative h-4 rounded-full overflow-hidden w-full  bg-gray-500 ">
                                    {/* user donation bar */}
                                    <div
                                        className="absolute h-full bg-gray-400 rounded-full z-0"
                                        style={{
                                            width: `${Math.round(
                                                ((amount + chiendich.current) /
                                                    chiendich.target) *
                                                100
                                            )}%`,
                                        }}
                                    ></div>
                                    {/* main bar */}
                                    <div
                                        className="h-full bg-blue-500 rounded-full z-1"
                                        style={{
                                            width: `${Math.round(
                                                (chiendich.current /
                                                    chiendich.target) *
                                                100
                                            )}%`,
                                        }}
                                    ></div>
                                    <p className="pl-1 text-xs  text-white z-1">
                                        {Math.round(
                                            (chiendich.current /
                                                chiendich.target) *
                                            100
                                        )}
                                        %
                                    </p>
                                </div>

                                <div className=" w-full flex justify-between">
                                    <p>Đã đạt được: </p>
                                    <p className="text-red-400 underline-offset-1">
                                        {formatVND(chiendich.current)}
                                    </p>
                                </div>
                            </div>

                            {/* chuc nang tu thien */}
                            <div className="w-full flex flex-row items-start gap-2">
                                <VNInput
                                    onChange={(_: string, num: number) =>
                                        setAmount(num)
                                    }
                                    value={
                                        amount
                                            ? amount.toLocaleString("vi-VN")
                                            : ""
                                    }
                                    min={10000}
                                    max={chiendich.target - chiendich.current}
                                />
                                <Button variant="contained" onClick={donate}>
                                    Ủng hộ
                                </Button>
                                <Button
                                    variant="outlined"
                                    onClick={volunteer}
                                >
                                    Tình nguyện viên CD
                                </Button>
                            </div>
                        </div>
                    </div>

                    <Blocknotereader content={chiendich.desc} />


                    {/* <div dangerouslySetInnerHTML={{ __html: a || "" }} /> */}

                    {/* <div
                        dangerouslySetInnerHTML={{ __html: desc }}
                        className="col-span-11 blocknote"
                    /> */}
                </div> : <Loading />
            }
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                {dialogContent}
            </Dialog>
            <div className="gridsys mt-3">
                <div className="col-span-12 border-b">
                    <h3 className="text-lg font-semibold text-blue-700 m-0 p-0">Danh sách tình nguyện viên chiến dịch</h3>
                </div>

                {/* {volunteers.length === 0 ? (
                    <p className="col-span-12 text-sm text-gray-500">Chưa có tình nguyện viên nào</p>
                ) : (
                    volunteers.map((v) => (
                        <div
                            key={v._id}
                            className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3"
                        >
                            <div className="border rounded-lg p-4 shadow-sm flex flex-col items-center bg-white hover:shadow-md transition">
                                <Image
                                    src={
                                        v.userId?.avatar?.startsWith('http')
                                            ? v.userId?.avatar
                                            : `http://localhost:9000${v.userId?.avatar || '/images/user.png'}`
                                    }
                                    alt='tnv'
                                    width={140}
                                    height={140}
                                    className="aspect-square rounded-full border mb-2 object-cover"
                                />
                                <p className="text-sm font-medium text-center uppercase rounded mt-1">{v.userId?.name}</p>
                            </div>
                        </div>
                    ))
                )} */}
                {volunteers.length === 0 ? (
                    <p className="col-span-12 text-sm text-gray-500">Chưa có tình nguyện viên nào</p>
                ) : (
                    volunteers.map((v) => (
                        <div
                            key={v._id}
                            className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-4"
                        >
                            <div className="border rounded-lg p-3 shadow-sm flex items-center bg-white hover:shadow-md transition gap-3">
                                <Image
                                    src={
                                        v.userId?.avatar?.startsWith('http')
                                            ? v.userId?.avatar
                                            : `http://localhost:9000${v.userId?.avatar || '/images/user.png'}`
                                    }
                                    alt='tnv'
                                    width={70}
                                    height={70}
                                    className="aspect-square rounded-full border object-cover"
                                />
                                <p className="text-sm font-medium item-start self-start uppercase rounded mt-1">{v.userId?.name}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>

        </>
    );
}
