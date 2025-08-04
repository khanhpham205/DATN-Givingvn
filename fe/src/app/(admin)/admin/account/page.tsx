/* eslint-disable @next/next/no-img-element */
'use client'
import { useAuth } from "@/Authcontext"
import { Button } from "@mui/material"
import { useState } from "react"
import ChangePass from "./changepass.modal"


export default function Account(){
    const [showchpw,setshowchpw] = useState<boolean>(false)
    const {admin} = useAuth()
    // console.log(admin)
    return <>
        <h2 className="text-center">Quản lý tài khoản</h2>
        <div className="bg-gray-800 rounded p-3 grid grid-cols-10 gap-2">
            <div className="
                col-span-3
            ">
                <img className="aspect-square w-full rounded bg-gray-200" src={admin?.avatar || '/user.png'} alt="adminavatar" />
            </div>

            <div className="
                col-span-7
                flex flex-col
            ">
                <label htmlFor="">Tên</label>
                <input type="text" value={admin?.name}/>
                <label htmlFor="" >Role:</label>
                <input type="text" value={admin?.role}/>
                <label htmlFor="" >Địa chỉ:</label>
                <input type="text" disabled value={`${admin?.location.detail}, ${admin?.location.district}, ${admin?.location.province}`} />
                <label htmlFor="">Khu vực quản lý:</label>
                <input type="text" disabled value={admin?.location.region} />
                <Button 
                    variant="contained" onClick={()=>{setshowchpw(true)}}
                    className='!self-end'
                >Đổi mật khẩu</Button>
            </div>
        </div>
        <ChangePass ShowUpdateModel={showchpw} setShowUpdateModel={setshowchpw}/>

        
    </>
    
}