/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";
import { useAuth } from "@/Authcontext";

import GooeyNav from "@/components/ui/GooeyNav";
import { useRouter } from "next/navigation";

const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";

interface Prop {
    params: Promise<{ id: string }>;
}

export default function Chiendichdetail({ params }: Prop) {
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
    ];
    const router = useRouter();
    const [openModal, setOpenModal] = useState(false);
    const { id } = use(params);
    const { user } = useAuth();
    const [tab, settab] = useState<number>(1);

    // const [desc, setdesc] = useState<string>("");
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogContent, setDialogContent] = useState<React.ReactNode>(null);
    const [volunteers, setVolunteers] = useState<M_Volunteer[]>([]);
    const [loaded, setloaded] = useState<boolean>(false);
    const [chiendich, setChiendich] = useState<M_chiendich>();
    const [owner, setowner] = useState<{
        _id: string;
        name: string;
        avatar: string;
    }>({ _id: "", name: "", avatar: "" });

    const [isFavorite, setIsFavorite] = useState(false);
    useEffect(() => {
        (async () => {
            // check ng dùng phải chủ chiến dịch ko
            if (localStorage.getItem("JWT")) {
                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/check-owner/${id}`,{
                            headers: { Authorization: `Bearer ${localStorage.getItem("JWT")}` },
                        }
                    );
                    const data = await res.json();
                    if (!data) router.push(`/chiendich/${id}`);
                } catch (err) {
                    console.error("Lỗi khi kiểm tra quyền sở hữu:", err);
                    router.push(`/chiendich/${id}`);
                }
            }


            const data = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/${id}`);
            setChiendich(data.data);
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

            // Lấy danh sách tình nguyện viên
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user/volunteer/${id}`);
            setVolunteers(res.data.slice(0, 4));
        })();
    }, [id, router]);

    const payDepositMOMO = async () => {
        const amount = (chiendich!.target*0.3 - chiendich!.deposit);
        // hiện amount cho giao diện 
        // khi tạo payment sẽ tính lại số tiền cần thanh toán
        const jwt = localStorage.getItem("JWT");
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/MOMO/deposit/${id}`,{
                method: "POST",
                headers: { Authorization: `Bearer ${jwt}`}
            }
        );
        switch (response.status) {
            case 200:
                const data = await response.json();
                window.location.href = data.url;
                break;
            case 400:
                toast.warning('400 error')
                break;
            default:
                toast.warning('default error')
                break;
        }
    };
    const payDepositVNPAY = async () => {
        const amount = (chiendich!.target*0.3 - chiendich!.deposit) || 0;

        const jwt = localStorage.getItem("JWT");
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/VNPAY/deposit/${id}`,{
                method: "POST",
                headers: {
                    Authorization: `Bearer ${jwt}`,
                },
                body: JSON.stringify({
                    
                }),
            }
        );
        switch (response.status) {
            case 200:
                const data = await response.json();
                window.location.href = data.url;
                break;
            case 400:
                toast.warning('400 error')
                break;
            default:
                toast.warning('default error')
                break;
        }
    };


    const Render = () => {
        switch (tab) {
            case 1:
                return <Blocknotereader content={chiendich?.desc} />;
            case 2:
                break;
            case 3:
                break;

            default:
                break;
        }
    };

    useEffect(() => {
        const query = new URLSearchParams(window.location.search);
        const success = query.get("success");
        if (!success) return;
        switch (success) {
            case "0":
                toast.success("Thanh toán tiền thế chân thành công");
                router.refresh();
                break;
            default:
                toast.warning("Thanh toán tiền thế chân thành công");
                break;
        }
        if (!!success && success?.length > 0) {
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
                        className=" col-span-6 border-1 border-gray-200 bg-gray-200 rounded w-full object-cover aspect-square"
                        src={chiendich.thumbnail}
                        alt="asd"
                    />
                    <div className="h-full col-span-6 flex flex-col items-start justify-between">
                        {/* thong tin chung */}
                        <div className="flex items-center justify-between w-full">
                            <h3 className="text-xl font-bold">
                                {chiendich.name}
                            </h3>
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
                                    {/* user donation bar */}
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
                    {Render()}
                    <Dialog
                        open={openDialog}
                        onClose={() => setOpenDialog(false)}
                    >
                        {dialogContent}
                    </Dialog>
                </div>
            ) : <Loading />}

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
                                    setOpenModal(false);
                                    payDepositVNPAY();
                                }}
                            >
                                Thanh toán qua VNPAY
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    setOpenModal(false);
                                    payDepositMOMO();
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
        </>
    );
}
