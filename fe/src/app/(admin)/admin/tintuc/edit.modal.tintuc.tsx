"use client";

import React, { useEffect, useState } from "react";
import {
  Drawer,
  TextField,
  Button,
  Box,
  Typography,
} from "@mui/material";
import { toast } from "react-toastify";
import axios from "axios";
import { mutate } from "swr";

import { M_tintuc } from "@/models/tintuc";

interface Props {
  ShowUpdateModel: boolean;
  setShowUpdateModel: (val: boolean) => void;
  tintuc: M_tintuc | undefined;
  resetTinTuc: () => void;
}

const apiurl = process.env.NEXT_PUBLIC_API_URL;

const EditModalTinTuc: React.FC<Props> = ({
  ShowUpdateModel,
  setShowUpdateModel,
  tintuc,
  resetTinTuc,
}) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (tintuc) {
      setTitle(tintuc.title || "");
      setContent(tintuc.content || "");
      setImagePreview(tintuc.image ? `${apiurl}/uploads/${tintuc.image}` : null);
    }
  }, [tintuc]);

  const handleUpdate = async () => {
    if (!title || !content) {
      toast.warning("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    if (image) formData.append("image", image);

    const jwt = localStorage.getItem("JWT");

    try {
      const res = await axios.put(
        `${apiurl}/tintuc/edit/${tintuc?._id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${jwt}`,
          },
        }
      );

      if (res.status === 200) {
        mutate(`${apiurl}/tintuc/`);
        toast.success("Cập nhật thành công");
        setShowUpdateModel(false);
        resetTinTuc();
        setImage(null);
        setImagePreview(null);
      }
    } catch (err) {
      toast.error("Cập nhật thất bại");
    }
  };

  const handleImageChange = (file: File) => {
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  return (
    <Drawer
      anchor="right"
      open={ShowUpdateModel}
      onClose={() => setShowUpdateModel(false)}
    >
      <Box sx={{ width: 500, p: 3 }}>
        <Typography variant="h6" mb={2}>
          Chỉnh sửa Tin Tức
        </Typography>

        <TextField
          fullWidth
          label="Tiêu đề"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          margin="normal"
        />

        <TextField
          fullWidth
          label="Nội dung"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          multiline
          rows={4}
          margin="normal"
        />

        <Button
          variant="outlined"
          component="label"
          sx={{ mt: 2 }}
        >
          Chọn ảnh
          <input
            type="file"
            hidden
            accept="image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleImageChange(e.target.files[0]);
              }
            }}
          />
        </Button>

        {imagePreview && (
          <Box mt={2}>
            <Typography fontSize={14}>Ảnh hiển thị:</Typography>
            <img
              src={imagePreview}
              alt="Ảnh tin tức"
              style={{ width: "100%", height: "auto", borderRadius: 6, marginTop: 8 }}
            />
          </Box>
        )}

        <Button
          variant="contained"
          fullWidth
          sx={{ mt: 4 }}
          onClick={handleUpdate}
        >
          Cập nhật
        </Button>
      </Box>
    </Drawer>
  );
};

export default EditModalTinTuc;