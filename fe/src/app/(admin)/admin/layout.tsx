/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/Authcontext";
import { useRouter } from "next/navigation";
import Loading from "@/components/loadingPage";
import AdminSideBar from "../components/adminSideBar";
import AdminLogin from "../components/adminlogin";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { admin } = useAuth();
    const [loading, setloading] = useState<boolean>(true);
    const [hovered, setHovered] = useState(false);

    useEffect(() => {
        setTimeout(() => {
            setloading(false);
        }, 500);
        console.log(admin)
    }, [admin]);

    if(loading) return <Loading />;

    return (
        <>
            {!admin ? <AdminLogin /> : (
                <div className="gap-2 h-screen w-full flex bg-black overflow-hidden text-white p-2">
                    <AdminSideBar
                        className={`
                            h-full w-5 
                            justify-between rounded-xl p-3 bg-gray-800 
                            flex flex-col overflow-hidden 
                            transition-all duration-200 
                            ${hovered ? "w-[30%]" : ""}
                            `}
                        hovered={hovered}
                        setHovered={setHovered}
                    />
                    <div className={` w-full transition-all duration-200 ` }>
                        {children}
                    </div>
                </div>
            )}
        </>
    );  
}
