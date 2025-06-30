import Image from 'next/image'
import Link from 'next/link';

import Button from "react-bootstrap/esm/Button";

import { useAuth } from "@/Authcontext";
import {  useState } from "react";

import AccountTags from "./components/A_tags";
import Account_Edit from './components/A_editaccount';
import Account_donationList from './components/A_dntList';
import Account_changepass from './components/A_changepass';

interface accountProp{
    user : M_user;
}
  

const Account = (prop:accountProp)=>{
    const { logout, checkuser } = useAuth();
    const { user } = prop;    
    
    const [ShowModel,setShowModel] = useState<boolean>(false)
    const [ShowchangepassModel,setShowchangepassModel] = useState<boolean>(false)

    return (<>
        <div className="gridsys userInfo">
            <Image width={1500} height={1500} src={
            user.avatar?.startsWith('http') 
            ? user.avatar
            : `http://localhost:9000${user.avatar || '/images/user.png'}`
            } alt='User Avatar'/>

            <div className='col-span-9 flex gap-3 items-center' >
                <h2>{user.name}</h2>
                {(!user.flag) && <Link href='/account/KYC'>Xác thực KYC</Link>}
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


        {(user.role==='user')?<div className='gridsys'><Account_donationList/></div>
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