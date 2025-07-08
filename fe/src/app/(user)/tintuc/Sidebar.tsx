// "use client";
// import { useState, useEffect } from "react";

// export default function Sidebar() {
//   const [latestNews, setLatestNews] = useState<{ _id: string; tieude: string }[]>([]);
//   const [search, setSearch] = useState("");

//   useEffect(() => {
//     fetch("/api/tintuc?limit=5")
//       .then((res) => res.json())
//       .then((data) => setLatestNews(data));
//   }, []);

//   return (
//     <aside className="col-span-4 self-start bg-[#E43359] rounded-xl shadow p-4 space-y-6">
//       <div>
//         <h3 className="font-semibold text-lg mb-2">Tìm kiếm</h3>
//         <div className="flex">
//           <input
//             type="text"
//             placeholder="Nhập từ khóa..."
//             className="flex-1 border rounded-l px-3 py-2"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//           <button className="bg-white-600 text-white px-4 rounded-r">🔍</button>
//         </div>
//       </div>

//       <div>
//         <h4 className="font-semibold text-lg mb-2">Tin tức mới nhất</h4>
//         <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
//           {latestNews.map((news) => (
//             <li key={news._id}>{news.tieude}</li>
//           ))}
//         </ul>
//       </div>
//     </aside>
//   );
// }
