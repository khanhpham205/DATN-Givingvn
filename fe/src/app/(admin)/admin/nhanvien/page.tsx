/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/jsx-key */
"use client";
import useSWR, { Fetcher, mutate } from "swr";
import { useEffect, useState } from "react";
import { DataGrid, GridColDef, GridActionsCellItem } from "@mui/x-data-grid";
import Pagination from "@mui/material/Pagination";
import ButtonMUI from "@mui/material/Button";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { EditIcon, SquarePlus, Delete } from "lucide-react";
import { toast } from "react-toastify";
import { PaginationItem } from "@mui/material";

import axios from "axios";
import Addnhanvien from "./add.modal";

const apiurl = process.env.NEXT_PUBLIC_API_URL;

const NhanvienPage = () => {
  const fetcher: Fetcher<M_nhanvien[]> = (url: string) =>
    fetch(url).then((e) => e.json());
  const {
    data = [],
    error,
    isLoading,
  } = useSWR(`${apiurl}/nhanvien/`, fetcher, {
    revalidateIfStale: true,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  const [showaddmodal, setshowaddmodal] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const columns: GridColDef[] = [
    { field: "name", headerName: "Tên nhân viên", flex: 3 },
    { field: "email", headerName: "Email", flex: 3 },
    {
      field: "region",
      headerName: "Miền",
      flex: 1,
      renderCell: (params) => params.row.location.region || "",
    },

    {
      field: "action_del",
      headerName: "Xóa",
      type: "actions",
      getActions: (params) => [
        <GridActionsCellItem
          icon={<Delete />}
          label="Xóa"
          onClick={() => {}}
          showInMenu={false}
        />,
      ],
    },
  ];

  const totalPage = Math.ceil(data.length / pageSize);
  const paginatedData = data.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <h2 className="text-center">Quản lý nhân viên</h2>

      <ButtonMUI
        variant="outlined"
        className="gap-2 mb-3"
        onClick={() => setshowaddmodal(true)}
      >
        <SquarePlus /> Add
      </ButtonMUI>

      <div className="bg-gray-800 rounded p-3 grid">
        <div className=" relative flex justify-end items-center mb-4">
          <Pagination
            className="absolute left-1/2 -translate-x-1/2 "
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
                    color: "#555", // màu khi mũi tên bị vô hiệu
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
                setPage(1); // Reset về trang 1 khi thay đổi pageSize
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

        {/* DataGrid */}
        <DataGrid
          hideFooter
          rows={paginatedData}
          columns={columns}
          getRowId={(row) => row._id}
          hideFooterPagination
          hideFooterSelectedRowCount
          sx={{ border: 0, width: "100%" }}
        />
      </div>
      <Addnhanvien
        ShowUpdateModel={showaddmodal}
        setShowUpdateModel={setshowaddmodal}
      />
    </>
  );
};

export default NhanvienPage;
