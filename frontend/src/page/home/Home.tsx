import { useNavigate } from "react-router-dom";
import { FiMapPin, FiPlusCircle, FiChevronRight } from "react-icons/fi";
import { BsQrCodeScan } from "react-icons/bs";
import Navbar from "../../components/Navbar";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();

  const MenuButton = ({ icon: Icon, title, onClick }: { icon: any, title: string, onClick: () => void }) => (
    <div
      className="menu-button-item"
      onClick={onClick}
      role="button"
    >
      <div className="menu-button-content">
        {Icon && <Icon className="menu-icon" size={24} />}
        <span className="menu-title">{title}</span>
      </div>
      <FiChevronRight className="chevron-icon" size={24} />
    </div>
  );

  return (
    <div className="home-screen">
      <Navbar />

      <section className="welcome-section">
      </section>

      <main className="home-main">
        <button className="main-action-btn" onClick={() => navigate("/map")}>
          <FiMapPin className="btn-icon" size={24} />
          <span className="btn-text">ค้นหาตู้ชาร์จใกล้ฉัน</span>
        </button>

        <div className="map-placeholder" onClick={() => navigate("/map")}>
          <span>ดูแผนที่สถานีชาร์จ</span>
        </div>
      </main>

      <footer className="home-footer">
        <button
          className="qr-code-btn"
          onClick={() => navigate('/qr-code')}
        >
          <BsQrCodeScan size={32} />
        </button>
      </footer>
    </div>
  );
};

export default Home;
