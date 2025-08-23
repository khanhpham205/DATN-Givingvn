/* eslint-disable react/jsx-key */
/* eslint-disable @next/next/no-img-element */
"use client";

import useSWR, { Fetcher, mutate } from "swr";
import { useState } from "react";
import { DataGrid, GridColDef, GridActionsCellItem } from "@mui/x-data-grid";
import Pagination from "@mui/material/Pagination";
import ButtonMUI from "@mui/material/Button";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { EditIcon, SquarePlus, Delete, View } from "lucide-react";
import { toast } from "react-toastify";
import { PaginationItem } from "@mui/material";
import axios from "axios";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from "@mui/material";
import TinTucEditModal from "./edit.modal.tintuc";
import TinTucAddModal from "./add.modal.tintuc";
import TinTucViewModal from "./view.modal.tintuc";

const apiurl = process.env.NEXT_PUBLIC_API_URL;

const TinTucPage = () => {
  const fetcher: Fetcher<M_tintuc[]> = (url: string) =>
    fetch(url)
      .then((res) => res.json())
      .then((res) => res.data || []);

  const { data = [] } = useSWR(`${apiurl}/tintuc/`, fetcher, {
    revalidateIfStale: true,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  const [showeditmodal, setshoweditmodal] = useState(false);
  const [showaddmodal, setshowaddmodal] = useState(false);
  const [tintuc, settintuc] = useState<M_tintuc | undefined>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedDelete, setSelectedDelete] = useState<M_tintuc | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewId, setViewId] = useState<string | undefined>();

  const handleViewClick = (item: M_tintuc) => {
    setViewId(item._id);
    setViewOpen(true);
  };

  const handleEditClick = (item: M_tintuc) => {
    settintuc(item);
    setshoweditmodal(true);
  };

  const handleDeleteClick = (item: M_tintuc) => {
    setSelectedDelete(item);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedDelete) return;
    const jwt = localStorage.getItem("JWT");

    try {
      const res = await axios.delete(`${apiurl}/tintuc/del/${selectedDelete._id}`, {
        headers: {
          authorization: `Bearer ${jwt}`,
        },
      });

      if (res.status === 200) {
        mutate(`${apiurl}/tintuc/`);
        toast.success("Xóa tin tức thành công");
      } else {
        toast.warning("Lỗi khi xóa tin tức");
      }
    } catch (err: any) {
      console.error("Lỗi xóa tin tức:", err);
      toast.error(err?.response?.data?.message || "Lỗi server khi xóa");
    } finally {
      setConfirmOpen(false);
      setSelectedDelete(null);
    }
  };

  const columns: GridColDef[] = [
    {
      field: "image",
      headerName: "Ảnh",
      flex: 2,
      renderCell: (params) =>
        params.value ? (
          <img
            src={`${apiurl}/${params.value}`}
            alt="Ảnh tin tức"
            style={{ width: 100, height: 50, objectFit: "cover", borderRadius: 4 }}
          />
        ) : (
          <span style={{ color: "gray" }}>Không có ảnh</span>
        ),
    },
    { field: "title", headerName: "Tiêu đề", flex: 3 },
    { field: "content", headerName: "Nội dung", flex: 3 },
    { field: "_id", headerName: "ID", flex: 2 },
    {
      field: "action_view",
      headerName: "Xem",
      type: "actions",
      getActions: (params) => [
        <GridActionsCellItem
          icon={<View />}
          label="Xem"
          onClick={() => handleViewClick(params.row)}
          showInMenu={false}
        />,
      ],
    },
    {
      field: "action_edit",
      headerName: "Sửa",
      type: "actions",
      getActions: (params) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="Sửa"
          onClick={() => handleEditClick(params.row)}
          showInMenu={false}
        />,
      ],
    },
    {
      field: "action_del",
      headerName: "Xóa",
      type: "actions",
      getActions: (params) => [
        <GridActionsCellItem
          icon={<Delete />}
          label="Xóa"
          onClick={() => handleDeleteClick(params.row)}
          showInMenu={false}
        />,
      ],
    },
  ];

  const totalPage = Math.ceil(data.length / pageSize);
  const paginatedData = data.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <h2 className="text-center mb-4 text-xl font-bold">Tin Tức</h2>

      <ButtonMUI
        variant="outlined"
        className="gap-2 mb-3"
        onClick={() => setshowaddmodal(true)}
      >
        <SquarePlus /> Thêm Tin Tức
      </ButtonMUI>

      <div className="bg-gray-800 rounded p-3 grid">
        <div className="relative flex justify-end items-center mb-4">
          <Pagination
            className="absolute left-1/2 -translate-x-1/2"
            color="primary"
            count={totalPage}
            page={page}
            onChange={(event, value) => setPage(value)}
            renderItem={(item) => (
              <PaginationItem
                {...item}
                sx={{
                  color: "white",
                  "&.Mui-disabled": {
                    color: "#555",
                  },
                }}
              />
            )}
          />

          <div className="flex items-center gap-2">
            <span className="text-white">Rows per page:</span>
            <Select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              variant="outlined"
              size="small"
              sx={{ color: "white", borderColor: "white" }}
            >
              {[5, 10, 15].map((size) => (
                <MenuItem key={size} value={size}>
                  {size}
                </MenuItem>
              ))}
            </Select>
          </div>
        </div>

        <DataGrid
          hideFooter
          rows={paginatedData}
          columns={columns}
          getRowId={(row) => row._id!}
          hideFooterPagination
          hideFooterSelectedRowCount
          sx={{ border: 0, width: "100%" }}
        />
      </div>

      {/* MODALS */}
      <TinTucViewModal
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        id={viewId}
      />
      <TinTucEditModal
        ShowUpdateModel={showeditmodal}
        setShowUpdateModel={setshoweditmodal}
        tintuc={tintuc}
        resetTinTuc={() => settintuc(undefined)}
      />

      <TinTucAddModal
        ShowUpdateModel={showaddmodal}
        setShowUpdateModel={setshowaddmodal}
      />
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        aria-labelledby="confirm-delete-title"
      >
        <DialogTitle id="confirm-delete-title">Xác nhận xóa</DialogTitle>
        <DialogContent>
          <Typography>
            Bạn có chắc chắn muốn xóa tin tức
            <strong> {selectedDelete?.title}</strong> không?
          </Typography>
        </DialogContent>
        <DialogActions>
          <ButtonMUI onClick={() => setConfirmOpen(false)}>Hủy</ButtonMUI>
          <ButtonMUI color="error" onClick={confirmDelete}>
            Xóa
          </ButtonMUI>
        </DialogActions>
      </Dialog>
    </>

  );
};

export default TinTucPage;
