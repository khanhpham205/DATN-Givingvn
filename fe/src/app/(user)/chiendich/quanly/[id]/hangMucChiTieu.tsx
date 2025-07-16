/* eslint-disable @typescript-eslint/no-unused-vars */

import { Button } from "@mui/material";
import { use, useEffect, useState } from "react";
import { Table } from "react-bootstrap";
import AddModal from "./add.modal"

type PageItem = number | "...";

function getPaginate(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 8) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (page <= 4) {
    const head = [1, 2, 3, 4, 5, 6, 7];          // 7 nút
    return [...head, "...", totalPages];         // 7 + 1 = 8 số
  }

  if (page >= totalPages - 3) {
    const tailStart = totalPages - 6;            // 7 số cuối
    const tail = Array.from({ length: 7 }, (_, i) => tailStart + i);
    return [1, "...", ...tail];                  // 1 + 7 = 8 số
  }

  const windowStart = page - 3;                  // lấy 6 số: page‑3 .. page+2
  const window = Array.from({ length: 6 }, (_, i) => windowStart + i); // 6 nút
  return [1,  ...window, "...", totalPages]; // 1 + 6 + 1 = 8 số
}


export default function Hangmucthitieu({ id }: { id: string }) {
    const [items,setItems] = useState<M_HangMucChiTieu[]>([])
    const [page, setPage] = useState(1);
    const [ShowModel, setShowModel] = useState<boolean>(false);

    const itemsPerPage = 11;
    const totalPages = Math.max(1, Math.ceil(items.length / itemsPerPage));
    const sliceStart = (page - 1) * itemsPerPage;
    const currentPageItems = items.slice( sliceStart, sliceStart + itemsPerPage);
    
    
    useEffect(() => {
        (async () => {
            const fe = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/chiendich/hangmucchitieu/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            const a = await fe.json()
            setItems(a.data)
        })();
    }, [id]);

    return (
        <>
            <div className="fullcol">
                <Button onClick={()=>{setShowModel(true)}} className="float-right mb-2" variant="contained"> Thêm các hạng mục chi tiêu</Button>
                <Table bordered hover >
                    <thead>
                        <tr>
                            <th>Tiêu đề</th>
                            <th>Giá</th>
                            <th>Số lượng</th>
                            <th>Tổng</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentPageItems.map((e) => (
                            <tr key={e._id}>
                                <td>{e.title}</td>
                                <td>{e.price.toLocaleString("vi-VN")} ₫</td>
                                <td>{e.quantity}</td>
                                <td>{e.total.toLocaleString("vi-VN")} đ</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </div>

            <AddModal setShowModel={setShowModel} ShowModel={ShowModel} id={id} />
        </>

    );
}
