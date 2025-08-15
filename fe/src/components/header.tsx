/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */

'use client'
import Link from "next/link"
import { useAuth } from "@/Authcontext";
import Image from "next/image";
import './style/header.css'
import { useEffect, useState } from "react";
import { Dock, Search, SendIcon, Wallet } from "lucide-react";
import Dropdown from 'react-bootstrap/Dropdown';
import CardSearch from '@/components/cardforsearch';

const rolecanadd = [
    "kol",
    "admin_zone",
    "admin"
]

export default function Header(){
    const {user,admin,logout} = useAuth()
    const [show, setShow] = useState(false);
    
    const [search,setsearch] = useState<string>('')
    const [focus,setfocus] = useState<boolean>(false)
    const [searchitem,setsearchitem] = useState<M_chiendich[]>([])
    const [debouncedQuery, setDebouncedQuery] = useState('');
    
    const [danhmucs, setdanhmucs] = useState<M_danhmuc[]>([]);
    useEffect(()=>{
        (async()=>{
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/danhmuc`)
            const data = await res.json();
            setdanhmucs(data)
        })()
    },[])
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

    return <nav id='usernav' className=" p-0 h-20 bg-gray-100 gridsys select-text">
        <Link href='/' className="
            overflow-hidden
            lg:col-span-2 
            md-col-span-1 
            sm:col-span-1 
            " >
            <img src="/GivingVn1.png" alt="Home" />
        </Link>

        
    
        <Dropdown
            onMouseEnter={() => setShow(true)}
            onMouseLeave={() => setShow(false)}
            show={show}
            className='
                col-span-2 
                lg:col-span-2
                md:grid-cols-1
                sm:col-span-1
            '
        >
            <div className="
                absolute bottom-0 translate-y-full  w-full h-4                
            "/>
            <Dropdown.Toggle 
                as="div"
                className={``}
            >
                <Link href="/chiendich" className="text-black text-lg">Chiến dịch</Link>
                <span
                    className={`
                        absolute bottom-0 left-0 h-[1px] bg-black
                        duration-200 
                        ${show ? 'w-full' : 'w-0'}
                    `}
                />
            </Dropdown.Toggle>

            <Dropdown.Menu
                className="
                    !border-none rounded
                    absolute bg-white shadow-lg mt-1 text-gray-800
                    w-[400px]
                "
            >
                <div className="grid grid-cols-2 gap-1 ">
                    <div className="w-full px-2 border-r-1 border-black">
                        <h5> Danh mục </h5>
                        {danhmucs?.map((e,i)=>{
                            if(i>=5) return;
                            return <Dropdown.Item key={i} as={Link} href={`/chiendich?danhmuc=${e._id}`} >
                                {e.name}
                            </Dropdown.Item>
                        
                        })}
                    </div>
                    <div className="w-full ">
                        <h5>Theo trạng thái</h5>
                        <Dropdown.Item as={Link} href="/chiendich?status=inProcess" >
                            Chiến dịch đang kêu gọi
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} href="/chiendich?status=success" >
                            Chiến dịch thành công
                        </Dropdown.Item>
                    </div>
                </div>
            </Dropdown.Menu>
        </Dropdown>
        <Link href='/About' className="col-span-1 !text-black whitespace-nowrap
        hidden lg:block md:block
        "
        >
            Về chúng tôi
        </Link>


        <div
            className={`
                relative flex gap-2 items-center justify-center
                col-start-4 col-span-2
                lg:col-end-11 lg:col-span-3
                md:col-start-4 md:col-span-2
                sm:col-start-4 sm:col-span-2

                ${
                    (Number(user?.appBalance) > 0 || 
                    Number(user?.availableBalance)>0 )
                    && 'lg:!col-end-10 lg:col-span-2'
                }


            `}
            onFocus={() => setfocus(true)}
            onBlur={() => setTimeout(() => setfocus(false), 150)}
        >
            <input
                type="text"
                className='border'
                value={search}
                placeholder="Tìm kiếm chiến dịch"
                onChange={(e) => setsearch(e.target.value)}
                autoComplete="off"
            />

            <Search className='absolute right-2' />

            {focus && 
            <div
                className="absolute rounded top-13 px-2 py-1 border bg-gray-200 w-full flex flex-column gap-1 z-999"
                onMouseEnter={() => setfocus(true)}
            >
                {searchitem.length >0 ? 
                searchitem.map(e => (
                    <CardSearch key={e._id} item={e} searchkey={debouncedQuery} />
                )) :
                    <p>Không tìm thấy chiến dịch nào!</p>
                }
                {}
            </div>
            }

            {searchitem.length > 0 && focus &&
            <div
                className="absolute rounded top-13 px-2 py-1 border bg-gray-200 w-full flex flex-column gap-1 z-999"
                onMouseEnter={() => setfocus(true)}
            >
            {searchitem.map(e => (
                <CardSearch key={e._id} item={e} searchkey={debouncedQuery} />
            ))}
            </div>
            }
        </div>

        


        {/* user btn */}
        {(!!user || !!admin)?
        <Dropdown 
            className={`
                lg:col-end-13 lg:col-span-2
                justify-center items-center
                flex
                ${
                    Number(user?.appBalance) > 0 || 
                    Number(user?.availableBalance)>0 
                    ? 'lg:col-span-3':''
                }
                
            `}
        >
            <Dropdown.Toggle className="
                relative !flex justify-center items-center w-fit h-[70%] col-start-5 
                px-2 text-xs
                rounded cursor-pointer
                hover:!bg-gray-200
                lg:col-start-10 lg:col-span-3
                !bg-transparent
                !border-0
                p-0 m-0
            ">
                <img 
                    className=' rounded-full h-10 w-10 '
                    alt="avatar" 
                    src={
                    (user?.avatar?.startsWith('http') || admin?.avatar?.startsWith('http'))
                    ? (user?.avatar || admin?.avatar)!
                    : `http://localhost:9000${user?.avatar || admin?.avatar || '/images/user.png'}`
                    }
                />
                
                {!!admin ? 
                <div 
                    className="w-full text-black hidden lg:block md:block"
                >
                    <h4 className="m-0">{admin.name}</h4>
                    <p>You are an Admin</p>
                </div>
                :
                <div 
                    className="w-full flex-col justify-center items-start ml-1 hidden lg:flex md:flex"
                >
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

                {(!admin && !!user) &&
                <>
                    <Dropdown.Item 
                        as={Link} 
                        href='/account'
                    >Tài khoản của tôi</Dropdown.Item>
                
                    <hr className="!m-0 !w-[90%] !mx-auto" />
                </>
                }                

                {(!!admin && ['admin','admin_zone'].includes(admin.role)) && 
                <>
                    <Dropdown.Item as={Link}  href="/admin" >
                        Admin page
                    </Dropdown.Item>
                    <hr className="!m-0 !w-[90%] !mx-auto" />
                </>
                }


                {(rolecanadd.includes(String(role)) && (!!user || !!admin)) && 
                    <Dropdown.Item as={Link}  href="/chiendich/add" >
                        Tạo chiến dịch
                    </Dropdown.Item>
                }
                <Dropdown.Item as={Link}  href="/tintuc" >
                    Tin tức
                </Dropdown.Item>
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
        > <h5 className='m-0 text-center italic '>Tham gia với chúng tôi</h5></Link>
        }     

    </nav>
}