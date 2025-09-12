/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { useEffect, useState } from 'react';
import { mutate } from 'swr';
import { toast } from 'react-toastify';

import Image from 'next/image';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

import Blocknotereader from '@/components/blocknotereader';
import GooeyNav from '@/components/ui/GooeyNav';
import DonationList from '@/components/DonateList';
import HangmucCT from '@/components/HangMucChiTieu';

// pause resume ban

interface Prop {
    ShowUpdateModel: boolean;
    setShowUpdateModel: (value: boolean) => void;
    chiendich: M_chiendich | undefined;
}
const formatVND = (value: number) => value.toLocaleString('vi-VN') + ' VND';

export default function ViewChiendich(props: Prop) {
    const { ShowUpdateModel, setShowUpdateModel, chiendich } = props;
    const [tab, settab] = useState<number>(1);
    const [baocao, setbaocao] = useState<string>('');

    const handleClose = () => {
        setShowUpdateModel(false);
    };
    console.log(chiendich);

    const handleDuyet = async () => {
        const fe = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/accept/${
                chiendich!._id
            }`,
            {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                },
            },
        );
        switch (fe.status) {
            case 200:
                toast.success('Duyệt chiến dịch thành công');
                handleClose();
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/`);
                break;
            case 400:
                toast.warning('Bạn không có quyền duyệt chiến dịch');
                break;
            case 404:
                toast.warning('Không tìm thấy chiến dịch');
                break;
            case 401:
                toast.warning('Chiến dịch đã được duyệt hoặc không cần duyệt');
                break;
            case 402:
                toast.warning(
                    'Bạn không thể duyệt chiến dịch ngoài vùng quản lý',
                );
                break;
            default:
                toast.warning('Thao tác thất bại, thử lại sau!');
                break;
        }
    };
    const handleTochoi = async () => {
        const fe = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/ignore/${
                chiendich!._id
            }`,
            {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                },
            },
        );
        switch (fe.status) {
            case 200:
                toast.success('Từ chôi chiến dịch thành công');
                handleClose();
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/`);
                break;
            case 400:
                toast.warning('Bạn không có quyền duyệt chiến dịch');
                break;
            case 404:
                toast.warning('Không tìm thấy chiến dịch');
                break;
            case 401:
                toast.warning('Chiến dịch đã được duyệt hoặc không cần duyệt');
                break;
            case 402:
                toast.warning(
                    'Bạn không thể duyệt chiến dịch ngoài vùng quản lý',
                );
                break;
            default:
                toast.warning('Thao tác thất bại, thử lại sau!');
                break;
        }
    };

    const handlePause = async () => {
        const pausePromise = fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/pause/${
                chiendich!._id
            }`,
            {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                },
            },
        ).then((response) => {
            if (!response.ok) {
                throw new Error('Lỗi HTTP: ' + response.status);
            }
            if (response.status == 200) {
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/`);
                chiendich!.status = 'pausing';
                return response;
            } else {
                throw new Error('Không thể dừng chiến dịch');
            }
        });

        toast.promise(pausePromise, {
            pending: 'Đang xử lý...',
            success: {
                render() {
                    return 'Đã dừng chiến dịch thành công';
                },
            },
            error: 'Không thể dừng chiến dịch',
        });
    };
    const handleResume = async () => {
        const pausePromise = fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/resume/${
                chiendich!._id
            }`,
            {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                },
            },
        ).then((response) => {
            if (!response.ok) {
                throw new Error('Lỗi HTTP: ' + response.status);
            }
            if (response.status == 200) {
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/`);
                chiendich!.status = 'inProcess';
                return response;
            } else {
                throw new Error('Không thể dừng chiến dịch');
            }
        });

        toast.promise(pausePromise, {
            pending: 'Đang xử lý...',
            success: {
                render() {
                    return 'Đã tiếp tục chiến dịch thành công';
                },
            },
            error: 'Không thể tiếp tục chiến dịch',
        });
    };
    const handleBan = async () => {
        const pausePromise = fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/chiendich/ban/${
                chiendich!._id
            }`,
            {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                },
            },
        ).then((response) => {
            if (!response.ok) {
                throw new Error('Lỗi HTTP: ' + response.status);
            }
            if (response.status == 200) {
                mutate(`${process.env.NEXT_PUBLIC_API_URL}/chiendich/`);
                chiendich!.status = 'canceled';

                return response;
            } else {
                throw new Error('Không thể dừng chiến dịch');
            }
        });

        toast.promise(pausePromise, {
            pending: 'Đang xử lý...',
            success: {
                render() {
                    return 'Đã hủy chiến dịch thành công';
                },
            },
            error: 'Không thể hủy chiến dịch',
        });
    };

    useEffect(() => {
        console.log(chiendich?.status);
        if (chiendich?.status == 'success') {
            (async () => {
                const resbaocao = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/chiendich/baocao/${chiendich._id}`,
                );
                const baocaodata = await resbaocao.json();
                setbaocao(baocaodata.content || '');
            })();
        } else {
            setbaocao('');
        }
    }, [chiendich]);

    const items = [
        {
            label: 'Mô tả chiến dịch',
            func: () => {
                settab(1);
            },
        },
        {
            label: 'Danh sách từ thiện',
            func: () => {
                settab(2);
            },
        },
        {
            label: 'Báo cáo chiến dịch',
            func: () => {
                settab(3);
            },
        },
        {
            label: 'Hạng mục chi tiêu',
            func: () => {
                settab(4);
            },
        },
    ];

    return (
        <Modal
            show={ShowUpdateModel}
            onHide={handleClose}
            backdrop="static"
            keyboard={true}
            size="lg"
        >
            <Modal.Header closeButton>
                <Modal.Title style={{ color: 'var(--secondary)' }}>
                    Chi tiết chiến dịch
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                {!!chiendich && (
                    <>
                        <div className="flex gap-2 ">
                            <img
                                src={chiendich.thumbnail}
                                alt="anh nen chien dich"
                                className="flex-1 max-w-[30%] aspect-square object-cover rounded"
                            />
                            <div className="flex-1">
                                <h2 className="m-0">{chiendich.name}</h2>

                                <div className="mt-2 bg-gray-200 rounded-lg p-2">
                                    {!!chiendich.tacGia ? (
                                        <div className="flex gap-2 ">
                                            <Image
                                                src={chiendich.tacGia.avatar}
                                                alt=""
                                                width={50}
                                                height={50}
                                                className="bg-gray-300 w-[100] h-full aspect-square object-cover rounded"
                                            />
                                            <div className="flex-1">
                                                <h5 className="m-0">
                                                    Tên: {chiendich.tacGia.name}
                                                </h5>
                                                <h5 className="m-0">
                                                    Tên thật:{' '}
                                                    {chiendich.tacGia.info_name}
                                                </h5>
                                                <h5 className="m-0">
                                                    Role:{' '}
                                                    {chiendich.tacGia.role}
                                                </h5>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <h5 className="text-center m-0">
                                                Chiến dịch nội bộ
                                            </h5>
                                        </>
                                    )}
                                </div>
                                <h4 className="m-0">
                                    Kêu gọi: {formatVND(chiendich.target)}
                                </h4>
                                <h4 className="m-0">
                                    Hiện tại: {formatVND(chiendich.current)}
                                </h4>
                                <h4 className="m-0">
                                    Thế chân: {formatVND(chiendich.deposit)}
                                </h4>
                            </div>
                        </div>
                        <h5>
                            Địa chỉ: {chiendich.location.detail},{' '}
                            {chiendich.location.ward},{' '}
                            {chiendich.location.district},{' '}
                            {chiendich.location.province}
                        </h5>

                        <div className="">
                            <div className="fullcol border-b">
                                <GooeyNav
                                    items={items}
                                    particleCount={8}
                                    particleDistances={[50, 10]}
                                    particleR={100}
                                    initialActiveIndex={0}
                                    animationTime={600}
                                    timeVariance={300}
                                />
                            </div>
                            <div
                                className={`${
                                    tab === 1 ? '' : 'hidden'
                                } fullcol`}
                            >
                                <Blocknotereader content={chiendich?.desc} />
                            </div>
                            <div
                                className={`${
                                    tab === 2 ? '' : 'hidden'
                                } fullcol`}
                            >
                                <DonationList id={chiendich?._id || ''} />
                            </div>
                            <div
                                className={`${
                                    tab === 3 ? '' : 'hidden'
                                } fullcol`}
                            >
                                {baocao ? (
                                    <Blocknotereader content={baocao} />
                                ) : (
                                    <p>Chưa có báo cáo</p>
                                )}
                            </div>
                            <div
                                className={`${
                                    tab === 4 ? '' : 'hidden'
                                } fullcol`}
                            >
                                <HangmucCT
                                    id={chiendich?._id || ''}
                                    chiendichstatus={chiendich.status}
                                />
                            </div>
                        </div>
                    </>
                )}
            </Modal.Body>

            <Modal.Footer>
                {chiendich?.status == 'pending' && (
                    <>
                        <Button onClick={handleDuyet}>Duyệt chiến dịch</Button>
                        <Button onClick={handleTochoi} variant="warning">
                            Từ chối chiến dịch
                        </Button>
                    </>
                )}
                {chiendich?.status == 'inProcess' && (
                    <Button onClick={handlePause}>Dừng chiến dịch</Button>
                )}
                {chiendich?.status == 'pausing' && (
                    <>
                        <Button onClick={handleResume}>
                            Tiếp tục chiến dịch
                        </Button>
                        <Button onClick={handleBan}>Hủy chiến dịch</Button>
                    </>
                )}
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
