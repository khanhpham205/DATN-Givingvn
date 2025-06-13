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
import { EditIcon, SquarePlus,View, Delete } from "lucide-react";
import ViewModal from "./view.modal";
import { toast } from "react-toastify";
import { PaginationItem } from "@mui/material";
import Card from '@/components/cardforadmin'

const apiurl = process.env.NEXT_PUBLIC_API_URL;

const ChiendichPage = () => {
    const fetcher: Fetcher<M_chiendich[]> = (url: string) => fetch(url).then((e) => e.json());
    const {data = []} = useSWR(`${apiurl}/chiendich/`, fetcher, {
        revalidateIfStale: true,
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
    });

    const [showviewmodal, setshowviewmodal] = useState(false);
    const [chiendich, setChiendich] = useState<M_chiendich | undefined>();

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const handleViewClick = (a: M_chiendich) => {
        setChiendich(a)
        setshowviewmodal(true)
    };

    const columns: GridColDef[] = [
        { field: "status", headerName: "Trạng thái"     , flex: 1 },
        { field: "danhmuc", headerName: "Danh mục", flex: 1, renderCell: (params) => params.row.danhmuc?.name || "" },
        { field: "name"  , headerName: "Tên chiến dịch" , flex: 2 },        
        { field: "current" , headerName: "Current"        , flex: 1 },
        { field: "target" , headerName: "Target"         , flex: 1 },

        { field: "endDate"  , headerName: "Ngày kết thúc", flex: 1, renderCell: (params) => {
            const date = params.row.endDate ? new Date(params.row.endDate) : null;
            return date ? `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth()+1).toString().padStart(2, '0')}/${date.getFullYear()}` : "";
        }},
        { field: "location"  , headerName: "Location", flex: 1, renderCell: (params) => params.row.location.province || "" },
        { field: "region"  , headerName: "Miền", flex: 1, renderCell: (params) => params.row.location.region || "" },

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
                />
            ],
        },
    ];

    const totalPage = Math.ceil(data.length / pageSize);
    const paginatedData = data.slice((page - 1) * pageSize, page * pageSize);

    return (
        <>
            <h2 className="text-center">Chiến dịch</h2>
            <h4 className='border-b-1'>Danh sách chiến dịch chờ duyệt</h4>
            <div className="!relative flex items-center gap-2 w-full mb-3 h-[300] overflow-hidden ">
                {data?.map((e,i) => {
                    console.log(e);
                    
                    return <Card
                        key={i}
                        chiendich = {e}
                        onClick={() => {
                            handleViewClick(e);
                        }}
                        className = {` 
                            w-[250] bg-gray-700 rounded -mr-45
                            transition transition-transform duration-700 
                            overflow-hidden !shadow-2xl
                            transform z-0
                            -skew-y-2
                            hover:skew-y-0 hover:scale-105 hover:!z-1 hover:skew-y-0
                        `}
                    />
                })}
            </div>

            <ButtonMUI
                variant="outlined"
                className="gap-2 mb-3"
                onClick={() => setshowviewmodal(true)}
            >
                <SquarePlus /> Add
            </ButtonMUI>

            <div className="bg-gray-800 rounded p-3 flex-1">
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
                            {[2, 3,5, 10, 15].map((size) => (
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
                chiendich={chiendich}
            />
        </>
    );
};

export default ChiendichPage;
