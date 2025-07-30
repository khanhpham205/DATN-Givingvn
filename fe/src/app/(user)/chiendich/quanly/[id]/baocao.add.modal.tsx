/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";

import VNInput from "@/components/VNCurrencyInput";
import { useCreateBlockNote } from "@blocknote/react";

const apiurl = process.env.NEXT_PUBLIC_API_URL;
const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";
interface Prop {
    ShowModel: boolean;
    setShowModel: (value: boolean) => void;
    id: string;
}

interface descfile {
    id: string;
    file: File;
}

export default function Baocao({ ShowModel, setShowModel, id }: Prop) {

    const [descfiles, setdescfiles] = useState<descfile[]>([]);


    const editor = useCreateBlockNote({
        uploadFile: async (file) => {
            console.log("uploadFile", file);
            const url = URL.createObjectURL(file);
            setdescfiles((prev) => [...prev, { id: url, file: file }]);
            return url;
        },
    });

    
    if (!ShowModel) return;
    return (<>bao cao</>
    );
}
