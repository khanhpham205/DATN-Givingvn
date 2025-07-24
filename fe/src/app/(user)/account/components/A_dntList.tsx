import { useAuth } from "@/Authcontext";
import { useEffect, useState } from "react";
import { Table } from "react-bootstrap";

// Định nghĩa kiểu dữ liệu cho Donation
interface Donation {
    _id: string;
    campaignName: string;
    amount: number;
    date: string;
}

export default function Account_donationList() {
    const { user } = useAuth(); // Lấy thông tin người dùng từ context
    const [donations, setDonations] = useState<Donation[]>([]);  // State lưu trữ danh sách donation

    useEffect(() => {
        if (user?._id) {
            fetch(`/api/donations/${user._id}`)
                .then(response => response.json()) 
                .then(data => {
                    setDonations(data); 
                })
                .catch(error => {
                    console.error("Error fetching donations:", error);
                });
        }
    }, [user]);  // useEffect sẽ chạy lại khi user thay đổi

    return (
        <div className="fullcol select-nonenone">
            <h1>Danh sách từ thiện</h1>
            <Table striped bordered hover size="sm">
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Tên chiến dịch</th>
                        <th>Số tiền</th>
                        <th>Ngày</th>
                    </tr>
                </thead>
                <tbody>
                    {donations.length === 0 ? (
                        <tr>
                            <td colSpan={4}>Không có thông tin donation</td>
                        </tr>
                    ) : (
                        donations.map((donation, index) => (
                            <tr key={donation._id}>
                                <td>{index + 1}</td>
                                <td>{donation.campaignName}</td>
                                <td>{donation.amount.toLocaleString()}</td>
                                <td>{new Date(donation.date).toLocaleDateString()}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </Table>
        </div>
    );
}
