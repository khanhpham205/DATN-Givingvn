import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useState } from 'react';
import { toast } from 'react-toastify';

interface isShow {
  ShowChangepassModel: boolean;
  setShowChangepassModel: (value: boolean) => void;
  user: M_user;
}

function ChangePassword({ ShowChangepassModel, setShowChangepassModel }: isShow) {
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const handleClose = () => setShowChangepassModel(false);

  const handleSubmit = async () => {
    if (!oldPass || !newPass || newPass !== confirmPass) {
      toast.warning("Vui lòng nhập đầy đủ và đúng mật khẩu");
      return;
    }

    const jwt = localStorage.getItem("JWT");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/changepass`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          oldPassword: oldPass,
          newPassword: newPass,
          confirmPassword: confirmPass,
        }),
      });

      const resData = await res.json();
      if (res.ok) {
        toast.success("Đổi mật khẩu thành công");
        setOldPass(""); setNewPass(""); setConfirmPass("");
        setShowChangepassModel(false);
      } else {
        toast.error(resData.error || "Đổi mật khẩu thất bại");
      }
    } catch (err) {
      toast.error("Lỗi máy chủ");
    }
  };

  return (
    <Modal show={ShowChangepassModel} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>Đổi mật khẩu</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form id="form_changepass" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          <input
            type="password"
            placeholder="Mật khẩu cũ"
            className="form-control mb-2"
            value={oldPass}
            onChange={(e) => setOldPass(e.target.value)}
          />
          <input
            type="password"
            placeholder="Mật khẩu mới"
            className="form-control mb-2"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
          />
          <input
            type="password"
            placeholder="Xác nhận mật khẩu mới"
            className="form-control mb-2"
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
          />
        </form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Đóng</Button>
        <Button variant="primary" type="submit" form="form_changepass">Đổi</Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ChangePassword;