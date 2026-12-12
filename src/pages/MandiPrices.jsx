
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function MandiPrices() {
  const [commodities, setCommodities] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [prices, setPrices] = useState([]);

  const [commodityId, setCommodityId] = useState("");
  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [marketId, setMarketId] = useState("");

  const [fromDate, setFromDate] = useState("2025-03-01");
  const [toDate, setToDate] = useState("2025-06-01");

  const [loading, setLoading] = useState(true);
  const [searchingMarkets, setSearchingMarkets] = useState(false);
  const [searchingPrices, setSearchingPrices] = useState(false);
  const [error, setError] = useState("");

  const getData = (response) => {
    const body = response?.data ?? response;

    if (Array.isArray(body?.output?.data)) {
      return body.output.data;
    }

    if (Array.isArray(body?.data)) {
      return body.data;
    }

    return Array.isArray(body) ? body : [];
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [commodityResponse, geographyResponse] =
          await Promise.all([
            api.get("/mandi/commodities"),
            api.get("/mandi/geographies"),
          ]);

        const commodityList = getData(commodityResponse);
        const geographyList = getData(geographyResponse);

        console.log("COMMODITIES:", commodityList);
        console.log("GEOGRAPHIES:", geographyList);

        setCommodities(commodityList);

        const uniqueStates = [
          ...new Map(
            geographyList.map((item) => [
              String(item.census_state_id),
              {
                id: String(item.census_state_id),
                name: item.census_state_name,
              },
            ])
          ).values(),
        ].filter((item) => item.id && item.name);

        const uniqueDistricts = geographyList
          .map((item) => ({
            id: String(item.census_district_id),
            name: item.census_district_name,
            stateId: String(item.census_state_id),
          }))
          .filter(
            (item) => item.id && item.name && item.stateId
          );

        setStates(uniqueStates);
        setDistricts(uniqueDistricts);
      } catch (err) {
        console.error("INITIAL DATA ERROR:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load commodities or geographical information."
        );
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const selectedDistricts = districts.filter(
    (district) => district.stateId === stateId
  );

  const handleStateChange = (value) => {
    setStateId(value);
    setDistrictId("");
    setMarketId("");
    setMarkets([]);
    setPrices([]);
    setError("");
  };

  const handleDistrictChange = (value) => {
    setDistrictId(value);
    setMarketId("");
    setMarkets([]);
    setPrices([]);
    setError("");
  };

  const loadMarkets = async () => {
    setError("");
    setMarkets([]);
    setMarketId("");
    setPrices([]);

    if (!commodityId || !stateId || !districtId) {
      setError("Please select commodity, state and district.");
      return;
    }

    setSearchingMarkets(true);

    try {
      const requestBody = {
        commodityId: Number(commodityId),
        stateId: Number(stateId),
        districtId: Number(districtId),
        indicator: "price",
      };

      console.log("MARKET REQUEST:", requestBody);

      const response = await api.post(
        "/mandi/markets",
        requestBody
      );

      console.log("MARKET RESPONSE:", response.data);

      const marketList = getData(response);

      setMarkets(marketList);

      if (marketList.length === 0) {
        setError("No markets found for the selected options.");
      }
    } catch (err) {
      console.error("MARKET ERROR:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.output?.message ||
        "Unable to load markets."
      );
    } finally {
      setSearchingMarkets(false);
    }
  };

  const searchPrices = async () => {
    setError("");
    setPrices([]);

    if (!commodityId || !stateId || !districtId || !marketId) {
      setError("Please select commodity, state, district and market.");
      return;
    }

    if (!fromDate || !toDate || fromDate > toDate) {
      setError("Please select a valid date range.");
      return;
    }

    setSearchingPrices(true);

    try {
      const requestBody = {
        commodityId: Number(commodityId),
        stateId: Number(stateId),
        districtId: [Number(districtId)],
        marketId: [Number(marketId)],
        fromDate,
        toDate,
      };

      console.log("MANDI PRICE REQUEST:", requestBody);

      const response = await api.post(
        "/mandi/prices",
        requestBody
      );

      console.log("MANDI PRICE RESPONSE:", response.data);

      const priceList = getData(response);

      console.log("PARSED PRICE RECORDS:", priceList);

      setPrices(priceList);

      if (priceList.length === 0) {
        setError(
          response.data?.output?.message ||
          response.data?.message ||
          "No price records found for this selection."
        );
      }
    } catch (err) {
      console.error(
        "MANDI PRICE ERROR:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
        err.response?.data?.output?.message ||
        "Unable to retrieve mandi prices."
      );
    } finally {
      setSearchingPrices(false);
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
        <h2>Mandi Prices</h2>

        <p>
          Find agricultural commodity prices by market and date.
        </p>

        {loading ? (
          <p>Loading commodities and geographical information...</p>
        ) : (
          <div
            className="dashboard-card"
            style={{ marginTop: "25px" }}
          >
            <h3>Search Market Prices</h3>

            <label>Commodity</label>

            <select
              value={commodityId}
              onChange={(e) => {
                setCommodityId(e.target.value);
                setMarkets([]);
                setMarketId("");
                setPrices([]);
                setError("");
              }}
              style={selectStyle}
            >
              <option value="">Select commodity</option>

              {commodities.map((item) => (
                <option
                  key={item.commodity_id}
                  value={item.commodity_id}
                >
                  {item.commodity_name} (ID: {item.commodity_id})
                </option>
              ))}
            </select>

            <label>State</label>

            <select
              value={stateId}
              onChange={(e) =>
                handleStateChange(e.target.value)
              }
              style={selectStyle}
            >
              <option value="">Select state</option>

              {states.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} (ID: {item.id})
                </option>
              ))}
            </select>

            <label>District</label>

            <select
              value={districtId}
              onChange={(e) =>
                handleDistrictChange(e.target.value)
              }
              style={selectStyle}
              disabled={!stateId}
            >
              <option value="">Select district</option>

              {selectedDistricts.map((item) => (
                <option
                  key={`${item.stateId}-${item.id}`}
                  value={item.id}
                >
                  {item.name} (ID: {item.id})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadMarkets}
              disabled={searchingMarkets}
              style={buttonStyle}
            >
              {searchingMarkets
                ? "Loading Markets..."
                : "Find Markets"}
            </button>

            {markets.length > 0 && (
              <>
                <label>Market</label>

                <select
                  value={marketId}
                  onChange={(e) => {
                    setMarketId(e.target.value);
                    setPrices([]);
                    setError("");
                  }}
                  style={selectStyle}
                >
                  <option value="">Select market</option>

                  {markets.map((item) => (
                    <option
                      key={item.market_id}
                      value={item.market_id}
                    >
                      {item.market_name} (ID: {item.market_id})
                    </option>
                  ))}
                </select>
              </>
            )}

            <label>From Date</label>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              style={selectStyle}
            />

            <label>To Date</label>

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              style={selectStyle}
            />

            <button
              type="button"
              onClick={searchPrices}
              disabled={searchingPrices || !marketId}
              style={buttonStyle}
            >
              {searchingPrices
                ? "Searching Prices..."
                : "Get Mandi Prices"}
            </button>

            {error && (
              <p
                style={{
                  color: "red",
                  marginTop: "15px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {error}
              </p>
            )}
          </div>
        )}

        {prices.length > 0 && (
          <div style={{ marginTop: "35px" }}>
            <h2>Price Results</h2>

            <div className="dashboard-grid">
              {prices.map((item, index) => (
                <div
                  className="dashboard-card"
                  key={index}
                >
                  <h3>
                    {item.market_name ||
                      `Market ID: ${item.market_id ?? "N/A"}`}
                  </h3>

                  <p>
                    Date:{" "}
                    {item.date
                      ? new Date(item.date).toLocaleDateString("en-IN")
                      : "N/A"}
                  </p>

                  <p>
                    Minimum Price: ₹
                    {item.min_price ?? "N/A"}
                  </p>

                  <p>
                    Maximum Price: ₹
                    {item.max_price ?? "N/A"}
                  </p>

                  <p>
                    Modal Price: ₹
                    {item.modal_price ?? "N/A"}
                  </p>
                </div>
              ))}
            </div>

            <p
              style={{
                marginTop: "15px",
                color: "#64748b",
              }}
            >
              Prices shown are historical records for the selected dates.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

const selectStyle = {
  display: "block",
  width: "100%",
  padding: "12px",
  marginTop: "8px",
  marginBottom: "18px",
  borderRadius: "8px",
  border: "1px solid #d5e0d9",
  boxSizing: "border-box",
};

const buttonStyle = {
  padding: "13px 25px",
  marginTop: "10px",
  marginBottom: "20px",
  background: "#08734e",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

export default MandiPrices;
