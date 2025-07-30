"use client"; // Cần cho Next.js App Router

import { Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
} from "chart.js";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip
);
interface Prop {
    data:{
        labels:string[];
        datasets: {
            label:string;
            data:number[];
            borderColor:string;
            backgroundColor:string;
            borderWidth: number;
            pointRadius: number;
            tension: number;
            fill: boolean;
        }[];
    };
}

const LineChart = ({data}:Prop) => {
    const options = {
        responsive: true,
        maintainAspectRatio: true,
        // width:  500,
        // height: 500,
        plugins: { tooltip: { enabled: true } },
        scales: {
            x: { display: true },  
            y: { display: true },
             
        },
        elements: { point: { hoverRadius: 10 } },
    };
    return (
        <div className="w-full h-full">
            <Line data={data} options={options} />
        </div>
    );
};

export default LineChart;
