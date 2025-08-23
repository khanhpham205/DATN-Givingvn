'use client'
import Link from "next/link"
import Image from "next/image";
import { Instagram, Facebook } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-gray-100 mt-5 text-gray-700 text-sm pb-3">
            
           {/* Logo + slogan */}
<div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-4 px-4 py-6">
    <Image src='/GivingVn1.png' width={200} height={200} alt='Logo' />
    <div className="text-center lg:text-left text-2xl font-semibold">
        Nền tảng gây quỹ trực tuyến đáng tin cậy và minh bạch
    </div>
</div>
            {/* Nội dung chia cột */}
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 px-4 py-6 text-center lg:text-left">
                <div>
                    <h4 className="text-xl font-bold">Chính sách</h4>
                    <hr className="my-2 border-gray-300" />
                    <div className="flex flex-col gap-1">
                        <Link href='/chinhsach/baomat' className="hover:text-blue-600 text-base font-medium leading-relaxed tracking-wide transition-colors">Chính sách bảo mật</Link>
                        <Link href='/chinhsach/riengtu' className="hover:text-blue-600 text-base font-medium leading-relaxed tracking-wide transition-colors0">Chính sách quyền riêng tư</Link>
                    </div>
                </div>

                <div>
                    <h4 className="text-xl font-bold">Về chúng tôi</h4>
                    <hr className="my-2 border-gray-300" />
                    <div className="flex flex-col gap-1">
                        <Link href='/About' className="hover:text-blue-600 text-base font-medium leading-relaxed tracking-wide transition-colors">Về chúng tôi</Link>
                        <Link href='/Contact' className="hover:text-blue-600 text-base font-medium leading-relaxed tracking-wide transition-colors">Liên hệ</Link>
                    </div>
                </div>

                <div>
                    <h4 className="text-xl font-bold">Liên hệ</h4>
                    <hr className="my-2 border-gray-300" />
                    <div className="flex flex-col gap-2 items-center">
    <Link href='#' className="flex items-center gap-2 hover:text-blue-600 text-base font-medium leading-relaxed tracking-wide transition-colors">
        <Facebook size={22} /> Sunnyhill
    </Link>
    <Link href='#' className="flex items-center gap-2 hover:text-blue-600 text-base font-medium leading-relaxed tracking-wide transition-colors">
        <Instagram size={22} /> Sunnyhill
    </Link>
</div>

                </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-gray-300 mt-0 pt-2">
                <h5 className="text-center text-sm">&copy; 2025 Sunnyhill. All rights reserved.</h5>
            </div>
        </footer>
    )
}
