/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Card from "@/components/card";
import axios from "axios";
import Select from "react-select";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const status = [
    {
        label: "Đang kêu gọi",
        value: "inProcess",
    },
    {
        label: "Đang hoạt động",
        value: "waitDisbursement1",
    },
    {
        label: "Thành công",
        value: "success",
    },
    {
        label: "Thất bại",
        value: "fail",
    },
];
const mountselectstatus = ["inProcess","waitDisbursement1","success","fail"]

export default function Chiendich() {
    const searchParams = useSearchParams()
    const [chiendichs, setChiendichs] = useState<M_chiendich[]>([]);
    const [danhmucs, setdanhmucs] = useState<M_danhmucOptions[]>([]);

    const [danhmuc, setdanhmuc] = useState<M_danhmucOptions | null>(null);
    const [sta, setsta] = useState<string | string[] | null>(null);

    const [chiendichshow, setChiendichshow] = useState<M_chiendich[]>([]);
    const [page, setPage] = useState<number>(1);
    const [totalpage, settotalPages] = useState<number>(1);
    const itemperpage = 12;
    const danhmucParam = searchParams.get("danhmuc");
    const statusParam = searchParams.get("status");

    useEffect(() => {
        (async () => {
            
            const data = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/chiendich`
            );
            const datadm = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/danhmuc`
            );

            setChiendichs(data.data);

            const options: M_danhmucOptions[] = datadm.data.map(
                (e: M_danhmuc) => ({
                    label: String(e.name),
                    value: String(e._id),
                })
            );
            setdanhmucs(options);
            
            if(danhmucParam){
                const found = danhmucs.find((dm) => String(dm.value) == String(danhmucParam));
                if (found) setdanhmuc(found);
            }
        })();
    }, []);

    useEffect(() => {
        if(danhmucParam){
            const found = danhmucs.find((dm) => String(dm.value) == String(danhmucParam));
            if (found) setdanhmuc(found);
        }
        
        if(statusParam && mountselectstatus.includes(statusParam || '')){
            setsta(statusParam || '');
        }
    }, [danhmucParam, danhmucs, statusParam]);

    const handleClickPage = (page: number) => {
        setPage(page);
    };

    useEffect(() => {
        if (chiendichs.length <= 0) return;

        if (page > totalpage) {
            setPage(1);
        }

        const filterdanhmuc = danhmuc
            ? chiendichs.filter((e) => e.danhmuc._id === danhmuc.value)
            : chiendichs;

        const filterstatus = sta
            ? filterdanhmuc.filter((e) => e.status === sta || sta.includes(e.status))
            : filterdanhmuc;

        const final = filterstatus.slice(
            page * itemperpage - itemperpage,
            page * itemperpage
        );
        settotalPages(Math.ceil(filterstatus.length / itemperpage));

        setChiendichshow(final);
    }, [danhmuc, chiendichs, sta, page, totalpage]);

    return (
        <div className="gridsys">
            <h4 className="fullcol mt-4">Chiến dịch</h4>
            <div className="fullcol gridsys">
                <Select<{ label: string; value: string }>
                    className="col-span-3"
                    options={danhmucs}
                    onChange={(option) => setdanhmuc(option)}
                    isClearable
                    value={danhmuc}
                />
                <Select<{ label: string; value: string }>
                    className="col-span-3"
                    options={status}
                    value={sta ? status.find((s) => s.value === sta) : null}
                    onChange={(option) => setsta(option ? option.value : null)}
                    isClearable
                />
                {page} / {totalpage}
            </div>

            {chiendichshow.map((item, index) => (
                <Card item={item} key={index} />
            ))}

            {/* pagination */}
            <div className="fullcol flex justify-end">
                <div className="flex">
                    <button
                        onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                        disabled={page === 1}
                    >
                        Previous
                    </button>
                    {Array.from({ length: totalpage }, (_, i) => (
                        <button
                            key={i + 1}
                            onClick={() => handleClickPage(i + 1)}
                            className={`border aspect-square rounded w-[40px] p-0 
                ${page === i + 1 && "bg-blue-400 border-blue-400"}
              `}
                            style={{
                                fontWeight: page === i + 1 ? "bold" : "normal",
                                margin: "0 5px",
                            }}
                        >
                            {i + 1}
                        </button>
                    ))}

                    <button
                        onClick={() =>
                            setPage((prev) => Math.min(prev + 1, totalpage))
                        }
                        disabled={page === totalpage}
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}
