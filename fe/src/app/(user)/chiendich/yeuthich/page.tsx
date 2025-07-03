"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import Card from "@/components/card";

export default function YeuThichPage() {
    const [favorites, setFavorites] = useState<M_chiendich[]>([]);

    useEffect(() => {
        const fetchFavorites = async () => {
            const token = localStorage.getItem("JWT");
            if (!token) return;

            try {
                const res = await axios.get(
                    `${process.env.NEXT_PUBLIC_API_URL}/user/favorite`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                setFavorites(res.data);
            } catch (err) {
                console.error("Lỗi tải chiến dịch yêu thích:", err);
            }
        };

        fetchFavorites();
    }, []);

    return (
        <div className="bg-gray-50 pt-[100px] min-h-screen">
            <div className="gridsys">
                <h2 className="fullcol text-2xl font-bold mb-6 text-blue-700">
                    Chiến dịch bạn đã yêu thích
                </h2>
                {/* grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 */}

                {favorites.length === 0 ? (
                    <p className="text-gray-500">
                        Bạn chưa yêu thích chiến dịch nào.
                    </p>
                ) : (
                      favorites.map((item) => (
                          <Card key={item._id} item={item} />
                      ))
                    
                )}
            </div>
        </div>
    );
}
