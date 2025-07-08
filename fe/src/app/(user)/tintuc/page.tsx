"use client";
import { useEffect, useState } from "react";
import NewsCard from "./NewsCard";
// import Sidebar from "./Sidebar";


export default function NewsPage() {
  const [tinTuc, setTinTuc] = useState<M_tintuc []>([]);
  

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/tintuc/`)
      .then((res) => res.json())
      .then(data => {
      setTinTuc(data.data);
    });
  }, []);
  

  return (
    <div className=" bg-gray-50">
      <div className=" relative h-60 bg-black bg-opacity-60 flex items-center justify-center text-white text-4xl font-bold">
        <img src="https://png.pngtree.com/thumb_back/fh260/back_our/20190620/ourmid/pngtree-charity-sale-charity-poster-background-image_165549.jpg" className="absolute w-full h-full object-cover opacity-50" />
        <h1 className="z-10">Tin tức</h1>
      </div>

      <div className="gridsys mt-2 items-start container mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="col-span-8 space-y-4">
            {tinTuc.map((tin) => (
            <NewsCard key={tin._id} tin={tin} />
          ))}
          
        </div>
        {/* <Sidebar /> */}
      </div>
    </div>
  );
}
