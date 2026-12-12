
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function CropDisease() {
  const [cropName, setCropName] = useState("Rice");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (e) => {
    const selectedImage = e.target.files?.[0];

    setResult(null);
    setError("");
    setPreview("");
    setImage(null);

    if (!selectedImage) return;

    if (!selectedImage.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
  };

  const handleDetection = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!cropName.trim()) {
      setError("Please enter the crop name.");
      return;
    }

    if (!image) {
      setError("Please upload a crop leaf image.");
      return;
    }

    const formData = new FormData();
    formData.append("cropName", cropName);
    formData.append("image", image);

    setLoading(true);

    try {
      const response = await api.post("/ai/crop-disease", formData);

      const data = response.data?.data ?? response.data?.output?.data ?? response.data;
      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to detect crop disease. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>NeeruMarga AI</h1>
        <Link to="/dashboard" style={{ color: "white", fontWeight: "600" }}>
          Back to Dashboard
        </Link>
      </header>

      <main className="dashboard-content">
        <h2>Crop Disease Detection</h2>
        <p>
          Upload a crop leaf image to get an AI-based disease analysis.
        </p>

        <form
          onSubmit={handleDetection}
          className="dashboard-card"
          style={{ marginTop: "25px" }}
        >
          <h3>Upload Crop Image</h3>

          <label style={{ display: "block", marginTop: "20px" }}>
            Crop Name
          </label>

          <input
            type="text"
            value={cropName}
            onChange={(e) => setCropName(e.target.value)}
            placeholder="Enter crop name"
            style={{
              width: "100%",
              padding: "12px",
              marginTop: "8px",
              borderRadius: "8px",
              border: "1px solid #d5e0d9",
              boxSizing: "border-box",
            }}
          />

          <label style={{ display: "block", marginTop: "20px" }}>
            Select Leaf Image
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: "block", marginTop: "10px" }}
          />

          {preview && (
            <div style={{ marginTop: "20px" }}>
              <p>Selected Image Preview</p>
              <img
                src={preview}
                alt="Selected crop leaf"
                style={{
                  width: "100%",
                  maxWidth: "350px",
                  maxHeight: "300px",
                  objectFit: "contain",
                  borderRadius: "10px",
                  border: "1px solid #d5e0d9",
                }}
              />
            </div>
          )}

          {error && (
            <p style={{ color: "red", marginTop: "15px" }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              display: "block",
              marginTop: "20px",
              padding: "13px 25px",
              background: "#08734e",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Analyzing Image..." : "Detect Crop Disease"}
          </button>
        </form>

        {result && (
          <div className="dashboard-card" style={{ marginTop: "30px" }}>
            <h2>Detection Result</h2>

            <h3 style={{ marginTop: "20px" }}>Disease</h3>
            <p>{result.diseaseName || "Not provided"}</p>

            <h3 style={{ marginTop: "15px" }}>Confidence</h3>
            <p>{result.confidence || "Not provided"}</p>

            <h3 style={{ marginTop: "15px" }}>Symptoms</h3>
            <p style={{ whiteSpace: "pre-wrap" }}>
              {result.symptoms || "Not provided"}
            </p>

            <h3 style={{ marginTop: "15px" }}>Treatment</h3>
            <p style={{ whiteSpace: "pre-wrap" }}>
              {result.treatment || "Not provided"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default CropDisease;
