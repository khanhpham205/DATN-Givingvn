/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import Chart from "@/components/chart";
import DoughnutChart from "@/components/chartdonut";
import { MenuItem, Select} from "@mui/material";
import { useEffect, useState } from "react";



export default function Accountpage(){
    const [dataThongke, setDataThongke] = useState<{label:string;value:number}[]>([])
    const [select, setselect] = useState<string>('daily')

    const labels = dataThongke.map(item => item.label)
    const values = dataThongke.map(item => item.value)

    const Mount = async(type?:string)=>{
        const fe = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/thongke/${type || 'daily'}`,{
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('JWT')}`
            }
        })
        const data = await fe.json()
        setDataThongke(data.data)
    }
    // useEffect(()=>{
    //     Mount()
    // },[])
    useEffect(()=>{
        Mount(select)
    },[select])
    const dataline = {
        labels: labels,
        datasets: [
            {
                label: 'Số Tiền Quyên Góp',
                data: values,
                borderColor: '#4BC0C0',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderWidth: 2,
                pointRadius: 3,
                tension: 0.4,
                fill: true,
              }
        ],
    };
    
    return(<>
        <div className='flex flex-col gap-2 w-full h-full overflow-auto'>

            <div className="w-full grid grid-cols-10 gap-2 h-fit ">
                <div className="col-span-6 h-full bg-gray-800 rounded-lg p-2">
                    <div className="flex justify-between items-center">

                        <h5> Các hoạt động quyên góp gần đây </h5>
                        <Select
                            value={select}
                            onChange={(e) => setselect(e.target.value as string)}
                            sx={{
                                '& .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'white',
                                },
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'white',
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'white',
                                },
                                color: 'white',
                            }}
                        >
                            <MenuItem value="daily">Ngày</MenuItem>
                            <MenuItem value="weekly">Tuần</MenuItem>
                            <MenuItem value="monthly">Tháng</MenuItem>
                            <MenuItem value="quarterly">Quý</MenuItem>
                            <MenuItem value="yearly">Năm</MenuItem>
                        </Select>
                    </div>
                    <Chart data = {dataline}/>
                    
                </div>
                <DoughnutChart 
                    className="col-span-4 h-fit bg-gray-800  rounded-lg p-2" 
                    name="Thống kê nguồn tiền" 
                />
                
            </div>
            
        </div>
    </>)
}