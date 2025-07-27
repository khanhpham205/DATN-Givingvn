/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { use, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@mui/material";
import { toast } from "react-toastify";
import { Dialog } from "@mui/material";

import HangmucCT from "./hangMucChiTieu";
import GiaiNganmodal from "./giaiNgan.modal";

// import { useAuth } from "@/Authcontext";

import Loading from "@/components/loadingPage";
import DonationList from "@/components/DonateList";
import Blocknotereader from "@/components/blocknotereader";
import GooeyNav from "@/components/ui/GooeyNav";
import { useRouter } from "next/navigation";
import { useAuth } from "@/Authcontext";

const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";

interface Prop {
    params: Promise<{ id: string }>;
}

export default function Chiendichdetail({ params }: Prop) {
    const router = useRouter();
    const { user, admin } = useAuth();
    const [tab, settab] = useState<number>(1);
    const [openModal, setOpenModal] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);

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
            label: "Báo cáo chiến dịch",
            func: () => {
                settab(3);
            },
        },
        {
            label: "Hạng mục chi tiêu",
            func: () => {
                settab(4);
            },
        },
    ];
    const { id } = use(params);
    // const { user } = useAuth();

    const [openDisbursement, setOpenDisbursement] = useState<boolean>(false);

    const [dialogContent, setDialogContent] = useState<React.ReactNode>(null);
    const [volunteers, setVolunteers] = useState<M_Volunteer[]>([]);
    const [loaded, setloaded] = useState<boolean>(false);
    const [chiendich, setChiendich] = useState<M_chiendich>();
    const [owner, setowner] = useState<{
        _id: string;
        name: string;
        avatar: string;
    }>({ _id: "", name: "", avatar: "" });

    const handleDisbursePhase = async (phase: number) => {
        let amount = 0;
        let title = "";
        let note = "";
        const token = localStorage.getItem("JWT");

        if (!token) {
            toast.error("Bạn chưa đăng nhập");
            return;
        }

        if (phase === 1) {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/chiendich/hangmucchitieu/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );

                const result = await res.json();
                const items = result?.data || [];

                if (!items || items.length === 0) {
                    toast.warning("Chưa có hạng mục chi tiêu nào!");
                    return;
                }

                amount = items.reduce((sum: number, item: any) => {
                    const price = Number(item.price || 0);
                    const quantity = Number(item.quantity || 0);
                    return sum + price * quantity;
                }, 0);

                title = "Giải ngân hạng mục chi tiêu";
                note = "Mua sắm, chuẩn bị vật phẩm từ thiện";
            } catch (err) {
                console.error("❌ Lỗi lấy hạng mục chi tiêu:", err);
                toast.error("Không thể lấy dữ liệu hạng mục");
                return;
            }
        } else if (phase === 2) {
            amount = 2000000;
            title = "Giải ngân chi phí thực hiện";
            note = "Chi phí đi lại, vận chuyển, hỗ trợ nhân lực";
        } else if (phase === 3) {
            amount = 1000000;
            title = "Giải ngân chi phí phát sinh";
            note = "Chi phí ngoài dự kiến như hỏng xe, phát sinh thực địa";
        }

        // Validate trước khi gửi
        if (!title || isNaN(amount) || amount <= 0) {
            toast.error("Thiếu thông tin title hoặc amount không hợp lệ");
            return;
        }

        // ✅ Gửi request giải ngân
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/chiendich/disburse`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        chiendichId: id,
                        phase,
                        title,
                        amount,
                        note,
                    }),
                }
            );

            const result = await res.json();

            if (res.ok) {
                toast.success(`✅ Giải ngân giai đoạn ${phase} thành công!`);
                setOpenDisbursement(false); // Đóng modal nếu có
            } else {
                toast.warning(result.message || "Có lỗi xảy ra khi giải ngân");
            }
        } catch (error) {
            console.error("❌ Gửi yêu cầu giải ngân lỗi:", error);
            toast.error("Lỗi server khi gửi yêu cầu");
        }
    };

    const payDepositMOMO = async () => {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/MOMO/deposit`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    chiendichId: id,
                }),
            }
        );
        switch (response.status) {
            case 200:
                const data = await response.json();
                window.location.href = data.payUrl;
                break;
            case 400:
                toast.warning("400 error");
                break;
            default:
                toast.warning("default error");
                break;
        }
    };
    const payDepositVNPAY = async () => {
        const jwt = localStorage.getItem("JWT");
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/VNPAY/deposit`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${jwt}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    chiendichId: id,
                }),
            }
        );
        switch (response.status) {
            case 201:
                const data = await response.json();
                window.location.href = data.paymentUrl;
                break;
            default:
                toast.warning("Đã có lỗi xảy ra khi thanh toán");
                break;
        }
    };

    useEffect(() => {
        (async () => {
            // check ng dùng phải chủ chiến dịch ko
            if (!user || !admin) {
                // router.push(`/chiendich/${id}`);
            }
            if (localStorage.getItem("JWT")) {
                try {
                    const res = await fetch(
                        `${process.env.NEXT_PUBLIC_API_URL}/chiendich/checkowner/${id}`,
                        {
                            headers: {
                                Authorization: `Bearer ${localStorage.getItem(
                                    "JWT"
                                )}`,
                            },
                        }
                    );
                    console.log(res);
                    if (res.status != 200) {
                        // router.push(`/chiendich/${id}`);
                    }
                    const data = await res.json();
                    setChiendich(data.chiendich);
                    setowner(data.chiendich.tacGia || data.chiendich.nhanVien);
                    setloaded(true);
                    setVolunteers(data.volunteers || []);
                } catch (err) {
                    console.error("Lỗi khi kiểm tra quyền sở hữu:", err);
                    router.push(`/chiendich/${id}`);
                }
            }
        })();

        const query = new URLSearchParams(window.location.search);
        const success = query.get("success");
        if (!success) return;
        switch (success) {
            case "0":
                toast.success("Thanh toán tiền thế chân thành công");
                // router.refresh();
                const url = new URL(window.location.href);
                url.searchParams.delete("success");
                window.history.replaceState({}, document.title, url.toString());
                break;
            default:
                toast.warning("Thanh toán tiền thế chân không thành công");
                break;
        }
        if (!!success) {
            const url = new URL(window.location.href);
            url.searchParams.delete("success");
            window.history.replaceState({}, document.title, url.toString());
        }
    }, [id, router]);

    return (
        <>
            {loaded && chiendich ? (
                <div className="gridsys mt-3">
                    <img
                        className=" col-span-5 border-1 border-gray-200 bg-gray-200 rounded w-full object-cover aspect-square"
                        src={chiendich.thumbnail}
                        alt="asd"
                    />
                    <div className="h-full col-span-7 flex flex-col items-start justify-between">
                        {/* thong tin chung */}
                        <div className="flex flex-col items-start justify-between w-full">
                            <h3 className="text-xl font-bold">
                                {chiendich.name}
                            </h3>
                            <div
                                className={`
                                    text-center rounded text-white p-1  w-full font-bold
                                    ${
                                        chiendich.status === "pending"
                                            ? "bg-gray-500"
                                            : chiendich.status === "canceled"
                                            ? "bg-rose-500"
                                            : chiendich.status ===
                                              "depositWaiting"
                                            ? "bg-yellow-500"
                                            : chiendich.status === "inProcess"
                                            ? "bg-blue-500"
                                            : chiendich.status ===
                                              "waitDisbursement1"
                                            ? "bg-blue-500"
                                            : chiendich.status ===
                                              "waitDisbursement2"
                                            ? "bg-blue-500"
                                            : chiendich.status ===
                                              "waitDisbursement3"
                                            ? "bg-blue-500"
                                            : chiendich.status === "success"
                                            ? "bg-green-500"
                                            : chiendich.status === "fail"
                                            ? "bg-rose-500"
                                            : ""
                                    }
                                `}
                            >
                                {chiendich.status === "pending"
                                    ? "Chờ duyệt"
                                    : chiendich.status === "canceled"
                                    ? "Đã hủy"
                                    : chiendich.status === "depositWaiting"
                                    ? "Đợi đóng tiền thế chân"
                                    : chiendich.status === "inProcess"
                                    ? "Đang diễn ra kêu gọi"
                                    : chiendich.status === "waitDisbursement1"
                                    ? "Chờ giải ngân giai đoạn 1"
                                    : chiendich.status === "waitDisbursement2"
                                    ? "Chờ giải ngân giai đoạn 2"
                                    : chiendich.status === "waitDisbursement3"
                                    ? "Chờ giải ngân giai đoạn 3"
                                    : chiendich.status === "success"
                                    ? "Thành công"
                                    : chiendich.status === "fail"
                                    ? "Kêu gọi thất bại"
                                    : ""}
                            </div>
                            <div className="w-full">
                                <div className="flex justify-between w-full">
                                    <h5>Tiền thế chân đang giữ: </h5>
                                    <h5 className="!text-red-500">
                                        {formatVND(chiendich.deposit)}
                                    </h5>
                                </div>
                                <div className="flex justify-between w-full">
                                    <h5>Số tiền đã có (wallet): </h5>
                                    <h5 className="!text-red-500">
                                        {formatVND(chiendich.wallet)}
                                    </h5>
                                </div>
                                <div className="flex justify-between w-full">
                                    <h5>Số tiền kêu gọi: </h5>
                                    <h5 className="!text-red-500">
                                        {formatVND(chiendich.target)}
                                    </h5>
                                </div>

                                <div className="flex justify-between w-full">
                                    <h5>Số tiền đã kêu gọi được: </h5>
                                    <h5 className="!text-red-500">
                                        {formatVND(chiendich.current)}
                                    </h5>
                                </div>
                            </div>
                            {[
                                "waitDisbursement1",
                                "waitDisbursement2",
                                "waitDisbursement3",
                            ].includes(chiendich.status) && (
                                <div className="flex flex-col gap-2 mt-2">
                                    <Button
                                        variant="contained"
                                        onClick={() =>
                                            setOpenDisbursement(true)
                                        }
                                    >
                                        Giải ngân
                                    </Button>
                                </div>
                            )}
                        </div>

                        {/* thong tin chi tiet du an */}
                        <div className="w-full flex flex-col gap-2">
                            {chiendich.status === "inProcess" && (
                                <div className="w-full flex flex-col p-6 gap-2 items-center rounded bg-gray-200 ">
                                    {/* thong tin nha tu thien */}
                                    <div className="flex w-full flex-row items-center gap-3">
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

                                    <div className=" w-full flex justify-between">
                                        <p>Mục tiêu chiến dịch: </p>
                                        <p className="text-red-400 underline-offset-1">
                                            {formatVND(chiendich.target)}
                                        </p>
                                    </div>

                                    {/* process bar */}
                                    <div className="flex relative h-4 rounded-full overflow-hidden w-full  bg-gray-500 ">
                                        <div
                                            className="absolute h-full bg-gray-400 rounded-full z-0"
                                            style={{
                                                width: `${Math.round(
                                                    (chiendich.current /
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
                            )}

                            <div className="">
                                {/* cac nut chuwc nanwg */}
                                {chiendich.status === "depositWaiting" && (
                                    <Button
                                        variant="outlined"
                                        className=""
                                        onClick={() => setOpenModal(true)}
                                    >
                                        Thanh toán tiền thế chân
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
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
                        <div className="fullcol" /> báo cáo
                    </div>
                    <div className={`${tab === 4 ? "" : "hidden"} fullcol`}>
                        <HangmucCT id={id} chiendichstatus={chiendich.status} />
                    </div>

                    <Dialog
                        open={openDialog}
                        onClose={() => setOpenDialog(false)}
                    >
                        {dialogContent}
                    </Dialog>
                </div>
            ) : (
                <Loading />
            )}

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
                            Chọn phương thức thanh toán
                        </h3>
                        <div className="flex flex-col gap-2">
                            <Button
                                variant="outlined"
                                onClick={async () => {
                                    payDepositVNPAY();
                                    setOpenModal(false);
                                }}
                            >
                                Thanh toán qua VNPAY
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    payDepositMOMO();
                                    setOpenModal(false);
                                }}
                            >
                                Thanh toán qua MOMO
                            </Button>
                            <Button
                                variant="text"
                                color="error"
                                onClick={() => setOpenModal(false)}
                            >
                                Hủy
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <GiaiNganmodal
                id={id}
                ShowModel={openDisbursement}
                setShowModel={setOpenDisbursement}
            />
        </>
    );
}
