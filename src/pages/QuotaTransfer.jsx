
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function QuotaTransfer() {
  const navigate = useNavigate();

  const [quotas, setQuotas] = useState([]);
  const [history, setHistory] = useState([]);
  const [senderQuotaId, setSenderQuotaId] = useState("");
  const [recipientQuotaId, setRecipientQuotaId] = useState("");
  const [litres, setLitres] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [quotaResponse, historyResponse] = await Promise.all([
        api.get("/water-quotas"),
        api.get("/water-quotas/transfers/history"),
      ]);

      const quotaData = quotaResponse.data;
      const historyData = historyResponse.data;

      setQuotas(
        Array.isArray(quotaData)
          ? quotaData
          : Array.isArray(quotaData?.data)
            ? quotaData.data
            : []
      );

      setHistory(
        Array.isArray(historyData)
          ? historyData
          : Array.isArray(historyData?.data)
            ? historyData.data
            : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load water quota information."
      );
    } finally {
      setLoading(false);
    }
  };

  const senderQuota = quotas.find(
    (quota) => String(quota.id) === String(senderQuotaId)
  );

  const handleTransfer = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!senderQuotaId || !recipientQuotaId || !litres) {
      setError("Please complete all transfer fields.");
      return;
    }

    if (senderQuotaId === recipientQuotaId) {
      setError("Sender and recipient quotas must be different.");
      return;
    }

    const amount = Number(litres);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid transfer amount greater than zero.");
      return;
    }

    if (amount > Number(senderQuota?.remainingLitres ?? 0)) {
      setError("Transfer amount exceeds your remaining quota.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post(
        `/water-quotas/${senderQuotaId}/transfer`,
        {
          recipientQuotaId: Number(recipientQuotaId),
          litres: amount,
        }
      );

      setMessage(
        `Successfully transferred ${response.data?.transferredLitres ?? amount} litres.`
      );

      setLitres("");
      setRecipientQuotaId("");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Water quota transfer failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={styles.center}>Loading quota information...</div>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1>Water Quota Transfer</h1>
          <p>Transfer unused water quota to another farmer.</p>
        </div>

        <button
          style={styles.backButton}
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {message && <div style={styles.success}>{message}</div>}

      <div style={styles.card}>
        <h2>My Water Quotas</h2>

        {quotas.length === 0 ? (
          <p>No water quotas found.</p>
        ) : (
          <div style={styles.quotaGrid}>
            {quotas.map((quota) => (
              <div style={styles.quotaBox} key={quota.id}>
                <h3>{quota.fieldName || quota.fieldNo}</h3>
                <p>Field: {quota.fieldNo}</p>
                <p>Total quota: {quota.quotaLitres} L</p>
                <p>Consumed: {quota.consumedLitres} L</p>
                <p>
                  <strong>Remaining: {quota.remainingLitres} L</strong>
                </p>
                <p>Status: {quota.status}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={styles.card}>
        <h2>Transfer Water</h2>

        <form onSubmit={handleTransfer}>
          <label style={styles.label}>Select Your Sender Quota</label>

          <select
            style={styles.input}
            value={senderQuotaId}
            onChange={(event) => setSenderQuotaId(event.target.value)}
            required
          >
            <option value="">Select your field quota</option>

            {quotas.map((quota) => (
              <option key={quota.id} value={quota.id}>
                {quota.fieldName || quota.fieldNo} - {quota.remainingLitres} L
                remaining (ID: {quota.id})
              </option>
            ))}
          </select>

          {senderQuota && (
            <p style={styles.info}>
              Available for transfer: {senderQuota.remainingLitres} litres
            </p>
          )}

          <label style={styles.label}>Recipient Quota ID</label>

          <input
            style={styles.input}
            type="number"
            min="1"
            value={recipientQuotaId}
            onChange={(event) => setRecipientQuotaId(event.target.value)}
            placeholder="Enter recipient's quota ID"
            required
          />

          <p style={styles.info}>
            Enter the recipient farmer's existing water quota ID.
          </p>

          <label style={styles.label}>Transfer Amount (Litres)</label>

          <input
            style={styles.input}
            type="number"
            min="0.01"
            step="0.01"
            value={litres}
            onChange={(event) => setLitres(event.target.value)}
            placeholder="Enter litres to transfer"
            required
          />

          <button
            type="submit"
            style={styles.submitButton}
            disabled={submitting || quotas.length === 0}
          >
            {submitting ? "Transferring..." : "Transfer Water Quota"}
          </button>
        </form>
      </div>

      <div style={styles.card}>
        <h2>Transfer History</h2>

        {history.length === 0 ? (
          <p>No transfer history found.</p>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.cell}>Sender Field</th>
                  <th style={styles.cell}>Recipient Field</th>
                  <th style={styles.cell}>Transferred Litres</th>
                  <th style={styles.cell}>Date</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td style={styles.cell}>{item.senderFieldNo}</td>
                    <td style={styles.cell}>{item.recipientFieldNo}</td>
                    <td style={styles.cell}>{item.transferredLitres} L</td>
                    <td style={styles.cell}>
                      {item.transferredAt
                        ? new Date(item.transferredAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button style={styles.refreshButton} onClick={loadData}>
          Refresh History
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "30px",
    fontFamily: "Arial, sans-serif",
  },
  center: {
    padding: "50px",
    textAlign: "center",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "25px",
  },
  card: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    marginBottom: "25px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },
  quotaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "15px",
  },
  quotaBox: {
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    borderRadius: "10px",
    padding: "15px",
  },
  label: {
    display: "block",
    marginTop: "18px",
    marginBottom: "8px",
    fontWeight: "bold",
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    boxSizing: "border-box",
  },
  info: {
    color: "#475569",
    fontSize: "13px",
    marginTop: "7px",
  },
  submitButton: {
    marginTop: "20px",
    padding: "12px 20px",
    background: "#15803d",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
  backButton: {
    padding: "10px 16px",
    background: "#334155",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
  refreshButton: {
    marginTop: "15px",
    padding: "10px 16px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "15px",
  },
  success: {
    background: "#dcfce7",
    color: "#166534",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "15px",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  cell: {
    padding: "12px",
    borderBottom: "1px solid #e2e8f0",
    whiteSpace: "nowrap",
  },
};

export default QuotaTransfer;
