import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function CanalWaterLevel() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const dashboardPath =
    user?.role === "ADMIN" ? "/admin-dashboard" : "/dashboard";

  const [level, setLevel] = useState(null);
  const [history, setHistory] = useState([]);
  const [rain, setRain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCanalData = async () => {
      try {
        setLoading(true);
        setError("");

        const [levelResponse, historyResponse, rainResponse] =
          await Promise.all([
            api.get("/canal-water-level/latest"),
            api.get("/canal-water-level/history"),
            api.get("/canal-water-level/rain/latest"),
          ]);

        const getList = (result) => {
          if (Array.isArray(result)) return result;
          if (Array.isArray(result?.data)) return result.data;
          if (Array.isArray(result?.output?.data)) return result.output.data;
          return [];
        };

        const getObject = (result) =>
          result?.data ?? result?.output?.data ?? result;

        setLevel(getObject(levelResponse.data));
        setHistory(getList(historyResponse.data));
        setRain(getObject(rainResponse.data));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.detail ||
            "Unable to load canal water information. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCanalData();
  }, []);

  const displayValue = (value) =>
    value === null || value === undefined || value === ""
      ? "N/A"
      : value;

  const formatDate = (value) => {
    if (!value) return "N/A";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  };

  const waterLevel =
    level?.levelPercentage ??
    level?.waterLevelPercentage ??
    level?.level;

  const rainStatus =
    rain?.rainDetected ??
    rain?.isRaining ??
    rain?.status;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>NeeruMarga AI</h1>
        <Link
          to={dashboardPath}
          style={{ color: "white", fontWeight: "600" }}
        >
          Back to Dashboard
        </Link>
      </header>

      <main className="dashboard-content">
        <h2>Canal Water Level</h2>
        <p>
          Monitor the latest canal water level, historical readings and rain
          sensor information.
        </p>

        {loading ? (
          <p>Loading canal information...</p>
        ) : error ? (
          <div role="alert" style={{ color: "#b42318", marginTop: "20px" }}>
            {error}
          </div>
        ) : (
          <>
            <h2 style={{ marginTop: "30px", marginBottom: "20px" }}>
              Latest Canal Reading
            </h2>

            <div className="dashboard-grid">
              <div className="dashboard-card">
                <h3>Water Level</h3>
                <h2>
                  {displayValue(waterLevel)}
                  {waterLevel !== null &&
                  waterLevel !== undefined &&
                  waterLevel !== ""
                    ? "%"
                    : ""}
                </h2>
              </div>

              <div className="dashboard-card">
                <h3>Recorded At</h3>
                <p>
                  {formatDate(level?.recordedAt ?? level?.createdAt)}
                </p>
              </div>

              <div className="dashboard-card">
                <h3>Rain Sensor Status</h3>
                <h2>{displayValue(rainStatus)}</h2>
              </div>

              <div className="dashboard-card">
                <h3>Rain Reading Time</h3>
                <p>
                  {formatDate(rain?.recordedAt ?? rain?.createdAt)}
                </p>
              </div>
            </div>

            <h2 style={{ marginTop: "40px", marginBottom: "20px" }}>
              Canal Water Level History
            </h2>

            {history.length === 0 ? (
              <p>No canal history available.</p>
            ) : (
              <div className="dashboard-grid">
                {history.map((item, index) => {
                  const itemLevel =
                    item.levelPercentage ??
                    item.waterLevelPercentage ??
                    item.level;

                  return (
                    <div
                      className="dashboard-card"
                      key={item.id ?? index}
                    >
                      <h3>Reading #{item.id ?? index + 1}</h3>
                      <p>
                        Water Level: {displayValue(itemLevel)}
                        {itemLevel !== null &&
                        itemLevel !== undefined &&
                        itemLevel !== ""
                          ? "%"
                          : ""}
                      </p>
                      <p>
                        Recorded At:{" "}
                        {formatDate(item.recordedAt ?? item.createdAt)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default CanalWaterLevel;