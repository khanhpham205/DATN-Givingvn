/* eslint-disable @typescript-eslint/no-unused-vars */
"use client"
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="gap-3 p-3 h-screen w-full flex flex-1 bg-black overflow-hidden text-white ">
            {children}
        </div>
    );
}