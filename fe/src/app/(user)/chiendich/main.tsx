/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import Card from '@/components/card';
import axios from 'axios';
import { motion } from 'motion/react';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import ListItemText from '@mui/material/ListItemText';
import Checkbox from '@mui/material/Checkbox';
import Loading from '@/components/loadingPage';
import { ListFilter, ListFilterPlus } from 'lucide-react';

const status = [
    {
        label: 'Đang kêu gọi',
        value: 'inProcess',
    },
    {
        label: 'Đang hoạt động',
        value: 'waitDisbursement1',
    },
    {
        label: 'Thành công',
        value: 'success',
    },
    {
        label: 'Thất bại',
        value: 'fail',
    },
];
const mountselectstatus = ['inProcess', 'waitDisbursement1', 'success', 'fail'];

export default function Chiendich() {
    const searchParams = useSearchParams();
    const [chiendichs, setChiendichs] = useState<M_chiendich[]>([]);
    const [danhmucs, setdanhmucs] = useState<M_danhmucOptions[]>([]);

    const [danhmuc, setdanhmuc] = useState<string[]>([]);
    const [sta, setsta] = useState<string[]>([]);

    const [chiendichshow, setChiendichshow] = useState<M_chiendich[]>([]);
    const [page, setPage] = useState<number>(1);
    const [totalpage, settotalPages] = useState<number>(1);
    const itemperpage = 12;

    const danhmucParam = searchParams.get('danhmuc');
    const statusParam = searchParams.get('status');

    const [toggleFilter, settoggleFilter] = useState<boolean>(true);
    const Mount = async () => {
        const data = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich`,
        );
        const datadm = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/danhmuc`,
        );

        setChiendichs(data.data);

        const options: M_danhmucOptions[] = datadm.data.map((e: M_danhmuc) => ({
            label: String(e.name),
            value: String(e._id),
        }));
        setdanhmucs(options);
    };

    useEffect(() => {
        if (danhmucs.length == 0) Mount();
        if (danhmucParam) {
            const found = danhmucs.find(
                (dm) => String(dm.value) == String(danhmucParam),
            );
            console.log(danhmucs, found);

            if (found) setdanhmuc((e) => [...e, found.label]);
        }
    }, [danhmucs, danhmucParam]);

    useEffect(() => {
        // if(danhmucParam){
        //     const found = danhmucs.find((dm) => String(dm.value) == String(danhmucParam));
        //     if (found) setdanhmuc(found);
        // }
        if (statusParam && mountselectstatus.includes(statusParam)) {
            setsta([statusParam || 'inProcess']);
        } else {
            setsta(['inProcess']);
        }
    }, [danhmucParam, danhmucs, statusParam]);

    const handleClickPage = (page: number) => {
        setPage(page);
    };

    useEffect(() => {
        // console.log(sta);

        if (chiendichs.length <= 0) return;
        if (page > totalpage) setPage(1);

        const filterdanhmuc =
            danhmuc.length > 0
                ? chiendichs.filter((e) =>
                      danhmuc.includes(String(e.danhmuc.name)),
                  )
                : chiendichs;

        const filterstatus =
            sta.length > 0
                ? filterdanhmuc.filter((e) => sta.includes(e.status))
                : filterdanhmuc;

        const final = filterstatus.slice(
            page * itemperpage - itemperpage,
            page * itemperpage,
        );
        settotalPages(Math.ceil(filterstatus.length / itemperpage));

        setChiendichshow(final);
    }, [danhmuc, chiendichs, sta, page, totalpage]);

    const handleChange = (event: SelectChangeEvent<typeof danhmuc>) => {
        const {
            target: { value },
        } = event;
        setdanhmuc(typeof value === 'string' ? value.split(',') : value);
    };
    const handleChangesta = (event: SelectChangeEvent<typeof danhmuc>) => {
        const {
            target: { value },
        } = event;
        setsta(typeof value === 'string' ? value.split(',') : value);
    };
    // if(chiendichshow.length == 0) return <Loading />
    return (
        <div className="gridsys">
            <div className="fullcol mt-2 gap-2 bg-gray-200 p-1 rounded duration-200 transition-all ease-in-out">
                <div className="flex justify-between items-cente px-2 py-2 ">
                    <h5 className="m-0 !font-semibold">Bộ lọc chiến dịch: </h5>
                    <button
                        className={` m-0 p-0`}
                        onClick={() => settoggleFilter(!toggleFilter)}
                    >
                        {toggleFilter ? <ListFilter /> : <ListFilterPlus />}
                    </button>
                </div>

                <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: !toggleFilter ? 'auto' : 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="w-full flex gap-2 px-2 overflow-hidden"
                >
                    <div className="w-[250px]">
                        <label> Danh mục: </label>
                        <Select
                            className="w-full"
                            value={danhmuc}
                            multiple={true}
                            onChange={handleChange}
                            renderValue={(selected) => (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        width: '100%',
                                        flexWrap: 'wrap',
                                        gap: 0.1,
                                        padding: '1px',
                                    }}
                                >
                                    {selected.map((value, label) => (
                                        <Chip key={value} label={value} />
                                    ))}
                                </Box>
                            )}
                        >
                            {danhmucs.map((option) => (
                                <MenuItem
                                    key={option.value}
                                    value={option.label}
                                >
                                    <Checkbox
                                        checked={danhmuc.includes(option.label)}
                                    />
                                    <ListItemText primary={option.label} />
                                </MenuItem>
                            ))}
                        </Select>
                    </div>

                    <div className="w-[250px]">
                        <label> Trạng thái hoạt động: </label>
                        <Select
                            className="w-full"
                            value={sta}
                            multiple={true}
                            onChange={handleChangesta}
                            renderValue={(selected) => (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        width: '100%',
                                        flexWrap: 'wrap',
                                        gap: 0.1,
                                    }}
                                >
                                    {selected.map((value, label) => {
                                        switch (value) {
                                            case 'inProcess':
                                                return (
                                                    <Chip
                                                        key={value}
                                                        label="Đang kêu gọi"
                                                    />
                                                );
                                            case 'waitDisbursement1':
                                                return (
                                                    <Chip
                                                        key={value}
                                                        label="Đang hoạt động"
                                                    />
                                                );
                                            case 'success':
                                                return (
                                                    <Chip
                                                        key={value}
                                                        label="Thành công"
                                                    />
                                                );
                                            case 'fail':
                                                return (
                                                    <Chip
                                                        key={value}
                                                        label="Thất bại"
                                                    />
                                                );
                                        }
                                    })}
                                </Box>
                            )}
                        >
                            {status.map((option) => (
                                <MenuItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    <Checkbox
                                        checked={sta.includes(option.value)}
                                    />
                                    <ListItemText primary={option.label} />
                                </MenuItem>
                            ))}
                        </Select>
                    </div>
                </motion.div>
            </div>

            {chiendichshow.map((item, index) => (
                <Card item={item} key={index} />
            ))}

            {/* pagination */}
            <div className="fullcol flex justify-end">
                <div className="flex gap-1 h-10">
                    <button
                        onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                        disabled={page === 1}
                        className={`border px-3 py-0 aspect-square rounded h-full m-0`}
                    >
                        {' '}
                        Trước{' '}
                    </button>

                    {Array.from({ length: totalpage }, (_, i) => (
                        <button
                            key={i + 1}
                            onClick={() => handleClickPage(i + 1)}
                            className={`
                                border !aspect-square rounded px-2 py-0 m-0
                                ${
                                    page === i + 1 &&
                                    'bg-blue-400 border-blue-400 font-bold'
                                }
                            `}
                        >
                            {' '}
                            {i + 1}{' '}
                        </button>
                    ))}

                    <button
                        onClick={() =>
                            setPage((prev) => Math.min(prev + 1, totalpage))
                        }
                        disabled={page === totalpage}
                        className={`border px-3 py-0 aspect-square rounded h-full m-0`}
                    >
                        {' '}
                        Sau{' '}
                    </button>
                </div>
            </div>
        </div>
    );
}
