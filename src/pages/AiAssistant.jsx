
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AiAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAsk = async (e) => {
    e.preventDefault();

    const userQuestion = question.trim();

    if (!userQuestion) {
      setError("Please enter your farming question.");
      return;
    }

    setError("");
    setMessages((previous) => [
      ...previous,
      { type: "user", text: userQuestion },
    ]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await api.post("/ai/chat", {
        question: userQuestion,
      });

      const result = response.data;
      const answer =
        result?.answer ??
        result?.data?.answer ??
        result?.output?.answer ??
        result?.output?.data?.answer ??
        "The AI did not return an answer.";

      setMessages((previous) => [
        ...previous,
        { type: "assistant", text: String(answer) },
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to get an AI response. Please try again."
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
        <h2>AI Agricultural Assistant</h2>
        <p>
          Ask questions about crops, irrigation, fertilizers, pests and
          farming practices.
        </p>

        <div
          className="dashboard-card"
          style={{ marginTop: "25px", minHeight: "350px" }}
        >
          <h3>Ask Your Farming Question</h3>

          <div
            style={{
              marginTop: "20px",
              marginBottom: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "15px",
            }}
          >
            {messages.length === 0 && (
              <p style={{ color: "#64748b" }}>
                Example: How can I save water while growing rice?
              </p>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                style={{
                  padding: "15px",
                  borderRadius: "10px",
                  background:
                    message.type === "user" ? "#e8f5e9" : "#f1f5f9",
                  whiteSpace: "pre-wrap",
                  lineHeight: "1.6",
                }}
              >
                <strong>
                  {message.type === "user" ? "You" : "AI Assistant"}
                </strong>
                <p style={{ marginTop: "8px" }}>{message.text}</p>
              </div>
            ))}
          </div>

          {loading && <p>AI is preparing your answer...</p>}

          {error && (
            <p style={{ color: "red", marginBottom: "15px" }}>{error}</p>
          )}

          <form onSubmit={handleAsk}>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your farming question here..."
              rows={4}
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px",
                border: "1px solid #d5e0d9",
                borderRadius: "8px",
                resize: "vertical",
                font: "inherit",
                boxSizing: "border-box",
              }}
            />

            <button
              type="submit"
              disabled={loading || !question.trim()}
              style={{
                marginTop: "15px",
                padding: "13px 25px",
                background: "#08734e",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Please wait..." : "Ask AI"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default AiAssistant;
