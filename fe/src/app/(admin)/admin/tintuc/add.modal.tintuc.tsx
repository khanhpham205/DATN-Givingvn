"use client";

import React, { useState } from "react";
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

interface Props {
  ShowUpdateModel: boolean;
  setShowUpdateModel: (val: boolean) => void;
}

const apiurl = process.env.NEXT_PUBLIC_API_URL;

const TinTucAddModal: React.FC<Props> = ({ ShowUpdateModel, setShowUpdateModel }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleSubmit = async () => {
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
      const res = await axios.post(`${apiurl}/tintuc/add`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${jwt}`,
        },
      });
      if (res.status === 200) {
        toast.success("Thêm tin tức thành công");
        mutate(`${apiurl}/tintuc/`);
        setShowUpdateModel(false);
        setTitle("");
        setContent("");
        setImage(null);
        setPreviewUrl(null); // reset preview
      }
    } catch (err) {
      toast.error("Lỗi khi thêm tin tức");
    }
  };

  return (
    <Drawer
      anchor="right"
      open={ShowUpdateModel}
      onClose={() => setShowUpdateModel(false)}
    >
      <Box sx={{ width: 600, p: 3 }}>
        <Typography variant="h6" mb={2}>
          Thêm Tin Tức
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
          Tải ảnh lên
          <input
            type="file"
            hidden
            accept="image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                setImage(e.target.files[0]);
                setPreviewUrl(URL.createObjectURL(e.target.files[0])); 
              }
            }}
          />
        </Button>

        {/* Hiển thị ảnh preview nếu có */}
        {previewUrl && (
          <Box mt={2}>
            <Typography fontSize={14} mb={1}>Xem trước ảnh:</Typography>
            <img
              src={previewUrl}
              alt="preview"
              style={{ maxWidth: "100%", borderRadius: "8px" }}
            />
          </Box>
        )}

        <Button
          variant="contained"
          fullWidth
          sx={{ mt: 4 }}
          onClick={handleSubmit}
        >
          Thêm
        </Button>
      </Box>
    </Drawer>
  );
};

export default TinTucAddModal;
