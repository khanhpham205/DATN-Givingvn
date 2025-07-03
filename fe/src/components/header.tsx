/* eslint-disable @next/next/no-img-element */

'use client'
import Link from "next/link"
import { useAuth } from "@/Authcontext";
import Image from "next/image";
import './style/header.css'
import { useRef, useState } from "react";
import { Dock, SendIcon, Wallet } from "lucide-react";
import { Button } from "@mui/material";
import Dropdown from 'react-bootstrap/Dropdown';



const rolecanadd = [
    "kol",
    "admin_zone",
    "admin"
]

export default function Header(){
    const {user,admin,logout} = useAuth()
    // const [showmenu,setshowmenu] = useState<boolean>(false)
    // const accountdropdown = useRef<HTMLDivElement | null>(null)
    const role = user?.role || admin?.role

    return <nav id='usernav' className="h-20 bg-gray-100 gridsys select-text">
        <Link href='/' style={{gridColumn:'span 2',overflow:'hidden'}} >
            <img src="/GivingVn.png" alt="Home" />
        </Link>
        <Link href='/admin'>admin</Link>
        
        {
        (rolecanadd.includes(String(role)) && (!!user || !!admin)) && ( 
        <Link 
            href={'/chiendich/add'}
            className='
                w-full flex items-center justify-center lg:col-start-8 lg:col-end-10
            '>
                <Button 
                    variant="contained" 
                    sx={{ fontSize: '10px' }}  
                    size="small"
                    endIcon={<SendIcon />}>Tạo chiến dịch
                </Button>
        </Link>
        
        )
        }

        {(!!user || !!admin)?
        <Dropdown className='lg:col-start-10 lg:col-span-3'>
            <Dropdown.Toggle className="
                relative !flex justify-center items-center w-fit h-[70%] col-start-5 
                px-2 text-xs
                rounded cursor-pointer
                hover:!bg-gray-200
                lg:col-start-10 lg:col-span-3
                !bg-transparent
                !border-0
            ">
                <Image 
                    className=' rounded-full h-10 w-10    '
                    width={300} height={300} alt="avatar" 
                    src={
                    (user?.avatar?.startsWith('http') || admin?.avatar?.startsWith('http'))
                    ? (user?.avatar || admin?.avatar)!
                    : `http://localhost:9000${user?.avatar || admin?.avatar || '/images/user.png'}`
                    }
                />
                {!!admin ? 
                <div className="text-black">
                    <h4 className="m-0">{admin.name}</h4>
                    <p>You are an Admin</p>
                </div>
                :
                <div className="flex flex-col justify-start items-start ml-1 ">
                    <p className=" select-text whitespace-nowrap text-green-700 flex justify-center items-center">
                        <Wallet /> {user?.availableBalance.toLocaleString('vi', {style : 'currency', currency : 'VND'}).replace('₫', 'VND')}
                    </p>
                    <p className='text-gray-500 select-text flex justify-center items-center'>
                        <Dock /> {user?.appBalance.toLocaleString('vi', {style : 'currency', currency : 'VND'}).replace('₫', 'VND')}
                    </p>
                </div>
                }

                
            </Dropdown.Toggle >
            <Dropdown.Menu >
                <Dropdown.Item 
                    as={Link} 
                    href='/account'
                >Tài khoản của tôi</Dropdown.Item>
                
                <hr className="!m-0 !w-[90%] !mx-auto" />
                
                <Dropdown.Item 
                    href="#/action-3"
                >Something else</Dropdown.Item>
                <Dropdown.Item 
                    href="/chiendich/yeuthich"
                >Chiến dịch yêu thích</Dropdown.Item>

                <Dropdown.Item 
                    onClick={logout} 
                    className="
                        !text-red-500 
                        active:!bg-red-200 " 
                > Log out</Dropdown.Item>
            </Dropdown.Menu>


            
            <div 
                className="
                absolute top-[110%] z-1000 w-[100%] bg-gray-200
                rounded
                hidden
                peer-checked/accountmenu:block 
                "
            >
                <ul className="">
                    <Link href='/account'>Tài khoản của tôi</Link>
                    <li>1</li>
                    <li>2</li>
                    <li>3</li>
                    <li>5</li>
                    <li>6</li>
                </ul>
            </div>
        </Dropdown>
        :
        <Link href='/account'
            className='
                text-black flex justify-center items-center w-full h-full
                col-start-6 
                lg:col-start-11 lg:col-end-13
            '
        >Register</Link>
        }     

    </nav>
}