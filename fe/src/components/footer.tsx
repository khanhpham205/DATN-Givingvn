'use client'
import Link from "next/link"
import Image from "next/image";
import { Instagram, Facebook  } from 'lucide-react';


export default function Footer(){
    
    return <footer className="gridsys bg-gray-100 mt-5 text-gray-700 text-sm pb-3 !items-start">

        <Image className="col-span-2 lg:col-span-3 " src='/GivingVn1.png' width={300} height={300} alt='' />
        <p className="col-span-4 lg:col-span-9 self-end text-2xl">
            Nền tảng gây quỹ GivingVn trực tuyến đáng tin cậy và minh bạch
        </p>

        {/* <div className="fullcol flex">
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
        </div> */}


        <div className="col-span-2 text-xl lg:col-span-4 flex flex-col items-center ">
            <h4>Chính sách</h4>
            <hr className='mt-0 mb-1' />

            <Link href='/chinhsach/baomat' className="!text-black" >Chính sách bảo mật</Link>
            <Link href='/chinhsach/riengtu' className="!text-black" >Chính sách quyền riêng tư</Link>
        </div>
        
        <div className="col-span-2 text-xl  lg:col-span-4 flex flex-col items-center ">
            <h4> Về chúng tôi </h4>
            <hr className='mt-0 mb-1' />

            <Link href='/About' className="!text-black" >Về chúng tôi</Link>
            <Link href='/Contact' className="!text-black" >Liên hệ</Link>
        </div>
        
        <div className="col-span-2 text-xl lg:col-span-4 flex flex-col items-center ">
            <h4>Liên hệ</h4>
            <hr className='mt-0 mb-1' />
            <Link href='#' className='hover:bg-gray-300 flex items-end text-xl !text-black rounded-lg px-5  mr-1' >
                < Facebook
                    className='!text-black  ' 
                    size={25}
                />
                Sunnyhill
            </Link>
            <Link href='#' className='hover:bg-gray-300 flex items-end text-xl !text-black rounded-lg px-5  mr-1' >
                < Instagram
                    className='!text-black  ' 
                    size={25}
                />
                Sunnyhill
            </Link>


        </div>
        <div className="fullcol">
            <hr className='m-0 mb-1' />
            <h5 className=" text-center m-0" >CopyRight By Sunnyhill</h5>
        </div>
        
    </footer>
}