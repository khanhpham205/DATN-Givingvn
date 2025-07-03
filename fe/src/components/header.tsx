/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */

'use client'
import Link from "next/link"
import { useAuth } from "@/Authcontext";
import Image from "next/image";
import './style/header.css'
import { useEffect, useState } from "react";
import { Dock, Search, SendIcon, Wallet } from "lucide-react";
import { Button } from "@mui/material";
import Dropdown from 'react-bootstrap/Dropdown';
import CardSearch from '@/components/cardforsearch';



const rolecanadd = [
    "kol",
    "admin_zone",
    "admin"
]

export default function Header(){
    const {user,admin,logout} = useAuth()
    
    const [search,setsearch] = useState<string>('')
    const [searchitem,setsearchitem] = useState<M_chiendich[]>([])
    const [debouncedQuery, setDebouncedQuery] = useState('');

    useEffect(() => {
        const timeout = setTimeout(() => {
          setDebouncedQuery(search);
        }, 900);
    
        return () => clearTimeout(timeout); 
    }, [search]);

    useEffect(() => {
        if (!debouncedQuery) {
            setsearchitem([]);
            return;
        }
    
        const fetchSuggestions = async () => {
            const fe = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/search?searchname=${encodeURIComponent(debouncedQuery)}`);
            const res = await fe.json();
            setsearchitem(res);           
        };
    
        fetchSuggestions();
      }, [debouncedQuery]);

    const role = user?.role || admin?.role

    return <nav id='usernav' className="h-20 bg-gray-100 gridsys select-text">
        <Link href='/' style={{gridColumn:'span 2',overflow:'hidden'}} >
            <img src="/GivingVn.png" alt="Home" />
        </Link>

        <Link href='/chiendich' className='col-span-2 flex justify-center'>Chiến dịch</Link>



        <div className="relative col-start-7 col-span-3 flex gap-2 items-center justify-center">
            <input 
                type="text" 
                className='border' 
                value={search}
                onChange={(e) => setsearch(e.target.value)}/>
            <Search className=' absolute right-2 '/>

            {searchitem.length > 0 &&
                <div 
                    className="absolute rounded top-13 px-2 py-1 border bg-gray-200 w-full flex flex-column gap-1 z-999"
                >
                    {searchitem.length>0 &&  searchitem.map(e=><CardSearch key={e._id} item={e} searchkey={debouncedQuery} />)}
                    
                </div>
            }
            
        </div>
        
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

                {(rolecanadd.includes(String(role)) && (!!user || !!admin)) && 
                    <Dropdown.Item as={Link}  href="/chiendich/add" >
                        Tạo chiến dịch
                    </Dropdown.Item>
                }
                
                               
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