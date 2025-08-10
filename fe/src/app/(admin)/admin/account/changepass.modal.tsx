/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import { useState } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useAuth } from "@/Authcontext";
import { toast } from "react-toastify";


interface Prop {
    ShowUpdateModel: boolean;
    setShowUpdateModel: (value: boolean) => void;
}
const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";
export default function ViewChiendich({ ShowUpdateModel, setShowUpdateModel }: Prop) {
    const {admin} = useAuth()
    const [Oldpass, setOldpass] = useState<string>('');
    const [Newpass, setNewpass] = useState<string>('');
    const [Newpasscf, setNewpasscf] = useState<string>('');

    const handleClose = () => {
        setShowUpdateModel(false);
    };
    const handlesubmit= async()=>{
        if(!Oldpass || !Newpass || !Newpasscf) {
            toast.warning('Vui lòng nhập đầy đủ thông tin')
        }
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/nhanvien/changepass`,{
            method:'POST',
            headers:{
                'Content-Type':'application/json',
                Authorization: `Bearer ${localStorage.getItem('JWT')}`,
            },
            body:JSON.stringify({
                oldpass:Oldpass,
                newpass:Newpass
            })
        })
        switch (res.status) {
            case 200:
                toast.success('Đổi mật khẩu thành công')
                handleClose()
            case 404:
                toast.warning('Không tìm thấy nhân viên')
            case 401:
                toast.warning('Mật khẩu cũ không đúng')
        }
    }
    return (
        <Modal
            show={ShowUpdateModel}
            onHide={handleClose}
            keyboard={true}
        >
            <Modal.Header closeButton>
                <Modal.Title style={{ color: "var(--secondary)" }}>
                    Đổi mật khẩu
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <div className="flex flex-col gap-2" id='adminchangepass'>
                    <div>
                        <label htmlFor="oldpass">Mật khẩu cũ:</label>
                        <input 
                            type="password" id='oldpass'
                            pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}" 
                            title="Phải ít nhất 8 ký tự bao gồm: In thường, In Hoa, Số" 
                            required
                            value={Oldpass}  
                            onChange={(e)=>{setOldpass(e.target.value)}} 
                            onFocus={(e)=>{e.currentTarget.classList.add('focused')}}
                        />
                    </div>
                    <div>
                        <label htmlFor="newpass">Mật khẩu mới:</label>
                        <input 
                            type="password" id='newpass'
                            pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}" 
                            title="Phải ít nhất 8 ký tự bao gồm: In thường, In Hoa, Số" 
                            required
                            value={Newpass} 
                            onChange={(e)=>{setNewpass(e.target.value)}} 
                            onFocus={(e)=>{e.currentTarget.classList.add('focused')}}
                        />
                    </div>
                    <div>
                        <label htmlFor="newpasscf">Xác nhận mật khẩu mới:</label>
                        <input 
                            type="password" id='newpasscf'
                            pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}" 
                            title="Phải ít nhất 8 ký tự bao gồm: In thường, In Hoa, Số" 
                            required
                            value={Newpasscf} 
                            onChange={(e)=>{setNewpasscf(e.target.value)}} 
                            onFocus={(e)=>{e.currentTarget.classList.add('focused')}}
                        />
                    </div>
                </div>
                
            </Modal.Body>

            <Modal.Footer>
                <Button  onClick={handlesubmit}>
                    Đổi mật khẩu
                </Button>
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
