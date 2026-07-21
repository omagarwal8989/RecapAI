import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";
import StatusWave from "../components/StatusWave";

import ReactMarkdown from "react-markdown";


export default function MeetingDetail() {
  const { id } = useParams();
  const [meeting, setMeeting] = useState(null);
  const [question, setQuestion] = useState("");
  const [chatLog, setChatLog] = useState([]);
  const [asking, setAsking] = useState(false);

  async function loadMeeting() {
    const res = await api.get(`/meetings/${id}`);
    setMeeting(res.data);
  }

  useEffect(() => {
    loadMeeting();
    const interval = setInterval(() => {
      if (meeting?.status === "done" || meeting?.status === "failed") return;
      loadMeeting();
    }, 4000);
    return () => clearInterval(interval);
  }, [meeting?.status]);

  async function handleAsk(e) {
    e.preventDefault();
    setAsking(true);
    const q = question;
    setQuestion("");
    setChatLog((log) => [...log, { role: "user", text: q }]);
    try {
      const res = await api.post(`/meetings/${id}/chat`, { question: q });
      setChatLog((log) => [
        ...log,
        { role: "assistant", text: res.data.answer },
      ]);
    } catch (err) {
      setChatLog((log) => [
        ...log,
        { role: "assistant", text: "Error getting answer." },
      ]);
    } finally {
      setAsking(false);
    }
  }



  async function handleDownloadPdf() {
    try {
      const res = await api.get(`/meetings/${id}/pdf`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${meeting.title || "meeting"}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Could not download PDF");
    }
  }

  

  if (!meeting) return <div className="page">Loading...</div>;

  return (
    <div className="page">
      <div className="detail-header">
        <Link className="back-link" to="/dashboard">
          &larr; Back to dashboard
        </Link>
        <div className="detail-title-row">
          <StatusWave status={meeting.status} />
          <h2>{meeting.title || meeting.source}</h2>
        </div>
        <span className={`status-badge ${meeting.status}`}>
          {meeting.status}
        </span>
      </div>

      {meeting.status === "failed" && (
        <p className="error-text">Error: {meeting.error_message}</p>
      )}

      {(meeting.status === "pending" || meeting.status === "processing") && (
        <p className="processing-note">
          {meeting.current_step || "Queued — starting shortly..."}
        </p>
      )}

      {meeting.status === "done" && (
        <>
          <button
            className="btn"
            onClick={handleDownloadPdf}
            style={{ marginBottom: 16 }}
          >
            ⬇ Download PDF
          </button>

          <div className="result-card">
            <div className="section-label">Summary</div>
            <div className="markdown-body">
              <ReactMarkdown>{meeting.summary}</ReactMarkdown>
            </div>
          </div>
          <div className="result-card">
            <div className="section-label">Action items</div>
            <div className="markdown-body">
              <ReactMarkdown>{meeting.action_items}</ReactMarkdown>
            </div>
          </div>
          <div className="result-card">
            <div className="section-label">Key decisions</div>
            <div className="markdown-body">
              <ReactMarkdown>{meeting.key_decisions}</ReactMarkdown>
            </div>
          </div>
          <div className="result-card">
            <div className="section-label">Open questions</div>
            <div className="markdown-body">
              <ReactMarkdown>{meeting.open_questions}</ReactMarkdown>
            </div>
          </div>
          <details className="result-card">
            <summary>Full transcript</summary>
            <div className="markdown-body transcript-body">
              <ReactMarkdown>{meeting.transcript}</ReactMarkdown>
            </div>
          </details>

          <div className="section-label" style={{ marginTop: 24 }}>
            Chat with this meeting
          </div>
          <div className="chat-panel">
            <div className="chat-log">
              {chatLog.length === 0 && (
                <p className="chat-empty">Ask a question about this meeting.</p>
              )}
              {chatLog.map((m, i) => (
                <div key={i} className={`chat-bubble ${m.role}`}>
                  <span className="who">
                    {m.role === "user" ? "You" : "Assistant"}
                  </span>
                  <div className="markdown-body">
                    <ReactMarkdown>{m.text}</ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>
            <form className="chat-form" onSubmit={handleAsk}>
              <input
                className="input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What were the main decisions?"
                required
              />
              <button
                className="btn btn-primary"
                style={{ width: "auto" }}
                type="submit"
                disabled={asking}
              >
                {asking ? "Asking..." : "Ask"}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
