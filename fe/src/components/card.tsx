/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */

import Image from 'next/image';
import Link from 'next/link';
import './style/Card.css';

export default function Card( {item} : {item:M_chiendich}) {    
    const current = item.current.toLocaleString('vi', {style : 'currency', currency : 'VND'});
    const target = item.target.toLocaleString('vi', {style : 'currency', currency : 'VND'});
    const bar = Math.round((item.current / item.target)*100);
    return (
        // card cho gridsystem 12cols trong global.css
        <Link 
            href={`/chiendich/${item._id}`}  
            className="card relative overflow-hidden border-0"
        >
            <div className="rounded-lg w-full bg-gray-400 !aspect-square overflow-hidden">

                <img 
                    className='w-full h-full !aspect-square object-cover hover:scale-[1.1] transition-all duration-200 ease-in-out' 
                    alt="thumnailcard" 
                    src={item.thumbnail} 
                />
            </div>

            <div className=" bg-red-100 absolute top-0 right-0 px-3 py-1 text-nowrap rounded m-1.5">
                {item.danhmuc.name}
            </div>

            {/* thong tin nha tu thien */}
            <div className="relative flex items-end ">

                <div className="w-15 absolute top-0 -translate-y-1/2 left-4  flex items-end gap-2 ">
                    <Image 
                        className="rounded-full w-15 border bg-gray-400"
                        width={300} height={300} 
                        src={item.tacGia?.avatar || item.nhanVien?.avatar ||'/user.png'} alt="anh"
                    /> 
                    
                </div>
                <div className="w-20 "></div>
                <p className='font-bold '>{item.tacGia?.name || item.nhanVien?.name}</p>
            </div>

            {/* process bar & info */}
            <div className=" mt-1 flex flex-col pb-3 ">
                <h5 className="mt-2 line-clamp-1 !font-semibold">{item.name}</h5> 

                {/* process */}
                <div className="relative h-4 bg-gray-200 rounded-full flex overflow-hidden font-semibold">
                    {bar==100 ? 
                    <div className="h-full w-full text-xs flex justify-center text-white bg-blue-500 rounded-full z-0 "> 100% </div>:
                    <>
                        <div 
                            className="h-full min-w-1 bg-blue-500 rounded-full z-0  "
                            style={{ width: `${bar}%`}}
                        />
                        <p className=' pl-1 items-center text-xs z-1 '>{bar}%</p>
                    </>
                    }

                </div>

                <div className="info flex justify-between font-semibold">
                    {/* current */}
                    <p>{current}</p>
                    {/* target */}
                    <p className="cost">{target}</p>
                </div>
            </div>
        </Link>
    );
}