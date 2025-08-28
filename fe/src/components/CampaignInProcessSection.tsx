import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import Card from "@/components/card";

interface Props {
  excludeId?: string;
}

export default function CampaignInProcessSection({ excludeId }: Props) {
  const [data, setData] = useState<M_chiendich[]>([]);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/inprocess`);
      let campaigns = res.data;
      if (excludeId) {
        campaigns = campaigns.filter((c: M_chiendich) => c._id !== excludeId);
      }
      setData(campaigns);
    } catch (err) {
      console.error("Lỗi lấy chiến dịch đang hoạt động:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [excludeId]);

  if (!data.length) return null;

  return (
    <div className=" gridsys fullcol mt-8 md:p-12">
      <div className="fullcol border-b flex justify-between items-center">
        <h3>Chiến dịch đang hoạt động</h3>
        <Link
          className="text-black no-underline transition-transform duration-300 hover:scale-120"
          href="/chiendich"
        >
          Xem thêm &rarr;
        </Link>
      </div>

      {data.slice(0, 4).map((item, index) => (
        <Card key={index} item={item} />
      ))}
    </div>
  );
}

