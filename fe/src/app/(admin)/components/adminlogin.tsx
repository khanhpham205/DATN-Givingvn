/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

import { Button } from "@mui/material";
import axios from "axios";
import { useState } from "react";
import dotenv from 'dotenv';
import { toast } from "react-toastify";
dotenv.config()
const apiurl = process.env.NEXT_PUBLIC_API_URL;
import { useAuth } from "@/Authcontext";
import Link from "next/link";



export default function AdminLogin() {
    const { checkuser } = useAuth();

    const [email,setEmail] = useState<string>('')
    const [password,setPassword] = useState<string>('')  

    
    
   
    const handlesubmit = async()=>{
        const jwt = localStorage.getItem('JWT')
        const fe = await fetch(`${apiurl}/nhanvien/login`,{
            method:'POST',
            headers:{
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'authorization': `Bearer ${ jwt }`,
            },
            body: JSON.stringify({email,password})
        })
        const re = await fe.json()
        // const fe = await axios.post(`${apiurl}/nhanvien/login`,{email,password});
        console.log(fe.status)
        switch (fe.status) {
            case 200:
                localStorage.setItem('JWT',re)
                checkuser()
                toast.success('Đăng nhập thành công')
                break;
            case 401:
                toast.warning('Sai mật khẩu')
                break;
            case 404:
                toast.warning('Không tìm thấy tài khoản')
                break;
            default:
                toast.warning('Có lỗi xảy ra, vui lòng thử lại sau')
                break;
        }
    }
    
    return (
        
        <div className="flex items-center justify-center w-full">
            <form

                className="bg-gray-800 p-10 rounded flex flex-col gap-2 min-w-150"
                onSubmit={(e)=>{e.preventDefault();handlesubmit()}}
            >
                <h2 className="text-center">Admin login</h2>

                <label htmlFor="adminlogin_email">Email: </label>
                <input 
                    id='adminlogin_email' 
                    type="text" 
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="adminlogin_password">Password:</label>
                <input 
                    id='adminlogin_password' 
                    type="password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <div className="flex justify-between">
                    <Link href='/' >Go back to home</Link>
                    <Button variant="contained" type="submit" >Log-in</Button>
                </div>
            </form>
        </div>
    );
}
