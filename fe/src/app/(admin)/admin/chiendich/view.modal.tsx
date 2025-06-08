/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Image from 'next/image';

import dotenv from 'dotenv';
import { mutate } from 'swr';
import axios from 'axios';
dotenv.config()
const apiurl = process.env.NEXT_PUBLIC_API_URL;


interface Prop {
    ShowUpdateModel: boolean;
    setShowUpdateModel: (value: boolean) => void;
    chiendich: M_chien_dich | undefined
}
export default function ViewChiendich(props: Prop) {
    const { ShowUpdateModel, setShowUpdateModel , chiendich } = props;

    const handleClose = () => {
        setShowUpdateModel(false);
    }

    useEffect(()=>{
        console.log(chiendich);
        
    },[chiendich])

    return (
        <div
            className="modal show"
            style={{ display: 'block', position: 'initial' }}
        >
            <Modal
                show={ShowUpdateModel}
                onHide={handleClose}
                backdrop="static"
                keyboard={true}
                size="lg"
            >
                <Modal.Header closeButton>
                    <Modal.Title style={{color:'var(--secondary)'}}>Sửa danh mục</Modal.Title>
                </Modal.Header>
                
                <Modal.Body>
                    {!chiendich?
                    <></>:
                    <div className="flex gap-2 ">
                        <img 
                            src={`${process.env.NEXT_PUBLIC_API_URL}/${chiendich?.thumbnail}`} alt="anh nen chien dich"
                            className='flex-1 max-w-[30%] aspect-square object-cover rounded'
                        />
                        <div className="">
                            <h4>{chiendich.name}</h4>
                            <h4>{chiendich.target}</h4>
                            <h4>
                                Kêu gọi: {chiendich.current.toLocaleString("vi", {style: "currency",currency: "VND",})
                                .replace("₫", "VND")}
                            </h4>
                            <h4>
                                Thế chân: {chiendich.deposit.toLocaleString("vi", {style: "currency",currency: "VND",})
                                .replace("₫", "VND")}
                            </h4>

                            <div className="bg-gray-500 flex gap-2 p-3 rounded">
                                <Image 
                                    className="rounded-full w-15 border "
                                    width={300} height={300} 
                                    src={chiendich.author.avatar} alt="anh"
                                /> 
                                <h5>{chiendich.author.name}</h5>
                            </div>  
                        </div>
                    </div>
                    }

                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" ><input type="submit" style={{background:'none'}}  value="Edit" form='form_edit_book' /></Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}