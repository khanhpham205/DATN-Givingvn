"use client";
import { useState, useEffect } from "react";
import { Search, Newspaper } from "lucide-react";

export default function Sidebar() {
  const [allNews, setAllNews] = useState<M_tintuc[]>([]);
  const [filteredNews, setFilteredNews] = useState<M_tintuc[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/tintuc`)
      .then((res) => res.json())
      .then((data) => {
        const sorted = data.data.sort((a: M_tintuc, b: M_tintuc) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        });

        setAllNews(sorted);
        setFilteredNews(sorted.slice(0, 5));
      });
  }, []);

  useEffect(() => {
    const filtered = allNews
      .filter((n) => n.title.toLowerCase().includes(search.toLowerCase()))
      .slice(0, 5);
    setFilteredNews(filtered);
  }, [search, allNews]);

  return (
    <aside className="w-80 self-start rounded-xl shadow-lg overflow-hidden">
      {/* Ô tìm kiếm (màu #E43359) */}
      <div className="bg-[#E43359] text-white p-4">
        <h3 className="font-semibold text-lg mb-1">Tìm kiếm</h3>
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Nhập từ khóa ..."
            className="w-full h-10 pl-4 pr-10 rounded-full border border-pink-100 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#E43359]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-[#E43359] w-5 h-5 pointer-events-none" />
        </div>
      </div>

      {/* Tin tức mới nhất (màu trắng) */}
      <div className="bg-white text-gray-900 p-4">
        <h4 className="font-semibold text-lg mb-2">Tin tức mới nhất</h4>
        <ul className="space-y-2 text-sm">
          {filteredNews.map((news) => (
            <li key={news._id}>
              <a
                href={`/tintuc/${news._id}`}
                className="flex items-center gap-2 text-gray-800 hover:text-[#E43359] hover:underline"
              >
                <Newspaper className="w-5 h-5 text-[#E43359]" />
                {news.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
