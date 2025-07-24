/* eslint-disable @typescript-eslint/no-unused-vars */
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import dotenv from "dotenv";


dotenv.config();
const apiurl = process.env.NEXT_PUBLIC_API_URL;
console.log(apiurl);

interface Prop {
    ShowModel: boolean;
    setShowModel: (value: boolean) => void;
    id: string;
}
const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";


export default function GiaiNgan({ ShowModel, setShowModel, id }: Prop) {
    const [stage, setStage] = useState<number>(1);
    const [amount, setamount] = useState<number>(1);

    const handleSubmit = async () => {
        if(stage == 1){
            //call api yeu cau 1

            const res = await fetch(`${apiurl}/chiendich/giaingan/${id}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                },
            });
        }
        else if(stage==2){
            //call api yeu cau 2
        }
    }
    useEffect(() => {
        (async () => {
            const res = await fetch(`${apiurl}/chiendich/giaingan/${id}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                },
            });
            const data = await res.json();
            setStage(data.stage);
            setamount(data.amount);
        })();
    }, [ShowModel, id]);

    if (!ShowModel) return;
    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                onClick={() => setShowModel(false)}
            >
                <div
                    className="bg-white rounded-lg p-3 w-[90%] max-w-md shadow-lg"
                    onClick={(e) => e.stopPropagation()}
                >
                    <h4 className="text-lg text-center font-semibold ">
                        Tạo yêu cầu giải ngân giai đoạn {stage}
                    </h4>

                    {stage == 1 && (
                        <div className="flex flex-col mb-3 gap-2">

                            <p className='m-0'>Số tiền giải ngân sẽ được giải ngân dựa trên các hạng mục chi tiêu bạn đã thêm </p>
                            <h5 className='m-0 flex justify-between'>Số tiền giải ngân: 
                                <p className='text-red-500'> {formatVND(amount)}  </p>
                            </h5>
                        </div>
                    )}

                    <div className="flex gap-1 justify-end p-0 m-0">
                        <Button
                            variant="secondary"
                            color="error"
                            onClick={() => setShowModel(false)}
                            className="m-0"
                        >
                            Hủy
                        </Button>
                        <Button
                            variant="primary"
                            color="error"
                            onClick={handleSubmit}
                            className="m-0"
                        >
                            Xác nhận
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
