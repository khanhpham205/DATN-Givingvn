/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useAuth } from "@/Authcontext";
import { useRouter } from "next/navigation";
import { DataGrid, GridColDef, GridActionsCellItem } from "@mui/x-data-grid";

import { useEffect, useState } from "react";
import useSWR, { Fetcher, mutate } from "swr";
import { toast } from "react-toastify";
import { EditIcon, Delete, View } from "lucide-react";
import { Pagination, PaginationItem, Select, MenuItem } from "@mui/material";
import ViewModal from "./view.modal";



export default function KOLrequest() {
    const { admin } = useAuth();
    const router = useRouter();

    const [item, setItem] = useState<M_yeucauKOL>()
    const [showviewmodal, setshowviewmodal] = useState(false);
    

    const fetcher: Fetcher<M_yeucauKOL[]> = (url: string) =>
    fetch(url, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('JWT')}`,
        },
    }).then((e) => e.json());
    const { data = [] } = useSWR(
        `${process.env.NEXT_PUBLIC_API_URL}/user/requestKOL`,
        fetcher,
        {
            revalidateIfStale: true,
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
        }
    );

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const handleViewClick= (e:M_yeucauKOL)=>{
        setItem(e);
        setshowviewmodal(true);
    }

    const columns: GridColDef[] = [
        { field: "_id", headerName: "ID", flex: 2 },
        { field: "status", headerName: "Trạng thái ", flex: 1 },
        { 
            field: "user", 
            headerName: "Tên thật", 
            flex: 3 ,
            renderCell: (params) => params.row.user.info_name || "",
        },
        { 
            field: "nhanVien", 
            headerName: "Người duyệt", 
            flex: 3 ,
            renderCell: (params) => params.row.nhanVien?.name || 'Chưa duyệt',
        },
        {
              field: "actions",
              headerName: "Xem",
              type: "actions",
              flex: 1,
              getActions: (params) => [
                <GridActionsCellItem
                  key={`view-${params.row._id}`}
                  icon={<View />}
                  label="Xem"
                  onClick={() => handleViewClick(params.row)}
                  showInMenu={false}
                />,
              ],
            },
    ];

    const totalPage = Math.ceil(data.length / pageSize);
    const paginatedData = data.slice((page - 1) * pageSize, page * pageSize);

    useEffect(() => {
        (async () => {
            if (admin?.role !== "admin") {
                router.push("/admin");
            }
        })();
    }, [admin, router]);

    return (
        <>
            <h2 className="text-center">Yêu cầu làm KOL</h2>

            <div className="bg-gray-800 rounded p-3 grid">
                <div className=" relative flex justify-end items-center mb-4">
                    <Pagination
                        className="absolute left-1/2 -translate-x-1/2 "
                        color="primary"
                        count={totalPage}
                        page={page}
                        onChange={(_event, value) => setPage(value)}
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

            <ViewModal
                ShowUpdateModel={showviewmodal}
                setShowUpdateModel={setshowviewmodal}
                item={item}
            />
        </>
    );
}

