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
            <div className="hidden lg:grid grid-cols-[auto_auto_auto_auto] items-center gap-x-10">
            {/* Dropdown Chiến dịch */}
            
            <Dropdown
                onMouseEnter={() => setShow(true)}
                onMouseLeave={() => setShow(false)}
                show={show}
                className="relative"
            >
                {/* Bridge chống mất hover khi di chuột xuống menu */}
                <div className="absolute bottom-0 translate-y-full w-full h-4"></div>
 
                <Dropdown.Toggle
                as="div"
                className="relative w-fit !bg-transparent !border-none !shadow-none"
                >
                <Link
                    href="/chiendich"
                    className="text-nowrap font-semibold text-black hover:text-blue-600 transition"
                >
                    Chiến dịch
                </Link>
                {/* underline chỉ dài bằng chữ */}
                <span
                    className={`
                    absolute -bottom-1 left-0 h-[2px] bg-black
                    transition-all duration-300
                    ${show ? "w-full" : "w-0"}
                    `}
                />
                </Dropdown.Toggle>

                <Dropdown.Menu className="!border-none rounded-lg absolute bg-white shadow-lg text-gray-800 w-[400px] mt-2 p-4 z-[60]">
                <div className="grid grid-cols-2 gap-4">
                    {/* Danh mục */}
                    <div className="w-full px-2 border-r border-black/10">
                    <h5 className="text-sm font-semibold text-gray-700 mb-2">Danh mục</h5>
                    {danhmucs?.slice(0, 5).map((e, i) => (
                        <Dropdown.Item
                        key={i}
                        as={Link}
                        href={`/chiendich?danhmuc=${e._id}`}
                        className="text-sm text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded px-2 py-1 transition"
                        >
                        {e.name}
                        </Dropdown.Item>
                    ))}
                    </div>

                    {/* Theo trạng thái */}
                    <div className="w-full">
                    <h5 className="text-sm font-semibold text-gray-700 mb-2">Theo trạng thái</h5>
                    <Dropdown.Item
                        as={Link}
                        href="/chiendich?status=inProcess"
                        className="text-sm text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded px-2 py-1 transition"
                    >
                        Chiến dịch đang kêu gọi
                    </Dropdown.Item>
                    <Dropdown.Item
                        as={Link}
                        href="/chiendich?status=success"
                        className="text-sm text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded px-2 py-1 transition"
                    >
                        Chiến dịch thành công
                    </Dropdown.Item>
                    </div>
                </div>
                </Dropdown.Menu>
            </Dropdown>

            {/* Về chúng tôi */}
            <Link
                href="/About"
                className="text-nowrap font-semibold text-black hover:text-blue-600 transition"
            >
                Về chúng tôi
            </Link>

            {/* Nút Ủng hộ ngay */}
            <Link
  href="/chiendich"
  className="
    inline-flex items-center justify-center
    h-9 px-4
    rounded-full
    bg-[#007bff] text-white font-semibold
    whitespace-nowrap
    transition
    hover:bg-white hover:text-[#007bff] hover:border hover:border-[#007bff]
  "
>
  Ủng hộ ngay
</Link>
            </div>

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
                        className="absolute rounded top-13 px-2 py-1 border bg-gray-200 w-full flex flex-column gap-1 z-999 "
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
    ${openMenu ? "translate-x-0" : "-translate-x-full"}`}
>
  {/* Header logo + close */}
  <div className="flex justify-between items-center p-4 border-b">
    <img src="/GivingVn.png" alt="logo" className="h-10" />
    <button
      onClick={() => setOpenMenu(false)}
      className="text-gray-600 hover:text-black"
    >
      <X size={28} />
    </button>
  </div>

  {/* Menu links */}
  <div className="flex flex-col text-lg p-4 gap-4 font-semibold">
    <Link
      href="/"
      onClick={() => setOpenMenu(false)}
      className="text-black hover:text-blue-600 transition"
    >
      Trang chủ
    </Link>
    <Link
      href="/chiendich"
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

    {/* Nút ủng hộ ngay */}
    <Link
      href="/donate"
      onClick={() => setOpenMenu(false)}
      className="bg-blue-600 text-white font-bold py-2 rounded-full text-center transition-all duration-300 hover:bg-white hover:text-blue-600 hover:border-2 hover:border-blue-600"
    >
      Ủng hộ ngay
    </Link>
  </div>

  {/* User section */}
  <div className="border-t flex flex-col px-4 py-5 gap-3">
    {!!user || !!admin ? (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Image
            className="rounded-full h-12 w-12"
            width={48}
            height={48}
            alt="avatar"
            src={user?.avatar || "/images/user.png"}
          />
          {!admin && !!user && (
            <Link
              href="/account"
              onClick={() => setOpenMenu(false)}
              className="text-black text-lg font-semibold hover:text-blue-600"
            >
              Tài khoản của tôi
            </Link>
          )}
          {!!admin &&
            ["admin", "admin_zone"].includes(admin.role) && (
              <Link
                href="/admin"
                onClick={() => setOpenMenu(false)}
                className="text-black text-lg font-semibold hover:text-blue-600"
              >
                Admin page
              </Link>
            )}
        </div>

        {rolecanadd.includes(String(role)) && (
          <Link
            href="/chiendich/add"
            onClick={() => setOpenMenu(false)}
            className="text-black font-semibold hover:text-blue-600"
          >
            Tạo chiến dịch
          </Link>
        )}
        <Link
          href="/tintuc"
          onClick={() => setOpenMenu(false)}
          className="text-black font-semibold hover:text-blue-600"
        >
          Tin tức
        </Link>
        <Link
          href="/chiendich/yeuthich"
          onClick={() => setOpenMenu(false)}
          className="text-black font-semibold hover:text-blue-600"
        >
          Chiến dịch yêu thích
        </Link>

        <Button
          onClick={() => {
            logout();
            setOpenMenu(false);
          }}
          variant="outlined"
          color="error"
          className="mt-2"
        >
          Log out
        </Button>
      </div>
    ) : (
      <Link
        href="/account"
        onClick={() => setOpenMenu(false)}
        className="italic text-black text-center font-semibold hover:text-blue-600"
      >
        Tham gia với chúng tôi
      </Link>
    )}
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
