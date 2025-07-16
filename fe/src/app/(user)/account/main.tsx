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
    const loginp = searchParams.get("login");
    const JWTtoken = searchParams.get("token");

    const [isLoading, setIsLoading] = useState(true);

    const { user, checkuser, login } = useAuth();
    // const Mount = async () => {
    //     checkuser();
    //     if (loginp && JWTtoken) {
    //         localStorage.setItem("JWT", JWTtoken);
    //         router.push("/");
    //         toast.success("Đăng nhập thành công");
    //         login();
    //     }
    //     setTimeout(() => {
    //         setIsLoading(false);
    //     }, 500);
    // };
    useEffect(() => {
        (async () => {
            checkuser();
            if (loginp && JWTtoken) {
                localStorage.setItem("JWT", JWTtoken);
                router.push("/");
                toast.success("Đăng nhập thành công");
                login();
            }
            setTimeout(() => {
                setIsLoading(false);
            }, 500);
        })();
        // Mount();
    }, [JWTtoken, checkuser, login, loginp, router]);

    return isLoading ? (
        <Loading />
    ) : user ? (
        <Account user={user} />
    ) : (
        <Register />
    );
}
