/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Form from "react-bootstrap/Form";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Image from "next/image";

import dotenv from "dotenv";
import { mutate } from "swr";
import axios from "axios";
dotenv.config();
const apiurl = process.env.NEXT_PUBLIC_API_URL;

interface Prop {
    ShowUpdateModel: boolean;
    setShowUpdateModel: (value: boolean) => void;
    item: M_yeucauKOL | undefined;
}
export default function ViewChiendich({
    ShowUpdateModel,
    setShowUpdateModel,
    item,
}: Prop) {
    const handleClose = () => {
        setShowUpdateModel(false);
    };

    const duyet = async() => {
        const fe = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/duyetKOL/${item!._id}`,{
            method:"POST",
            headers:{
                authorization:`Bearer ${localStorage.getItem('JWT')}`
            }
        })        
        switch (fe.status) {
            case 200:
                toast.success('Duyệt yêu cầu thành công');
                handleClose();
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/user/requestKOL`)
                break;
            case 403:
                toast.success('Bạn không có quyền duyệt KOL');
                handleClose();
                break;
            case 400:
                toast.success('Vui lòng cung cấp đủ thông tin');
                handleClose();
                break;
                
            case 404:
                toast.success('Yêu cầu KOL không tồn tại');
                handleClose();
                break;
            case 401:
                toast.success('Yêu cầu KOL đã được xử lý');
                handleClose();
                break;
            default:
                break;
        }
    };
    const tuchoi = async() => {
        const fe = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/tuchoiKOL/${item!._id}`,{
            method:"POST",
            headers:{
                authorization:`Bearer ${localStorage.getItem('JWT')}`
            }
        })     
        switch (fe.status) {
            case 200:
                toast.success('Từ chôi yêu cầu thành công');
                handleClose();
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/user/requestKOL`)

                break;
            case 403:
                toast.success('Bạn không có quyền duyệt KOL');
                handleClose();
                break;
            case 400:
                toast.success('Vui lòng cung cấp đủ thông tin');
                handleClose();
                break;
                
            case 404:
                toast.success('Yêu cầu KOL không tồn tại');
                handleClose();
                break;
            case 401:
                toast.success('Yêu cầu KOL đã được xử lý');
                handleClose();
                break;
            default:
                break;
        }   
    };


    useEffect(() => {
        console.log(item);
    }, [item]);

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
                    Chi tiết yêu cầu KOL
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>

                <div className="flex ">
                    <Image 
                        src={item?.user?.avatar || '/user.png'} 
                        width={300} height={300} alt="avatar"
                        className="rounded-lg"
                    />
                    <div className="flex-1 px-2">
                        <label htmlFor="">Name: </label>
                        <input 
                            className="mt-0" type="text" disabled 
                            value={item?.user?.name || ''} 
                        />

                        
                        <label htmlFor="">Email: </label>
                        <input 
                            className="mt-0" type="text" disabled 
                            value={item?.user?.email || ''} 
                        />
                        <label htmlFor="">Tên thật: </label>
                        <input 
                            className="mt-0" type="text" disabled 
                            value={item?.user?.info_name || ''} 
                        />

                        <label htmlFor="">CCCD: </label>
                        <input
                            className="mt-0" type="text" disabled 
                            value={item?.user?.info_cccdId || ''} 
                        />

                        
                    </div>
                </div>


                <div 
                    className={`w-full flex justify-center items-center border px-2 py-1 mt-2 rounded
                        ${item?.status=='approved' && 'bg-green-500 text-white'}
                        ${item?.status=='rejected' && 'bg-rose-500 text-white'}
                    `}
                >
                    {item?.status}
                </div>

                
                {
                    item?.nhanVien ? 
                    <div className="flex flex-column">
                        <label htmlFor="">Name: </label>
                        <input 
                            className="mt-0" type="text" disabled 
                            value={item.nhanVien.name || ''} 
                        />
                        <label htmlFor="">Địa chỉ: </label>
                        <input 
                            className="mt-0" type="text" disabled 
                            value={`${item.nhanVien.location.detail}, ${item.nhanVien.location.ward}, ${item.nhanVien.location.district}, ${item.nhanVien.location.province}` || ''} 
                        />
                    </div>
                    :
                    <div className="flex gap-2 mt-2">
                        <Button className="m-0" onClick={()=>{duyet()}} > Duyệt </Button>
                        <Button className="m-0" onClick={()=>{tuchoi()}} variant="warning">Từ chối</Button>
                    </div>
                }


            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>
                <Button variant="primary"> duyệt</Button>
            </Modal.Footer>
        </Modal>
    );
}
