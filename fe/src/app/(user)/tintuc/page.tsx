"use client";
import { useEffect, useState } from "react";
import NewsCard from "./NewsCard";
import Sidebar from "./Sidebar";
import Link from "next/link";

export default function NewsPage() {
  const [tinTuc, setTinTuc] = useState<M_tintuc[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; 

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/tintuc/`)
      .then((res) => res.json())
      .then((data) => {
        const sorted = data.data.sort((a: M_tintuc, b: M_tintuc) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        });
        setTinTuc(sorted);
      });
  }, []);

  const totalPages = Math.ceil(tinTuc.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentNews = tinTuc.slice(indexOfFirst, indexOfLast);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div className="bg-gray-50">
      {/* Banner đầu trang */}
      <div className="relative h-60 flex items-center justify-center text-4xl font-bold">
        <img
          src="https://cdn.luatminhkhue.vn/lmk/article/treo-co.jpg"
          className="absolute w-full h-full object-cover"
        />
        {/* Overlay màu tối */}
        <div className="absolute w-full h-full bg-black opacity-60"></div>

        <div className="relative z-10 text-white">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-2">Tin tức</h1>
          <div className="text-sm md:text-base">
            <Link
              href="/"
              className="text-white opacity-80 hover:underline cursor-pointer"
            >
              Trang chủ
            </Link> 
            / 
            <span className="text-white opacity-80 ml-1">Tin tức</span>
          </div>
        </div>
      </div>

      {/* Nội dung + Sidebar */}
      <div className="container mx-auto px-4 py-10 flex flex-col md:flex-row gap-8 items-start">
        {/* Tin tức */}
        <div className="flex-1 space-y-4">
          {currentNews.map((tin) => (
            <NewsCard key={tin._id} tin={tin} />
          ))}

          {/* Phân trang */}
          <div className="flex justify-center mt-6 items-center space-x-2">
            {/* Nút Prev */}
            <button
              onClick={handlePrev}
              disabled={currentPage === 1}
              className={`px-3 py-2 rounded-l font-semibold text-lg h-full m-0 ${
                currentPage === 1
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Trước
            </button>

            {/* Nút số trang */}
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-4 py-2 text-lg font-semibold border-l border-gray-300 h-full ${
                  currentPage === i + 1
                    ? "bg-[#E43359] text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {i + 1}
              </button>
            ))}

            {/* Nút Next */}
            <button
              onClick={handleNext}
              disabled={currentPage === totalPages}
              className={`px-3 py-2 rounded-r font-semibold text-lg h-full m-0 ${
                currentPage === totalPages
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Sau
            </button>
          </div>
        </div>

        {/* Sidebar (desktop bên phải, mobile xuống dưới) */}
        <Sidebar />
      </div>
    </div>
  );
}
