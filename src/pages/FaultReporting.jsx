
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function FaultReporting() {
  const navigate = useNavigate();

  const [fields, setFields] = useState([]);
  const [faults, setFaults] = useState([]);
  const [fieldId, setFieldId] = useState("");
  const [faultType, setFaultType] = useState("PIPE_LEAKAGE");
  const [description, setDescription] = useState("");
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
      const [fieldResponse, faultResponse] = await Promise.all([
        api.get("/fields"),
        api.get("/faults"),
      ]);

      const fieldData = fieldResponse.data;
      const faultData = faultResponse.data;

      setFields(
        Array.isArray(fieldData)
          ? fieldData
          : Array.isArray(fieldData?.data)
            ? fieldData.data
            : []
      );

      setFaults(Array.isArray(faultData) ? faultData : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load fields or fault history."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!fieldId) {
      setError("Please select a field.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await api.post("/faults", {
        fieldId: Number(fieldId),
        faultType,
        description: description.trim(),
      });

      setMessage("Fault reported successfully.");
      setDescription("");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to report fault. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={styles.center}>Loading fault information...</div>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1>Fault Reporting</h1>
          <p>Report irrigation and canal-related problems.</p>
        </div>

        <button style={styles.backButton} onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {message && <div style={styles.success}>{message}</div>}

      <div style={styles.card}>
        <h2>Report a New Fault</h2>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Select Field</label>

          <select
            style={styles.input}
            value={fieldId}
            onChange={(event) => setFieldId(event.target.value)}
            required
          >
            <option value="">Select your field</option>

            {fields.map((field) => (
              <option key={field.id} value={field.id}>
                {field.fieldName || "Field"} - {field.fieldNo || field.id}
              </option>
            ))}
          </select>

          <label style={styles.label}>Fault Type</label>

          <select
            style={styles.input}
            value={faultType}
            onChange={(event) => setFaultType(event.target.value)}
            required
          >
            <option value="PIPE_LEAKAGE">Pipe Leakage</option>
            <option value="MOTOR_FAILURE">Motor Failure</option>
          </select>

          <label style={styles.label}>Description</label>

          <textarea
            style={styles.textarea}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the problem (optional)"
            maxLength={500}
            rows={4}
          />

          <p style={styles.counter}>{description.length}/500 characters</p>

          <button
            type="submit"
            style={styles.submitButton}
            disabled={submitting || fields.length === 0}
          >
            {submitting ? "Submitting..." : "Submit Fault Report"}
          </button>

          {fields.length === 0 && (
            <p style={styles.warning}>
              No fields found. Add a field before reporting a fault.
            </p>
          )}
        </form>
      </div>

      <div style={styles.card}>
        <h2>My Fault History</h2>

        {faults.length === 0 ? (
          <p>No fault reports found.</p>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.cell}>Field</th>
                  <th style={styles.cell}>Fault Type</th>
                  <th style={styles.cell}>Description</th>
                  <th style={styles.cell}>Status</th>
                  <th style={styles.cell}>Reported At</th>
                </tr>
              </thead>

              <tbody>
                {faults.map((fault) => (
                  <tr key={fault.id}>
                    <td style={styles.cell}>
                      {fault.fieldName || fault.fieldNo || fault.fieldId}
                    </td>
                    <td style={styles.cell}>
                      {fault.faultType?.replaceAll("_", " ")}
                    </td>
                    <td style={styles.cell}>
                      {fault.description || "No description"}
                    </td>
                    <td style={styles.cell}>
                      <span
                        style={{
                          ...styles.status,
                          background:
                            fault.status === "RESOLVED" ? "#dcfce7" : "#fef3c7",
                          color:
                            fault.status === "RESOLVED" ? "#166534" : "#92400e",
                        }}
                      >
                        {fault.status}
                      </span>
                    </td>
                    <td style={styles.cell}>
                      {fault.detectedAt
                        ? new Date(fault.detectedAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button style={styles.refreshButton} onClick={loadData}>
          Refresh Fault History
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
  textarea: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    boxSizing: "border-box",
    resize: "vertical",
  },
  counter: {
    textAlign: "right",
    color: "#64748b",
    fontSize: "12px",
  },
  submitButton: {
    marginTop: "15px",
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
  warning: {
    color: "#b45309",
    marginTop: "10px",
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
  status: {
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
  },
};

export default FaultReporting;
