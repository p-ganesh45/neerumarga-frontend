
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [fields, setFields] = useState([]);
  const [loadingFields, setLoadingFields] = useState(true);
  const [fieldError, setFieldError] = useState("");
  const [deletingFieldId, setDeletingFieldId] = useState(null);
  const [fieldMessage, setFieldMessage] = useState("");

  const fetchFields = async () => {
    try {
      setFieldError("");
      const response = await api.get("/fields");
      const result = response.data;

      const fieldList = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.output?.data)
        ? result.output.data
        : [];

      setFields(fieldList);
    } catch (error) {
      setFieldError("Unable to load your fields.");
    } finally {
      setLoadingFields(false);
    }
  };

  useEffect(() => {
    fetchFields();
  }, []);

  const handleDeleteField = async (field) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${field.fieldName || field.fieldNo}?\n\nFields with water quota, water-flow, or fault records cannot be deleted.`
    );

    if (!confirmed) return;

    try {
      setDeletingFieldId(field.id);
      setFieldMessage("");
      setFieldError("");

      await api.delete(`/fields/${field.id}`);

      setFields((previousFields) =>
        previousFields.filter((item) => item.id !== field.id)
      );

      setFieldMessage(`${field.fieldNo || "Field"} deleted successfully.`);
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 409) {
        setFieldError(
          message || "This field cannot be deleted because records are linked to it."
        );
      } else if (status === 403) {
        setFieldError("You are not allowed to delete this field.");
      } else if (status === 404) {
        setFieldError("Field not found. Please refresh your dashboard.");
      } else {
        setFieldError(message || "Unable to delete field. Please try again.");
      }
    } finally {
      setDeletingFieldId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const cardStyle = {
    textAlign: "left",
    cursor: "pointer",
    width: "100%",
    border: "1px solid #e0e9e3",
    font: "inherit",
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>NeeruMarga AI</h1>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <button onClick={() => navigate("/change-password")}>
            Change Password
          </button>

          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-content">
        <h2>Welcome, {user.fullName || "Farmer"}!</h2>
        <p>Farmer Dashboard</p>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginTop: "30px",
            marginBottom: "20px",
          }}
        >
          <h2>My Registered Fields</h2>

          <button
            onClick={() => navigate("/register-field")}
            style={{
              backgroundColor: "#08734e",
              color: "white",
              padding: "12px 20px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            + Register New Field
          </button>
        </div>

        {loadingFields && <p>Loading your fields...</p>}

        {fieldError && (
          <p style={{ color: "red", marginBottom: "12px" }}>{fieldError}</p>
        )}

        {fieldMessage && (
          <p style={{ color: "green", marginBottom: "12px" }}>
            {fieldMessage}
          </p>
        )}

        {!loadingFields && !fieldError && fields.length === 0 && (
          <p>No registered fields found. Register your first field!</p>
        )}

        <div className="dashboard-grid">
          {fields.map((field, index) => (
            <div className="dashboard-card" key={field.id || index}>
              <h3>
                {field.fieldName || field.fieldNo || `Field ${index + 1}`}
              </h3>

              <p>Field Number: {field.fieldNo || "Not available"}</p>

              <p>
                Area: {field.areaInAcres ?? field.area ?? "Not available"} acres
              </p>

              {field.location && <p>Location: {field.location}</p>}
              {field.cropType && <p>Crop: {field.cropType}</p>}

              <button
                onClick={() => handleDeleteField(field)}
                disabled={deletingFieldId === field.id}
                style={{
                  marginTop: "15px",
                  backgroundColor: "#c62828",
                  color: "white",
                  padding: "10px 16px",
                  border: "none",
                  borderRadius: "7px",
                  cursor:
                    deletingFieldId === field.id ? "not-allowed" : "pointer",
                  opacity: deletingFieldId === field.id ? 0.6 : 1,
                }}
              >
                {deletingFieldId === field.id ? "Deleting..." : "Delete Field"}
              </button>
            </div>
          ))}
        </div>

        <h2 style={{ marginTop: "40px", marginBottom: "20px" }}>
          Services
        </h2>

        <div className="dashboard-grid">
          <button className="dashboard-card" style={cardStyle}
            onClick={() => navigate("/water-management")}>
            <h3>Water Management</h3>
            <p>Monitor water usage and control irrigation.</p>
            <p style={{ color: "#08734e", marginTop: "12px" }}>
              Open Water Management →
            </p>
          </button>

          <button className="dashboard-card" style={cardStyle}
            onClick={() => navigate("/canal-water-level")}>
            <h3>Canal Water Level</h3>
            <p>Monitor current canal water levels and rain sensor status.</p>
            <p style={{ color: "#08734e", marginTop: "12px" }}>
              Open Canal Water Level →
            </p>
          </button>

          <button className="dashboard-card" style={cardStyle}
            onClick={() => navigate("/ai-assistant")}>
            <h3>AI Agricultural Assistant</h3>
            <p>Get farming advice using AI.</p>
            <p style={{ color: "#08734e", marginTop: "12px" }}>
              Open AI Assistant →
            </p>
          </button>

          <button className="dashboard-card" style={cardStyle}
            onClick={() => navigate("/crop-disease")}>
            <h3>Crop Disease Detection</h3>
            <p>Identify crop diseases using images.</p>
            <p style={{ color: "#08734e", marginTop: "12px" }}>
              Open Disease Detection →
            </p>
          </button>

          <button className="dashboard-card" style={cardStyle}
            onClick={() => navigate("/mandi-prices")}>
            <h3>Mandi Prices</h3>
            <p>Check agricultural commodity prices by market.</p>
            <p style={{ color: "#08734e", marginTop: "12px" }}>
              Open Mandi Prices →
            </p>
          </button>

          <button className="dashboard-card" style={cardStyle}
            onClick={() => navigate("/fault-reporting")}>
            <h3>Fault Reporting</h3>
            <p>Report pipe leakage and motor failures.</p>
            <p style={{ color: "#08734e", marginTop: "12px" }}>
              Open Fault Reporting →
            </p>
          </button>

          <button className="dashboard-card" style={cardStyle}
            onClick={() => navigate("/quota-transfer")}>
            <h3>Quota Transfer</h3>
            <p>Transfer unused water quota to another farmer.</p>
            <p style={{ color: "#08734e", marginTop: "12px" }}>
              Open Quota Transfer →
            </p>
          </button>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
