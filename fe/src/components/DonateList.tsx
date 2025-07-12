/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import Table from "react-bootstrap/Table";

const PAGE_BUFFER_START = 3; // luôn show 1,2,3
const PAGE_BUFFER_END = 2; // luôn show cuối‑1, cuối
const PAGE_WINDOW_AROUND = 2; // ±2 quanh trang hiện tại

const getpanate = (page: number, totalPages: number) => {
    const itemsPerPage = 1;
    const a =
        page == 1
            ? [1, 2, 3, 4, 5, 6, 7]
            : [
                  page - 2,
                  page - 1,
                  page,
                  page + 1,
                  page + 2,
                  page + 3,
                  "...",
                  totalPages,
              ];

    return [1, totalPages];
};

type PageItem = number | "...";

function getPaginate(page: number, totalPages: number): PageItem[] {
  /* --- Tổng trang < 8: show hết --- */
  if (totalPages <= 8) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  /* --- 1) Đoạn đầu (page ≤ 4) -> 1‑7 + last --- */
  if (page <= 4) {
    const head = [1, 2, 3, 4, 5, 6, 7];          // 7 nút
    return [...head, "...", totalPages];         // 7 + 1 = 8 số
  }

  /* --- 2) Đoạn cuối (page ≥ totalPages‑3) -> first + 7 số cuối --- */
  if (page >= totalPages - 3) {
    const tailStart = totalPages - 6;            // 7 số cuối
    const tail = Array.from({ length: 7 }, (_, i) => tailStart + i);
    return [1, "...", ...tail];                  // 1 + 7 = 8 số
  }

  /* --- 3) Ở giữa -> first + 6 số (page‑3 .. page+2) + last --- */
  const windowStart = page - 3;                  // lấy 6 số: page‑3 .. page+2
  const window = Array.from({ length: 6 }, (_, i) => windowStart + i); // 6 nút
  return [1,  ...window, "...", totalPages]; // 1 + 6 + 1 = 8 số
}

export default function DonateList({ id }: { id: string }) {
    const [donateList, setDonateList] = useState<M_Donation[]>([]);
    const [page, setPage] = useState(1);

    const itemsPerPage = 10;
    const totalPages = Math.max(1, Math.ceil(donateList.length / itemsPerPage));
    const sliceStart = (page - 1) * itemsPerPage;
    const currentPageItems = donateList.slice(
        sliceStart,
        sliceStart + itemsPerPage
    );
    const visiblePages = getPaginate(page, totalPages);

    /* ------------- data fetch ------------- */
    useEffect(() => {
        (async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/chiendich/quyengop/${id}`,
                    { headers: { "Content-Type": "application/json" } }
                );
                if (!res.ok) throw new Error("Fail fetch donate list");
                setDonateList(await res.json());
                setPage(1);
            } catch (e) {
                console.error(e);
            }
        })();
    }, [id]);
    
    return (
        <div className="fullcol">
            {donateList.length === 0 ? (
                <div className="flex justify-center">
                    <h4>Chiến dịch chưa có lượt ủng hộ nào</h4>
                </div>
            ) : (
                <>
                    <Table bordered hover>
                        <thead>
                            <tr>
                                <th>Tên người ủng hộ</th>
                                <th>Số tiền</th>
                                <th>Ngày ủng hộ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentPageItems.map((e) => (
                                <tr key={e._id}>
                                    <td>{e.user?.info_name || e.user.name}</td>
                                    <td>
                                        {e.amount.toLocaleString("vi-VN")} ₫
                                    </td>
                                    <td>
                                        {new Date(
                                            e.transactionDate
                                        ).toLocaleDateString("vi-VN")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>

                    {/* ---- Pagination ---- */}
                    {totalPages> 1 && 
                    <div className="fullcol flex justify-end">
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() =>
                                    setPage((p) => Math.max(p - 1, 1))
                                }
                                disabled={page === 1}
                                className="h-10 px-4 border rounded disabled:opacity-40"
                            >
                                Trước
                            </button>

                            {visiblePages.map((item, idx) =>
                                item === "..." ? (
                                    <span
                                        key={`ellipsis-${idx}`}
                                        className="px-2"
                                    >
                                        …
                                    </span>
                                ) : (
                                    <button
                                        key={item}
                                        onClick={() => setPage(item)}
                                        className={`border aspect-square rounded w-10 h-10 m-0
                                            ${
                                                page === item
                                                    ? "bg-blue-400 border-blue-400 font-bold text-white"
                                                    : ""
                                            }
                                        `}
                                    >{item}</button>
                                )
                            )}

                            <button
                                onClick={() =>
                                    setPage((p) => Math.min(p + 1, totalPages))
                                }
                                disabled={page === totalPages}
                                className="h-10 m-0 py-0 px-4 border rounded disabled:opacity-40"
                            >Sau</button>
                        </div>
                    </div>
                    }
                </>
            )}
        </div>
    );
}
