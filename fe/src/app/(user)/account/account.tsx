/* eslint-disable @typescript-eslint/no-unused-vars */
import Image from 'next/image'
import Link from 'next/link';

import Button from "react-bootstrap/esm/Button";

import { useAuth } from "@/Authcontext";
import {  useState } from "react";

import AccountTags from "./components/A_tags";
import Account_Edit from './components/A_editaccount';
import Account_donationList from './components/A_dntList';
import Account_changepass from './components/A_changepass';
import { Check } from 'lucide-react';
import { toast } from 'react-toastify';

interface accountProp{
    user : M_user;
}
  

const Account = (prop:accountProp)=>{
    const { logout, checkuser } = useAuth();
    const { user } = prop;    
    
    const [ShowModel,setShowModel] = useState<boolean>(false)
    const [ShowchangepassModel,setShowchangepassModel] = useState<boolean>(false)

    const submitToBeKOL = async()=>{
        const a = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/requestKOL`,{
            method:"POST",
            headers:{
                authorization:`Bearer ${localStorage.getItem('JWT')}`
            }
        })
        
        switch (a.status) {
            case 200:
                toast.success('Yêu cầu trở thành KOl đã được gửi')
                break;
            case 400:
                toast.warning('Bạn chưa xác minh KYC vui lòng xác minh KYC trước khi yêu cầu KOL')
                break;
            case 402:
                toast.warning('Đã có yêu cầu đang chờ xử lý')
                break;
            default:
                break;
        }
        
        toast.warning('Tính năng chưa hoàn chỉnh')
        
    }
    
    
    
    

    return (<>
        <div className="gridsys userInfo">
            <Image width={1500} height={1500} src={
            user.avatar?.startsWith('http') 
            ? user.avatar
            : `http://localhost:9000${user.avatar || '/images/user.png'}`
            } alt='User Avatar'/>

            <div className='col-span-9 flex gap-3 items-center' >
                <h2>{user.name}</h2>
                {
                (!user.flag) ? 
                <Link href='/account/KYC'>Xác thực KYC</Link>: 
                <div className='rounded-full p-1 border' title='Đã xác thực KYC'>
                    <Check color="green"/>
                </div>
                
                }
                {(!!user.flag && user.role!='kol') && <Button className='!w-[200]' onClick={submitToBeKOL}>Đăng ký làm KOL</Button>}


            </div>
            <h3 className='col-span-9' >Email: {user.email}</h3>
            {/* <h3 className='col-span-9' > Role: {user.role}</h3> */}
            

             <div className="col-span-9 mt-18 flex gap-3">
                {(!user.provider || user.provider === 'local') && (
                    <Button
                    className="flex-1"
                    variant="outline-primary"
                    onClick={() => setShowchangepassModel(true)}
                    >
                    Đổi mật khẩu
                    </Button>
                )}

                <Button
                    className="flex-1"
                    variant="primary"
                    id="userInfo_Edit"
                    onClick={() => setShowModel(true)}
                >
                    Edit
                </Button>

                <Button
                    className="flex-1"
                    variant="outline-danger"
                    id="userInfo_Delete"
                    onClick={() => {
                    logout();
                    checkuser();
                    }}
                >
                    Log out
                </Button>
                </div>

        </div>


        {(user.role=='user')?
        <div className='gridsys'><Account_donationList/></div>
        :
            <AccountTags />
        }
        <Account_Edit 
            ShowUpdateModel={ShowModel} 
            setShowUpdateModel={setShowModel} user={user} 
        />
        <Account_changepass 
            ShowChangepassModel={ShowchangepassModel} 
            setShowChangepassModel={setShowchangepassModel}
            user={user} 
        />


    </>)
}
export default Account