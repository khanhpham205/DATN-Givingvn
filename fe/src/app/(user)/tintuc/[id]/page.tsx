/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { use } from "react";
import { Button } from "@mui/material";
import Loading from "@/components/loadingPage";
import Blocknotereader from "@/components/blocknotereader";
import { toast } from "react-toastify";
import Link from "next/link";

interface Prop {
    params: Promise<{ id: string }>;
}

export default function TintucDetailPage({ params }: Prop) {
    const { id } = use(params);
    const [tinTuc, setTinTuc] = useState<M_tintuc | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/tintuc/byid/${id}`)
            .then((res) => res.json())
            .then((data) => {
                setTinTuc(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Lỗi fetch tin tức:", err);
                setLoading(false);
            });
    }, []);

    if (!tinTuc)
        return <div className="text-center py-8">Không tìm thấy bài viết</div>;

    return (<>
        { loading ? <Loading />: 
        <div className="max-w-4xl mx-auto px-4 py-6">
            {/* Breadcrumb */}
            <div className="text-sm text-gray-500 mb-4">
                <Link href="/" className="hover:underline">
                    Trang chủ
                </Link>{" "}
                &gt;{" "}
                <Link href="/tintuc" className="hover:underline">
                    Tin tức
                </Link>{" "}
                &gt; <span className="text-black">{tinTuc.title}</span>
            </div>

            <h1 className="text-3xl font-bold mb-2">{tinTuc.title}</h1>

            <div className="mb-6 fullcol bg-gray-200">
                {/* <Image
                // src={tinTuc.image || "http://localhost:9000${tin.image}"}
                alt={tinTuc.title || "Ảnh tin tức"}
                width={900}
                height={500}
                className="w-full h-auto object-cover rounded"
                /> */}
            </div>

            {/* Nội dung bài viết */}
            <Blocknotereader content={tinTuc.content} />
        </div>
        }
    </>
    );
}
