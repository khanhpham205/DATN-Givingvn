/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";
import { toast } from "react-toastify";
import axios from "axios";
import { mutate } from "swr";
import { Drawer, TextField, Button, Box, Typography } from "@mui/material";
import "@blocknote/mantine/style.css";
import "@blocknote/core/fonts/inter.css";

interface descfile {
    id: string;
    file: File;
}

interface Props {
    ShowUpdateModel: boolean;
    setShowUpdateModel: (val: boolean) => void;
}
const apiurl = process.env.NEXT_PUBLIC_API_URL;

const TinTucAddModal: React.FC<Props> = ({
    ShowUpdateModel,
    setShowUpdateModel,
}) => {
    const [title, setTitle] = useState("");
    const [thumbnail, setThumbnail] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const [descFiles, setDescFiles] = useState<descfile[]>([]);
    const editor = useCreateBlockNote({
        uploadFile: async (file) => {
            const url = URL.createObjectURL(file);
            setDescFiles((prev) => [...prev, { id: url, file }]);
            return url;
        },
    });
    
    useEffect(() => {
        if (ShowUpdateModel == false) {
        }
    }, [ShowUpdateModel]);

    const handleSubmit = async () => {
        if (!title) {
            toast.warning("Vui lòng nhập tiêu đề");
            return;
        }
        if (!thumbnail) {
            toast.warning("Vui lòng chọn ảnh bìa");
            return;
        }

        const formdata = new FormData();
        const fileIDs: string[] = [];

        const content = editor.document;
        formdata.append("title", title);
        formdata.append("desc", JSON.stringify(content));

        content
            .filter((e) => ["image", "file", "audio", "video"].includes(e.type))
            .map((e) => {
                const index = descFiles.findIndex(
                    (f) => f.id === (e as any).props.url
                );
                if (index >= 0) {
                    formdata.append("file", descFiles[index].file);
                    fileIDs.push((e as any).props.url);
                }
            });

        formdata.append("fileID", JSON.stringify(fileIDs));
        if (thumbnail) formdata.append("thumbnail", thumbnail);

        const jwt = localStorage.getItem("JWT");

        try {
            const res = await axios.post(`${apiurl}/tintuc/add`, formdata, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    Authorization: `Bearer ${jwt}`,
                },
            });

            if (res.status === 200) {
                toast.success("Thêm tin tức thành công");
                mutate(`${apiurl}/tintuc/`);
                setShowUpdateModel(false);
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

                <Button variant="outlined" component="label" sx={{ mt: 2 }}>
                    Tải ảnh bìa
                    <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                setThumbnail(file);
                                setPreviewUrl(URL.createObjectURL(file));
                            }
                        }}
                    />
                </Button>

                {previewUrl && (
                    <Box mt={2}>
                        <Typography fontSize={14}>
                            Xem trước ảnh bìa:
                        </Typography>
                        <img
                            src={previewUrl}
                            alt="preview"
                            style={{ maxWidth: "100%", borderRadius: 8 }}
                        />
                    </Box>
                )}

                <Box mt={3}>
                    <Typography fontSize={14}>Nội dung:</Typography>
                    <BlockNoteView editor={editor} />
                </Box>

                <Button
                    variant="contained"
                    fullWidth
                    sx={{ mt: 4 }}
                    onClick={handleSubmit}
                >
                    Thêm mới
                </Button>
            </Box>
        </Drawer>
    );
};

export default TinTucAddModal;
