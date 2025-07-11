/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import axios from "axios";
import { use, useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@mui/material";
import Loading from "@/components/loadingPage";
import VNInput from "@/components/VNCurrencyInput";
import Blocknotereader from "@/components/blocknotereader";
import { Bookmark } from "lucide-react";
import { toast } from "react-toastify";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";
import { useAuth } from "@/Authcontext";

import GooeyNav from "@/components/ui/GooeyNav";
import { useRouter } from "next/navigation";

const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";

interface Prop {
    params: Promise<{ id: string }>;
}

export default function Chiendichdetail({ params }: Prop) {
    
    const { user } = useAuth();
    
    return (<>

        <h5>hiển thị các chiến dịch của ngh dùng đã tạo</h5>
        <p>nếu chưa đăng nhập hiển thị Button Link sang trang đăng nhập</p>
        <p>nếu ko có chiến dịch hiển thị tài khoản chưa tạo chiến dịch từ thiện nào</p>
    </>);
}
