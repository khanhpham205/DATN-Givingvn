"use client";

import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";

ChartJS.register(ArcElement, Tooltip);
interface Prop {
    data: {
        labels: string[];
        datasets: {
            data: number[];
            backgroundColor: string[];
            borderWidth: number;
        }[];
    };
}
const DoughnutChart = ({ data }: Prop) => {
    // const data = {
    //   labels: ['Red', 'Blue', 'Yellow'],
    //   datasets: [
    //     {
    //       data: [300, 50, 100],
    //       backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
    //       borderWidth: 1,
    //     },
    //   ],
    // };

    const options = {
        responsive: true,
        maintainAspectRatio: true,
        // Đặt width và height cho chart
        width:  300,
        height: 300,
        plugins: {
            tooltip: { enabled: true },
            legend: { display: false }, // Ẩn legend để nhẹ hơn
        },
        cutout: "70%", // Độ dày của donut
    };

    return (
        <div className=" h-full w-full ">
            <Doughnut data={data} options={options} />
        </div>
    );
};

export default DoughnutChart;
