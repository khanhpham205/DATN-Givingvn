/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import Image from "next/image";

import { MenuItem, Select } from "@mui/material";
import { useEffect, useState } from "react";

import Chart from "@/components/chart";
import DoughnutChart from "@/components/chartdonut";
import HorizontalBarChart from "@/components/chartBarHo";
import Link from "next/link";

interface CampaignData {
  _id: {
    id: string;
    name: string;
  };
  totalAmount: number;
  count: number;
}
export default function Accountpage() {
    const [dataThongke, setDataThongke] = useState<
        { label: string; value: number }[]
    >([]);
    const [dataThongkeChienDich, setDataThongkeChienDich] = useState<CampaignData[]>([]);
    const [chiendichactive, setchiendichactive] = useState<M_chiendich[]>([]);
    const [select, setselect] = useState<string>("daily");
    const [selectcd, setselectcd] = useState<string>("weekly");

    const [tongtienUser, setTongtienUser] = useState<number>(0);
    const [tongtienChiendich, setTongtienChiendich] = useState<number>(0);
    const [tongtienQuyenGop, setTongtienQuyenGop] = useState<number>(0);

    const [songuoidung, setsonguoidung] = useState<number>(0);
    const [sochiendichkeugoi, setsochiendichkeugoi] = useState<number>(0);
    const [sochiendichhoatdong, setsochiendichhoatdong] = useState<number>(0);
    const [soluotquyengop, setsoluotquyengop] = useState<number>(0);


    const labels = dataThongke?.map((item) => item.label);
    const values = dataThongke?.map((item) => item.value);

    const getThongKe = async (type?: string , typecd?:string) => {
        const fe = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/thongke/${type || "daily"}?typecd=${typecd || "monthly"}`,
            {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                },
            }
        );
        const data = await fe.json();
        setDataThongke(data.data);
        setsochiendichkeugoi(data.sochiendichkeugoi);
        setsochiendichhoatdong(data.sochiendichhoatdong);
        setsoluotquyengop(data.soluotquyengop);
        setsonguoidung(data.songuoidung);
        setDataThongkeChienDich(data.chiendichTopDonate);
        if(tongtienUser==0 && tongtienChiendich==0 && tongtienQuyenGop==0){
            setTongtienUser(data.tongtienUser);
            setTongtienChiendich(data.tongtienChiendich);
            setTongtienQuyenGop(data.tongtienQuyenGop);
        }
    };
    useEffect(() => {
        (async () => {
            const fe = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/chiendich/inprocess?limit=3`,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("JWT")}`,
                    },
                }
            );
            const data = await fe.json();
            setchiendichactive(data);
        })();
    }, []);
    useEffect(() => {
        getThongKe(select, selectcd);
    }, [select, selectcd]);

    const dataline = {
        labels: labels,
        datasets: [
            {
                label: "Số Tiền Quyên Góp",
                data: values,
                borderColor: "#4BC0C0",
                backgroundColor: "rgba(75, 192, 192, 0.2)",
                borderWidth: 2,
                pointRadius: 3,
                tension: 0.4,
                fill: true,
            },
        ],
    };

    return (
        <>
            <div className="flex flex-col gap-2 w-full h-full overflow-auto">
                <div className="w-full grid grid-cols-12 gap-2 h-fit ">
                    <div className="bg-gray-800 rounded col-span-3  text-center px-5 py-4 flex flex-col justify-center items-center">
                        Chiến dịch đang kêu gọi
                        <p className="text-2xl font-bold text-blue-500">{sochiendichkeugoi}</p>
                    </div>
                    <div className="bg-gray-800 rounded col-span-3  text-center px-5 py-4 flex flex-col justify-center items-center">
                        Chiến dịch đang hoạt động
                        <p className="text-2xl font-bold text-blue-500">{sochiendichhoatdong}</p>
                    </div>
                    <div className="bg-gray-800 rounded col-span-3  text-center px-5 py-4 flex flex-col justify-center items-center">
                        Tổng số lượt quyên góp
                        <p className="text-2xl font-bold text-blue-500">{soluotquyengop}</p>
                    </div>
                    <div className="bg-gray-800 rounded col-span-3  text-center px-5 py-4 flex flex-col justify-center items-center">
                        Số người dùng 
                        <p className="text-2xl font-bold text-blue-500">{songuoidung}</p>
                    </div>
                    

                    <div className="col-span-7 h-[500px]  bg-gray-800 rounded-lg p-2">
                        <div className="w-full h-full">
                            <div className="flex justify-between items-center">
                                <h5> Các hoạt động quyên góp gần đây </h5>
                                <Select
                                    value={select}
                                    onChange={(e) =>
                                        setselect(e.target.value as string)
                                    }
                                    sx={{
                                        "& .MuiOutlinedInput-notchedOutline": {
                                            borderColor: "white",
                                        },
                                        "&:hover .MuiOutlinedInput-notchedOutline":
                                            {
                                                borderColor: "white",
                                            },
                                        "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                            {
                                                borderColor: "white",
                                            },
                                        color: "white",
                                    }}
                                >
                                    <MenuItem value="daily">Ngày</MenuItem>
                                    <MenuItem value="weekly">Tuần</MenuItem>
                                    <MenuItem value="monthly">Tháng</MenuItem>
                                    <MenuItem value="quarterly">Quý</MenuItem>
                                    <MenuItem value="yearly">Năm</MenuItem>
                                </Select>
                            </div>
                            <Chart data={dataline} />
                        </div>
                    </div>

                    <div className="col-span-5 ">
                        <div className="mb-2 bg-gray-800 rounded-lg p-2">
                            <div className="flex justify-between items-center">
                                <h5> 
                                    Các chiến dịch được quyên góp nhiều nhất 
                                    {
                                        selectcd=='daily'? ' hôm nay':
                                        selectcd=='weekly'? ' tuần này ':
                                        selectcd=='monthly'? ' tháng này':
                                        selectcd=='quarterly'? ' quý này':
                                        selectcd=='yearly'? ' năm nay': ' hôm nay'
                                    }
                                </h5>
                                <Select
                                    value={selectcd}
                                    onChange={(e) =>
                                        setselectcd(e.target.value as string)
                                    }
                                    sx={{
                                        "& .MuiOutlinedInput-notchedOutline": {
                                            borderColor: "white",
                                        },
                                        "&:hover .MuiOutlinedInput-notchedOutline":
                                            {
                                                borderColor: "white",
                                            },
                                        "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                            {
                                                borderColor: "white",
                                            },
                                        color: "white",
                                    }}
                                >
                                    <MenuItem value="daily">Ngày</MenuItem>
                                    <MenuItem value="weekly">Tuần</MenuItem>
                                    <MenuItem value="monthly">Tháng</MenuItem>
                                    <MenuItem value="quarterly">Quý</MenuItem>
                                    <MenuItem value="yearly">Năm</MenuItem>
                                </Select>
                            </div>
                            <div className=" flex justify-center items-center">
                                <HorizontalBarChart data1={dataThongkeChienDich} />
                            </div>
                        </div>

                        <div className="bg-gray-800 rounded-lg p-2 mt-2 flex flex-col gap-2">
                            <h5 className='border-b-1 pb-1 mb-3'>Các chiến dịch đang chạy</h5>
                            {chiendichactive?.map((item, index) => {
                                if (!item) return null;
                                return (
                                    <Link
                                        href={`/chiendich/${item._id}`}
                                        key={index}
                                        className="flex gap-2 w-full"
                                    >
                                        <img
                                            src={item.thumbnail}
                                            alt={item.name}
                                            width={10}
                                            height={10}
                                            className="bg-gray-200 gap-0 !w-25  !aspect-square object-cover rounded"
                                        />


                                        <div className=" w-full gap-1 flex justify-between flex-col">
                                            <h4 className='text-white'> {item.name} </h4>

                                            <div className="col-span-8 flex gap-2 p-1 w-full bg-gray-700 rounded">
                                                <img
                                                    src={item.tacGia?.avatar || "/user.png"}
                                                    alt={item.name}
                                                    width={150}
                                                    height={150}
                                                    className="!w-9 !h-9 aspect-square object-cover rounded"
                                                />
                                                <h5 className="m-0">{item.tacGia?.name}</h5>
                                            </div>
                                            <div className="col-span-8 w-full h-2 bg-gray-400 rounded-full flex flex-row items-center self-end">
                                                <div
                                                    style={{
                                                        width: `${Math.round(
                                                            (item.current /
                                                                item.target) *
                                                                100
                                                        )}%`,
                                                    }}
                                                    className="h-full bg-blue-500 rounded-full "
                                                ></div>

                                                <p className=" m-0 pl-1 text-xs  text-white z-1">
                                                    {Math.round(
                                                        (item.current /
                                                            item.target) *
                                                            100
                                                    )}
                                                    %
                                                </p>
                                            </div>

                                        </div>
                                    </Link>
                                );
                            })}
                            <Link className='text-center mt-3' href="admin/chiendich">Tất cả Chiến Dịch</Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
