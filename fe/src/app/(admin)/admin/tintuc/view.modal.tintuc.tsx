/* eslint-disable @next/next/no-img-element */
"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
} from "@mui/material";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import Blocknotereader from "@/components/blocknotereader";
import Loading from "@/components/loadingPage";
import Link from "next/link";

const apiurl = process.env.NEXT_PUBLIC_API_URL;

interface ViewModalProps {
  open: boolean;
  onClose: () => void;
  id?: string;
}

const ViewModalTinTuc = ({ open, onClose, id }: ViewModalProps) => {
  const [tinTuc, setTinTuc] = useState<M_tintuc | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (id && open) {
      setLoading(true);
      axios
        .get(`${apiurl}/tintuc/byid/${id}`)
        .then((res) => {
          setTinTuc(res.data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Lỗi tải tin tức:", err);
          setLoading(false);
        });
    }
  }, [id, open]);

  if (!tinTuc && !loading) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>
          <span className="font-bold text-lg">Không tìm thấy bài viết</span>
        </DialogTitle>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      {loading ? (
        <div className="p-6">
          <Loading />
        </div>
      ) : (
        <>
          <DialogTitle className="flex justify-between items-center">
            <span className="font-bold text-lg">{tinTuc?.title}</span>
            <IconButton onClick={onClose}>
              <X />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            {/* Ảnh đại diện */}
            {tinTuc?.image && (
              <img
                src={`${apiurl}/${tinTuc.image}`}
                alt={tinTuc.title}
                className="w-full h-64 object-cover rounded mb-4"
              />
            )}

            {/* Nội dung bài viết */}
            {tinTuc && (
              <div className="prose max-w-none">
                <Blocknotereader content={tinTuc.content} />
              </div>
            )}
          </DialogContent>
        </>
      )}
    </Dialog>
  );
};

export default ViewModalTinTuc;
