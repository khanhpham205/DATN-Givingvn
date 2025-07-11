/* eslint-disable @typescript-eslint/no-unused-vars */

import { useAuth } from "@/Authcontext";
import { Bolt, View } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Table } from 'react-bootstrap';
const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";


export default function Account_ownpjList() {
    const { user } = useAuth();
    const [chiendichs, setchiendichs]= useState<M_chiendich[]>([])
    useEffect(()=>{
        (async()=>{
            const a = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/owner`,{
                method:"GET",
                headers:{
                    "Accept": "application/json",
                    Authorization:`Bearer ${localStorage.getItem('JWT')}`
                }
            })
            if(a.status==200){
                setchiendichs(await a.json())
            }
        })()
    },[])
   
    return(<div className="fullcol select-text">
        <h1>Chiến dịch của bạn </h1>
        <Table bordered hover size="sm" >
            <thead>
                <tr>
                    <th>Status</th>
                    <th>Tên chiến dịch</th>
                    <th>Số tiền kêu gọi</th>
                    <th>Số tiền hiện tại</th>
                    <th>Kết thúc ngày</th>
                    <th>Tiền thế chân đang giữ</th>
                    <th>Xem</th>
                    <th>Quản lý</th>
                </tr> 
            </thead>
            <tbody>
                {
                    chiendichs.map((e,i)=> <>
                        <tr>
                            <td>{e.status}</td>
                            <td>{e.name}</td>
                            <td>{formatVND(e.target)}</td>
                            <td>{formatVND(e.current)}</td>
                            <td>{new Date(e.endDate).toLocaleDateString()}</td>
                            <td>{formatVND(e.deposit)}</td>
                            <td>
                                <Link href={`/chiendich/${e._id}`} className='flex justify-center'>
                                    <View color='black'/>
                                </Link>
                            </td>
                            <td>
                                <Link href={`/chiendich/quanly/${e._id}`} className='flex justify-center'>
                                    <Bolt color='black'/>
                                </Link>
                            </td>
                        </tr>
                    </>)
                }
            </tbody>
        </Table>
    </div>)
}