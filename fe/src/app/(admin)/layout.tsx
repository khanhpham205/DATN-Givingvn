"use client"
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="gap-2 h-screen w-full flex bg-black overflow-hidden text-white ">
            {children}
        </div>
    );
}