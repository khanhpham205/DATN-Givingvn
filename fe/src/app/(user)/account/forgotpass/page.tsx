/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Image from 'next/image'

import Button from 'react-bootstrap/Button';

import Oauthbutton from "@/components/ui/OauthButton";

import { useEffect, useState } from "react";
import { log } from "console";
import { toast } from 'react-toastify';
import { useRouter } from "next/navigation";
import { useAuth } from '@/Authcontext';
import Link from 'next/link';
import axios from 'axios';

const ForgotPass=()=>{
    const router = useRouter()
    const [email, setemail] = useState<string>('')
    const [step, setstep] = useState<number>(1)
    const [otp, setotp] = useState<string>('')
    const [newpass, setnewpass] = useState<string>('')


    const handleSendOTP = async()=>{
        if(!email) toast.warning('Vui lòng nhập Email')
        const data = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/user/sendotp`,{email})
        if(data.status==200){
            toast.success('Đã gửi mã OTP cho bạn')
            setstep(2)
        }else{
            toast.warning('Không thể gửi mã OTP, vui lòng thử lại sau!')
        }
    }

    const handleVerifyOTP = async()=>{
        if(!otp) toast.warning('Vui lòng nhập mã OTP')    

        const data = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/verify-otp`,{
            method:'POST',
            headers:{
                'Content-Type': 'application/json'
            },
            body:JSON.stringify({
                email, otp
            })
        })
        switch (data.status) {
            case 200:
                toast.success('Mã xác nhận đúng')
                setstep(3)
                break;
            case 400:
                toast.warning('Thiếu email hoặc mã OTP')
                break;
            case 404:
                toast.warning('không tìm thấy tài khoản')
                break;
            case 401:
                toast.warning('Sai mã OTP')
                break;
            case 402:
                toast.warning('Mã OTP hết hạn')
                break;
            default:
                toast.warning('Có lỗi xảy ra, vui lòng thử lại sau!')
                break;
        }      
    }
    const handleChangePass = async()=>{
        if(!newpass) toast.warning('Vui lòng nhập mật khẩu mới')    
        const data = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/reset-password`,{
            method:'POST',
            headers:{
                'Content-Type': 'application/json'
            },
            body:JSON.stringify({
                email, otp, newPassword:newpass
            })
        })        
        switch (data.status) {
            case 200:
                toast.success('Đổi mật khẩu thành công')
                
                router.push('/account')
                break;
            case 400:
                toast.warning('Thiếu thông tin')
                break;
            case 404:
                toast.warning('Không tìm thấy người dùng')
                break;
            case 405:
                toast.warning('tài khoản sử dụng đăng nhập Oauth không có mật khẩu')
                router.push('/account')
                break;
            default:
                toast.warning('Có lỗi xảy ra, vui lòng thử lại sau!')
                break;
        }
    }
    const Render = ()=>{
        switch (step) {
            case 1:
                //nhap email 
                return <>
                    <input 
                        className='' 
                        type="email" 
                        placeholder='Nhập email' 
                        value={email} 
                        onChange={e=>{setemail(e.target.value)}} 
                        required
                    />
                    <Button onClick={handleSendOTP} > Gửi OTP </Button>
                    <Link href='/account'> Về đăng nhập</Link>
            </>
            case 2:
                // nhap otp
                return <>
                    <input 
                        className='' 
                        type="text" 
                        placeholder='Nhập mã OTP' 
                        value={otp} 
                        onChange={e=>{setotp(e.target.value)}} 
                        required
                    />
                    <Button onClick={handleSendOTP} > Gửi lại </Button>
                    <Button onClick={handleVerifyOTP} > Tiếp tục </Button>
                    <Link href='/account'> Về đăng nhập</Link>                
                </>;
            case 3:
                // nhap new pass
                return <>
                <form onSubmit={handleChangePass}>
                
                    <input 
                        className='' 
                        pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}" 
                        title="Phải ít nhất 8 ký tự bao gồm: In thường, In Hoa, Số"
                        type="password" 
                        placeholder='Nhập mật khẩu mới' 
                        value={newpass} 
                        onChange={e=>{setnewpass(e.target.value)}} 
                        required
                    />
                    <input className='bg-blue-500 text-white px-45 py-2 rounded hover:bg-blue-600' type="submit" value="Đổi mật khẩu" />
                    <Link href='/account'> Về đăng nhập</Link>   
                </form>
                
                
                </>;
            default:
                return <>default</>;
        }
    }
    

    return (<div className=' w-full flex justify-center items-center '>
        <div className="flex flex-col bg-gray-200 w-[500] p-4 mt-4">
            <h3>Quên mật khẩu</h3>
            {Render()}
        </div>
    </div>);
};

export default ForgotPass