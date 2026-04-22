import { useState, useEffect, FormEvent } from "react";
import { getStatusBadge, formatDate } from "../../utils/helper";
import { Transaction } from "../../types";
import { Alert } from "../../utils/Alert";
import api from "../../api/axios";

interface FormData {
  amount: string;
  status: string;
  paymentMethod: string;
  userId?: string;
  sessionId?: string;
}

const Transactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [formData, setFormData] = useState<FormData>({
    amount: "",
    status: "",
    paymentMethod: "",
  });
  const itemsPerPage = 5;

  const fetchTransactions = async () => {
    try {
      const response = await api.get("/transactions/history");
      const data = response.data;
      let transactionsData: Transaction[] = [];
      if (Array.isArray(data)) transactionsData = data;
      else if (data?.transactions) transactionsData = data.transactions;
      else if (data?.data) transactionsData = data.data;
      else if (typeof data === "object") transactionsData = [data];
      setTransactions(transactionsData);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentTransactions = transactions.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handleAddClick = () => {
    setIsEditMode(false);
    setFormData({
      amount: "",
      paymentMethod: "CASH",
      status: "PENDING",
      userId: "U001",
      sessionId: "",
    });
    setShowEditModal(true);
  };

  const handleEditClick = (tx: Transaction) => {
    setIsEditMode(true);
    setSelectedTransaction(tx);
    setFormData({
      amount: String(tx.amount),
      status: tx.status,
      paymentMethod: tx.paymentMethod ?? "",
      sessionId: tx.sessionId,
      userId: tx.userId,
    });
    setShowEditModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const url = isEditMode
      ? `/transactions/${selectedTransaction?.transactionId}`
      : "/transactions/pay";
    try {
      if (isEditMode) {
        await api.put(url, formData);
      } else {
        await api.post(url, formData);
      }
      setShowEditModal(false);
      await Alert.showSuccess(
        "สำเร็จ",
        isEditMode ? "แก้ไขสำเร็จ!" : "เพิ่มข้อมูลสำเร็จ!",
      );
      fetchTransactions();
    } catch (err) {
      Alert.showError("ข้อผิดพลาด", "Error: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (transactionId: string) => {
    const result = await Alert.showConfirm(
      "ลบรายการ",
      `คุณแน่ใจหรือไม่ที่จะลบรายการ ${transactionId}?`,
    );
    if (!result.isConfirmed) return;
    setLoading(true);
    try {
      await api.delete(`/transactions/${transactionId}`);
      setTransactions(
        transactions.filter((tx) => tx.transactionId !== transactionId),
      );
      Alert.toastSuccess("ลบรายการสำเร็จ");
    } catch (err) {
      Alert.showError(
        "ข้อผิดพลาด",
        "เกิดข้อผิดพลาดในการลบข้อมูล: " + (err as Error).message,
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="container-fluid p-4">
        <h2 className="fw-bold mb-4">ประวัติการทำรายการ</h2>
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
        <h2 className="fw-bold mb-4">ประวัติการชำระเงิน (Transactions)</h2>
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>Error: {error}
        </div>
      </div>
    );

  return (
    <div className="container-fluid p-4">
      <h2 className="fw-bold mb-4">ประวัติการชำระเงิน (Transactions)</h2>
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">รายการเบิกจ่ายทั้งหมด</h5>
          <button className="btn btn-success btn-sm" onClick={handleAddClick}>
            <i className="bi bi-plus-circle me-1"></i>เพิ่มข้อมูล
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">Transaction ID</th>
                <th>Point Id</th>
                <th>User Id</th>
                <th>Time</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th className="text-end pe-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {currentTransactions.map((tx, i) => (
                <tr key={i}>
                  <td className="ps-4 text-muted">{tx.transactionId}</td>
                  <td className="fw-bold">{tx.pointId ?? "Point Demo"}</td>
                  <td>
                    <div className="d-flex align-items-center">
                      <div
                        className="bg-light rounded-circle d-flex align-items-center justify-content-center me-2"
                        style={{ width: "32px", height: "32px" }}
                      >
                        <i className="bi bi-person-fill text-secondary"></i>
                      </div>
                      {tx.userId}
                    </div>
                  </td>
                  <td>{formatDate(tx.transactionDate)}</td>
                  <td>
                    {/* {tx.paymentMethod === 'CARD' && <span><i className="bi bi-credit-card-fill text-primary me-2"></i>Credit Card</span>} */}
                    {tx.paymentMethod === "QR" && (
                      <span>
                        <i className="bi bi-qr-code text-success me-2"></i>QR
                        Code
                      </span>
                    )}
                    {/* {tx.paymentMethod === 'CASH' && <span><i className="bi bi-cash me-2"></i>Cash</span>} */}
                  </td>
                  <td className="fw-bold">{tx.amount}</td>
                  <td>
                    <span
                      className={`badge rounded-pill bg-${getStatusBadge(tx.status)}`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="text-end pe-4 d-flex justify-content-end gap-2">
                    <button
                      className="btn btn-sm btn-warning"
                      onClick={() => handleEditClick(tx)}
                    >
                      <i className="bi bi-pencil-square"></i> Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(tx.transactionId!)}
                    >
                      <i className="bi bi-trash"></i> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {showEditModal && (
            <div
              className="modal d-block"
              style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
            >
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 shadow">
                  <div className="modal-header bg-warning text-dark">
                    <h5 className="modal-title fw-bold">
                      แก้ไขรายการ: {selectedTransaction?.transactionId}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setShowEditModal(false)}
                    ></button>
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label">จำนวนเงิน</label>
                        <input
                          type="number"
                          className="form-control"
                          value={formData.amount}
                          onChange={(e) =>
                            setFormData({ ...formData, amount: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">วิธีชำระเงิน</label>
                        <select
                          className="form-select"
                          value={formData.paymentMethod}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              paymentMethod: e.target.value,
                            })
                          }
                        >
                          {/* <option value="CARD">Credit Card</option> */}
                          <option value="QR">QR Code</option>
                          {/* <option value="CASH">CASH</option> */}
                        </select>
                      </div>
                      <div className="mb-3">
                        <label className="form-label">สถานะ</label>
                        <select
                          className="form-select"
                          value={formData.status}
                          onChange={(e) =>
                            setFormData({ ...formData, status: e.target.value })
                          }
                        >
                          <option value="SUCCESS">SUCCESS</option>
                          <option value="PENDING">PENDING</option>
                          <option value="FAILED">FAILED</option>
                        </select>
                      </div>
                    </div>
                    <div className="modal-footer bg-light">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowEditModal(false)}
                      >
                        ยกเลิก
                      </button>
                      <button type="submit" className="btn btn-warning fw-bold">
                        บันทึกการแก้ไข
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="card-footer bg-white py-3 d-flex justify-content-between align-items-center">
          <div className="text-muted">
            แสดง {transactions.length === 0 ? 0 : startIndex + 1}-
            {Math.min(startIndex + itemsPerPage, transactions.length)} จาก{" "}
            {transactions.length} รายการ
          </div>
          <nav>
            <ul className="pagination mb-0">
              <li
                className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  ก่อนหน้า
                </button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <li
                    key={page}
                    className={`page-item ${currentPage === page ? "active" : ""}`}
                  >
                    <button
                      className="page-link"
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </button>
                  </li>
                ),
              )}
              <li
                className={`page-item ${currentPage === totalPages || totalPages === 0 ? "disabled" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  ถัดไป
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
