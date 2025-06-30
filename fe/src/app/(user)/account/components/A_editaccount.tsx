/* eslint-disable @typescript-eslint/no-unused-vars */
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Image from 'next/image'

interface isShow {
  ShowUpdateModel: boolean;
  setShowUpdateModel: (value: boolean) => void;
  user: M_user | undefined;
}

function EditAccount({ ShowUpdateModel, setShowUpdateModel, user }: isShow) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");

useEffect(() => {
  if (user) {
    setName(user.name || "");
    setPhone(user.phone || ""); 
    setDob(user.dob || "");
    setAddress(user.address || "");
    if (user.avatar?.startsWith("http")) {
      setPreview(user.avatar); // ảnh Google hoặc Facebook
    } else if (user.avatar) {
      setPreview(`${process.env.NEXT_PUBLIC_API_URL}${user.avatar}`); // ảnh local có đường dẫn tương đối
    } else {
      setPreview("/user.png");
    }
  }
}, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAvatar(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSubmit = async () => {
  const jwt = localStorage.getItem("JWT");
  const formData = new FormData();
  formData.append("name", name);
  formData.append("phone", phone);
  formData.append("dob", dob);
  formData.append("address", address);
  if (avatar) formData.append("avatar", avatar);

  try {
    const res = await fetch(`http://localhost:9000/user/update`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
      body: formData,
    });

    if (res.ok) {
      toast.success("Cập nhật thành công");
      setShowUpdateModel(false);
    } else {
      toast.error("Lỗi khi cập nhật");
    }
  } catch (err) {
    toast.error("Lỗi máy chủ");
  }
};

  return (
    <Modal size="lg" show={ShowUpdateModel} onHide={() => setShowUpdateModel(false)}>
  <Modal.Header closeButton>
    <Modal.Title>Chỉnh sửa thông tin</Modal.Title>
  </Modal.Header>
<Modal.Body>
  <div className="container">
    <Form id="form_edit_user" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <div className="text-center mb-3">
        <img
          src={preview}
          alt="avatar"
          width={300}
          height={0}
          style={{ objectFit: "cover", borderRadius: "8px" }} 
          className="mb-2"
        />
        <Form.Control type="file" name="avatar" accept="image/*" onChange={handleAvatarChange} />
      </div>

      <Form.Group className="mb-3" controlId="formName">
        <Form.Label>Họ và tên</Form.Label>
        <Form.Control
          type="text"
          placeholder="Nhập tên"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="formPhone">
        <Form.Label>Số điện thoại</Form.Label>
        <Form.Control
          type="text"
          placeholder="Nhập số điện thoại"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="formDob">
        <Form.Label>Ngày sinh</Form.Label>
        <Form.Control
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="formAddress">
        <Form.Label>Địa chỉ</Form.Label>
        <Form.Control
          type="text"
          placeholder="Nhập địa chỉ"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </Form.Group>
    </Form>
  </div>
</Modal.Body>
  <Modal.Footer>
  <Button variant="secondary" onClick={() => setShowUpdateModel(false)}>
    Đóng
  </Button>
  <Button variant="primary" type="submit" form="form_edit_user">
    Lưu
  </Button>
</Modal.Footer>
</Modal>
  );
}

export default EditAccount;
