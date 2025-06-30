"use client";

import { useAuth } from "@/Authcontext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import useSWR, { Fetcher, mutate } from "swr";
import { toast } from "react-toastify";

export default function KOLrequest() {
  const { admin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    (async () => {
      if (admin?.role !== "admin") {
        router.push("/admin");
      }
    })();
  }, [admin]);

  return (
    <>
      <main>This is KOL Request Page</main>
    </>
  );
}
