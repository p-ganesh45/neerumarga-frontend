
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function RegisterField() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fieldName: "",
    areaInAcres: "",
    location: "",
    cropType: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (
      !formData.fieldName.trim() ||
      !formData.areaInAcres ||
      !formData.location.trim() ||
      !formData.cropType.trim()
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (Number(formData.areaInAcres) <= 0) {
      setError("Area must be greater than zero.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/fields", {
        fieldName: formData.fieldName.trim(),
        areaInAcres: Number(formData.areaInAcres),
        location: formData.location.trim(),
        cropType: formData.cropType.trim(),
      });

      setMessage(
        `Field registered successfully! Field Number: ${
          response.data.fieldNo || "Generated successfully"
        }`
      );

      setFormData({
        fieldName: "",
        areaInAcres: "",
        location: "",
        cropType: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to register field. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>NeeruMarga AI</h1>

        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </header>

      <main
        className="dashboard-content"
        style={{ maxWidth: "650px", margin: "30px auto" }}
      >
        <h2>Register New Field</h2>
        <p>Enter your agricultural field details below.</p>

        {message && (
          <p style={{ color: "green", marginTop: "15px" }}>
            {message}
          </p>
        )}

        {error && (
          <p style={{ color: "red", marginTop: "15px" }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginTop: "20px" }}>
            <label>Field Name</label>
            <input
              type="text"
              name="fieldName"
              value={formData.fieldName}
              onChange={handleChange}
              placeholder="Enter field name"
              required
              style={{ width: "100%", padding: "12px", marginTop: "8px" }}
            />
          </div>

          <div style={{ marginTop: "20px" }}>
            <label>Area (Acres)</label>
            <input
              type="number"
              name="areaInAcres"
              value={formData.areaInAcres}
              onChange={handleChange}
              placeholder="Enter area in acres"
              min="0.01"
              step="0.01"
              required
              style={{ width: "100%", padding: "12px", marginTop: "8px" }}
            />
          </div>

          <div style={{ marginTop: "20px" }}>
            <label>Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter village, taluk or district"
              required
              style={{ width: "100%", padding: "12px", marginTop: "8px" }}
            />
          </div>

          <div style={{ marginTop: "20px" }}>
            <label>Crop Type</label>
            <input
              type="text"
              name="cropType"
              value={formData.cropType}
              onChange={handleChange}
              placeholder="Example: Rice, Wheat, Sugarcane"
              required
              style={{ width: "100%", padding: "12px", marginTop: "8px" }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "25px",
              width: "100%",
              padding: "13px",
              backgroundColor: "#08734e",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Registering..." : "Register Field"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default RegisterField;
