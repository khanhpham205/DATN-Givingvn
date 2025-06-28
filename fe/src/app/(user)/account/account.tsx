import Image from "next/image";
import Link from "next/link";

import Button from "react-bootstrap/esm/Button";

import { useAuth } from "@/Authcontext";
import { useState } from "react";

import AccountTags from "./components/A_tags";
import Account_Edit from "./components/A_editaccount";
import Account_donationList from "./components/A_dntList";
import Account_changepass from "./components/A_changepass";
import { toast } from "react-toastify";

interface accountProp {
  user: M_user;
}

const Account = (prop: accountProp) => {
  const { logout, checkuser } = useAuth();
  const { user } = prop;

  const [ShowModel, setShowModel] = useState<boolean>(false);
  const [ShowchangepassModel, setShowchangepassModel] =
    useState<boolean>(false);
  const yeucauKOl = async () => {
    const jwt = localStorage.getItem("JWT");
    if (!jwt) {
      toast.error("Bạn cần đăng nhập để thực hiện yêu cầu này");
      return;
    }
    try {
      const response = await fetch("http://localhost:9000/user/kolrequest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
      });
      if (response.ok) {
        toast.success("Yêu cầu KOL đã được gửi thành công");
      } else {
        toast.error("Đã xảy ra lỗi khi gửi yêu cầu KOL");
      }
    } catch (error) {
      console.error("Error sending KOL request:", error);
      toast.error("Lỗi kết nối, vui lòng thử lại sau");
    }
  };

  return (
    <>
      <div className="gridsys userInfo">
        <Image
          width={1500}
          height={1500}
          src={user.avatar || "/user.png"}
          alt="User Avatar"
        />

        <div className="col-span-9 flex gap-3 items-center">
          <h2>{user.name}</h2>
          {!user.flag && <Link href="/account/KYC">Xác thực KYC</Link>}
          {user.flag && user.role != "kol" && (
            <Button className="!w-[200px] " onClick={yeucauKOl}>
              Yêu cầu làm KOL
            </Button>
          )}
        </div>
        <h3 className="col-span-9">Email: {user.email}</h3>
        <h3 className="col-span-9"> Role: {user.role}</h3>

        <Button
          variant="outline-primary"
          id="userInfo_ChangePass"
          onClick={() => {
            setShowchangepassModel(true);
          }}
        >
          Đổi mật khẩu
        </Button>

        <Button
          variant="primary"
          id="userInfo_Edit"
          onClick={() => {
            setShowModel(true);
          }}
        >
          Edit
        </Button>

        <Button
          variant="outline-danger"
          id="userInfo_Delete"
          onClick={() => {
            logout();
            checkuser();
          }}
        >
          Log out
        </Button>
      </div>

      {user.role === "user" ? (
        <div className="gridsys">
          <Account_donationList />
        </div>
      ) : (
        <AccountTags />
      )}
      <Account_Edit
        ShowUpdateModel={ShowModel}
        setShowUpdateModel={setShowModel}
        user={user}
      />
      <Account_changepass
        ShowChangepassModel={ShowchangepassModel}
        setShowChangepassModel={setShowchangepassModel}
      />
    </>
  );
};
export default Account;
