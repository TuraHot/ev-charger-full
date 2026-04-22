import React, { useState, FormEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import "./register.css";
import { FiArrowLeft } from "react-icons/fi";
import { FaCalendarAlt } from "react-icons/fa";
import api from "../../api/axios";
import { Alert } from "../../utils/Alert";

interface RegisterForm {
  userName: string;
  password: string;
  confirmPassword: string;
  userEmail: string;
  firstName: string;
  lastName: string;
  userPhoneNO: string;
}

import Navbar from '../../components/Navbar'

function RegisterScreen() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<RegisterForm>({
    userName: "",
    password: "",
    confirmPassword: "",
    userEmail: "",
    firstName: "",
    lastName: "",
    userPhoneNO: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (formData.password !== formData.confirmPassword) {
      setError("รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }
    setLoading(true);
    try {
      await api.post("/users/register", {
        userEmail: formData.userEmail,
        userPhoneNO: formData.userPhoneNO,
        userPassword: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
      });
      await Alert.showSuccess("สำเร็จ!", "สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ");
      navigate("/login");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message ?? "การสมัครสมาชิกผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const fields: { id: keyof RegisterForm; label: string; type: string; minLength?: number; maxLength?: number }[] = [
    { id: "firstName", label: "ชื่อ", type: "text" },
    { id: "lastName", label: "นามสกุล", type: "text" },
    { id: "userEmail", label: "อีเมล", type: "email" },
    { id: "userPhoneNO", label: "เบอร์โทรศัพท์", type: "tel", maxLength: 10, minLength: 10 },
    { id: "password", label: "รหัสผ่าน", type: "password", minLength: 4 },
    { id: "confirmPassword", label: "ยืนยันรหัสผ่าน", type: "password", minLength: 4 },
  ];

  return (
    <div className="register-container">
      <Navbar header="สมัครสมาชิก" type="back" />
      <form className="register-form" onSubmit={handleRegister}>
        {fields.map(({ id, label, type, minLength, maxLength }) => (
          <React.Fragment key={id}>
            <label htmlFor={id} className="input-label">
              {label}
            </label>
            <div className="input-group">
              <input
                id={id}
                type={type}
                minLength={minLength}
                maxLength={maxLength}
                className="text-input"
                value={formData[id]}
                onChange={handleChange}
                required={[
                  "userName",
                  "password",
                  "confirmPassword",
                  "userEmail",
                ].includes(id)}
              />
            </div>
          </React.Fragment>
        ))}
        {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? "กำลังบันทึก..." : "สมัครสมาชิก"}
        </button>
      </form>
    </div>
  );
}

export default RegisterScreen;
