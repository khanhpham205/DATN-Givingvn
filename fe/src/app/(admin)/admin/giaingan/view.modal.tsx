/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Image from "next/image";

import dotenv from "dotenv";
import { mutate } from "swr";
dotenv.config();

import DonationList from "@/components/DonateList";
import HangmucCT from "@/components/HangMucChiTieu";
import Blocknotereader from "@/components/blocknotereader";

import GooeyNav from "@/components/ui/GooeyNav";

interface Prop {
    ShowUpdateModel: boolean;
    setShowUpdateModel: (value: boolean) => void;
    yeucau: M_YeuCauGiaiNgan | undefined;
    chiendich: M_chiendich | undefined;
}
const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";

export default function ViewChiendich(props: Prop) {
    const { ShowUpdateModel, setShowUpdateModel, yeucau, chiendich } = props;
    const [ShowModelduyet, setShowModelduyet] = useState(false);
    const [ShowModeltuchoi, setShowModeltuchoi] = useState(false);
    
    const [message, setmessage] = useState<string>("");
    const [img, setimg] = useState<File | null>(null);

    const [tabyeucau, settabyeucau] = useState<number>(1);
    const [tab, settab] = useState<number>(1);


    const handleChangeImg = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!!file) setimg(file);
    };

    const handleClose = () => {
        setShowUpdateModel(false);
        setShowModeltuchoi(false);
        setShowModelduyet(false);
    };

    const handleDuyet = async () => {
        if(!img) return toast.error("Vui lòng chụp ảnh chuyển khoản");

        const formData = new FormData();
        formData.append("fileduyet", img);


        const fe = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/giaingan/duyet/${yeucau!._id}`,{
                method: "POST",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                },
                body: formData,
            }
        );

        switch (fe.status) {
            case 200:
                toast.success("Duyệt yêu cầu giải ngân thành công");
                setShowModelduyet(false);
                setShowUpdateModel(false);
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/giaingan/all`)
                break;
            case 400:
                toast.error("Thiếu thông tin input");
                break;
        
            default:
                break;
        }

    };
    const handleTochoi = async () => {
        const fe = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/giaingan/tuchoi/${yeucau!._id}`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                    'Content-Type': "application/json",
                },
                body: JSON.stringify({ message }),
            }
        );
        // 400 Thiếu thông tin input
        // 401 Bạn không có quyền truy cập
        // 402 Yêu cầu giải ngân đã được duyệt hoặc từ chối
        // 404 Không tìm thấy yêu cầu giải ngân
        switch (fe.status) {
            case 200:
                toast.success("Từ chối yêu cầu giải ngân thành công");
                setShowModeltuchoi(false);
                setShowUpdateModel(false);
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/giaingan/${yeucau!._id}`)
                break;
            case 400:
                toast.error("Thiếu thông tin input");
                break;
            case 401:
                toast.error("Bạn không có quyền truy cập");
                break;
            case 402:
                toast.error("Yêu cầu giải ngân đã được duyệt hoặc từ chối");
                break;
            case 404:
                toast.error("Không tìm thấy yêu cầu giải ngân");
                break;
            default:
                break;
        }
    };

    useEffect(() => {
        console.log(yeucau);
    }, [yeucau]);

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
            label: "Hạng mục chi tiêu",
            func: () => {
                settab(3);
            },
        },
    ];
    const itemsyeucau = [
        {
            label: "Minh chứng sử dụng tiền",
            func: () => {
                settabyeucau(1);
            },
        },
        {
            label: "Thông tin yêu cầu",
            func: () => {
                settabyeucau(2);
            },
        }
    ];

    return (
        <>
            <Modal
                show={ShowUpdateModel}
                onHide={handleClose}
                backdrop="static"
                keyboard={true}
                size="lg"
                className={` ${(ShowModeltuchoi || ShowModelduyet) ? "!z-1000" : "!z-2001"}`}
            >
                <Modal.Header closeButton>
                    <Modal.Title style={{ color: "var(--secondary)" }}>
                        Yêu cầu giải ngân
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body className="">
                    <div className=" border-gray-300 pb-2">
                        <div className="mb-1  rounded px-3">
                            <GooeyNav
                                items={itemsyeucau}
                                particleCount={8}
                                particleDistances={[50, 10]}
                                particleR={100}
                                initialActiveIndex={0}
                                animationTime={600}
                                timeVariance={300}
                            />
                        </div>

                        {
                            tabyeucau == 1 && <div className="bg-gray-300 px-2 py-1 rounded mb-2">
                                <h5>Ảnh minh chứng sử dụng số tiền đã giải ngân:</h5>
                                {
                                    yeucau?.UsedFilePath && yeucau?.UsedFilePath.length > 0 ? 
                                    <div className="">
                                        <ul className="flex gap-2 p-0">
                                            {yeucau.UsedFilePath.map((file) => <li>
                                                <img src={file} alt='anh minh chung' className="w-30 aspect-square object-cover rounded-lg bg-gray-200"/>
                                            </li> )}
                                        </ul>
                                    </div>:
                                    <p> Không có ảnh minh chứng nào</p>
                                }
                            </div>
                        }
                        {
                            tabyeucau == 2 && <div className="">
                            <div
                                className={` flex justify-center text-white rounded-lg p-1
                            ${
                                yeucau?.status == "pending"
                                    ? "bg-yellow-500"
                                    : yeucau?.status == "success"
                                    ? "bg-green-500"
                                    : "bg-red-500"
                            }
                            `}
                            >
                                {yeucau?.status == "pending"
                                    ? "Chờ duyệt"
                                    : yeucau?.status == "success"
                                    ? "Đã duyệt"
                                    : "Từ chối"}
                            </div>

                            <div className="flex justify-between ">
                                <h5>Giai đoạn:</h5>
                                <p >
                                    {yeucau?.type == "hienvat" ? "Giai đoạn 1 (Hiện vật)" 
                                    : yeucau?.type == "thuchien" ? "Giai đoạn 2 (Thực hiện)" 
                                    : "Giai đoạn 3 (Phát sinh)"}
                                </p>
                            </div>
                            <div className="flex justify-between ">
                                <h5>Số tài khoản MoMo:</h5>
                                <p >{yeucau?.STKUser}</p>
                            </div>
                            <div className="flex justify-between">
                                <h5>Số tiền:</h5>
                                <p className="text-red-500">
                                    {formatVND(yeucau?.amount || 0)}
                                </p>
                            </div>
                        </div>
                        }
                        
                        




                        <div className="flex justify-end gap-1 border-t pt-1">
                            {yeucau?.status == "pending" && (
                                <>
                                    <Button
                                        onClick={() => {
                                            setShowModelduyet(true);
                                        }}
                                        className='m-0'
                                    >
                                        Duyệt yêu cầu
                                    </Button>
                                    <Button
                                        onClick={()=>setShowModeltuchoi(true)}
                                        variant="warning"
                                        className='m-0'
                                    >
                                        Từ chối yêu cầu
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                
                    {!!chiendich && (
                        <>
                            <div className="flex flex-col gap-2 border-t">
                                <div className="flex-1">
                                    <h2 className="m-0">{chiendich.name}</h2>

                                    <div className="mt-2 bg-gray-200 rounded-lg p-2">
                                        {!!chiendich.tacGia ? (
                                            <div className="flex gap-2 ">
                                                <Image
                                                    src={
                                                        chiendich.tacGia.avatar
                                                    }
                                                    alt=""
                                                    width={50}
                                                    height={50}
                                                    className="bg-gray-300 w-[50] h-full aspect-square object-cover rounded"
                                                />
                                                <div className="flex-1">
                                                    <h5 className="m-0">
                                                        Tên:{" "}
                                                        {chiendich.tacGia
                                                            .info_name ||
                                                            chiendich.tacGia
                                                                .name}
                                                    </h5>
                                                    <h5 className="m-0">
                                                        Role:{" "}
                                                        {chiendich.tacGia.role}
                                                    </h5>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <h5 className="text-center m-0">
                                                    Chiến dịch nội bộ
                                                </h5>
                                            </>
                                        )}
                                    </div>
                                    <h4 className="m-0">
                                        Tổng tiền:{" "}
                                        {formatVND(
                                            chiendich.current +
                                                chiendich.deposit +
                                                chiendich.wallet
                                        )}
                                    </h4>
                                    <h4 className="m-0">
                                        Còn lại:{" "}
                                        {formatVND(
                                            chiendich.current +
                                                chiendich.deposit +
                                                chiendich.wallet
                                        )}
                                    </h4>
                                    <h4 className="m-0">
                                        Thế chân: {formatVND(chiendich.deposit)}
                                    </h4>
                                </div>
                            </div>

                            <div className="">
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

                                <div
                                    className={`${
                                        tab === 1 ? "" : "hidden"
                                    } fullcol`}
                                >
                                    <Blocknotereader
                                        content={chiendich?.desc}
                                    />
                                </div>
                                <div
                                    className={`${
                                        tab === 2 ? "" : "hidden"
                                    } fullcol`}
                                >
                                    <DonationList id={chiendich._id} />
                                </div>
                                <div
                                    className={`${
                                        tab === 3 ? "" : "hidden"
                                    } fullcol`}
                                >
                                    <HangmucCT
                                        id={chiendich._id}
                                        chiendichstatus={chiendich.status}
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </Modal.Body>
            </Modal>
            
            {/* modal tu choi yeu cau  */}
            <Modal
                show={ShowModeltuchoi}
                onHide={()=>setShowModeltuchoi(false)}
                centered
                keyboard={true}
                size='lg'
            >
                <Modal.Header> Từ chối yêu cầu </Modal.Header>
                <Modal.Body>
                    <input
                        value={message}
                        onChange={(e)=>setmessage(e.target.value)}
                        type="text"
                        placeholder="Tin nhắn từ chối"
                        className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={handleTochoi}>Từ chối</Button>
                    <Button variant="secondary" onClick={()=>setShowModeltuchoi(false)}>Hủy</Button>
                </Modal.Footer>
            </Modal>



            {/* modal duyet yeu cau  */}
            <Modal
                show={ShowModelduyet}
                onHide={()=>setShowModelduyet(false)}
                centered
                keyboard={true}
            >
                <Modal.Header> Duyệt yêu cầu </Modal.Header>
                <Modal.Body>

                <div className="
                    self-start preimg relative 
                    col-span-2 row-span-3
                    lg:col-span-3 lg:row-span-3
                    md:col-span-2 md:row-span-4
                    
                ">
                    <div className="grid grid-cols-2 ">
                        <h5 className="col-span-2">Chuyển khoản MOMO </h5>
                        <p>Số tiền: </p>
                        <p className='text-end text-red-500 font-bold'>{formatVND(yeucau?.amount || 0)}</p>
                        <p>Số tài khoản nhận:</p>
                        <p className='text-end font-bold'>{yeucau?.STKUser}</p>
                    </div>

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
                                absolute top-[50%] left-[50%] -translate-1/2 border-blue-700 h-fit  w-55 px-3 py-1 rounded 
                                text-blue-700 border-1 font-bold
                                hover:bg-blue-700 hover:text-white 
                        "
                        >
                            Ảnh chụp chuyển khoản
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


                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={handleDuyet}>Duyệt</Button>
                    <Button variant="secondary" onClick={()=>setShowModelduyet(false)}>Hủy</Button>

                </Modal.Footer>
            </Modal>

            
        </>
    );
}
