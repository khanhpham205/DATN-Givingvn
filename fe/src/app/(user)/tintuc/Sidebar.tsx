"use client";
import { useState, useEffect } from "react";
import { Search } from 'lucide-react';
import { Newspaper } from 'lucide-react';

export default function Sidebar() {
    const [allNews, setAllNews] = useState<M_tintuc[]>([]);
    const [filteredNews, setFilteredNews] = useState<M_tintuc[]>([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/tintuc`)
            .then((res) => res.json())
            .then((data) => {
                setAllNews(data.data);
                setFilteredNews(data.data.slice(0, 5));
            });
    }, []);

    useEffect(() => {
        const filtered = allNews
            .filter((n) =>
                n.title.toLowerCase().includes(search.toLowerCase())
            )
            .slice(0, 5);

        setFilteredNews(filtered);
    }, [search, allNews]);

    return (
        <aside className="col-span-4 self-start bg-blue-600 rounded-xl shadow-lg p-4 space-y-6 text-white">
            <div>
                <h3 className="font-semibold text-lg mb-2">Tìm kiếm</h3>
                <div className="relative w-full max-w-xs">
                    <input
                        type="text"
                        placeholder="Nhập từ khóa ..."
                        className="w-full h-10 pl-4 pr-10 rounded-full border border-gray-300 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 w-5 h-5 pointer-events-none" />
                </div>
            </div>

            <div>
                <h4 className="font-semibold text-lg mb-2 text-white">Tin tức mới nhất</h4>
                <ul className="space-y-2 text-sm">
                    {filteredNews.map((news) => (
                        <li key={news._id}>
                            <a
                                href={`/tintuc/${news._id}`}
                                className="flex items-center gap-2 text-white hover:text-yellow-300 hover:underline"
                            >
                                <Newspaper className="w-5 h-5" />
                                {news.title}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </aside>
    );
}
