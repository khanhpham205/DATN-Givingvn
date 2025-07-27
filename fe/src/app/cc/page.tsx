'use client'
import { useState } from "react";



const A = ()=>{
    const [hovered, setHovered] = useState(false);
    return <div className="gap-2 h-screen w-full flex bg-black overflow-hidden text-white p-2">
        <div 
            className={`
                bg-blue-300 w-5 transition-all duration-200
                ${!!hovered ? "w-[15%]" : ""}
            `}
            
            onMouseEnter={()=>setHovered(true)} 
            onMouseLeave={()=>setHovered(false)}
        ></div>

        <div 
            className={`
                bg-blue-300 w-full transition-all duration-200
            `}
        ></div>
    </div>
}
export default A;