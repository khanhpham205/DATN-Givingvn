import dynamic from "next/dynamic";
const KYC_Step3 = dynamic(() => import("../../../../components/dynamic/step3"), { ssr: false });
export default KYC_Step3;