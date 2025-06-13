/* eslint-disable @typescript-eslint/no-unused-vars */
"use client"

import { useEffect, useState } from "react";
import { useAuth } from "@/Authcontext";
import { useRouter } from "next/navigation";
import Loading  from "@/components/loadingPage";
import AdminSideBar  from "../components/adminSideBar";
import AdminLogin  from "../components/adminlogin";


export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, admin, checkuser } = useAuth()
    const [ loading,setloading ] = useState<boolean>(true)

    useEffect(()=>{
        setTimeout(()=>{
            setloading(false)
        },2000)
    },[admin])
    return (<>
        {(loading)? <Loading/> : (!admin)? 
            <AdminLogin/>:
            <>
                <AdminSideBar  />
                <div className = "flex-1  ">
                    {children}
                </div>
            </>
        }


    </>);
}