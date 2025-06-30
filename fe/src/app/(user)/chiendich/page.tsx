"use client";

import Card from "@/components/card";
import axios from "axios";
import Select, { SingleValue } from "react-select";

import { useEffect, useState } from "react";

const status = [
  {
    label: "pending",
    value: "pending",
  },
  {
    label: "Đang hoạt động",
    value: "inProcess",
  },
  {
    label: "chờ đóng thế chân",
    value: "isDisbursement",
  },
  {
    label: "Thành công",
    value: "success",
  },
  {
    label: "Thất bại    ",
    value: "fail",
  },
];

export default function Chiendich() {
  const [chiendichs, setChiendichs] = useState<M_chiendich[]>([]);
  const [danhmucs, setdanhmucs] = useState<M_danhmucOptions[]>([]);
  const [danhmuc, setdanhmuc] = useState<M_danhmucOptions | null>(null);
  const [sta, setsta] = useState<string | null>(null);

  const [chiendichshow, setChiendichshow] = useState<M_chiendich[]>([]);
  const [page, setPages] = useState<number>(0);

  useEffect(() => {
    (async () => {
      const data = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/chiendich`
      );
      const datadm = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/danhmuc`
      );

      setChiendichs(data.data);

      const options: M_danhmucOptions[] = datadm.data.map((e: M_danhmuc) => ({
        label: String(e.name),
        value: String(e._id),
      }));
      setdanhmucs(options);
    })();
  }, []);

  useEffect(() => {
    if (danhmuc && chiendichs.length > 0) {
      const filtered = chiendichs.filter(
        (item) => item.danhmuc._id === danhmuc.value
      );
      setChiendichshow(filtered);
    } else {
      setChiendichshow(chiendichs);
    }
    if (sta) {
      const filtered = chiendichshow.filter((item) => item.status === sta);
      setChiendichshow(filtered);
    }
  }, [danhmuc, chiendichs, sta]);

  return (
    <div className="gridsys">
      <h4 className="fullcol">Page chien dich</h4>
      <div className="fullcol gridsys">
        <Select<M_danhmucOptions>
          className="col-span-3"
          options={danhmucs}
          value={danhmuc}
          onChange={(option) => setdanhmuc(option)}
          isClearable
        />
        <Select<{ label: string; value: string }>
          className="col-span-3"
          options={status}
          value={status.find((s) => s.value === sta) || null}
          onChange={(option) => setsta(option ? option.value : null)}
          isClearable
        />
        {sta}
      </div>

      {chiendichshow.map((item, index) => (
        <Card item={item} key={index} />
      ))}
    </div>
  );
}
