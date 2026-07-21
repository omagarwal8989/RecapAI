// import { Link } from "react-router-dom";
// import "./Landing.css";

// export default function Landing() {
//   return (
//     <div className="landing">
//       <nav className="lp-nav">
//         <div className="lp-brand">
//           <span>●</span> AI Video Assistant
//         </div>
//         <div className="lp-nav-actions">
//           <Link to="/login">Log in</Link>
//           <Link className="lp-cta-btn" to="/register">
//             Get started
//           </Link>
//         </div>
//       </nav>

//       <header className="lp-hero">
//         <h1>Turn any meeting or video into a searchable, structured record</h1>
//         <p>
//           Paste a YouTube link or upload a recording — get a transcript,
//           summary, action items, and a chat interface that answers questions
//           about it, in English or Hinglish.
//         </p>

//         <div className="lp-demo-box">
//           <div className="lp-demo-tabs">
//             <span className="lp-tab active">YouTube URL</span>
//             <span className="lp-tab">Local file</span>
//           </div>
//           <div className="lp-demo-input">
//             🔗 Paste a YouTube link, e.g. https://youtube.com/watch?v=...
//           </div>
//           <Link to="/register" className="lp-generate-btn">
//             Analyze a meeting →
//           </Link>
//         </div>
//       </header>

//       <section className="lp-section">
//         <div className="lp-section-head">
//           <h2>Built for real meetings, not clean audio</h2>
//           <p>
//             Local transcription, bilingual support, and a chat layer that stays
//             scoped to one meeting at a time.
//           </p>
//         </div>
//         <div className="lp-grid-3">
//           <div className="lp-card">
//             <div className="lp-card-icon">🎙️</div>
//             <h3>Local transcription</h3>
//             <p>
//               Runs OpenAI Whisper on your own machine for English audio — no
//               audio leaves your server for transcription.
//             </p>
//           </div>
//           <div className="lp-card">
//             <div className="lp-card-icon">🌐</div>
//             <h3>Hindi &amp; Hinglish support</h3>
//             <p>
//               Switch to Hinglish mode to transcribe and translate mixed-language
//               meetings automatically.
//             </p>
//           </div>
//           <div className="lp-card">
//             <div className="lp-card-icon">💬</div>
//             <h3>Chat with one meeting</h3>
//             <p>
//               Ask follow-up questions and get answers grounded only in that
//               meeting's transcript — never mixed with others.
//             </p>
//           </div>
//         </div>
//       </section>

//       <section className="lp-section">
//         <div className="lp-section-head">
//           <h2>How it works</h2>
//           <p>Three steps from raw recording to a finished record.</p>
//         </div>
//         <div className="lp-grid-3">
//           <div className="lp-card">
//             <div className="lp-step-num">STEP 1</div>
//             <h3>Add a source</h3>
//             <p>
//               Paste a YouTube link or point to a local audio/video file, and
//               pick a language.
//             </p>
//           </div>
//           <div className="lp-card">
//             <div className="lp-step-num">STEP 2</div>
//             <h3>Let it process</h3>
//             <p>
//               Transcription, summarization, and extraction run in the background
//               — check back when it's ready.
//             </p>
//           </div>
//           <div className="lp-card">
//             <div className="lp-step-num">STEP 3</div>
//             <h3>Review &amp; ask</h3>
//             <p>
//               Read the summary and action items, or ask the chat anything about
//               what was discussed.
//             </p>
//           </div>
//         </div>
//       </section>

//       <section className="lp-section">
//         <div className="lp-section-head">
//           <h2>What you get from every meeting</h2>
//         </div>
//         <div className="lp-grid-6">
//           <div className="lp-card">
//             <h3>Clean summary</h3>
//             <p>
//               A concise, bullet-point recap generated from the full transcript.
//             </p>
//           </div>
//           <div className="lp-card">
//             <h3>Action items</h3>
//             <p>Tasks with an owner and deadline, pulled out automatically.</p>
//           </div>
//           <div className="lp-card">
//             <h3>Key decisions</h3>
//             <p>The calls that were actually made, listed on their own.</p>
//           </div>
//           <div className="lp-card">
//             <h3>Open questions</h3>
//             <p>Anything left unresolved, flagged for follow-up.</p>
//           </div>
//           <div className="lp-card">
//             <h3>Full transcript</h3>
//             <p>The complete text, timestamped and searchable.</p>
//           </div>
//           <div className="lp-card">
//             <h3>Private by account</h3>
//             <p>
//               Every meeting is tied to your login — nobody else can see or query
//               it.
//             </p>
//           </div>
//         </div>
//       </section>

//       <section className="lp-section">
//         <div className="lp-section-head">
//           <h2>Who it's for</h2>
//         </div>
//         <div className="lp-grid-3">
//           <div className="lp-use-case-card">
//             <div className="lp-use-case-emoji">🎓</div>
//             <h3>Students</h3>
//             <p>
//               Turn lecture recordings into searchable notes and a chat you can
//               quiz yourself with.
//             </p>
//           </div>
//           <div className="lp-use-case-card">
//             <div className="lp-use-case-emoji">🧑‍💼</div>
//             <h3>Teams</h3>
//             <p>
//               Never lose track of who owns what after a call — action items are
//               extracted automatically.
//             </p>
//           </div>
//           <div className="lp-use-case-card">
//             <div className="lp-use-case-emoji">🎬</div>
//             <h3>Researchers &amp; creators</h3>
//             <p>
//               Get a transcript and summary of long-form video content in
//               minutes, not hours.
//             </p>
//           </div>
//         </div>
//       </section>

//       <section className="lp-section">
//         <div className="lp-section-head">
//           <h2>Frequently asked questions</h2>
//         </div>
//         <details className="lp-faq-item">
//           <summary>Does it work with non-English meetings?</summary>
//           <p>
//             Yes — switch to Hinglish mode and mixed Hindi/English audio is
//             transcribed and translated automatically.
//           </p>
//         </details>
//         <details className="lp-faq-item">
//           <summary>Can I chat about more than one meeting at once?</summary>
//           <p>
//             Not yet — each chat is scoped to a single meeting by design, so
//             answers never mix content from different sessions.
//           </p>
//         </details>
//         <details className="lp-faq-item">
//           <summary>How long does processing take?</summary>
//           <p>
//             It depends on video length and your hardware — typically a few
//             minutes for a short meeting on a standard machine.
//           </p>
//         </details>
//       </section>

//       <div className="lp-final-cta">
//         <h2>Stop taking meeting notes by hand</h2>
//         <p>Create a free account and analyze your first meeting.</p>
//         <Link to="/register" className="lp-generate-btn">
//           Get started
//         </Link>
//       </div>
//     </div>
//   );
// }










import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import AuthModal from "../components/AuthModal";
import "./Landing.css";

export default function Landing() {
  const [activeTab, setActiveTab] = useState("youtube");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  function openAuthModal(mode) {
    setAuthMode(mode);
    setShowAuthModal(true);
  }

  async function submitMeeting() {
    setSubmitting(true);
    setSubmitError(null);
    try {
      let meetingId;
      if (activeTab === "youtube") {
        const res = await api.post("/meetings", {
          source: url,
          language: "english",
        });
        meetingId = res.data.id;
      } else {
        const form = new FormData();
        form.append("file", file);
        form.append("language", "english");
        const res = await api.post("/meetings/upload", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        meetingId = res.data.id;
      }
      navigate(`/meetings/${meetingId}`);
    } catch (err) {
      setSubmitError(err.response?.data?.detail || "Could not start analysis");
    } finally {
      setSubmitting(false);
    }
  }

  function handleAnalyzeClick() {
    if (activeTab === "youtube" && !url.trim()) {
      setSubmitError("Paste a YouTube link first.");
      return;
    }
    if (activeTab === "local" && !file) {
      setSubmitError("Choose a file first.");
      return;
    }
    setSubmitError(null);
    if (!user) {
      openAuthModal("register");
      return;
    }
    submitMeeting();
  }

  return (
    <div className="landing">
      <nav className="lp-nav">
        <div className="lp-brand">
          <span>●</span> RecapAI
        </div>
        <div className="lp-nav-actions">
          <button
            className="lp-link-btn"
            onClick={() => openAuthModal("login")}
          >
            Log in
          </button>
          <button
            className="lp-cta-btn"
            onClick={() => openAuthModal("register")}
          >
            Get started
          </button>
        </div>
      </nav>

      <header className="lp-hero">
        <h1>Turn any meeting or video into a searchable, structured record</h1>
        <p>
          Paste a YouTube link or upload a recording — get a transcript,
          summary, action items, and a chat interface that answers questions
          about it, in English or Hinglish.
        </p>

        <div className="lp-demo-box">
          <div className="lp-demo-tabs">
            <button
              type="button"
              className={`lp-tab ${activeTab === "youtube" ? "active" : ""}`}
              onClick={() => setActiveTab("youtube")}
            >
              YouTube URL
            </button>
            <button
              type="button"
              className={`lp-tab ${activeTab === "local" ? "active" : ""}`}
              onClick={() => setActiveTab("local")}
            >
              Local file
            </button>
          </div>

          {activeTab === "youtube" ? (
            <input
              className="lp-demo-input-field"
              type="text"
              placeholder="Paste a YouTube link, e.g. https://youtube.com/watch?v=..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          ) : (
            <label className="lp-file-input">
              📁 {file ? file.name : "Click to choose an audio/video file"}
              <input
                type="file"
                accept="audio/*,video/*"
                onChange={(e) => setFile(e.target.files[0])}
                hidden
              />
            </label>
          )}

          <button
            className="lp-generate-btn"
            onClick={handleAnalyzeClick}
            disabled={submitting}
          >
            {submitting ? "Starting..." : "Analyze a meeting →"}
          </button>
          {submitError && <p className="lp-error">{submitError}</p>}
        </div>
      </header>

      <section className="lp-section">
        <div className="lp-section-head">
          <h2>Built for real meetings, not clean audio</h2>
          <p>
            Local transcription, bilingual support, and a chat layer that stays
            scoped to one meeting at a time.
          </p>
        </div>
        <div className="lp-grid-3">
          <div className="lp-card">
            <div className="lp-card-icon">🎙️</div>
            <h3>Private transcription</h3>
            <p>
              English audio is transcribed securely without relying on
              third-party transcription services.
            </p>
          </div>
          <div className="lp-card">
            <div className="lp-card-icon">🌐</div>
            <h3>Hindi &amp; Hinglish support</h3>
            <p>
              Switch to Hinglish mode to transcribe and translate mixed-language
              meetings automatically.
            </p>
          </div>
          <div className="lp-card">
            <div className="lp-card-icon">💬</div>
            <h3>Chat with one meeting</h3>
            <p>
              Ask follow-up questions and get answers grounded only in that
              meeting's transcript — never mixed with others.
            </p>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-section-head">
          <h2>How it works</h2>
          <p>Three steps from raw recording to a finished record.</p>
        </div>
        <div className="lp-grid-3">
          <div className="lp-card">
            <div className="lp-step-num">STEP 1</div>
            <h3>Add a source</h3>
            <p>
              Paste a YouTube link or upload a local audio/video file, and pick
              a language.
            </p>
          </div>
          <div className="lp-card">
            <div className="lp-step-num">STEP 2</div>
            <h3>Let it process</h3>
            <p>
              Transcription, summarization, and extraction run in the background
              — check back when it's ready.
            </p>
          </div>
          <div className="lp-card">
            <div className="lp-step-num">STEP 3</div>
            <h3>Review &amp; ask</h3>
            <p>
              Read the summary and action items, or ask the chat anything about
              what was discussed.
            </p>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-section-head">
          <h2>What you get from every meeting</h2>
        </div>
        <div className="lp-grid-6">
          <div className="lp-card">
            <h3>Clean summary</h3>
            <p>
              A concise, bullet-point recap generated from the full transcript.
            </p>
          </div>
          <div className="lp-card">
            <h3>Action items</h3>
            <p>Tasks with an owner and deadline, pulled out automatically.</p>
          </div>
          <div className="lp-card">
            <h3>Key decisions</h3>
            <p>The calls that were actually made, listed on their own.</p>
          </div>
          <div className="lp-card">
            <h3>Open questions</h3>
            <p>Anything left unresolved, flagged for follow-up.</p>
          </div>
          <div className="lp-card">
            <h3>Full transcript</h3>
            <p>The complete text, timestamped and searchable.</p>
          </div>
          <div className="lp-card">
            <h3>Private by account</h3>
            <p>
              Every meeting is tied to your login — nobody else can see or query
              it.
            </p>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-section-head">
          <h2>Who it's for</h2>
        </div>
        <div className="lp-grid-3">
          <div className="lp-use-case-card">
            <div className="lp-use-case-emoji">🎓</div>
            <h3>Students</h3>
            <p>
              Turn lecture recordings into searchable notes and a chat you can
              quiz yourself with.
            </p>
          </div>
          <div className="lp-use-case-card">
            <div className="lp-use-case-emoji">🧑‍💼</div>
            <h3>Teams</h3>
            <p>
              Never lose track of who owns what after a call — action items are
              extracted automatically.
            </p>
          </div>
          <div className="lp-use-case-card">
            <div className="lp-use-case-emoji">🎬</div>
            <h3>Researchers &amp; creators</h3>
            <p>
              Get a transcript and summary of long-form video content in
              minutes, not hours.
            </p>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-section-head">
          <h2>Frequently asked questions</h2>
        </div>
        <details className="lp-faq-item">
          <summary>Does it work with non-English meetings?</summary>
          <p>
            Yes — switch to Hinglish mode and mixed Hindi/English audio is
            transcribed and translated automatically.
          </p>
        </details>
        <details className="lp-faq-item">
          <summary>Can I chat about more than one meeting at once?</summary>
          <p>
            Not yet — each chat is scoped to a single meeting by design, so
            answers never mix content from different sessions.
          </p>
        </details>
        <details className="lp-faq-item">
          <summary>How long does processing take?</summary>
          <p>
            Typically a few minutes for a short meeting — longer recordings take
            proportionally more time to transcribe and analyze.
          </p>
        </details>
        <details className="lp-faq-item">
          <summary>Is my data private?</summary>
          <p>
            Yes — every meeting is tied to your account. Only you can view, chat
            with, or delete your own meetings.
          </p>
        </details>
        <details className="lp-faq-item">
          <summary>Can I download my meeting notes?</summary>
          <p>
            Yes — once processing is complete, you can download a formatted PDF
            with the summary, action items, decisions, and full transcript.
          </p>
        </details>
        <details className="lp-faq-item">
          <summary>Can I delete a meeting?</summary>
          <p>
            Yes — you can permanently delete any meeting and its data from your
            dashboard at any time.
          </p>
        </details>
        <details className="lp-faq-item">
          <summary>Is it free to use?</summary>
          <p>Yes — creating an account and analyzing meetings is free.</p>
        </details>
      </section>

      <div className="lp-final-cta">
        <h2>Stop taking meeting notes by hand</h2>
        <p>Create a free account and analyze your first meeting.</p>
        <button
          className="lp-generate-btn"
          onClick={() => openAuthModal("register")}
        >
          Get started
        </button>
      </div>

      {showAuthModal && (
        <AuthModal
          initialMode={authMode}
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => {
            setShowAuthModal(false);
            if (url.trim() || file) {
              submitMeeting();
            } else {
              navigate("/dashboard");
            }
          }}
        />
      )}
    </div>
  );
}