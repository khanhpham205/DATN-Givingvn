"use client";
import dynamic from "next/dynamic";
const AddCampaignPageClient = dynamic(
  () => import("@/components/dynamic/addCDFix"),
  { ssr: false }
);
// import P from './addCDFix'

export default function AddPage() {
  return <AddCampaignPageClient />;
}
