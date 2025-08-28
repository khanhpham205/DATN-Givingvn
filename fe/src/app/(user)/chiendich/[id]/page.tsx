/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Dialog } from "@mui/material";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/Authcontext";
import { useRouter } from "next/navigation";

import axios from "axios";
import Image from "next/image";

import { Button } from "@mui/material";
import { Bookmark } from "lucide-react";
import { toast } from "react-toastify";

import VolunteerForm from "@/components/VolunteerForm";
import Loading from "@/components/loadingPage";
import VNInput from "@/components/VNCurrencyInput";
import DonationList from "@/components/DonateList";
import VolunteerList from "@/components/VolunteerList";
import Blocknotereader from "@/components/blocknotereader";
import GooeyNav from "@/components/ui/GooeyNav";
import CampaignInProcessSection from "@/components/CampaignInProcessSection";
import { motion } from "framer-motion";

const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";
interface Prop {
    params: Promise<{ id: string }>;
}
export default function Chiendichdetail({ params }: Prop) {
    const router = useRouter();
    const [openModal, setOpenModal] = useState(false);
    const { id } = use(params);
    const { user } = useAuth();
    const [tab, settab] = useState<number>(1);

    // State variables
    const [toggletax, settoggletax] = useState<boolean>(false);

    const [openDialog, setOpenDialog] = useState(false);
    const [dialogContent, setDialogContent] = useState<React.ReactNode>(null);
    const [volunteers, setVolunteers] = useState<M_Volunteer[]>([]);
    const [loaded, setloaded] = useState<boolean>(false);
    const [chiendich, setChiendich] = useState<M_chiendich>();
    const [amount, setAmount] = useState<number>(0);
    const [isFavorite, setIsFavorite] = useState(false);
    const [owner, setowner] = useState<{
        _id: string;
        name: string;
        avatar: string;
    }>({ _id: "", name: "", avatar: "" });

    const Mount = async () => {
        const data = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/${id}`
        );

        if (
            !!data.data.status &&
            ["pending", "depositWaiting", "canceled"].includes(data.data.status)
        ) {
            router.push("/chiendich");
            return;
        }

        setTimeout(() => {
            setChiendich(data.data);
        }, 1000); // Giả lập thời gian tải dữ liệu
        setloaded(true);
        setowner(data.data.tacGia || data.data.nhanVien);
        const token = localStorage.getItem("JWT");

        if (token) {
            try {
                const res = await axios.get(
                    `${process.env.NEXT_PUBLIC_API_URL}/user/favorite`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                const exists = res.data.some(
                    (f: any) => f._id === data.data._id
                );
                setIsFavorite(exists);
            } catch (err) {
                console.error("Lỗi khi kiểm tra yêu thích:", err);
            }
        }

        const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/user/volunteer/${id}`
        );
        setVolunteers(res.data.slice(0, 4));
    };
    const donate = async () => {
        // 401 Chiến dịch đã đủ tiền quyên góp
        // 402 Chiến dịch không hợp lệ hoặc đã kết thúc
        // 400 Thiếu amount hoặc campaignId
        // 404 Chiến dịch không tồn tại
        if (!user) {
            toast.warning("Bạn cần đăng nhập để ủng hộ.");
            return;
        } else if (!amount || amount < 10000) {
            toast.warning("Số tiền không hợp lệ");
            return;
        }

        const fe = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/MOMO/donate`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    amount: toggletax
                        ? Math.ceil(Number(amount / 0.95))
                        : amount,
                    cd: toggletax ? amount : amount * 0.95,
                    tax: toggletax
                        ? Math.ceil(Number((amount / 0.95) * 0.05))
                        : amount * 0.05,
                    campaignId: id,
                }),
            }
        );
        switch (fe.status) {
            case 200:
                const dt = await fe.json();
                window.location.href = dt.payUrl;
                break;
            case 400:
                toast.warning("Thiếu thông tin cần thiết");
                break;
            case 401:
                toast.warning("Chiến dịch đã đủ tiền quyên góp");
                break;
            case 402:
                toast.warning("Chiến dịch không hợp lệ hoặc đã kết thúc.");
                break;
            case 404:
                toast.warning("Chiến dịch không tồn tại.");
                break;
            default:
                toast.warning("Không thể tạo yêu cầu thanh toán MoMo.");
                break;
        }
    };

    const donateVNPAY = async () => {
        const jwt = localStorage.getItem("JWT");
        if (!jwt) {
            alert("Bạn cần đăng nhập để ủng hộ.");
            return;
        }

        if (!amount || amount < 10000) {
            alert("Số tiền không hợp lệ");
            return;
        }

        try {
            const res = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/VNPAY/donate`,
                {
                    amount,
                    chiendichId: id,
                    content: "Ủng hộ qua VNPAY",
                },
                {
                    headers: {
                        Authorization: `Bearer ${jwt}`,
                    },
                }
            );

            const { paymentUrl } = res.data;
            if (paymentUrl) {
                window.location.href = paymentUrl; // chuyển hướng sang VNPAY
            } else {
                alert("Không thể tạo yêu cầu thanh toán VNPAY.");
            }
        } catch (err: any) {
            console.error(
                "❌ Lỗi khi gọi API VNPAY:",
                err?.response?.data || err?.message
            );
            alert(
                "Lỗi tạo thanh toán: " +
                    (err?.response?.data?.message || "Không rõ")
            );
        }
    };
    useEffect(() => {
        Mount();
    }, []);
    useEffect(() => {
        const query = new URLSearchParams(window.location.search);
        const success = query.get("success");
        if (!success) return;
        switch (success) {
            case "0":
                toast.success("Ủng hộ thành công!");
                setAmount(0);
                Mount();
                break;
            case "3":
                toast.warning("Thông tin tài khoản không tồn tại!");
                break;
            case "17":
                toast.warning("Số tiền không đủ để giao dịch!");
                break;
            default:
                toast.warning("không thành công!");
                break;
        }
        if (!!success && success?.length > 0 && id) {
            const url = new URL(window.location.href);
            url.searchParams.delete("success");
            window.history.replaceState({}, document.title, url.toString());
        }
    }, [id, router]);

    // return <div className="">{chiendich?._id}</div>
    const toggleFavorite = async () => {
        const token = localStorage.getItem("JWT");
        if (!token)
            return toast.error("Vui lòng đăng nhập để sử dụng tính năng này");

        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/user/favorite`,
                { campaignId: id },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            setIsFavorite((prev) => !prev);
            toast.success(
                isFavorite ? "Đã gỡ khỏi yêu thích" : "Đã thêm vào yêu thích"
            );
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

        setDialogContent(
            <VolunteerForm
                campaignId={id}
                onClose={() => setOpenDialog(false)}
            />
        );
        setOpenDialog(true);
    };

    const items = [
        {
            label: "Mô tả chiến dịch",
            func: () => {
                settab(1);
            },
        },
        {
            label: "Danh sách từ thiện",
            func: () => {
                settab(2);
            },
        },
        {
            label: "Tình nguyện viên đã tham gia",
            func: () => {
                settab(3);
            },
        },
    ];
    chiendich?.status === "success" &&
        items.push({
            label: "Báo cáo chiến dịch",
            func: () => {
                settab(4);
            },
        });
    return (
        <>
            {openModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                    onClick={() => setOpenModal(false)}
                >
                    <div
                        className="bg-white rounded-lg p-6 w-[90%] max-w-md shadow-lg"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-semibold mb-4">
                            Xác nhận thanh toán
                        </h3>

                        <div className="">
                            <p className="mb-2 border-b">
                                Bạn đang ủng hộ chiến dịch{" "}
                                <span className="font-bold">
                                    {chiendich?.name}
                                </span>
                            </p>
                            <p className="mb-2 flex justify-between">
                                Số tiền ủng hộ:
                                <span className=" text-red-500 self-end">
                                    {formatVND(
                                        toggletax ? amount : amount * 0.95
                                    )}
                                </span>
                            </p>
                            <p className="mb-2 flex justify-between">
                                Phí dịch vụ (5%):
                                <span className=" text-red-500 self-end">
                                    {formatVND(
                                        toggletax
                                            ? Math.ceil(
                                                  Number((amount / 0.95) * 0.05)
                                              )
                                            : amount * 0.05
                                    )}
                                </span>
                            </p>
                            <p className="mb-2 flex justify-between border-t">
                                Tổng số tiền cần thanh toán:
                                <span className="font-bold text-red-500 self-end">
                                    {formatVND(
                                        toggletax
                                            ? Math.ceil(Number(amount / 0.95))
                                            : amount
                                    )}
                                </span>
                            </p>
                            <div className="flex items-center ">
                                <button
                                    onClick={() => settoggletax(!toggletax)}
                                    className={`w-10 h-5 !rounded-full flex items-center px-1 ${
                                        toggletax
                                            ? "bg-blue-600"
                                            : "bg-gray-300"
                                    }`}
                                >
                                    <motion.span
                                        layout
                                        transition={{
                                            type: "spring",
                                            stiffness: 500,
                                            damping: 30,
                                        }}
                                        className="h-3 aspect-square rounded-full bg-white shadow"
                                        animate={{ x: toggletax ? 19 : 0 }}
                                    />
                                </button>
                                <span>Tôi chịu thuế nền tảng 5%</span>
                            </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    setOpenModal(false);
                                    donate();
                                }}
                            >
                                {" "}
                                Xác nhận thanh toán{" "}
                            </Button>

                            <Button
                                variant="text"
                                color="error"
                                onClick={() => setOpenModal(false)}
                            >
                                {" "}
                                Hủy{" "}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
            <div className="gridsys mt-3">
                {!chiendich ? (
                    <>
                        <div className="col-span-6 w-full aspect-square animate-pulse bg-gray-400 rounded"></div>
                        <div className="col-span-6 h-full flex flex-col items-start justify-between p-0">
                            <div className="h-10 w-full animate-pulse bg-gray-400 rounded"></div>
                            <div className="w-full gap-2 flex flex-col">
                                <div className="h-30 w-full animate-pulse bg-gray-400 rounded float-end"></div>
                                <div className="h-10 w-full animate-pulse bg-gray-400 rounded float-end"></div>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <img
                            className=" col-span-6 bg-gray-200  rounded w-full object-cover aspect-square "
                            src={chiendich.thumbnail}
                            alt="ảnh chiến dịch"
                        />

                        <div className="h-full col-span-6 gap-2 flex flex-col items-start justify-between">
                            {/* thong tin chung */}
                            <div className="flex items-center justify-between w-full ">
                                <h3 className="text-xl font-bold ">
                                    {chiendich.name}
                                </h3>

                                <div
                                    onClick={toggleFavorite}
                                    className="cursor-pointer bg-white p-1 rounded-full shadow"
                                    title={
                                        isFavorite
                                            ? "Bỏ khỏi yêu thích"
                                            : "Thêm vào yêu thích"
                                    }
                                >
                                    <Bookmark
                                        size={25}
                                        color={isFavorite ? "#2563eb" : "gray"}
                                        fill={isFavorite ? "#2563eb" : "none"}
                                    />
                                </div>
                            </div>

                            {/* thong tin chi tiet du an */}
                            <div className="w-full flex flex-col gap-2">
                                <div className="w-full flex flex-col p-6 gap-2 items-center rounded bg-gray-200 ">
                                    {/* thong tin nha tu thien */}
                                    <div className="flex w-full flex-row items-center gap-3 ">
                                        <Image
                                            className="rounded-full w-15 border "
                                            width={300}
                                            height={300}
                                            src={
                                                owner.avatar
                                                    ? owner.avatar
                                                    : "/user.png"
                                            }
                                            alt="anh"
                                        />
                                        <h5>{owner.name}</h5>
                                    </div>

                                    <div className=" w-full flex justify-between font-semibold">
                                        <p>Mục tiêu chiến dịch: </p>
                                        <p className="text-[#FF0000] underline-offset-1">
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
                                                    ((amount +
                                                        chiendich.current) /
                                                        chiendich.target) *
                                                        100
                                                )}%`,
                                            }}
                                        ></div>
                                        {/* main bar */}
                                        <div
                                            className="h-full bg-blue-500 rounded-full z-1 "
                                            style={{
                                                width: `${Math.round(
                                                    (chiendich.current /
                                                        chiendich.target) *
                                                        100
                                                )}%`,
                                            }}
                                        ></div>
                                        <p
                                            className={`
                                        pl-1 text-xs text-white z-1
                                        ${
                                            chiendich.current /
                                                chiendich.target ==
                                            1
                                                ? "absolute w-full text-center"
                                                : ""
                                        }
                                    `}
                                        >
                                            {" "}
                                            {Math.round(
                                                (chiendich.current /
                                                    chiendich.target) *
                                                    100
                                            )}{" "}
                                            %{" "}
                                        </p>
                                    </div>

                                    <div className=" w-full flex justify-between font-semibold">
                                        <p>Đã đạt được: </p>
                                        <p className="text-[#FF0000] underline-offset-1">
                                            {formatVND(chiendich.current)}
                                        </p>
                                    </div>
                                </div>

                                {/* chuc nang tu thien */}
                                <div className="w-full flex flex-row items-start gap-2">
                                    <div className="w-full">
                                        <VNInput
                                            onChange={(
                                                _: string,
                                                num: number
                                            ) => setAmount(num)}
                                            value={
                                                amount
                                                    ? amount.toLocaleString(
                                                          "vi-VN"
                                                      )
                                                    : ""
                                            }
                                            min={10000}
                                            max={
                                                chiendich.target -
                                                    chiendich.current <
                                                50000000
                                                    ? chiendich.target -
                                                      chiendich.current
                                                    : 50000000
                                            }
                                        />
                                    </div>
                                    <div className="flex gap-2">

                                        <Button
                                            variant="contained"
                                            onClick={()=>{setOpenModal(true)}}
                                            disabled={
                                                chiendich.target -
                                                    chiendich.current <=
                                                0
                                            }
                                            className="text-sm text-nowrap"
                                        > Ủng hộ</Button>
                                        <Button
                                            variant="outlined"
                                            onClick={volunteer}
                                            className="text-sm text-nowrap"
                                        >
                                            Tình nguyện viên CD
                                        </Button>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </>
                )}

                <div className="fullcol border-b">
                    <GooeyNav
                        items={items}
                        particleCount={8}
                        particleDistances={[50, 10]}
                        particleR={100}
                        initialActiveIndex={0}
                        animationTime={600}
                        timeVariance={300}
                    />
                </div>

                <div className={`${tab === 1 ? "" : "hidden"} fullcol`}>
                    <Blocknotereader content={chiendich?.desc} />
                </div>
                <div className={`${tab === 2 ? "" : "hidden"} fullcol`}>
                    <DonationList id={id} />
                </div>
                <div className={`${tab === 3 ? "" : "hidden"} fullcol`}>
                    <VolunteerList id={id} volunteers={volunteers} />
                </div>
                <CampaignInProcessSection excludeId={id} />
                <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                    {dialogContent}
                </Dialog>
            </div>
        </>
    );
}
