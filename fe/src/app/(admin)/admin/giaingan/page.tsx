/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/jsx-key */
"use client";
import useSWR, { Fetcher } from "swr";
import { useEffect, useState } from "react";
import { DataGrid, GridColDef, GridActionsCellItem } from "@mui/x-data-grid";
import Pagination from "@mui/material/Pagination";
import ButtonMUI from "@mui/material/Button";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { EditIcon, SquarePlus, View, Delete } from "lucide-react";
import ViewModal from "./view.modal";
import { toast } from "react-toastify";
import { PaginationItem } from "@mui/material";

const ChiendichPage = () => {
    const fetcher: Fetcher<M_YeuCauGiaiNgan[]> = async (url: string) => {
        return fetch(url, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("JWT")}`,
            },
        })
            .then((e) => e.json())
            .then((e) => e.yeucau);
    };
    const { data = [] } = useSWR(
        `${process.env.NEXT_PUBLIC_API_URL}/chiendich/giaingan/all`,
        fetcher,
        {
            revalidateIfStale: true,
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
        }
    );
    const tmpdata = data.reverse()

    const [showviewmodal, setshowviewmodal] = useState(false);
    const [yeucau, setyeucau] = useState<M_YeuCauGiaiNgan | undefined>();
    const [chiendich, setchiendich] = useState<M_chiendich>();

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const handleViewClick = async (a: M_YeuCauGiaiNgan) => {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/${a.chienDich._id}`
        );
        const data = await response.json();
        setyeucau(a);
        setchiendich(data);
        setshowviewmodal(true);
    };

    const columns: GridColDef[] = [
        { field: "status", headerName: "Trạng thái", flex: 1 },
        {
            field: "chienDich",
            headerName: "Tên chiến dịch",
            flex: 2,
            renderCell: (params) => params.row.chienDich?.name || "",
        },
        { field: "amount", headerName: "Số tiền", flex: 1 },
        {
            field: "province",
            headerName: "Location",
            flex: 1,
            renderCell: (params) => params.row.chienDich?.location?.province || "",
        },
        {
            field: "region",
            headerName: "Miền",
            flex: 1,
            renderCell: (params) => params.row.chienDich?.location?.region || "",
        },

        {
            field: "actions",
            headerName: "Xem",
            type: "actions",
            flex: 1,
            getActions: (params) => [
                <GridActionsCellItem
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
    data.sort((a, b) => -1)
    
    return (
        <>
            <h2 className="text-center">Các yêu cầu giải ngân</h2>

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
                                setPage(1);
                            }}
                            variant="outlined"
                            size="small"
                            sx={{ color: "white", borderColor: "white" }}
                        >
                            {[2, 3, 5, 10, 15].map((size) => (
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
                yeucau={yeucau}
                chiendich={chiendich}
            />
        </>
    );
};

export default ChiendichPage;
