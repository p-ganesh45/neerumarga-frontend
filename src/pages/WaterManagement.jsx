

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function extractList(response) {
  const result = response?.data;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.output?.data)) return result.output.data;
  if (Array.isArray(result?.content)) return result.content;

  return [];
}

function WaterManagement() {
  const [fields, setFields] = useState([]);
  const [quotas, setQuotas] = useState([]);
  const [flows, setFlows] = useState([]);

  const [selectedField, setSelectedField] = useState("");
  const [flowRate, setFlowRate] = useState("250");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchData = async () => {
    try {
      setError("");

      const results = await Promise.allSettled([
        api.get("/fields"),
        api.get("/water-quotas"),
        api.get("/water-flows"),
      ]);

      if (results[0].status === "fulfilled") {
        setFields(extractList(results[0].value));
      } else {
        setFields([]);
        setError("Unable to load registered fields.");
      }

      if (results[1].status === "fulfilled") {
        setQuotas(extractList(results[1].value));
      } else {
        setQuotas([]);
        setError((previous) =>
          previous
            ? previous + " Unable to load water quotas."
            : "Unable to load water quotas."
        );
      }

      if (results[2].status === "fulfilled") {
        setFlows(extractList(results[2].value));
      } else {
        setFlows([]);
        setError((previous) =>
          previous
            ? previous + " Unable to load irrigation sessions."
            : "Unable to load irrigation sessions."
        );
      }

      const fieldResult =
        results[0].status === "fulfilled"
          ? extractList(results[0].value)
          : [];

      if (fieldResult.length > 0) {
        setSelectedField((previous) => {
          const stillExists = fieldResult.some(
            (field) => String(field.fieldNo) === String(previous)
          );

          return stillExists
            ? previous
            : String(fieldResult[0].fieldNo || "");
        });
      } else {
        setSelectedField("");
      }
    } catch (err) {
      setError("Unable to load water management information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedQuota = quotas.find(
    (quota) => String(quota.fieldNo) === String(selectedField)
  );

  const selectedFlows = flows.filter(
    (flow) => String(flow.fieldNo) === String(selectedField)
  );

  const activeFlows = selectedFlows.filter(
    (flow) => flow.status === "ACTIVE"
  );

  const handleStartFlow = async () => {
    setError("");
    setMessage("");

    if (!selectedField) {
      setError("Please select a registered field.");
      return;
    }

    if (!selectedQuota) {
      setError("No water quota is available for this field.");
      return;
    }

    const rate = Number(flowRate);

    if (!Number.isFinite(rate) || rate < 0.01 || rate > 250) {
      setError("Flow rate must be between 0.01 and 250 litres per minute.");
      return;
    }

    setProcessing(true);

    try {
      await api.post("/water-flows/start", {
        fieldNo: selectedField,
        flowRateLitresPerMinute: rate,
      });

      setMessage("Water flow started successfully.");
      await fetchData();
    } catch (err) {
      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to start water flow."
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleStopFlow = async (flowId) => {
    setError("");
    setMessage("");
    setProcessing(true);

    try {
      await api.put(`/water-flows/${flowId}/stop`);

      setMessage("Water flow stopped successfully.");
      await fetchData();
    } catch (err) {
      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to stop water flow."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>NeeruMarga AI</h1>

        <Link
          to="/dashboard"
          style={{ color: "white", fontWeight: "600" }}
        >
          Back to Dashboard
        </Link>
      </header>

      <main className="dashboard-content">
        <h2>Water Management</h2>
        <p>Manage your field irrigation and monitor water usage.</p>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {message && (
          <p
            style={{
              color: "#08734e",
              background: "#e8f5e9",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "20px",
            }}
          >
            {message}
          </p>
        )}

        {loading ? (
          <p>Loading water management data...</p>
        ) : (
          <>
            {/* FIELD SELECTION */}
            <div className="dashboard-card" style={{ marginBottom: "25px" }}>
              <h3>Select Field</h3>

              {fields.length > 0 ? (
                <select
                  value={selectedField}
                  onChange={(e) => setSelectedField(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px",
                    marginTop: "15px",
                    borderRadius: "8px",
                    border: "1px solid #d5e0d9",
                  }}
                >
                  {fields.map((field) => (
                    <option
                      key={field.id || field.fieldNo}
                      value={field.fieldNo}
                    >
                      {field.fieldName || field.fieldNo} ({field.fieldNo})
                    </option>
                  ))}
                </select>
              ) : (
                <p>No registered fields found. Please register a field first.</p>
              )}
            </div>

            {/* WATER QUOTA */}
            <h2 style={{ marginBottom: "20px" }}>
              Water Quota Details
            </h2>

            {selectedQuota ? (
              <div className="dashboard-grid">
                <div className="dashboard-card">
                  <h3>Water Quota ID</h3>
                  <h2>{selectedQuota.id ?? "N/A"}</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Total Allocated</h3>
                  <h2>{selectedQuota.quotaLitres ?? "N/A"} L</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Water Consumed</h3>
                  <h2>{selectedQuota.consumedLitres ?? "N/A"} L</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Remaining Water</h3>
                  <h2>{selectedQuota.remainingLitres ?? "N/A"} L</h2>
                </div>

                <div className="dashboard-card">
                  <h3>Quota Status</h3>
                  <h2>{selectedQuota.status || "N/A"}</h2>
                </div>
              </div>
            ) : (
              <p>
                {selectedField
                  ? "No water quota found for this field. Please contact the administrator."
                  : "Select a registered field to view its quota."}
              </p>
            )}

            {/* IRRIGATION CONTROL */}
            <h2 style={{ marginTop: "40px", marginBottom: "20px" }}>
              Irrigation Control
            </h2>

            <div className="dashboard-card">
              <h3>Start Water Flow</h3>

              <label style={{ display: "block", marginTop: "20px" }}>
                Flow Rate (Litres per Minute)
              </label>

              <input
                type="number"
                min="0.01"
                max="250"
                step="0.01"
                value={flowRate}
                onChange={(e) => setFlowRate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "10px",
                  borderRadius: "8px",
                  border: "1px solid #d5e0d9",
                }}
              />

              <button
                onClick={handleStartFlow}
                disabled={
                  processing ||
                  !selectedQuota ||
                  !selectedField ||
                  activeFlows.length > 0
                }
                style={{
                  marginTop: "20px",
                  padding: "13px 25px",
                  background: "#08734e",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                {processing ? "Processing..." : "Start Irrigation"}
              </button>

              {!selectedQuota && selectedField && (
                <p style={{ color: "#b45309", marginTop: "12px" }}>
                  Irrigation cannot start until this field has a water quota.
                </p>
              )}

              {activeFlows.length > 0 && (
                <p style={{ marginTop: "12px", color: "#b45309" }}>
                  This field already has an active water flow.
                </p>
              )}
            </div>

            {/* IRRIGATION HISTORY */}
            <h2 style={{ marginTop: "40px", marginBottom: "20px" }}>
              Irrigation Sessions
            </h2>

            {selectedFlows.length === 0 ? (
              <p>No irrigation sessions found for this field.</p>
            ) : (
              <div className="dashboard-grid">
                {selectedFlows.map((flow) => (
                  <div className="dashboard-card" key={flow.id}>
                    <h3>Session #{flow.id}</h3>

                    <p>Field: {flow.fieldName || flow.fieldNo}</p>

                    <p>
                      Flow Rate: {flow.flowRateLitresPerMinute} L/min
                    </p>

                    <p>
                      Status: <strong>{flow.status}</strong>
                    </p>

                    <p>Started: {flow.startedAt || "N/A"}</p>
                    <p>Stopped: {flow.stoppedAt || "Not stopped"}</p>

                    {flow.status === "ACTIVE" && (
                      <button
                        onClick={() => handleStopFlow(flow.id)}
                        disabled={processing}
                        style={{
                          marginTop: "15px",
                          padding: "12px 20px",
                          background: "#c62828",
                          color: "white",
                          border: "none",
                          borderRadius: "8px",
                        }}
                      >
                        Stop Water Flow
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default WaterManagement;
