import React, { useEffect, useState } from "react";

interface VolunteerListProps {
    id: string;
    volunteers?: M_Volunteer[];
}

export default function VolunteerList({ id }: VolunteerListProps) {
    const [volunteers, setVolunteers] = useState<any[]>([]);

    useEffect(() => {
        if (id) {
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/volunteer/${id}`)
                .then((res) => res.json())
                .then((data) => {
                    setVolunteers(data);
                })
                .catch((err) => console.error("Lỗi lấy tình nguyện viên:", err));
        }
    }, [id]);

    return (
        <div className="fullcol mt-4">
            <h3 className="text-lg font-semibold mb-2">Tình nguyện viên tham gia</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {volunteers.length === 0 && (
                    <p className="col-span-full text-gray-500 italic">Chưa có tình nguyện viên nào.</p>
                )}
                {volunteers.map((vol) => (
                    <div key={vol._id} className="flex flex-col items-center bg-white rounded shadow p-3">
                        <img
                            src={
                                vol.userId?.avatar
                                    ? vol.userId.avatar.startsWith("http")
                                        ? vol.userId.avatar
                                        : `${process.env.NEXT_PUBLIC_API_URL}${vol.userId.avatar}`
                                    : "/user.png"
                            }
                            alt="avatar"
                            className="w-16 h-16 rounded-full object-cover mb-2"
                        />
                        <p className="font-medium">{vol.userId?.name || "Ẩn danh"}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
