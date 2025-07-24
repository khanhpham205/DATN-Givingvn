"use client";

import { useSearchParams, useRouter } from "next/navigation";

import { useEffect, useState } from "react";
import { useAuth } from "@/Authcontext";
import { toast } from "react-toastify";

import Register from "./register";
import Account from "./account";
import Loading from "@/components/loadingPage";

export default function Accountpage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    // const loginp = searchParams.get("login");
    const JWTtoken = searchParams.get("token");

    const [isLoading, setIsLoading] = useState(true);

    const { user, checkuser, login } = useAuth();
    useEffect(() => {
        (async () => {
            checkuser();
            if (JWTtoken) {
                localStorage.setItem("JWT", JWTtoken);
                login();
                router.push("/");
                toast.success("Đăng nhập thành công");
            }
            setTimeout(() => {
                setIsLoading(false);
            }, 600);
        })();
    }, [JWTtoken]);

    return isLoading ? (
        <Loading />
    ) : user ? (
        <Account user={user} />
    ) : (
        <Register />
    );
}
