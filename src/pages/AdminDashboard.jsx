
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Sprout,
  Droplets,
  Gauge,
  Waves,
  AlertTriangle,
  Activity,
  ArrowLeft,
  LogOut,
  RefreshCw
} from "lucide-react";
import api from "../services/api";

function DataTable({ columns, rows, emptyMessage = "No records found." }) {
  const cellStyle = {
    padding: "13px",
    borderBottom: "1px solid #e2e8f0",
    textAlign: "left",
    color: "#334155"
  };

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{
        width: "100%",
        borderCollapse: "collapse",
        minWidth: "650px"
      }}>
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column.label} style={{
                background: "#dcfce7",
                padding: "13px",
                textAlign: "left",
                borderBottom: "1px solid #bbf7d0"
              }}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={cellStyle}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={row.id ?? index}>
                {columns.map(column => (
                  <td key={column.label} style={cellStyle}>
                    {column.render
                      ? column.render(row)
                      : row[column.key] ?? "-"}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [selectedFeature, setSelectedFeature] = useState(null);

  // Farmer management
  const [farmerSearch, setFarmerSearch] = useState("");
  const [selectedFarmer, setSelectedFarmer] = useState(null);

  // Field management
  const [fieldSearch, setFieldSearch] = useState("");
  const [selectedField, setSelectedField] = useState(null);

  // Dashboard data
  const [farmers, setFarmers] = useState([]);
  const [fields, setFields] = useState([]);
  const [flows, setFlows] = useState([]);
  const [faults, setFaults] = useState([]);
  const [quotas, setQuotas] = useState([]);

  // Canal data
  const [level, setLevel] = useState(null);
  const [history, setHistory] = useState([]);
  const [rain, setRain] = useState(null);

  // Canal water level form
  const [levelInput, setLevelInput] = useState("");
  const [savingLevel, setSavingLevel] = useState(false);

  // Rain sensor form
  const [rainInput, setRainInput] = useState("");
  const [savingRain, setSavingRain] = useState(false);

  // UI states
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!localStorage.getItem("token") || user?.role !== "ADMIN") {
      navigate("/", { replace: true });
      return;
    }

    fetchDashboardData();
  }, [navigate]);

  const getList = (result) => {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.output?.data)) return result.output.data;
    return [];
  };

  const getObject = (result) =>
    result?.data ?? result?.output?.data ?? result;

  // Load dashboard information
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        farmerResponse,
        fieldResponse,
        flowResponse,
        faultResponse,
        levelResponse,
        historyResponse,
        rainResponse,
        quotaResponse
      ] = await Promise.all([
        api.get("/users/farmers"),
        api.get("/fields/admin/all"),
        api.get("/water-flows/admin/all"),
        api.get("/faults/admin/all"),
        api.get("/canal-water-level/latest"),
        api.get("/canal-water-level/history"),
        api.get("/canal-water-level/rain/latest"),
        api.get("/water-quotas/admin/all")
      ]);

      setFarmers(getList(farmerResponse.data));
      setFields(getList(fieldResponse.data));
      setFlows(getList(flowResponse.data));
      setFaults(getList(faultResponse.data));
      setLevel(getObject(levelResponse.data));
      setHistory(getList(historyResponse.data));
      setRain(getObject(rainResponse.data));
      setQuotas(getList(quotaResponse.data));

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  // Search farmers
  const filteredFarmers = farmers.filter(farmer => {
    const search = farmerSearch.trim().toLowerCase();

    return (
      farmer.fullName?.toLowerCase().includes(search) ||
      farmer.email?.toLowerCase().includes(search) ||
      farmer.phone?.toLowerCase().includes(search) ||
      String(farmer.id).includes(search)
    );
  });

  // Search fields
  const filteredFields = fields.filter(field => {
    const search = fieldSearch.trim().toLowerCase();

    return (
      field.fieldNo?.toLowerCase().includes(search) ||
      field.fieldName?.toLowerCase().includes(search) ||
      field.location?.toLowerCase().includes(search) ||
      field.cropType?.toLowerCase().includes(search) ||
      String(field.id).includes(search)
    );
  });

  // Save canal water level
  const handleSaveLevel = async (e) => {
    e.preventDefault();

    const percentage = Number(levelInput);

    if (
      levelInput.trim() === "" ||
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100
    ) {
      setError("Enter a valid water level between 0 and 100.");
      setSuccess("");
      return;
    }

    try {
      setSavingLevel(true);
      setError("");
      setSuccess("");

      await api.post("/canal-water-level", {
        levelPercentage: percentage
      });

      setSuccess("Canal water level recorded successfully!");
      setLevelInput("");

      await fetchDashboardData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save canal water level."
      );
    } finally {
      setSavingLevel(false);
    }
  };

  // Save rain sensor reading
  const handleSaveRain = async (e) => {
    e.preventDefault();

    if (rainInput === "") {
      setError("Please select a rain sensor reading.");
      setSuccess("");
      return;
    }

    try {
      setSavingRain(true);
      setError("");
      setSuccess("");

      await api.post("/canal-water-level/rain", {
        raining: rainInput === "true"
      });

      setSuccess("Rain sensor reading recorded successfully!");
      setRainInput("");

      await fetchDashboardData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save rain sensor reading."
      );
    } finally {
      setSavingRain(false);
    }
  };

  // Resolve fault
  const handleResolveFault = async (faultId) => {
    const confirmed = window.confirm(
      `Are you sure you want to resolve fault #${faultId}?`
    );

    if (!confirmed) return;

    try {
      setResolvingId(faultId);
      setError("");
      setSuccess("");

      await api.put(`/faults/admin/${faultId}/resolve`);

      setSuccess(`Fault #${faultId} resolved successfully.`);
      await fetchDashboardData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to resolve this fault."
      );
    } finally {
      setResolvingId(null);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  // Dashboard calculations
  const activeFlows = flows.filter(
    flow => flow.status === "ACTIVE"
  ).length;

  const stoppedFlows = flows.filter(
    flow => flow.status === "STOPPED"
  ).length;

  const activeFaults = faults.filter(
    fault => fault.status === "ACTIVE"
  ).length;

  const resolvedFaults = faults.filter(
    fault => fault.status === "RESOLVED"
  ).length;

  const activeQuotas = quotas.filter(
    quota => quota.status === "ACTIVE"
  ).length;

  const exhaustedQuotas = quotas.filter(
    quota => quota.status === "EXHAUSTED"
  ).length;

  const waterLevel =
    level?.levelPercentage ??
    level?.waterLevelPercentage ??
    level?.level;

  const rainStatus =
    rain?.raining ??
    rain?.rainDetected ??
    rain?.isRaining ??
    rain?.status;

  const displayValue = value =>
    value === null || value === undefined || value === ""
      ? "N/A"
      : value;

  const displayRainStatus = () => {
    if (rainStatus === true || rainStatus === "true") {
      return "RAINING";
    }

    if (rainStatus === false || rainStatus === "false") {
      return "NOT RAINING";
    }

    return displayValue(rainStatus);
  };

  const cardStyle = {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    marginBottom: "22px"
  };

  const buttonStyle = {
    border: "none",
    borderRadius: "8px",
    padding: "11px 18px",
    background: "#15803d",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold"
  };

  // Admin features
  const features = [
    {
      id: "farmers",
      title: "Farmer Management",
      description: "Search and view registered farmers",
      icon: Users,
      color: "#15803d",
      background: "#dcfce7"
    },
    {
      id: "fields",
      title: "Field Management",
      description: "View and search all registered fields",
      icon: Sprout,
      color: "#0d9488",
      background: "#ccfbf1"
    },
    {
      id: "quotas",
      title: "Water Quota Management",
      description: "Monitor farmer water quotas",
      icon: Droplets,
      color: "#0284c7",
      background: "#dbeafe"
    },
    {
      id: "flows",
      title: "Water Flow Management",
      description: "Monitor water flow records",
      icon: Gauge,
      color: "#7c3aed",
      background: "#ede9fe"
    },
    {
      id: "canal",
      title: "Canal Monitoring",
      description: "Manage canal level and rain status",
      icon: Waves,
      color: "#0369a1",
      background: "#e0f2fe"
    },
    {
      id: "faults",
      title: "Fault Management",
      description: "View and resolve reported faults",
      icon: AlertTriangle,
      color: "#dc2626",
      background: "#fee2e2"
    },
    {
      id: "system",
      title: "System Monitoring",
      description: "View system statistics",
      icon: Activity,
      color: "#9333ea",
      background: "#f3e8ff"
    }
  ];

  // Feature page header
  const FeatureHeader = ({ title, description }) => (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px",
      marginBottom: "22px"
    }}>
      <div>
        <h2 style={{ color: "#14532d", margin: 0 }}>{title}</h2>
        <p style={{ color: "#64748b", marginBottom: 0 }}>
          {description}
        </p>
      </div>

      <button
        onClick={() => {
          setSelectedFeature(null);
          setSelectedFarmer(null);
          setSelectedField(null);
          setFarmerSearch("");
          setFieldSearch("");
          setError("");
          setSuccess("");
        }}
        style={{
          ...buttonStyle,
          background: "#475569"
        }}
      >
        <ArrowLeft size={16} style={{ verticalAlign: "middle" }} />
        {" "}Back to Dashboard
      </button>
    </div>
  );

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f1f5f9",
      padding: "30px",
      fontFamily: "Arial, sans-serif"
    }}>

      {/* HEADER */}
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "30px"
      }}>
        <div>
          <h1 style={{ color: "#14532d", margin: 0 }}>
            NeeruMarga AI
          </h1>

          <p style={{ color: "#64748b", marginTop: "8px" }}>
            Administrator Control Panel
          </p>
        </div>

        <button
          onClick={handleLogout}
          style={{
            ...buttonStyle,
            background: "#dc2626"
          }}
        >
          <LogOut size={16} style={{ verticalAlign: "middle" }} />
          {" "}Logout
        </button>
      </header>

      {/* MESSAGES */}
      {error && (
        <p style={{
          color: "#b91c1c",
          background: "#fee2e2",
          padding: "12px",
          borderRadius: "8px"
        }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{
          color: "#166534",
          background: "#dcfce7",
          padding: "12px",
          borderRadius: "8px"
        }}>
          {success}
        </p>
      )}

      {loading ? (
        <div style={cardStyle}>
          Loading admin dashboard...
        </div>
      ) : (
        <>

          {/* HOME SCREEN */}
          {!selectedFeature && (
            <>
              <div style={{ marginBottom: "25px" }}>
                <h2 style={{ color: "#14532d" }}>
                  Welcome, Administrator
                </h2>

                <p style={{ color: "#64748b" }}>
                  Select a feature below to manage the NeeruMarga AI system.
                </p>
              </div>

              {/* QUICK STATISTICS */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: "15px",
                marginBottom: "30px"
              }}>
                {[
                  { label: "Total Farmers", value: farmers.length },
                  { label: "Total Fields", value: fields.length },
                  { label: "Total Water Flows", value: flows.length },
                  { label: "Active Water Flows", value: activeFlows },
                  { label: "Active Faults", value: activeFaults },
                  { label: "Total Quotas", value: quotas.length }
                ].map(item => (
                  <div key={item.label} style={cardStyle}>
                    <p style={{ color: "#64748b", marginTop: 0 }}>
                      {item.label}
                    </p>

                    <h2 style={{
                      color: "#15803d",
                      fontSize: "30px",
                      marginBottom: 0
                    }}>
                      {item.value}
                    </h2>
                  </div>
                ))}
              </div>

              {/* FEATURE BUTTONS */}
              <h2 style={{ color: "#14532d", marginBottom: "18px" }}>
                Admin Features
              </h2>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                gap: "20px"
              }}>
                {features.map(feature => {
                  const Icon = feature.icon;

                  return (
                    <button
                      key={feature.id}
                      onClick={() => {
                        setSelectedFeature(feature.id);
                        setError("");
                        setSuccess("");
                      }}
                      style={{
                        background: "white",
                        border: "1px solid #e2e8f0",
                        borderRadius: "14px",
                        padding: "25px",
                        textAlign: "left",
                        cursor: "pointer",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
                      }}
                    >
                      <div style={{
                        width: "52px",
                        height: "52px",
                        borderRadius: "12px",
                        background: feature.background,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: "15px"
                      }}>
                        <Icon size={27} color={feature.color} />
                      </div>

                      <h3 style={{
                        color: "#14532d",
                        margin: "0 0 8px"
                      }}>
                        {feature.title}
                      </h3>

                      <p style={{
                        color: "#64748b",
                        margin: 0,
                        lineHeight: 1.5
                      }}>
                        {feature.description}
                      </p>

                      <p style={{
                        color: feature.color,
                        fontWeight: "bold",
                        marginBottom: 0
                      }}>
                        Open Feature →
                      </p>
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: "25px" }}>
                <button onClick={fetchDashboardData} style={buttonStyle}>
                  <RefreshCw size={15} style={{ verticalAlign: "middle" }} />
                  {" "}Refresh Dashboard
                </button>
              </div>
            </>
          )}

          {/* FARMER MANAGEMENT */}
          {selectedFeature === "farmers" && (
            <>
              <FeatureHeader
                title="Farmer Management"
                description="Search and view registered farmer details."
              />

              <div style={cardStyle}>
                <h3>Total Registered Farmers: {farmers.length}</h3>

                <input
                  type="text"
                  value={farmerSearch}
                  onChange={e => setFarmerSearch(e.target.value)}
                  placeholder="Search by farmer name, email, phone or ID..."
                  style={{
                    width: "100%",
                    maxWidth: "450px",
                    boxSizing: "border-box",
                    padding: "13px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    marginBottom: "20px",
                    fontSize: "15px"
                  }}
                />

                <DataTable
                  columns={[
                    { label: "ID", key: "id" },
                    { label: "Full Name", key: "fullName" },
                    { label: "Email", key: "email" },
                    { label: "Phone", key: "phone" },
                    { label: "Role", key: "role" },
                    {
                      label: "Action",
                      render: farmer => (
                        <button
                          onClick={() => setSelectedFarmer(farmer)}
                          style={{
                            background: "#15803d",
                            color: "white",
                            border: "none",
                            padding: "8px 13px",
                            borderRadius: "6px",
                            cursor: "pointer"
                          }}
                        >
                          View Details
                        </button>
                      )
                    }
                  ]}
                  rows={filteredFarmers}
                  emptyMessage="No matching farmers found."
                />
              </div>

              {selectedFarmer && (
                <div style={cardStyle}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap"
                  }}>
                    <h2 style={{ color: "#14532d" }}>
                      Farmer Details
                    </h2>

                    <button
                      onClick={() => setSelectedFarmer(null)}
                      style={{
                        background: "#64748b",
                        color: "white",
                        border: "none",
                        padding: "9px 15px",
                        borderRadius: "7px",
                        cursor: "pointer"
                      }}
                    >
                      Close
                    </button>
                  </div>

                  <p><strong>Farmer ID:</strong> {selectedFarmer.id}</p>
                  <p><strong>Full Name:</strong> {selectedFarmer.fullName}</p>
                  <p><strong>Email:</strong> {selectedFarmer.email}</p>
                  <p><strong>Phone:</strong> {selectedFarmer.phone || "Not available"}</p>
                  <p><strong>Role:</strong> {selectedFarmer.role}</p>
                  <p>
                    <strong>Registration Date:</strong>{" "}
                    {selectedFarmer.createdAt
                      ? new Date(selectedFarmer.createdAt).toLocaleString()
                      : "Not available"}
                  </p>
                </div>
              )}
            </>
          )}

          {/* FIELD MANAGEMENT */}
          {selectedFeature === "fields" && (
            <>
              <FeatureHeader
                title="Field Management"
                description="View and search all registered agricultural fields."
              />

              <div style={cardStyle}>
                <h3>Total Registered Fields: {fields.length}</h3>

                <input
                  type="text"
                  value={fieldSearch}
                  onChange={e => setFieldSearch(e.target.value)}
                  placeholder="Search by field number, name, location or crop..."
                  style={{
                    width: "100%",
                    maxWidth: "480px",
                    boxSizing: "border-box",
                    padding: "13px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    marginBottom: "20px",
                    fontSize: "15px"
                  }}
                />

                <DataTable
                  columns={[
                    { label: "ID", key: "id" },
                    { label: "Field Number", key: "fieldNo" },
                    { label: "Field Name", key: "fieldName" },
                    { label: "Area (Acres)", key: "areaInAcres" },
                    { label: "Location", key: "location" },
                    { label: "Crop Type", key: "cropType" },
                    {
                      label: "Action",
                      render: field => (
                        <button
                          onClick={() => setSelectedField(field)}
                          style={{
                            background: "#0d9488",
                            color: "white",
                            border: "none",
                            padding: "8px 13px",
                            borderRadius: "6px",
                            cursor: "pointer"
                          }}
                        >
                          View Details
                        </button>
                      )
                    }
                  ]}
                  rows={filteredFields}
                  emptyMessage="No matching fields found."
                />
              </div>

              {selectedField && (
                <div style={cardStyle}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap"
                  }}>
                    <h2 style={{ color: "#0f766e" }}>
                      Field Details
                    </h2>

                    <button
                      onClick={() => setSelectedField(null)}
                      style={{
                        background: "#64748b",
                        color: "white",
                        border: "none",
                        padding: "9px 15px",
                        borderRadius: "7px",
                        cursor: "pointer"
                      }}
                    >
                      Close
                    </button>
                  </div>

                  <p><strong>Field ID:</strong> {selectedField.id}</p>
                  <p><strong>Field Number:</strong> {selectedField.fieldNo}</p>
                  <p><strong>Field Name:</strong> {selectedField.fieldName}</p>
                  <p><strong>Area:</strong> {selectedField.areaInAcres} acres</p>
                  <p><strong>Location:</strong> {selectedField.location}</p>
                  <p><strong>Crop Type:</strong> {selectedField.cropType}</p>
                  <p>
                    <strong>Created At:</strong>{" "}
                    {selectedField.createdAt
                      ? new Date(selectedField.createdAt).toLocaleString()
                      : "Not available"}
                  </p>
                </div>
              )}
            </>
          )}

          {/* WATER QUOTA MANAGEMENT */}
          {selectedFeature === "quotas" && (
            <>
              <FeatureHeader
                title="Water Quota Management"
                description="Monitor allocated, consumed and remaining water."
              />

              <div style={cardStyle}>
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: "15px",
                  marginBottom: "20px"
                }}>
                  <div style={{ background: "#eff6ff", padding: "16px", borderRadius: "10px" }}>
                    Total Quotas
                    <h2>{quotas.length}</h2>
                  </div>

                  <div style={{ background: "#dcfce7", padding: "16px", borderRadius: "10px" }}>
                    Active Quotas
                    <h2 style={{ color: "#15803d" }}>{activeQuotas}</h2>
                  </div>

                  <div style={{ background: "#fee2e2", padding: "16px", borderRadius: "10px" }}>
                    Exhausted Quotas
                    <h2 style={{ color: "#dc2626" }}>{exhaustedQuotas}</h2>
                  </div>
                </div>

                <DataTable
                  columns={[
                    { label: "Quota ID", key: "id" },
                    { label: "Field Number", key: "fieldNo" },
                    { label: "Field Name", key: "fieldName" },
                    {
                      label: "Allocated (L)",
                      render: q => Number(q.quotaLitres).toLocaleString()
                    },
                    {
                      label: "Consumed (L)",
                      render: q => Number(q.consumedLitres).toLocaleString()
                    },
                    {
                      label: "Remaining (L)",
                      render: q => Number(q.remainingLitres).toLocaleString()
                    },
                    {
                      label: "Status",
                      render: q => (
                        <strong style={{
                          color: q.status === "ACTIVE" ? "#15803d" : "#dc2626"
                        }}>
                          {q.status}
                        </strong>
                      )
                    }
                  ]}
                  rows={quotas}
                  emptyMessage="No water quota records found."
                />
              </div>
            </>
          )}

          {/* WATER FLOW MANAGEMENT */}
          {selectedFeature === "flows" && (
            <>
              <FeatureHeader
                title="Water Flow Management"
                description="Monitor water flow records."
              />

              <div style={cardStyle}>
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: "15px",
                  marginBottom: "20px"
                }}>
                  <div style={{ background: "#dcfce7", padding: "16px", borderRadius: "10px" }}>
                    Active Flows
                    <h2 style={{ color: "#15803d" }}>{activeFlows}</h2>
                  </div>

                  <div style={{ background: "#f1f5f9", padding: "16px", borderRadius: "10px" }}>
                    Stopped Flows
                    <h2>{stoppedFlows}</h2>
                  </div>

                  <div style={{ background: "#eff6ff", padding: "16px", borderRadius: "10px" }}>
                    Total Flows
                    <h2>{flows.length}</h2>
                  </div>
                </div>

                <DataTable
                  columns={[
                    { label: "Flow ID", key: "id" },
                    { label: "Field Number", key: "fieldNo" },
                    { label: "Field Name", key: "fieldName" },
                    { label: "Flow Rate (L/min)", key: "flowRateLitresPerMinute" },
                    { label: "Status", key: "status" },
                    {
                      label: "Started At",
                      render: flow => flow.startedAt
                        ? new Date(flow.startedAt).toLocaleString()
                        : "-"
                    },
                    {
                      label: "Stopped At",
                      render: flow => flow.stoppedAt
                        ? new Date(flow.stoppedAt).toLocaleString()
                        : "-"
                    }
                  ]}
                  rows={flows}
                  emptyMessage="No water flow records found."
                />
              </div>
            </>
          )}

          {/* CANAL MONITORING */}
          {selectedFeature === "canal" && (
            <>
              <FeatureHeader
                title="Canal Monitoring"
                description="Enter canal water level and rain sensor readings."
              />

              <div style={cardStyle}>

                {/* CANAL WATER LEVEL FORM */}
                <form
                  onSubmit={handleSaveLevel}
                  style={{
                    background: "#f0fdf4",
                    padding: "20px",
                    borderRadius: "10px",
                    marginBottom: "25px"
                  }}
                >
                  <h3 style={{ color: "#166534", marginTop: 0 }}>
                    Enter New Canal Water Level
                  </h3>

                  <label style={{ display: "block", marginBottom: "8px" }}>
                    Water Level Percentage (%)
                  </label>

                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={levelInput}
                    onChange={e => setLevelInput(e.target.value)}
                    placeholder="Enter level from 0 to 100"
                    required
                    style={{
                      width: "100%",
                      maxWidth: "350px",
                      boxSizing: "border-box",
                      padding: "12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "7px",
                      marginBottom: "15px"
                    }}
                  />

                  <br />

                  <button
                    type="submit"
                    disabled={savingLevel}
                    style={{
                      ...buttonStyle,
                      opacity: savingLevel ? 0.6 : 1
                    }}
                  >
                    {savingLevel ? "Saving..." : "Save Water Level"}
                  </button>
                </form>

                {/* RAIN SENSOR FORM */}
                <form
                  onSubmit={handleSaveRain}
                  style={{
                    background: "#eff6ff",
                    padding: "20px",
                    borderRadius: "10px",
                    marginBottom: "25px"
                  }}
                >
                  <h3 style={{ color: "#1d4ed8", marginTop: 0 }}>
                    Enter Rain Sensor Reading
                  </h3>

                  <label style={{ display: "block", marginBottom: "8px" }}>
                    Select Rain Status
                  </label>

                  <select
                    value={rainInput}
                    onChange={e => setRainInput(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      maxWidth: "350px",
                      padding: "12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "7px",
                      marginBottom: "15px"
                    }}
                  >
                    <option value="">Select rain status</option>
                    <option value="true">Raining</option>
                    <option value="false">Not Raining</option>
                  </select>

                  <br />

                  <button
                    type="submit"
                    disabled={savingRain}
                    style={{
                      ...buttonStyle,
                      background: "#2563eb",
                      opacity: savingRain ? 0.6 : 1
                    }}
                  >
                    {savingRain ? "Saving..." : "Save Rain Reading"}
                  </button>
                </form>

                {/* LATEST READINGS */}
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "15px",
                  marginBottom: "25px"
                }}>
                  <div style={{ background: "#eff6ff", padding: "18px", borderRadius: "10px" }}>
                    <h3>Latest Water Level</h3>
                    <h2 style={{ color: "#0284c7" }}>
                      {displayValue(waterLevel)}
                      {waterLevel !== null && waterLevel !== undefined ? "%" : ""}
                    </h2>
                  </div>

                  <div style={{ background: "#f8fafc", padding: "18px", borderRadius: "10px" }}>
                    <h3>Canal Reading Time</h3>
                    <p>{displayValue(level?.recordedAt ?? level?.createdAt)}</p>
                  </div>

                  <div style={{ background: "#eff6ff", padding: "18px", borderRadius: "10px" }}>
                    <h3>Rain Sensor Status</h3>
                    <h2>{displayRainStatus()}</h2>
                  </div>

                  <div style={{ background: "#f8fafc", padding: "18px", borderRadius: "10px" }}>
                    <h3>Rain Reading Time</h3>
                    <p>{displayValue(rain?.recordedAt ?? rain?.createdAt)}</p>
                  </div>
                </div>

                {/* CANAL HISTORY */}
                <h3>Canal Water Level History</h3>

                <DataTable
                  columns={[
                    { label: "Reading ID", key: "id" },
                    {
                      label: "Water Level",
                      render: item => {
                        const value = item.levelPercentage ??
                          item.waterLevelPercentage ??
                          item.level;
                        return value === undefined ? "N/A" : `${value}%`;
                      }
                    },
                    {
                      label: "Recorded At",
                      render: item => item.recordedAt ?? item.createdAt ?? "-"
                    }
                  ]}
                  rows={history}
                  emptyMessage="No canal history available."
                />
              </div>
            </>
          )}

          {/* FAULT MANAGEMENT */}
          {selectedFeature === "faults" && (
            <>
              <FeatureHeader
                title="Fault Management"
                description="Review and resolve reported faults."
              />

              <div style={cardStyle}>
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: "15px",
                  marginBottom: "20px"
                }}>
                  <div style={{ background: "#fee2e2", padding: "16px", borderRadius: "10px" }}>
                    Active Faults
                    <h2 style={{ color: "#dc2626" }}>{activeFaults}</h2>
                  </div>

                  <div style={{ background: "#dcfce7", padding: "16px", borderRadius: "10px" }}>
                    Resolved Faults
                    <h2 style={{ color: "#15803d" }}>{resolvedFaults}</h2>
                  </div>

                  <div style={{ background: "#eff6ff", padding: "16px", borderRadius: "10px" }}>
                    Total Faults
                    <h2>{faults.length}</h2>
                  </div>
                </div>

                <DataTable
                  columns={[
                    { label: "Fault ID", key: "id" },
                    { label: "Field Number", key: "fieldNo" },
                    { label: "Fault Type", key: "faultType" },
                    { label: "Description", key: "description" },
                    {
                      label: "Status",
                      render: fault => (
                        <strong style={{
                          color: fault.status === "ACTIVE" ? "#dc2626" : "#15803d"
                        }}>
                          {fault.status}
                        </strong>
                      )
                    },
                    {
                      label: "Detected At",
                      render: fault => fault.detectedAt
                        ? new Date(fault.detectedAt).toLocaleString()
                        : "-"
                    },
                    {
                      label: "Resolved At",
                      render: fault => fault.resolvedAt
                        ? new Date(fault.resolvedAt).toLocaleString()
                        : "-"
                    },
                    {
                      label: "Action",
                      render: fault => fault.status === "ACTIVE" ? (
                        <button
                          onClick={() => handleResolveFault(fault.id)}
                          disabled={resolvingId === fault.id}
                          style={{
                            ...buttonStyle,
                            padding: "8px 12px"
                          }}
                        >
                          {resolvingId === fault.id ? "Resolving..." : "Resolve"}
                        </button>
                      ) : (
                        <span style={{ color: "#15803d" }}>Completed</span>
                      )
                    }
                  ]}
                  rows={faults}
                  emptyMessage="No fault records found."
                />
              </div>
            </>
          )}

          {/* SYSTEM MONITORING */}
          {selectedFeature === "system" && (
            <>
              <FeatureHeader
                title="System Monitoring"
                description="Overview of system records and activity."
              />

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "18px"
              }}>
                {[
                  ["Registered Farmers", farmers.length],
                  ["Registered Fields", fields.length],
                  ["Total Water Flows", flows.length],
                  ["Active Water Flows", activeFlows],
                  ["Stopped Water Flows", stoppedFlows],
                  ["Total Water Quotas", quotas.length],
                  ["Active Quotas", activeQuotas],
                  ["Exhausted Quotas", exhaustedQuotas],
                  ["Total Faults", faults.length],
                  ["Active Faults", activeFaults],
                  ["Resolved Faults", resolvedFaults]
                ].map(([label, value]) => (
                  <div key={label} style={cardStyle}>
                    <p style={{ color: "#64748b" }}>{label}</p>
                    <h2 style={{
                      color: "#15803d",
                      fontSize: "30px",
                      marginBottom: 0
                    }}>
                      {value}
                    </h2>
                  </div>
                ))}
              </div>
            </>
          )}

        </>
      )}
    </div>
  );
}

export default AdminDashboard;
