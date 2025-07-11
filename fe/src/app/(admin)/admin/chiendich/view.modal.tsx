/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Image from "next/image";

import dotenv from "dotenv";
import { mutate } from "swr";
import axios from "axios";
import Blocknotereader from "@/components/blocknotereader";
import GooeyNav from "@/components/ui/GooeyNav";
dotenv.config();
interface Prop {
    ShowUpdateModel: boolean;
    setShowUpdateModel: (value: boolean) => void;
    chiendich: M_chiendich | undefined;
}
const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";
export default function ViewChiendich(props: Prop) {
    const { ShowUpdateModel, setShowUpdateModel, chiendich } = props;
    const [tab, settab] = useState<number>(1);

    const handleClose = () => {
        setShowUpdateModel(false);
    };

    const handleDuyet= async()=>{
        const fe = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/accept/${chiendich!._id}`,{
            method:'POST',
            headers:{
                "Accept": "application/json",
                Authorization:`Bearer ${localStorage.getItem('JWT')}`
            },
        })
        switch (fe.status) {
            case 200:
                toast.success("Duyệt chiến dịch thành công")
                handleClose()
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/`)
                break;
            case 400:
                toast.warning("Bạn không có quyền duyệt chiến dịch")
                break;
            case 404:
                toast.warning("Không tìm thấy chiến dịch")
                break;
            case 401:
                toast.warning("Chiến dịch đã được duyệt hoặc không cần duyệt")
                break;
            case 402:
                toast.warning("Bạn không thể duyệt chiến dịch ngoài vùng quản lý")
                break;
            default:
                toast.warning("Thao tác thất bại, thử lại sau!")
                break;
        }
    }
    const handleTochoi= async()=>{
        const fe = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/ignore/${chiendich!._id}`,{
            method:'POST',
            headers:{
                "Accept": "application/json",
                Authorization:`Bearer ${localStorage.getItem('JWT')}`
            }
        })
        switch (fe.status) {
            case 200:
                toast.success("Từ chôi chiến dịch thành công")
                handleClose()
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/`)
                break;
            case 400:
                toast.warning("Bạn không có quyền duyệt chiến dịch")
                break;
            case 404:
                toast.warning("Không tìm thấy chiến dịch")
                break;
            case 401:
                toast.warning("Chiến dịch đã được duyệt hoặc không cần duyệt")
                break;
            case 402:
                toast.warning("Bạn không thể duyệt chiến dịch ngoài vùng quản lý")
                break;
            default:
                toast.warning("Thao tác thất bại, thử lại sau!")
                break;
        }
    }

    useEffect(() => {
        console.log(chiendich);
    }, [chiendich]);

    const items = [
        { label: "Mô tả chiến dịch" , func: ()=>{settab(1);} },
        { label: "Danh sách từ thiện"  , func: ()=>{settab(2);} },
        { label: "Báo cáo chiến dịch"  , func: ()=>{settab(3);} },
    ];

    const Render= ()=>{
        switch (tab) {
            case 1:
                return <Blocknotereader content={chiendich?.desc} /> ;
            case 2:

                
                break;
            case 3:
                
                break;
        
            default:
                break;
        }
    }

    return (
        <Modal
            show={ShowUpdateModel}
            onHide={handleClose}
            backdrop="static"
            keyboard={true}
            size="lg"
        >
            <Modal.Header closeButton>
                <Modal.Title style={{ color: "var(--secondary)" }}>
                    Chi tiết chiến dịch
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                {!!chiendich && <>
                    <div className="flex gap-2 ">
                        <img
                            src={chiendich.thumbnail}
                            alt="anh nen chien dich"
                            className="flex-1 max-w-[30%] aspect-square object-cover rounded"
                        />
                        <div className="flex-1">
                                <h2 className="m-0">{chiendich.name}</h2>

                                <div className="mt-2 bg-gray-200 rounded-lg p-2">
                                    {!!chiendich.tacGia ? <div className='flex gap-2 '>
                                        <Image
                                            src={chiendich.tacGia.avatar}
                                            alt=""
                                            width={50}
                                            height={50}
                                            className="bg-gray-300 w-[100] h-full aspect-square object-cover rounded"
                                        />
                                        <div className="flex-1">
                                            <h5 className="m-0">Tên: {chiendich.tacGia.name}</h5>
                                            <h5 className="m-0">Tên thật: {chiendich.tacGia.info_name}</h5>
                                            <h5 className="m-0">Role: {chiendich.tacGia.role}</h5>
                                        </div>
                                    
                                    </div> :<>
                                        <h5 className='text-center m-0'>Chiến dịch nội bộ</h5>                                    
                                    </>}
                                </div>
                            <h4 className="m-0">Kêu gọi: {formatVND(chiendich.target)}</h4>
                            <h4 className="m-0">Hiện tại: {formatVND(chiendich.current)}</h4>
                            <h4 className="m-0">Thế chân: {formatVND(chiendich.deposit)}</h4>
                            <h4 className="m-0">Đã có: {formatVND(chiendich.wallet)}</h4>
                        </div>
                    </div>


                    <div className="">
                        <div className="fullcol border-b" >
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
                    </div>
                    
                </>}
            </Modal.Body>

            <Modal.Footer>
                {chiendich?.status=='pending' && <>
                    <Button onClick={handleDuyet}>Duyệt chiến dịch</Button>
                    <Button onClick={handleTochoi} variant="warning">Từ chối chiến dịch</Button>
                </>}
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
