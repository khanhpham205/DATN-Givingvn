/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { Table } from "react-bootstrap";

export default function DonateList({ id }: { id: string }) {
    const [donateList, setDonateList] = useState<M_Donation[]>([]);
    const [itemshow, setItemshow] = useState<M_Donation[]>([]);
    const [page, setPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);
    const itemperPage = 10;

    useEffect(() => {
        (async () => {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/chiendich/quyengop/${id}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            if (!response.ok) {
                throw new Error("Failed to fetch donate list");
            }
            const data = await response.json();
            setDonateList(data);
        })();
    }, []);

    return (
        <div className="fullcol">
            {/* <h2>Danh sách các lượt ủng hộ</h2> */}
            {donateList.length == 0 ? 
                <div className="flex justify-center"><h4>Chiến dịch chưa có lượt ủng hộ nào</h4></div> : 
                <>
                    <Table bordered hover >
                        <thead>
                            <tr>
                                <th>Tên người ủng hộ</th>
                                <th>Số tiền</th>
                                <th>Ngày ủng hộ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {donateList.map((e, i) => (
                                <>
                                    <tr>
                                        <td>{e.user?.info_name ||e.user.name}</td>
                                        <td>{(e.amount)}</td>
                                        <td>
                                            {new Date(e.transactionDate).toLocaleDateString()}
                                        </td>
                                    </tr>
                                </>
                            ))}
                        </tbody>
                    </Table>
                    <div className="">
                        phan trang
                    </div>
                </>

            }

            {/* Add your donate list content here */}
        </div>
    );
}
