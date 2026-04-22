import { useState, useEffect } from "react";
import Dropdown from "react-bootstrap/Dropdown";
import { useNavigate } from "react-router-dom";
import { getStatusBadge, formatDate } from "../../utils/helper";
import { dashboardStat } from "../../data/mockData";
import { DashboardStat, Transaction } from "../../types";
import api from "../../api/axios";

interface PointStatus {
  status: string;
  count: number;
}

interface DashboardData {
  totalRevenue: number;
  activePoints: number;
  totalEnergy: number;
  totalUsers: number;
  recentTransactions: Transaction[];
  pointStatuses: PointStatus[];
}

const Dashboard = () => {
  const [filter, setFilter] = useState("วันนี้");
  const [dashboardStats, setDashboardStats] = useState<DashboardStat[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>(
    [],
  );
  const [pointStatuses, setPointStatuses] = useState<PointStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const response = await api.get("/admin/dashboard");
        const data: DashboardData = response.data;

        const updatedStats = dashboardStat.map((item) => {
          if (item.title === "รายได้ทั้งหมด")
            return {
              ...item,
              value: `฿ ${data.totalRevenue.toLocaleString()}`,
            };
          if (item.title === "จุดชาร์จที่ใช้งานอยู่")
            return { ...item, value: data.activePoints.toString() };
          if (item.title === "Total Energy")
            return { ...item, value: `${data.totalEnergy} kWh` };
          if (item.title === "All Users" || item.title === "New Users")
            return {
              ...item,
              title: "All Users",
              value: data.totalUsers.toString(),
            };
          return item;
        });

        setDashboardStats(updatedStats);
        setRecentTransactions(data.recentTransactions);
        setPointStatuses(data.pointStatuses || []);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // const handleFilterChange = (val: string) => setFilter(val);

  if (loading)
    return (
      <div className="container-fluid p-4">
        <h2 className="fw-bold">Dashboard</h2>
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ height: "200px" }}
        >
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="container-fluid p-4">
        <h2 className="fw-bold">Dashboard</h2>
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>Error loading
          dashboard data: {error}
        </div>
      </div>
    );

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Dashboard</h2>
          <p className="text-muted">แสดงภาพรวมของ EV Charger System</p>
        </div>
        {/* <Dropdown>
          <Dropdown.Toggle variant="light" id="dropdown-basic" className="border shadow-sm">
            <i className="bi bi-calendar-event me-2"></i> {filter}
          </Dropdown.Toggle>
          <Dropdown.Menu>
            {['วันนี้', 'สัปดาห์นี้', 'เดือนนี้'].map((v) => (
              <Dropdown.Item key={v} active={filter === v} onClick={() => handleFilterChange(v)}>{v}</Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown> */}
      </div>

      <div className="row g-3 mb-4">
        {dashboardStats.map((stat, index) => (
          <div className="col-12 col-sm-6 col-xl-3" key={index}>
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="text-muted mb-1">{stat.title}</h6>
                  <h3 className="fw-bold mb-0">{stat.value}</h3>
                </div>
                <div
                  className={`bg-${stat.color} bg-opacity-10 text-${stat.color} rounded-3 p-3`}
                >
                  <i className={`bi ${stat.icon} fs-4`}></i>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white py-3">
              <h5 className="mb-0 fw-bold">การทำรายการล่าสุด</h5>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-center">
                  <tr>
                    <th>ชื่อสถานี</th>
                    <th>รหัสผู้ใช้</th>
                    <th>เวลาทำรายการ</th>
                    <th>วิธีการชำระเงิน</th>
                    <th>สถานะ</th>
                    <th className="text-end">จำนวนเงิน</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTransactions.map((tx, i) => (
                    <tr key={i} className="text-center">
                      <td>
                        <span className="fw-bold">
                          {tx.stationName ?? "Station A"}
                        </span>
                      </td>
                      <td>{(tx as any).userId || "Unknown"}</td>
                      <td>
                        {formatDate(tx.transactionDate) || tx.time || "-"}
                      </td>
                      <td>
                        {tx.paymentMethod === "CARD" && (
                          <span>
                            <i className="bi bi-credit-card-fill text-primary me-1"></i>
                            Credit Card
                          </span>
                        )}
                        {tx.paymentMethod === "QR" && (
                          <span>
                            <i className="bi bi-qr-code text-success me-1"></i>
                            QR Code
                          </span>
                        )}
                        {tx.paymentMethod === "CASH" && (
                          <span>
                            <i className="bi bi-cash me-1"></i>Cash
                          </span>
                        )}
                        {!["CARD", "QR", "CASH"].includes(
                          tx.paymentMethod ?? "",
                        ) && tx.paymentMethod}
                      </td>
                      <td>
                        <span
                          className={`badge rounded-pill bg-${getStatusBadge(tx.status)}`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="text-end">฿ {tx.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white py-3">
              <h5 className="mb-0 fw-bold">Station Status</h5>
            </div>
            <div className="card-body">
              {[
                { color: "success", label: "ใช้งานได้", status: "Available" },
                {
                  color: "warning",
                  label: "ปิดปรับปรุง",
                  status: "Maintenance",
                },
                { color: "danger", label: "ปิดการใช้งาน", status: "Offline" },
              ].map((s) => {
                const statusData = pointStatuses.find(
                  (ps) => ps.status === s.status,
                );
                return (
                  <div
                    key={s.label}
                    className="d-flex justify-content-between align-items-center mb-3"
                  >
                    <span>
                      <i
                        className={`bi bi-circle-fill text-${s.color} me-2`}
                      ></i>
                      {s.label}
                    </span>
                    <span className="fw-bold">
                      {statusData ? statusData.count : 0}
                    </span>
                  </div>
                );
              })}
              <hr />
              <div className="text-center mt-3">
                <button
                  className="btn btn-outline-primary w-100"
                  onClick={() => navigate("/admin/station")}
                >
                  แสดงสถานีทั้งหมด
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
