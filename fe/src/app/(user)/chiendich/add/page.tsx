"use client";
import dynamic from "next/dynamic";

// const AddCampaignPageClient = dynamic(
//   () => import("@/components/dynamic/addCD"),
//   { ssr: false }
// );
const AddCampaignPageClient = dynamic(
  () => import("@/components/dynamic/addchiendich"),
  { ssr: false }
);

export default function AddPage() {
  return <AddCampaignPageClient />;
}
