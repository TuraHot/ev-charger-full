import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsPatchCheck } from "react-icons/bs";
import "./SuccessPage.css";

interface SuccessPageProps {
  headers: string;
  buttonText: string;
}

const SuccessPage: React.FC<SuccessPageProps> = ({ headers, buttonText }) => {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
  }, []);

  return (
    <div className="success-page-container">
      <div className={`success-content-wrapper ${show ? "fade-in-up" : ""}`}>
        <div className="success-icon-container mb-4">
          <BsPatchCheck className="success-icon-main" />
        </div>

        <h2 className="success-title mb-5">{headers}</h2>

        <button className="btn-success-action" onClick={() => navigate("/home")}>
          {buttonText}
        </button>
      </div>
    </div>
  );
};

export default SuccessPage;
