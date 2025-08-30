/* eslint-disable @typescript-eslint/no-unused-vars */

import { Button } from '@mui/material';
import { use, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import useSWR, { Fetcher, mutate } from 'swr';

type PageItem = number | '...';

function getPaginate(page: number, totalPages: number): PageItem[] {
    if (totalPages <= 8) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (page <= 4) {
        const head = [1, 2, 3, 4, 5, 6, 7]; // 7 nút
        return [...head, '...', totalPages]; // 7 + 1 = 8 số
    }

    if (page >= totalPages - 3) {
        const tailStart = totalPages - 6; // 7 số cuối
        const tail = Array.from({ length: 7 }, (_, i) => tailStart + i);
        return [1, '...', ...tail]; // 1 + 7 = 8 số
    }

    const windowStart = page - 3; // lấy 6 số: page‑3 .. page+2
    const window = Array.from({ length: 6 }, (_, i) => windowStart + i); // 6 nút
    return [1, ...window, '...', totalPages]; // 1 + 6 + 1 = 8 số
}

export default function Hangmucthitieu({
    id,
    chiendichstatus,
}: {
    id: string;
    chiendichstatus: string;
}) {
    const fetcherWithJWT: Fetcher<M_HangMucChiTieu[]> = async (url: string) => {
        const res = await fetch(url, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                'Content-Type': 'application/json',
            },
        });
        const a = await res.json();
        return a.data;
    };
    const { data = [] } = useSWR(
        `${process.env.NEXT_PUBLIC_API_URL}/chiendich/hangmucchitieu/${id}`,
        fetcherWithJWT,
        {
            revalidateIfStale: true,
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
        },
    );

    const [page, setPage] = useState(1);

    const itemsPerPage = 10;
    const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));
    const sliceStart = (page - 1) * itemsPerPage;
    const currentPageItems = data.slice(sliceStart, sliceStart + itemsPerPage);
    const visiblePages = getPaginate(page, totalPages);

    const handleUpload = async () => {
        const input = document.getElementById(
            'filefilehangmucchitieu',
        ) as HTMLInputElement;

        if (input && input.files && input.files[0]) {
            const file = input.files[0];
            const formData = new FormData();
            formData.append('hangmucchitieu', file);
            const Promisehandle = fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/chiendich/hangmucchitieu/add/${id}`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                    },
                    body: formData,
                },
            )
                .then((e) => e.json())
                .then((response: { success: boolean; message: string }) => {
                    if (response.success) {
                        mutate(
                            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/hangmucchitieu/${id}`,
                        );
                        if (input) input.value = '';
                        return response;
                    }
                    throw new Error(response.message || 'Request failed');
                });
            toast.promise(Promisehandle, {
                pending: 'Đang xử lý...',
                success: {
                    render({ data }) {
                        if (input) input.value = '';
                        return data.message;
                    },
                },
                error: {
                    render({ data }) {
                        return String(data).includes('Error: ')
                            ? String(data).split('Error: ')[1]
                            : 'Request failed';
                    },
                },
            });
        } else {
            input?.click();
        }
    };

    return (
        <div className="fullcol">
            {![
                'waitDisbursement2',
                'waitDisbursement3',
                'success',
                'fail',
            ].includes(chiendichstatus) && (
                <>
                    <Button
                        className="float-right mb-2"
                        variant="outlined"
                        onClick={() => {
                            document
                                .getElementById('filefilehangmucchitieu')
                                ?.click();
                        }}
                        // onClick={handleUpload}
                    >
                        <input
                            type="file"
                            accept=".xlsx"
                            onChange={handleUpload}
                            hidden
                            id="filefilehangmucchitieu"
                        />
                        Đổi/Thêm hạng mục chi tiêu
                    </Button>

                    <a
                        className="float-left mb-2"
                        href="/filemau_hangmucchitieu.xlsx"
                        download
                    >
                        File mẫu hạng mục chi tiêu
                    </a>
                </>
            )}

            <Table bordered hover>
                <thead>
                    <tr>
                        <th>Tiêu đề</th>
                        <th>Giá</th>
                        <th>Số lượng</th>
                        <th>Tổng</th>
                    </tr>
                </thead>
                <tbody>
                    {currentPageItems?.map((e) => (
                        <tr key={e._id}>
                            <td>{e.title}</td>
                            <td>{e.price.toLocaleString('vi-VN')} ₫</td>
                            <td>{e.quantity}</td>
                            <td>{e.total.toLocaleString('vi-VN')} đ</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
            {/* ---- Pagination ---- */}
            {totalPages > 1 && (
                <div className="fullcol flex justify-end">
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setPage((p) => Math.max(p - 1, 1))}
                            disabled={page === 1}
                            className="h-10 px-4 border rounded disabled:opacity-40"
                        >
                            Trước
                        </button>

                        {visiblePages.map((item, idx) =>
                            item === '...' ? (
                                <span key={`ellipsis-${idx}`} className="px-2">
                                    …
                                </span>
                            ) : (
                                <button
                                    key={item}
                                    onClick={() => setPage(item)}
                                    className={`border aspect-square rounded w-10 h-10 m-0
                                            ${
                                                page === item
                                                    ? 'bg-blue-400 border-blue-400 font-bold text-white'
                                                    : ''
                                            }
                                        `}
                                >
                                    {item}
                                </button>
                            ),
                        )}

                        <button
                            onClick={() =>
                                setPage((p) => Math.min(p + 1, totalPages))
                            }
                            disabled={page === totalPages}
                            className="h-10 m-0 py-0 px-4 border rounded disabled:opacity-40"
                        >
                            Sau
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
