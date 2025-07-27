/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";


import VNInput from "@/components/VNCurrencyInput";

const apiurl = process.env.NEXT_PUBLIC_API_URL;
const formatVND = (value: number) => value.toLocaleString("vi-VN") + " VND";
interface Prop {
    ShowModel: boolean;
    setShowModel: (value: boolean) => void;
    id: string;
}


export default function GiaiNgan({ ShowModel, setShowModel, id }: Prop) {
    const [stage, setStage] = useState<number>(1);
    const [amount, setamount] = useState<number>();
    const [stk, setstk] = useState<string>("");


    const [amountin, setamountin] = useState<string>('100.000');
    const [current, setcurrent] = useState<number>();
    const [depositholding, setdepositholding] = useState<number>(0);


    const callgiaingan1 = async () => {
        const res = await fetch(`${apiurl}/chiendich/giaingan/${id}`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                stk: stk,
            }),
        });
        switch (res.status) {
            case 200:
                toast.success("Yêu cầu giải ngân thành công");
                setShowModel(false);
                break;
            case 400:
                toast.error("Vui lòng nhập số tài khoản nhận tiền");
                break;
            case 405:
                toast.error("Bạn đã có yêu cầu giải ngân đang chờ xử lý, Vui lòng chờ xử lý");
                break;
            case 404:
                toast.error("Không tìm thấy chiến dịch");
                break;
            case 401:
                toast.error("Bạn không có quyền truy cập, chỉnh sửa chiến dịch này");
                break;
            case 402:
                toast.error("Chiến dịch không thể giải ngân");
                break;
            case 403:
                toast.error("Số tiền giải ngân không hợp lệ");
                break;
            default:
                toast.error("Lỗi không xác định");
                break;
        }        
    }

    const callgiaingan23 = async () => {
        const res = await fetch(`${apiurl}/chiendich/giaingan/${id}`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                stk: stk,
                amountinput: Number(parseInt(amountin.replace(/\./g, ""), 10)),
            }),
        });
    }


    const handleSubmit = async () => {
        if(stk == ""){
            toast.error("Vui lòng nhập số tài khoản nhận tiền");
            return;
        }
        switch(stage){
            case 1:
                await callgiaingan1()
                break;
            case 2:
                await callgiaingan23()
                break;
            case 3:
                await callgiaingan23()
                break;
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
            setcurrent(data.current);
            setdepositholding(data.depositholding);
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
                                <p className='text-red-500 m-0'> {formatVND(amount || 0)} </p>
                            </h5>
                        </div>
                    )}

                    {(stage == 2 || stage == 3) && (
                        <div className="flex flex-col mb-3 gap-2">
                            <p className='m-0'>Số tiền còn lại (chưa tính thế chân): {formatVND(current || 0)}</p>
                            <p className='m-0'>Số tiền thế chân còn lại: {formatVND(depositholding)}</p>
                            <label htmlFor="stk">Số tiền cần giải ngân: </label>
                            <VNInput
                                max={current || 0}
                                value={amountin}
                                onChange={setamountin}
                            />
                        </div>
                    )}

                    <div >
                        <label htmlFor="stk">Số tài khoản nhận tiền (MoMo):</label>
                        <input 
                            type="number" 
                            className="m-0" id="stk" 
                            placeholder="Số tài khoản / SDT MoMo"
                            required={true}
                            value={stk}
                            onChange={(e) => setstk(e.target.value)} 
                        />
                    </div>

                    <div className="flex gap-1 justify-end p-0 m-0 mt-3">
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
