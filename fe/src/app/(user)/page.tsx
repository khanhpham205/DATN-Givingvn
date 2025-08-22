/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import {useEffect, useState } from "react";
import Banner from "@/components/Banner";
import Card from "@/components/card";
import axios from "axios";
import Link from "next/link";
import { Poppins } from "next/font/google"

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"] })



export default function Home() {
    const [data, setData] = useState<M_chiendich[]>([]);
    const Mount = async () => {
        const a = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/inprocess`
        );
        setData(a.data);
    };
    useEffect(() => {
        Mount();
    }, []);

    return (
        <>
            <Banner />
            <div className="gridsys mt-4  md:p-12  ">
                <div className="fullcol border-b flex justify-between items-center font-semibold ">
                    <h3 className="!font-semibold">Chiến dịch đang hoạt động</h3>
                    <Link
                        className="text-black no-underline transition-transform duration-300 hover:scale-120 "
                        href="./chiendich"  
                    >
                        {" "}
                        Xem thêm &rarr;
                    </Link>
                </div>

                {data.map((item, index) => {
                    if (index >= 4) return;
                    return <Card key={index} item={item}></Card>;
                })}
            </div>
<section 
  className="relative bg-[url('https://static.vecteezy.com/system/resources/previews/033/879/024/large_2x/group-of-business-people-putting-their-hands-together-teamwork-concept-group-of-diverse-hands-holding-each-other-support-together-teamwork-aerial-view-ai-generated-free-photo.jpg')] bg-cover bg-center"
>
  {/* Overlay xám nhạt */}
  <div className="absolute inset-0 bg-gray-800/40"></div>

  {/* Nội dung giữ nguyên style ban đầu */}
  <div className="relative z-10 gridsys text-white p-5 mt-3 text-center font-sans tracking-wide">
  <h2 className="fullcol text-2xl !font-semibold mb-6 drop-shadow-lg">
    Những con số biết nói
  </h2>

  <div className="fullcol grid grid-cols-2 md:grid-cols-4 gap-6 text-lg font-medium">
    <div>
      <p>Dự án</p>
      <strong className="text-2xl font-semibold">113</strong>
    </div>

    <div>
      <p>Tổ chức</p>
      <strong className="text-2xl font-semibold">152</strong>
    </div>

    <div>
      <p>Lượt ủng hộ</p>
      <strong className="text-2xl font-semibold">29,613</strong>
    </div>

    <div>
      <p>Tiền ủng hộ</p>
      <strong className="text-2xl font-semibold">2.7 tỷ</strong>
    </div>
  </div>
</div>

</section>



          <section className="max-w-6xl mx-auto px-4 md:px-0 pt-8 pb-12">
  <div className="grid md:grid-cols-12 gap-8 items-start">
    {/* Ảnh */}
    <div className="md:col-span-6">
      <img
        src="https://scontent.fsgn8-3.fna.fbcdn.net/v/t39.30808-6/480325738_1012565020906246_6857827630468779905_n.jpg?_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=zKvXVYGQQoQQ7kNvwHuUfv8&_nc_oc=AdnnbtJUF6TLaTwuqVjUiZBx69J826MfRBs0ENohS7YtYFfxWCVm4o9GCHYS4CLZjsxaC_0iY2bZoz4AoIuGXFPN&_nc_zt=23&_nc_ht=scontent.fsgn8-3.fna&_nc_gid=WyjF1m_1sDh3Ehza6JONyQ&oh=00_AfVuPTEC4OMMBh6roQQ3ktZvgeNW54MguRAp51BQV9qFfw&oe=68A46FAF"
        alt="Giới thiệu"
        width={500}
        height={300}
        className="w-full rounded"
      />
    </div>

    {/* Nội dung */}
    <div className="md:col-span-6 ">
    
      <h2 className="text-2xl !font-semibold text-gray-800 mb-3 text-center md:text-left">
        GivingVN là gì?
      </h2>
     
      <p className="text-base text-gray-600 leading-relaxed text-justify">
        GivingVN là nền tảng gây quỹ cộng đồng trực tuyến tiện
        lợi, tin cậy và minh bạch. Được ghi nhận Top 3 bài toán
        Chuyển đổi số xuất sắc nhất cho các dự án vì cộng đồng,
        Cuộc thi Tìm kiếm Giải pháp Chuyển đổi số Quốc gia 2025
        và là Chiến dịch Marketing vì sự phát triển bền vững tại
        Marketing for Development Awards 2025.
        <br /><br />
        GivingVN được tin dùng bởi các tổ chức uy tín như: Hội
        chữ thập đỏ Việt Nam, Quỹ Bảo Trợ Trẻ Em Việt Nam, Quỹ
        Hy vọng, Quỹ Vì Tầm Vóc Việt, Quỹ Trò nghèo vùng cao,
        Quỹ từ thiện Nâng bước tuổi thơ và nhiều tổ chức khác.
      </p>
    </div>
  </div>
</section>

        </>
    );
}
