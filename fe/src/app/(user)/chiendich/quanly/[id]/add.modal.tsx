/* eslint-disable @typescript-eslint/no-unused-vars */
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useState } from 'react';
import { toast } from 'react-toastify';

import dotenv from 'dotenv';
// import axios from "axios";

// import useSWR,{ Fetcher, mutate } from "swr";

dotenv.config()
const apiurl = process.env.NEXT_PUBLIC_API_URL;
console.log(apiurl);



interface Prop {
    ShowModel: boolean;
    setShowModel: (value: boolean) => void;
    id:string;
}

function AddDanhmuc({ ShowModel, setShowModel,id }: Prop) {
    // const { ShowUpdateModel, setShowUpdateModel } = props;

    const [ title, setTitle ] = useState<string>("");
    const [ detail, setdetail ] = useState<string>("");
    const [ price, setprice ] = useState<number>();
    const [ quantity, setquantity ] = useState<number>();

    const handleClose = () => {
        setTitle('')
        setdetail('')
        setprice(0)
        setquantity(0)
        setShowModel(false);
    }

    const handleSubmit= async()=>{
        const dt = {
            title, detail, price, quantity
        }

        const jwt = localStorage.getItem('JWT')

        // const f = await axios.post(`${apiurl}/chiendich/hangmucchitieu/add/${id}`,dt,{
        //     headers:{
        //         'authorization': `Bearer ${ jwt }`,
        //     },
        // })

        const fe = await fetch(`${apiurl}/chiendich/hangmucchitieu/add/${id}`,{
            method:"POST",
            headers:{
                'authorization': `Bearer ${ jwt }`,
                "Content-Type": "application/json"
            },
            body:JSON.stringify(dt)
        })        
        if(fe.status==200){
            // mutate(`${apiurl}/danhmuc/`)
            toast.success('Thêm hạng mục thành công')
            handleClose()
        }else if(fe.status==400){
            toast.warning('Vui lòng nhập đủ thông tin')
        }else if(fe.status==401){
            toast.warning('Bạn không có quyền thay đổi nội dung này')
        }else{
            toast.warning('Thêm hạng mục thất bại')
        }
    }
    
    return (
        <div
            className="modal show"
            style={{ display: 'block', position: 'initial' }}
        >
            <Modal
                show={ShowModel}
                onHide={handleClose}
                backdrop={true}
                keyboard={true}
                size="lg"
            >
                <Modal.Header closeButton>
                    <Modal.Title style={{color:'var(--secondary)'}}>Thêm danh mục</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form 
                        id='form_add'
                        onSubmit={(e)=>{
                            e.preventDefault()
                            handleSubmit()
                        }} 
                        className='grid-cols-2 grid gap-2'
                    >
                        
                        <div className="col-span-2">
                            <label htmlFor="edit_name">Tên hạng mục</label>
                            <input type="text" id='edit_name' name="name" 
                                placeholder='Tên hạng mục'
                                onChange={(e) => setTitle(e.target.value)}
                                required    
                            />
                        </div>

                        <div className="col-span-2">

                            <label htmlFor="edit_desc">Mô tả</label>
                            <textarea id='edit_desc' name="name" 
                                placeholder='Mô tả'
                                onChange={(e) => setdetail(e.target.value)}
                                required    
                            />
                        </div>

                        <div >
                            <label htmlFor="edit_price">Giá</label>
                            <input type="number" id='edit_price' name="name" 
                                placeholder='Giá'
                                min={0}
                                onChange={(e) => setprice(Number(e.target.value))}
                                required    
                            />
                        </div>

                        <div >

                            <label htmlFor="edit_quantity">Số lượng</label>
                            <input type="number" id='edit_quantity' name="name" 
                                placeholder='Số lượng'
                                min={0}
                                onChange={(e) => {
                                    setquantity(Number(e.target.value) < 0 ? 0: Number(e.target.value) )
                                }}
                                required    
                            />

                        </div>
                                             
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" >
                        <input type="submit"  value="Thêm" form='form_add' />
                        </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default AddDanhmuc;
