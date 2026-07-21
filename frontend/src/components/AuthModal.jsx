// import { useState } from "react";
// import { useAuth } from "../context/AuthContext";
// import "./AuthModal.css";
// import { GoogleLogin } from "@react-oauth/google";

// export default function AuthModal({ onClose, onSuccess, initialMode = "login" }) {
//   const [mode, setMode] = useState(initialMode);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const { login, register, loading, error, loginWithGoogle } = useAuth();

//   const [registeredMessage, setRegisteredMessage] = useState(null);

//   async function handleSubmit(e) {
//     e.preventDefault();
//     try {
//       if (mode === "login") {
//         await login(email, password);
//         onSuccess();
//       } else {
//         await register(email, password);
//         setMode("login");
//         setRegisteredMessage(
//           "Account created! Check your email for a verification link before logging in.",
//         );
//       }
//     } catch {
//       // error already captured in context
//     }
//   }

//   return (
//     <div className="auth-modal-backdrop" onClick={onClose}>
//       <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
//         <button
//           className="auth-modal-close"
//           onClick={onClose}
//           aria-label="Close"
//         >
//           ×
//         </button>
//         <div className="auth-modal-brand">● AI Video Assistant</div>
//         <h3>{mode === "login" ? "Log in to continue" : "Create an account"}</h3>
//         <p className="auth-modal-sub">
//           {mode === "login"
//             ? "Log in to analyze this meeting."
//             : "Sign up — it's free — to analyze this meeting."}
//         </p>

//         <GoogleLogin
//           onSuccess={async (credentialResponse) => {
//             try {
//               await loginWithGoogle(credentialResponse.credential);
//               onSuccess();
//             } catch (err) {
//               console.error(
//                 "Google login error:",
//                 err.response?.data || err.message || err,
//               );
//             }
//           }}
//           onError={(err) => console.error("Google button error:", err)}
//         />
//         <div className="auth-modal-divider">
//           <span>or</span>
//         </div>

//         <form onSubmit={handleSubmit}>
//           <input
//             className="auth-modal-input"
//             type="email"
//             placeholder="Email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//           />
//           <input
//             className="auth-modal-input"
//             type="password"
//             placeholder="Password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />
//           <button
//             className="auth-modal-submit"
//             type="submit"
//             disabled={loading}
//           >
//             {loading
//               ? "Please wait..."
//               : mode === "login"
//                 ? "Log in"
//                 : "Sign up"}
//           </button>
//         </form>
//         {error && <p className="auth-modal-error">{error}</p>}

//         {registeredMessage && (
//           <p className="auth-modal-success">{registeredMessage}</p>
//         )}

//         <p className="auth-modal-switch">
//           {mode === "login" ? (
//             <>
//               Don't have an account?{" "}
//               <button type="button" onClick={() => setMode("register")}>
//                 Sign up
//               </button>
//             </>
//           ) : (
//             <>
//               Already have an account?{" "}
//               <button type="button" onClick={() => setMode("login")}>
//                 Log in
//               </button>
//             </>
//           )}
//         </p>
//       </div>
//     </div>
//   );
// }







import { useState, useEffect } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import "./AuthModal.css";


export default function AuthModal({
  onClose,
  onSuccess,
  initialMode = "login",
}) {
  const [mode, setMode] = useState(initialMode); // login | register | verify
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState(null);
  const [localLoading, setLocalLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState(null);
  const { login, register, loading, error, loginWithGoogle, clearError } = useAuth();

  const [resendCooldown, setResendCooldown] = useState(0);

  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);


  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError(null);
    try {
      if (mode === "login") {
        await login(email, password);
        onSuccess();
      } else if (mode === "register") {
        await register(email, password);
        setMode("verify");
      }
    } catch {
      // login/register errors already captured via context's `error`
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setLocalError(null);
    setLocalLoading(true);
    try {
      await api.post("/auth/verify-code", { email, code });
      // auto-login right after verifying, using the password they just set
      await login(email, password);
      onSuccess();
    }
    catch (err) {
      // setLocalError(err.response?.data?.detail || "Verification failed");
      const detail = err.response?.data?.detail;
      setLocalError(
        typeof detail === "string"
          ? detail
          : (Array.isArray(detail) ? detail[0]?.msg : null) ||
              "Verification failed",
      );
    }
    finally {
      setLocalLoading(false);
    }
  }

  async function handleResend() {
    setResendMessage(null);
    setLocalError(null);
    try {
      await api.post("/auth/resend-code", { email });
      setResendMessage("A new code has been sent.");
      setResendCooldown(60);
    } catch (err) {
      const detail = err.response?.data?.detail;
      const match =
        typeof detail === "string" ? detail.match(/wait (\d+)s/) : null;

      if (match) {
        // Rate-limited — just sync the cooldown timer, no separate static
        // error text (the countdown on the button already communicates this).
        setResendCooldown(parseInt(match[1], 10));
      } else {
        setLocalError(
          typeof detail === "string"
            ? detail
            : (Array.isArray(detail) ? detail[0]?.msg : null) ||
                "Could not resend code",
        );
      }
    }
  }



  async function handleForgotPassword(e) {
    e.preventDefault();
    setLocalError(null);
    setLocalLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setMode("reset");
      setResendCooldown(60);
    } catch (err) {
      const detail = err.response?.data?.detail;
      const match =
        typeof detail === "string" ? detail.match(/wait (\d+)s/) : null;

      if (match) {
        setResendCooldown(parseInt(match[1], 10));
      } else {
        setLocalError(
          typeof detail === "string"
            ? detail
            : (Array.isArray(detail) ? detail[0]?.msg : null) ||
                "Something went wrong",
        );
      }
    } finally {
      setLocalLoading(false);
    }
  }

  async function handleResendReset() {
    setLocalError(null);
    try {
      await api.post("/auth/forgot-password", { email });
      setResendMessage("A new code has been sent.");
      setResendCooldown(60);
    } catch (err) {
      const detail = err.response?.data?.detail;
      const match =
        typeof detail === "string" ? detail.match(/wait (\d+)s/) : null;
      if (match) {
        setResendCooldown(parseInt(match[1], 10));
      } else {
        setLocalError(
          typeof detail === "string"
            ? detail
            : (Array.isArray(detail) ? detail[0]?.msg : null) ||
                "Could not resend code",
        );
      }
    }
  }



  async function handleResetPassword(e) {
    e.preventDefault();
    setLocalError(null);
    setLocalLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email,
        code: resetCode,
        new_password: newPassword,
      });

      goToMode("login");
      setPassword("");
      setResendMessage("Password reset — log in with your new password.");

    } catch (err) {
      const detail = err.response?.data?.detail;
      setLocalError(
        typeof detail === "string"
          ? detail
          : (Array.isArray(detail) ? detail[0]?.msg : null) || "Reset failed",
      );
    } finally {
      setLocalLoading(false);
    }
  }


  function goToMode(newMode) {
    clearError();
    setLocalError(null);
    setResendMessage(null);
    setMode(newMode);
  }



  // return (
  //   <div
  //     className="auth-modal-backdrop"
  //     onClick={() => {
  //       clearError();
  //       onClose();
  //     }}
  //   >
  //     <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
  //       <button
  //         className="auth-modal-close"
  //         onClick={() => {
  //           clearError();
  //           onClose();
  //         }}
  //         aria-label="Close"
  //       >
  //         ×
  //       </button>
  //       <div className="auth-modal-brand">● AI Video Assistant</div>

  //       {mode === "login" || mode === "register" ? (
  //         <>
  //           <h3>
  //             {mode === "login" ? "Log in to continue" : "Create an account"}
  //           </h3>
  //           <p className="auth-modal-sub">
  //             {mode === "login"
  //               ? "Log in to analyze this meeting."
  //               : "Sign up — it's free — to analyze this meeting."}
  //           </p>

  //           <GoogleLogin
  //             onSuccess={async (credentialResponse) => {
  //               try {
  //                 await loginWithGoogle(credentialResponse.credential);
  //                 onSuccess();
  //               } catch (err) {
  //                 console.error(
  //                   "Google login error:",
  //                   err.response?.data || err.message || err,
  //                 );
  //               }
  //             }}
  //             onError={(err) => console.error("Google button error:", err)}
  //           />
  //           <div className="auth-modal-divider">
  //             <span>or</span>
  //           </div>

  //           <form onSubmit={handleSubmit}>
  //             <input
  //               className="auth-modal-input"
  //               type="email"
  //               placeholder="Email"
  //               value={email}
  //               onChange={(e) => setEmail(e.target.value)}
  //               required
  //             />
  //             <input
  //               className="auth-modal-input"
  //               type="password"
  //               placeholder="Password"
  //               value={password}
  //               onChange={(e) => setPassword(e.target.value)}
  //               required
  //             />
  //             <button
  //               className="auth-modal-submit"
  //               type="submit"
  //               disabled={loading}
  //             >
  //               {loading
  //                 ? "Please wait..."
  //                 : mode === "login"
  //                   ? "Log in"
  //                   : "Sign up"}
  //             </button>
  //           </form>
  //           {error && <p className="auth-modal-error">{error}</p>}
  //           {resendMessage && (
  //             <p className="auth-modal-success">{resendMessage}</p>
  //           )}
  //           {mode === "login" && (
  //             <p className="auth-modal-switch">
  //               <button
  //                 type="button"
  //                 onClick={() => {
  //                   clearError();
  //                   setLocalError(null);
  //                   setMode("forgot");
  //                 }}
  //               >
  //                 Forgot password?
  //               </button>
  //             </p>
  //           )}
  //           <p className="auth-modal-switch">
  //             {mode === "login" ? (
  //               <>
  //                 Don't have an account?{" "}
  //                 <button
  //                   type="button"
  //                   onClick={() => {
  //                     clearError();
  //                     setMode("register");
  //                   }}
  //                 >
  //                   Sign up
  //                 </button>
  //               </>
  //             ) : (
  //               <>
  //                 Already have an account?{" "}
  //                 <button
  //                   type="button"
  //                   onClick={() => {
  //                     clearError();
  //                     setMode("login");
  //                   }}
  //                 >
  //                   Log in
  //                 </button>
  //               </>
  //             )}
  //           </p>
  //         </>
  //       ) : mode === "verify" ? (
  //         <>
  //           <h3>Check your email</h3>
  //           <p className="auth-modal-sub">
  //             We sent a 6-digit code to <strong>{email}</strong>. Enter it below
  //             to verify your account.
  //           </p>
  //           <form onSubmit={handleVerify}>
  //             <input
  //               className="auth-modal-input"
  //               type="text"
  //               placeholder="6-digit code"
  //               value={code}
  //               onChange={(e) => setCode(e.target.value)}
  //               maxLength={6}
  //               required
  //               style={{ textAlign: "center", fontSize: 20, letterSpacing: 6 }}
  //             />
  //             <button
  //               className="auth-modal-submit"
  //               type="submit"
  //               disabled={localLoading}
  //             >
  //               {localLoading ? "Verifying..." : "Verify"}
  //             </button>
  //           </form>
  //           {localError && <p className="auth-modal-error">{localError}</p>}
  //           {resendMessage && (
  //             <p className="auth-modal-success">{resendMessage}</p>
  //           )}
  //           <p className="auth-modal-switch">
  //             Didn't get it?{" "}
  //             <button
  //               type="button"
  //               onClick={handleResend}
  //               disabled={resendCooldown > 0}
  //             >
  //               {resendCooldown > 0
  //                 ? `Resend code (${resendCooldown}s)`
  //                 : "Resend code"}
  //             </button>
  //           </p>
  //         </>
  //       ) : mode === "forgot" ? (
  //         <>
  //           <h3>Reset your password</h3>
  //           <p className="auth-modal-sub">
  //             Enter your email and we'll send you a reset code.
  //           </p>
  //           <form onSubmit={handleForgotPassword}>
  //             <input
  //               className="auth-modal-input"
  //               type="email"
  //               placeholder="Email"
  //               value={email}
  //               onChange={(e) => setEmail(e.target.value)}
  //               required
  //             />
  //             <button
  //               className="auth-modal-submit"
  //               type="submit"
  //               disabled={localLoading}
  //             >
  //               {localLoading ? "Sending..." : "Send reset code"}
  //             </button>
  //           </form>
  //           {localError && <p className="auth-modal-error">{localError}</p>}
  //           <p className="auth-modal-switch">
  //             <button
  //               type="button"
  //               onClick={() => {
  //                 setLocalError(null);
  //                 setMode("login");
  //               }}
  //             >
  //               Back to login
  //             </button>
  //           </p>
  //         </>
  //       ) : (
  //         <>
  //           <h3>Enter reset code</h3>
  //           <p className="auth-modal-sub">
  //             Enter the code sent to <strong>{email}</strong> and choose a new
  //             password.
  //           </p>
  //           <form onSubmit={handleResetPassword}>
  //             <input
  //               className="auth-modal-input"
  //               type="text"
  //               placeholder="6-digit code"
  //               value={resetCode}
  //               onChange={(e) => setResetCode(e.target.value)}
  //               maxLength={6}
  //               required
  //               style={{ textAlign: "center", fontSize: 20, letterSpacing: 6 }}
  //             />
  //             <input
  //               className="auth-modal-input"
  //               type="password"
  //               placeholder="New password"
  //               value={newPassword}
  //               onChange={(e) => setNewPassword(e.target.value)}
  //               required
  //             />
  //             <button
  //               className="auth-modal-submit"
  //               type="submit"
  //               disabled={localLoading}
  //             >
  //               {localLoading ? "Resetting..." : "Reset password"}
  //             </button>
  //           </form>
  //           {localError && <p className="auth-modal-error">{localError}</p>}
  //           <p className="auth-modal-switch">
  //             <button
  //               type="button"
  //               onClick={() => {
  //                 setLocalError(null);
  //                 setMode("login");
  //               }}
  //             >
  //               Back to login
  //             </button>
  //           </p>
  //         </>
  //       )}
  //     </div>
  //   </div>
  // );


  return (
    <div
      className="auth-modal-backdrop"
      onClick={() => {
        clearError();
        onClose();
      }}
    >
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button
          className="auth-modal-close"
          onClick={() => {
            clearError();
            onClose();
          }}
          aria-label="Close"
        >
          ×
        </button>
        <div className="auth-modal-brand">● RecapAI</div>

        {mode === "login" || mode === "register" ? (
          <>
            <h3>
              {mode === "login" ? "Log in to continue" : "Create an account"}
            </h3>
            <p className="auth-modal-sub">
              {mode === "login"
                ? "Log in to analyze this meeting."
                : "Sign up — it's free — to analyze this meeting."}
            </p>

            <GoogleLogin
              onSuccess={async (credentialResponse) => {
                try {
                  await loginWithGoogle(credentialResponse.credential);
                  onSuccess();
                } catch (err) {
                  console.error(
                    "Google login error:",
                    err.response?.data || err.message || err,
                  );
                }
              }}
              onError={(err) => console.error("Google button error:", err)}
            />
            <div className="auth-modal-divider">
              <span>or</span>
            </div>

            <form onSubmit={handleSubmit}>
              <input
                className="auth-modal-input"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                className="auth-modal-input"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                className="auth-modal-submit"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Log in"
                    : "Sign up"}
              </button>
            </form>
            {error && <p className="auth-modal-error">{error}</p>}
            {resendMessage && (
              <p className="auth-modal-success">{resendMessage}</p>
            )}
            {mode === "login" && (
              <p className="auth-modal-switch">
                {/* <button
                  type="button"
                  onClick={() => {
                    clearError();
                    setLocalError(null);
                    setMode("forgot");
                  }}
                >
                  Forgot password?
                </button> */}
                <button type="button" onClick={() => goToMode("forgot")}>
                  Forgot password?
                </button>
              </p>
            )}
            <p className="auth-modal-switch">
              {mode === "login" ? (
                <>
                  Don't have an account?
                  <button type="button" onClick={() => goToMode("register")}>
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?
                  <button type="button" onClick={() => goToMode("login")}>
                    Log in
                  </button>
                </>
              )}
            </p>
          </>
        ) : mode === "verify" ? (
          <>
            <h3>Check your email</h3>
            <p className="auth-modal-sub">
              We sent a 6-digit code to <strong>{email}</strong>. Enter it below
              to verify your account.
            </p>
            <form onSubmit={handleVerify}>
              <input
                className="auth-modal-input"
                type="text"
                placeholder="6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={6}
                required
                style={{ textAlign: "center", fontSize: 20, letterSpacing: 6 }}
              />
              <button
                className="auth-modal-submit"
                type="submit"
                disabled={localLoading}
              >
                {localLoading ? "Verifying..." : "Verify"}
              </button>
            </form>
            {localError && <p className="auth-modal-error">{localError}</p>}
            {resendMessage && (
              <p className="auth-modal-success">{resendMessage}</p>
            )}
            <p className="auth-modal-switch">
              Didn't get it?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0}
              >
                {resendCooldown > 0
                  ? `Resend code (${resendCooldown}s)`
                  : "Resend code"}
              </button>
            </p>
          </>
        ) : mode === "forgot" ? (
          <>
            <h3>Reset your password</h3>
            <p className="auth-modal-sub">
              Enter your email and we'll send you a reset code.
            </p>
            <form onSubmit={handleForgotPassword}>
              <input
                className="auth-modal-input"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button
                className="auth-modal-submit"
                type="submit"
                disabled={localLoading || resendCooldown > 0}
              >
                {resendCooldown > 0
                  ? `Wait ${resendCooldown}s`
                  : localLoading
                    ? "Sending..."
                    : "Send reset code"}
              </button>
            </form>
            {localError && <p className="auth-modal-error">{localError}</p>}
            <p className="auth-modal-switch">
              {/* <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setMode("login");
                }}
              >
                Back to login
              </button> */}
              <button type="button" onClick={() => goToMode("login")}>
                Back to login
              </button>
            </p>
          </>
        ) : (
          <>
            <h3>Enter reset code</h3>
            <p className="auth-modal-sub">
              Enter the code sent to <strong>{email}</strong> and choose a new
              password.
            </p>
            <form onSubmit={handleResetPassword}>
              <input
                className="auth-modal-input"
                type="text"
                placeholder="6-digit code"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                maxLength={6}
                required
                style={{ textAlign: "center", fontSize: 20, letterSpacing: 6 }}
              />
              <input
                className="auth-modal-input"
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                className="auth-modal-submit"
                type="submit"
                disabled={localLoading}
              >
                {localLoading ? "Resetting..." : "Reset password"}
              </button>
            </form>
            {localError && <p className="auth-modal-error">{localError}</p>}
            {resendMessage && (
              <p className="auth-modal-success">{resendMessage}</p>
            )}
            <p className="auth-modal-switch">
              Didn't get it?{" "}
              <button
                type="button"
                onClick={handleResendReset}
                disabled={resendCooldown > 0}
              >
                {resendCooldown > 0
                  ? `Resend code (${resendCooldown}s)`
                  : "Resend code"}
              </button>
            </p>
            <p className="auth-modal-switch">
              {/* <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setMode("login");
                }}
              >
                Back to login
              </button> */}
              <button type="button" onClick={() => goToMode("login")}>
                Back to login
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}