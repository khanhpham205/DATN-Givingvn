import React from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

// đăng ký chart.js
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

// kiểu dữ liệu từ aggregate
interface CampaignData {
    _id: {
        id: string;
        name: string;
    };
    totalAmount: number;
    count: number;
}

interface HorizontalBarChartProps {
    data1: CampaignData[];
}

const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({ data1 }) => {
    const labels = data1?.map((item) => {
        const name = item._id.name;
        return name.length > 15 ? name.slice(0, 15) + "…" : name;
    });
    const values = data1?.map((item) => item.totalAmount);

    const data = {
        labels,
        datasets: [
            {
                label: "Số tiền quyên góp",
                data: values,
                backgroundColor: "cyan",
            },
        ],
    };

    const options = {
        indexAxis: "y" as const,
        responsive: true,
        plugins: {
            legend: {
                position: "bottom" as const,
            },
        },
        scales: {
            y: {
                ticks: {
                    font: {
                        size: 14, // chữ nhãn lớn hơn
                    },
                    maxRotation: 30, // góc xoay tối đa
                    minRotation: 30, // xoay cố định 45 độ
                },
            },
            x: {
                ticks: {
                    font: {
                        size: 14,
                    },
                },
            },
        },
    };

    return <div className="!h-[400px] w-full">
        <Bar data={data} options={options} />
    </div>
};

export default HorizontalBarChart;
