/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */

"use client";
import Link from "next/link";
import { useAuth } from "@/Authcontext";
import Image from "next/image";
import "./style/header.css";
import { useEffect, useState, useRef } from "react";
import { Dock, Search, Wallet, Menu, X } from "lucide-react";
import Dropdown from "react-bootstrap/Dropdown";
import CardSearch from "@/components/cardforsearch";
import { Button } from "@mui/material";

const rolecanadd = ["kol", "admin_zone", "admin"];

export default function Header() {
    const { user, admin, logout } = useAuth();
    const [show, setShow] = useState(false);

    const [search, setsearch] = useState<string>("");
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [focus, setfocus] = useState<boolean>(false);
    const [searchitem, setsearchitem] = useState<M_chiendich[]>([]);
    const [debouncedQuery, setDebouncedQuery] = useState("");

    const mobileSearchRef = useRef<HTMLDivElement>(null);

    const [openMenu, setOpenMenu] = useState(false);

    const [danhmucs, setdanhmucs] = useState<M_danhmuc[]>([]);
    useEffect(() => {
        (async () => {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/danhmuc`
            );
            const data = await res.json();
            setdanhmucs(data);
        })();
    }, []);
    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedQuery(search);
        }, 900);

        return () => clearTimeout(timeout);
    }, [search]);
    useEffect(() => {
        if (!debouncedQuery) {
            setsearchitem([]);
            return;
        }

        const fetchSuggestions = async () => {
            const fe = await fetch(
                `${
                    process.env.NEXT_PUBLIC_API_URL
                }/chiendich/search?searchname=${encodeURIComponent(
                    debouncedQuery
                )}`
            );
            const res = await fe.json();
            setsearchitem(res);
        };

        fetchSuggestions();
    }, [debouncedQuery]);
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            // Mobile search
            if (
                mobileSearchRef.current &&
                !mobileSearchRef.current.contains(event.target as Node)
            ) {
                setShowSearch(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const role = user?.role || admin?.role;

    return (
        <nav id="usernav" className=" p-0 h-20 bg-gray-100 gridsys select-text">
            <Link
                href="/"
                className="overflow-hidden lg:col-span-2 sm:col-span-1"
            >
                {" "}
                <img src="/GivingVn.png" alt="Home" />{" "}
            </Link>

            {/* Menu PC */}
            <Dropdown
                onMouseEnter={() => setShow(true)}
                onMouseLeave={() => setShow(false)}
                show={show}
                className=" col-span-2  lg:col-span-2 md:grid-cols-1 sm:col-span-1"
            >
                <div className=" absolute bottom-0 translate-y-full  w-full h-4" />
                <Dropdown.Toggle as="div" className="w-fit">
                    <Link
                        href="/chiendich"
                        className="text-nowrap font-semibold text-black hover:text-blue-600 transition"
                    >
                        Chiến dịch
                    </Link>
                    <span
                        className={`
                        absolute bottom-0 left-0 h-[1px] bg-black
                        duration-200 
                        ${show ? "w-100" : "w-0"}
                    `}
                    />
                </Dropdown.Toggle>

                <Dropdown.Menu
                    className=" !border-none rounded absolute bg-white shadow-lg text-gray-800 w-[400px] mt-2 "
                >
                    <div className="grid grid-cols-2 gap-1    ">
                        <div className="w-full px-2 border-r-1 border-black ">
                            <h5> Danh mục </h5>
                            {danhmucs?.map((e, i) => {
                                if (i >= 5) return;
                                return (
                                    <Dropdown.Item
                                        key={i}
                                        as={Link}
                                        href={`/chiendich?danhmuc=${e._id}`}
                                    >
                                        {e.name}
                                    </Dropdown.Item>
                                );
                            })}
                        </div>
                        <div className="w-full ">
                            <h5>Theo trạng thái</h5>
                            <Dropdown.Item
                                as={Link}
                                href="/chiendich?status=inProcess"
                            >
                                Chiến dịch đang kêu gọi
                            </Dropdown.Item>
                            <Dropdown.Item
                                as={Link}
                                href="/chiendich?status=success"
                            >
                                Chiến dịch thành công
                            </Dropdown.Item>
                        </div>
                    </div>
                </Dropdown.Menu>
            </Dropdown>
            <Link
                href="/About"
                className="text-nowrap font-semibold text-black hover:text-blue-600 transition lg:col-span-2"
            >
                Về chúng tôi
            </Link>
            {/* <Link href="/chiendich" className="btn-donate col-span-2">Ủng hộ ngay</Link> */}

            <div
                className={`
                relative flex gap-2 items-center justify-center
                col-start-4 col-span-2
                lg:col-end-12 lg:col-span-3 
                md:col-start-4 md:col-span-2
                sm:col-start-4 sm:col-span-2
                ${!user && "lg:!col-end-11"}
            `}
                onFocus={() => setfocus(true)}
                onBlur={() => setTimeout(() => setfocus(false), 150)}
            >
                <input
                    type="text"
                    className="flex-2 px-2 py-2 outline-none font-semibold !bg-white "
                    value={search}
                    placeholder="Tìm kiếm chiến dịch"
                    onChange={(e) => setsearch(e.target.value)}
                    autoComplete="off"
                />
                <Search className="text-gray-500 " />
                {focus && (
                    <div
                        className="absolute rounded top-13 px-2 py-1 border bg-gray-200 w-full flex flex-column gap-1 z-999 ml-4"
                        onMouseEnter={() => setfocus(true)}
                    >
                        {searchitem.length > 0 ? (
                            searchitem.map((e) => (
                                <CardSearch
                                    key={e._id}
                                    item={e}
                                    searchkey={debouncedQuery}
                                />
                            ))
                        ) : (
                            <p>Không tìm thấy chiến dịch nào!</p>
                        )}
                        {}
                    </div>
                )}

                {searchitem.length > 0 && focus && (
                    <div
                        className="absolute rounded top-13 px-2 py-1 border bg-gray-200 w-full flex flex-column gap-1 z-999"
                        onMouseEnter={() => setfocus(true)}
                    >
                        {searchitem.map((e) => (
                            <CardSearch
                                key={e._id}
                                item={e}
                                searchkey={debouncedQuery}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Mobile actions: Search + Menu */}
            <div className="lg:hidden flex items-center gap-3 mobile-actions ml-auto ">
                <button
                    onClick={() => setOpenMenu(!openMenu)}
                    className="p-2 text-500 "
                >
                    {openMenu ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>
            {/* Search box Mobile */}

            {/* Overlay menu Mobile */}
            <div
                className={`lg:hidden fixed top-0 left-0 w-full h-full bg-white z-50 transform transition-transform duration-300 
                ${openMenu ? "translate-x-0" : "-translate-x-full"}
            `}
            >
                <div className="flex justify-between items-center p-4 border-b">
                    <img src="/GivingVn.png" alt="logo" className="h-10" />
                    <button
                        onClick={() => setOpenMenu(false)}
                        className="text-500"
                    >
                        <X size={28} />
                    </button>
                </div>

                <div className="flex flex-col text-lg p-4 gap-4 font-semibold">
                    <Link
                        href="/"
                        onClick={() => setOpenMenu(false)}
                        className="text-black hover:text-blue-600 transition"
                    >
                        Trang chủ
                    </Link>
                    <Link
                        href="/duan"
                        onClick={() => setOpenMenu(false)}
                        className="text-black hover:text-blue-600 transition"
                    >
                        Dự án
                    </Link>
                    <Link
                        href="/about"
                        onClick={() => setOpenMenu(false)}
                        className="text-black hover:text-blue-600 transition"
                    >
                        Về chúng tôi
                    </Link>
                    <Link
                        href="/huongdan"
                        onClick={() => setOpenMenu(false)}
                        className="text-black hover:text-blue-600 transition"
                    >
                        Hướng dẫn
                    </Link>

                    {/* Nút ủng hộ ngay */}
                    <Link
                        href="/donate"
                        onClick={() => setOpenMenu(false)}
                        className="bg-blue-600 text-white font-bold px-4 py-2 rounded-full text-center transition-all duration-300 text-[16px] relative z-60 hover:bg-white hover:text-blue-600 hover:border-2 hover:border-blue-600"
                    >
                        Ủng hộ ngay
                    </Link>
                </div>
                <div className="border-t-1 flex flex-col px-3 py-4">
                    {!!user || !!admin ? (
                        <div className=" flex flex-col justify-center ">
                            <div className=" flex mb-1 items-end gap-2">
                                <Image
                                    className=" rounded-full h-30 w-30 "
                                    width={100}
                                    height={100}
                                    alt="avatar"
                                    src={user?.avatar || "/images/user.png"}
                                />
                                {!admin && !!user && <Link href="/account" className=" text-black text-3xl"> Tài khoản của tôi </Link>}
                                {!!admin && ["admin", "admin_zone"].includes(admin.role) && <Link href="/admin" className="text-black text-3xl"> Admin page </Link>}
                            </div>
                                {rolecanadd.includes(String(role)) && <Link href="/chiendich/add" className=" !text-black my-1 "> Tạo chiến dịch </Link>}

                                <Link href="/tintuc"  className=" !text-black my-1 "> Tin tức </Link>
                                <Link href="/chiendich/yeuthich" className=" !text-black my-1 "> Chiến dịch yêu thích </Link>

                                <Button onClick={logout} variant="outlined" color="error">Log out</Button>
                        </div>
                    ) :  <Link href="/account" className=" "><h5 className="m-0 text-center !italic !text-black "> Tham gia với chúng tôi </h5></Link>
                    }
                </div>
            </div>

            {!!user || !!admin ? (
                <Dropdown
                    className={`
                         justify-center items-center
                        lg:col-end-13 lg:col-span-1
                        hidden
                        lg:flex
                    `}
                >
                    <Dropdown.Toggle
                        className={`
                relative !flex justify-center items-end w-fit h-[90%] col-start-5 
                px-2 text-xs
                rounded cursor-pointer
                lg:col-start-10 lg:col-span-3
                !bg-transparent
                !border-0
                p-0 m-0
                `}
                    >
                        <Image
                            className=" rounded-full h-10 w-10 "
                            width={100}
                            height={100}
                            alt="avatar"
                            src={user?.avatar || "/images/user.png"}
                        />
                    </Dropdown.Toggle>

                    <Dropdown.Menu>
                        {!admin && !!user && (
                            <>
                                <Dropdown.Item as={Link} href="/account">
                                    Tài khoản của tôi
                                </Dropdown.Item>

                                <hr className="!m-0 !w-[90%] !mx-auto" />
                            </>
                        )}

                        {!!admin &&
                            ["admin", "admin_zone"].includes(admin.role) && (
                                <>
                                    <Dropdown.Item as={Link} href="/admin">
                                        Admin page
                                    </Dropdown.Item>
                                    <hr className="!m-0 !w-[90%] !mx-auto" />
                                </>
                            )}

                        {rolecanadd.includes(String(role)) &&
                            (!!user || !!admin) && (
                                <Dropdown.Item as={Link} href="/chiendich/add">
                                    Tạo chiến dịch
                                </Dropdown.Item>
                            )}
                        <Dropdown.Item as={Link} href="/tintuc">
                            Tin tức
                        </Dropdown.Item>
                        <Dropdown.Item href="/chiendich/yeuthich">
                            Chiến dịch yêu thích
                        </Dropdown.Item>

                        <Dropdown.Item
                            onClick={logout}
                            className="
                        !text-red-500 
                        active:!bg-red-200 "
                        >
                            {" "}
                            Log out
                        </Dropdown.Item>
                    </Dropdown.Menu>
                </Dropdown>
            ) : (
                <Link
                    href="/account"
                    className=" hidden lg:flex
                text-black flex justify-center items-center w-full h-full
                col-start-6 
                lg:col-start-11 lg:col-end-13
            "
                >
                    <h5 className="m-0 text-center italic ">
                        Tham gia với chúng tôi
                    </h5>
                </Link>
            )}
        </nav>
    );
}
