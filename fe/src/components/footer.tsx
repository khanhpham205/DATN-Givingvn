/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import Link from "next/link"
import { useAuth } from "@/Authcontext";
import Image from "next/image";
import { Instagram, Facebook  } from 'lucide-react';


export default function Footer(){
    
    return <footer className=" gridsys bg-gray-100 mt-5 text-gray-700 p-4 text-sm">
        <Image className="col-span-3" src='/GivingVn.png' width={500} height={500} alt='' />
        <p className="col-span-9 self-end text-2xl ">Nền tảng gây quỹ GivingVn trực tuyến đáng tin cậy và minh bạch</p>
        <div className="fullcol flex">
            <Link href='#' className='hover:bg-gray-300 rounded-lg p-2 mr-1' >
                < Instagram
                    className='!text-black  ' 
                    size={35}
                />
            </Link>
            <Link href='#' className='hover:bg-gray-300 rounded-lg p-2 mr-1' >
                < Facebook
                    className='!text-black  ' 
                    size={35}
                />
            </Link>
        </div>





        <div className="col-span-4 flex flex-col items-center ">
            <h5>Chính sách và quyền riêng tư</h5>
            <hr className='mt-0 mb-1' />

            <Link href='#' className="!text-black" >Chính sách</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
        </div>
        
        <div className="col-span-4 flex flex-col items-center ">
            <h5> Về chúng tôi </h5>
            <hr className='mt-0 mb-1' />

            <Link href='#' className="!text-black" >Về chúng tôi</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
        </div>
        
        <div className="col-span-4 flex flex-col items-center ">
            <h5>Liên hệ</h5>
            <hr className='mt-0 mb-1' />

            <Link href='#' className="!text-black" >Chính sách</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
            <Link href='#' className="!text-black" >Chính sách</Link>
        </div>
        <div className="fullcol">
            <hr className='m-0 mb-1' />
            <h5 className=" text-center m-0" >CopyRight By Sunnyhill</h5>
        </div>
        
    </footer>
}