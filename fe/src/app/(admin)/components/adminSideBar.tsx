/* eslint-disable @typescript-eslint/no-unused-vars */
import { useAuth } from "@/Authcontext";
import { JSX, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    LayoutDashboard,
    LogOut,
    Settings,
    ChevronDown,
    TableOfContents,
    UserCog,
    FolderKanban,
    Wallet,
    Newspaper,
} from "lucide-react";
import { hover } from "framer-motion";
// import "./admin.css";

type MenuItem = {
    title: string;
    icon: JSX.Element;
    link?: string;
    children?: { name: string; link: string }[];
};

const nhanvien: MenuItem[] = [
    {
        title: "Thống kê",
        icon: <LayoutDashboard />,
        link: "/admin",
    },
    {
        title: "Quản lý nội dung",
        icon: <TableOfContents />,
        children: [
            { name: "Danh mục", link: "/admin/danhmuc" },
            { name: "Tin tức", link: "/admin/tintuc" },
        ],
    },
    {
        title: "Chiến dịch",
        icon: <FolderKanban />,
        link: "/admin/chiendich",
    },
    {
        title: "Giải ngân",
        icon: <Wallet />,
        link: "/admin/giaingan",
    },
    {
        title: "Account",
        icon: <UserCog />,
        children: [
            { name: "Danh mục", link: "/admin/danhmuc" },
            { name: "Chiến dịch", link: "/admin/chiendich" },
        ],
    },
    {
        title: "Settings",
        icon: <Settings />,
        children: [
            { name: "Profile", link: "/admin" },
            { name: "Account", link: "/admin" },
        ],
    },
];
const Admin: MenuItem[] = [
    {
        title: "Thống kê",
        icon: <LayoutDashboard />,
        link: "/admin",
    },
    {
        title: "Quản lý nội dung",
        icon: <TableOfContents />,
        children: [
            { name: "Danh mục", link: "/admin/danhmuc" },
            { name: "Tin tức", link: "/admin/tintuc" },
        ],
    },
    {
        title: "Chiến dịch",
        icon: <FolderKanban />,
        link: "/admin/chiendich",
    },
    {
        title: "Giải ngân",
        icon: <Wallet />,
        link: "/admin/giaingan",
    },
    {
        title: "Tin tức",
        icon: <Newspaper />,
        link: "/admin/tintuc",
    },
    {
        title: "Account",
        icon: <UserCog />,
        children: [
            { name: "Quản lý nhân viên", link: "/admin/nhanvien" },
            { name: "Duyệt KOL", link: "/admin/kolrequest" },
        ],
    },
    {
        title: "Settings",
        icon: <Settings />,
        children: [
            { name: "Profile", link: "/admin" },
            { name: "Account", link: "/admin" },
        ],
    },
];

interface PROP {
    items: MenuItem[];
    hovered: boolean;
}
const Render = ({ items, hovered }: PROP) => {
    const toggle = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return items.map((item, index) => (
        <div key={index}>
            {item.children ? (
                <>
                    <button
                        className={`flex justify-between items-center  w-full ${
                            !hovered ? "justify-center mx-0" : "mx-2"
                        }`}
                        onClick={() => hovered && toggle(index)}
                        tabIndex={0}
                        style={{
                            pointerEvents: hovered ? "auto" : "none",
                        }}
                    >
                        <div
                            className={`flex items-center gap-2 ${
                                !hovered ? "justify-center w-full" : ""
                            }`}
                        >
                            {item.icon}
                            <p
                                className="p-0 m-0 whitespace-nowrap"
                                hidden={!hovered}
                            >
                                {item.title}
                            </p>
                        </div>
                        {hovered && (
                            <ChevronDown
                                className={`transition-transform duration-200 ${
                                    openIndex === index && "rotate-180"
                                }`}
                            />
                        )}
                    </button>
                    {hovered && openIndex === index && (
                        <div
                            className={`overflow-hidden transition-all duration-200 text-sm ml-6 max-h-40 py-1`}
                        >
                            {item.children.map((sub, i) => (
                                <Link
                                    key={i}
                                    href={String(sub.link)}
                                    className="block py-1 px-2 text-nowrap"
                                >
                                    {sub.name}
                                </Link>
                            ))}
                        </div>
                    )}
                </>
            ) : (
                // ko co item con
                <Link
                    href={String(item.link)}
                    className={`flex items-center py-2 gap-2 text-white hover:text-white-200 ${
                        !hovered ? "justify-center mx-0" : "mx-2"
                    }`}
                >
                    {item.icon}
                    <p className="p-0 m-0 whitespace-nowrap" hidden={!hovered}>
                        {item.title}
                    </p>
                </Link>
            )}
        </div>
    ));
};

interface Prop {
    className?:string;
    hovered:boolean;
    setHovered: (value: boolean) => void;
}

export default function AdminSideBar({className , hovered , setHovered}:Prop) {
    const { admin, logout } = useAuth();

    return (
        <aside
            className={className+ ` ${hovered ? "w-[300px]" : "w-[64px]"}`}
            // style={{ width: hovered ? 300 : 64, minWidth: hovered ? 300 : 64 }}

            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <div>
                <div className="flex items-center justify-center mb-2">
                    <Link href="/">
                        <Image
                            className={`transition-all duration-200 ${
                                hovered ? "w-50" : "w-12"
                            }`}
                            src="/GivingVn1.png"
                            width={hovered ? 400 : 48}
                            height={hovered ? 400 : 48}
                            alt=""
                        />
                    </Link>
                </div>

                <Render
                    items={admin!.role == "admin" ? Admin : nhanvien}
                    hovered={hovered}
                />
            </div>

            <div className="flex justify-between items-center border-t-1 pt-2">
                {hovered && (
                    <div className="user rounded flex gap-3 items-center ">
                        <Image
                            className="rounded-full w-10 aspect-square  "
                            src={
                                !!admin && admin.avatar
                                    ? `${admin?.avatar}`
                                    : "/user.png"
                            }
                            height={300}
                            width={300}
                            alt=""
                        />
                        <h5 className="text-nowrap p-0 m-0">{admin?.name}</h5>
                    </div>
                )}
                <div
                    className="cursor-pointer rounded-full aspect-square"
                    onClick={logout}
                >
                    <LogOut />
                </div>
            </div>
        </aside>
    );
}
