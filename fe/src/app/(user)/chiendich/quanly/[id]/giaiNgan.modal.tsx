/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

import VNInput from '@/components/VNCurrencyInput';

const apiurl = process.env.NEXT_PUBLIC_API_URL;
const formatVND = (value: number) => value.toLocaleString('vi-VN') + ' VND';
interface Prop {
    ShowModel: boolean;
    setShowModel: (value: boolean) => void;
    id: string;
}

export default function GiaiNgan({ ShowModel, setShowModel, id }: Prop) {
    const [stage, setStage] = useState<number>(1);
    const [amount, setamount] = useState<number>();
    const [file, setfile] = useState<File | null>(null);
    const [files, setfiles] = useState<File[]>([]);
    const [stk, setstk] = useState<string>('');

    const [amountin, setamountin] = useState<string>('100.000');
    const [current, setcurrent] = useState<number>();
    const [depositholding, setdepositholding] = useState<number>(0);

    const callgiaingan1 = async () => {
        const res = await fetch(`${apiurl}/chiendich/giaingan/${id}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                stk: stk,
            }),
        });
        switch (res.status) {
            case 200:
                toast.success('Yêu cầu giải ngân thành công');
                setShowModel(false);
                break;
            case 400:
                toast.error('Vui lòng nhập số tài khoản nhận tiền');
                break;
            case 405:
                toast.error(
                    'Bạn đã có yêu cầu giải ngân đang chờ xử lý, Vui lòng chờ xử lý',
                );
                break;
            case 404:
                toast.error('Không tìm thấy chiến dịch');
                break;
            case 401:
                toast.error(
                    'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này',
                );
                break;
            case 402:
                toast.error('Chiến dịch không thể giải ngân');
                break;
            case 403:
                toast.error('Số tiền giải ngân không hợp lệ');
                break;
            case 406:
                toast.error('Vui lòng nhập các hạng mục chi tiêu trước');
                break;
            default:
                toast.error('Lỗi không xác định');
                break;
        }
    };

    const callgiaingan23 = async () => {
        if (!files || files.length == 0)
            return toast.error(
                'Vui lòng chọn ảnh minh chứng sử dụng số tiền đã giải ngân',
            );
        const formData = new FormData();
        formData.append('stk', stk);
        formData.append(
            'amountinput',
            String(parseInt(amountin.replace(/\./g, ''), 10)),
        );
        // formData.append("filesudung", JSON.stringify(files));
        files.forEach((file) => {
            formData.append('filesudung', file);
        });

        const res = await fetch(`${apiurl}/chiendich/giaingan/${id}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('JWT')}`,
            },
            body: formData,
        });
        switch (res.status) {
            case 200:
                toast.success('Yêu cầu giải ngân thành công');
                setShowModel(false);
                break;
            case 400:
                toast.error('Vui lòng nhập số tài khoản nhận tiền');
                break;
            case 405:
                toast.error(
                    'Bạn đã có yêu cầu giải ngân đang chờ xử lý, Vui lòng chờ xử lý',
                );
                break;
            case 404:
                toast.error('Không tìm thấy chiến dịch');
                break;
            case 401:
                toast.error(
                    'Bạn không có quyền truy cập, chỉnh sửa chiến dịch này',
                );
                break;
            case 402:
                toast.error('Chiến dịch không thể giải ngân');
                break;
            case 403:
                toast.error('Số tiền giải ngân không hợp lệ');
                break;
            case 406:
                toast.error('Vui lòng nhập các hạng mục chi tiêu trước');
                break;
            default:
                toast.error('Lỗi không xác định');
                break;
        }
    };

    const handleChangeImg = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!!file) setfile(file);
    };
    const handleChangeImgs = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files;
        if (!!file) setfiles(file ? Array.from(file) : []);
    };

    const handleSubmit = async () => {
        if (stk == '') {
            toast.error('Vui lòng nhập số tài khoản nhận tiền');
            return;
        }
        switch (stage) {
            case 1:
                await callgiaingan1();
                break;
            case 2:
                await callgiaingan23();
                break;
            case 3:
                await callgiaingan23();
                break;
        }
    };

    useEffect(() => {
        (async () => {
            const res = await fetch(`${apiurl}/chiendich/giaingan/${id}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('JWT')}`,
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
                            <p className="m-0">
                                Số tiền giải ngân sẽ được giải ngân dựa trên các
                                hạng mục chi tiêu bạn đã thêm{' '}
                            </p>
                            <h5 className="m-0 flex justify-between">
                                Số tiền giải ngân:
                                <p className="text-red-500 m-0">
                                    {' '}
                                    {formatVND(amount || 0)}{' '}
                                </p>
                            </h5>
                        </div>
                    )}

                    {(stage == 2 || stage == 3) && (
                        <div className="flex flex-col mb-3 gap-2">
                            <p className="m-0">
                                Số tiền còn lại (chưa tính thế chân):{' '}
                                {formatVND(current || 0)}
                            </p>
                            <p className="m-0">
                                Số tiền thế chân còn lại:{' '}
                                {formatVND(depositholding)}
                            </p>

                            {/* <div className="">
                                <label
                                    className=" relative w-full h-full flex justify-center items-center"
                                    htmlFor="img"
                                >
                                    <img
                                        className="aspect-square object-cover w-full h-full rounded-lg"
                                        src={
                                            file
                                                ? URL.createObjectURL(file)
                                                : "/blankimg.png"
                                        }
                                        alt="imgpreview"
                                    />

                                    <div
                                        className="
                                            absolute top-[50%] left-[50%] -translate-1/2 border-blue-700 h-fit  w-55 px-3 py-1 rounded 
                                            text-blue-700 border-1 font-bold
                                            hover:bg-blue-700 hover:text-white 
                                        "
                                    >
                                        Minh chứng sử dụng số tiền đã giải ngân
                                    </div>
                                </label>
                                <input
                                    onChange={handleChangeImg}
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    id="img"
                                    hidden
                                    required
                                />
                            </div> */}
                            <div className=" bg-gray-200 px-2 py-2 rounded-lg">
                                <h5>
                                    Ảnh minh chứng sử dụng số tiền đã giải ngân:
                                </h5>
                                <ul className="flex  items-center gap-2 p-0">
                                    {files.map((file, index) => (
                                        <li key={index}>
                                            <img
                                                className=" bg-gray-300 w-30 aspect-square object-cover rounded-lg"
                                                src={URL.createObjectURL(file)}
                                                alt={`file-${index}`}
                                                title={file.name}
                                            />
                                        </li>
                                    ))}
                                </ul>
                                <label
                                    className=" 
                                        relative h-full flex justify-center items-center bg-blue-500 px-3 py-2 rounded text-white cursor-pointer 
                                        hover:bg-blue-600 transition-colors duration-200
                                        w-fit
                                    "
                                    htmlFor="imgs"
                                >
                                    Thêm / đổi ảnh minh chứng
                                </label>

                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    onChange={handleChangeImgs}
                                    multiple
                                    id="imgs"
                                    hidden
                                    required
                                />
                            </div>
                            <label htmlFor="stk">Số tiền cần giải ngân: </label>
                            <VNInput
                                max={
                                    (current || 0) + Number(depositholding || 0)
                                }
                                value={amountin}
                                onChange={setamountin}
                            />
                        </div>
                    )}

                    <div>
                        <label htmlFor="stk">
                            Số tài khoản nhận tiền (MoMo):
                        </label>
                        <input
                            type="number"
                            className="m-0"
                            id="stk"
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
