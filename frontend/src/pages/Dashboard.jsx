import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import StatusWave from "../components/StatusWave";

import { formatDateTime } from "../utils/formatDate";

import ConfirmModal from "../components/ConfirmModal";


export default function Dashboard() {
  const [meetings, setMeetings] = useState([]);
  const [source, setSource] = useState("");
  const [language, setLanguage] = useState("english");
  const [creating, setCreating] = useState(false);
  const [err, setErr] = useState(null);
  const { logout, user } = useAuth();

  const [deleteTarget, setDeleteTarget] = useState(null); // meeting id pending confirmation


  const navigate = useNavigate();

  async function loadMeetings() {
    try {
      const res = await api.get("/meetings");
      setMeetings(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error(
        "loadMeetings failed:",
        e.response?.status,
        e.response?.data || e.message,
      );
      setErr("Could not load meetings");
    }
  }

  useEffect(() => {
    loadMeetings();
    const interval = setInterval(loadMeetings, 5000);
    return () => clearInterval(interval);
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setErr(null);
    try {
      await api.post("/meetings", { source, language });
      setSource("");
      await loadMeetings();
    } catch (e) {
      setErr(e.response?.data?.detail || "Could not create meeting");
    } finally {
      setCreating(false);
    }
  }

  function requestDelete(e, meetingId) {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTarget(meetingId);
  }

  async function confirmDelete() {
    const meetingId = deleteTarget;
    setDeleteTarget(null);
    try {
      await api.delete(`/meetings/${meetingId}`);
      setMeetings((prev) => prev.filter((m) => m.id !== meetingId));
    } catch (err) {
      setErr("Could not delete meeting");
    }
  }

  return (
    <div className="page">
      <div className="topbar">
        <div className="brand">
          <span className="brand-mark">●</span> RecapAI
        </div>
        <div className="topbar-user">
          <span>{user?.email}</span>
          <button
            className="btn btn-ghost"
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            Log out
          </button>
        </div>
      </div>

      <div className="create-card">
        <div className="section-label">New meeting</div>
        <form onSubmit={handleCreate}>
          <div className="create-row">
            <input
              className="input"
              type="text"
              placeholder="YouTube URL or file path"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              required
            />
            <select
              className="select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="english">English</option>
              <option value="hinglish">Hinglish</option>
            </select>
            <button
              className="btn btn-primary"
              style={{ width: "auto" }}
              type="submit"
              disabled={creating}
            >
              {creating ? "Submitting..." : "Analyze"}
            </button>
          </div>
        </form>
        {err && <p className="error-text">{err}</p>}
      </div>

      <div className="section-label">Your meetings</div>
      <ul className="meeting-list">
        {meetings.map((m) => (
          <li key={m.id}>
            <Link className="meeting-card" to={`/meetings/${m.id}`}>
              <StatusWave status={m.status} />
              <div className="meeting-card-body">
                <div className="meeting-title">{m.title || m.source}</div>
                <div className="meeting-meta">
                  {m.status} · {formatDateTime(m.created_at)}
                </div>
              </div>
              <button
                className="meeting-delete-btn"
                onClick={(e) => requestDelete(e, m.id)}
                aria-label="Delete meeting"
              >
                🗑
              </button>
            </Link>
          </li>
        ))}
      </ul>
      {meetings.length === 0 && (
        <div className="empty-state">
          No meetings yet — paste a link above to get started.
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete this meeting?"
          message="This can't be undone."
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
