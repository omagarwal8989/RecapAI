import { createContext, useContext, useState, useEffect } from "react";
import api, { setAuthToken, getAuthToken } from "../api";

const AuthContext = createContext(null);




function extractErrorMessage(err, fallback) {
  const detail = err.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail[0].msg || fallback;
  }
  return fallback;
}




export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { email }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [authChecked, setAuthChecked] = useState(false);



  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.exp && payload.exp * 1000 > Date.now()) {
          setUser({ email: payload.sub });
        } else {
          setAuthToken(null);
        }
      } catch {
        setAuthToken(null);
      }
    }
    setAuthChecked(true);
  }, []);

  

  async function loginWithGoogle(idToken) {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post("/auth/google", { id_token: idToken });
      setAuthToken(res.data.access_token);
      // decode email out of the JWT payload for display purposes
      const payload = JSON.parse(atob(res.data.access_token.split(".")[1]));
      setUser({ email: payload.sub });
    } catch (err) {
        console.error("loginWithGoogle failed:", err.response?.status, err.response?.data || err.message);
        setError("Google sign-in failed");
        throw err;
      } finally {
      setLoading(false);
    }
  }




  async function register(email, password) {
    setLoading(true);
    setError(null);
    try {
      await api.post("/auth/register", { email, password });
      // No auto-login here — the account isn't verified yet.
      // AuthModal switches to the code-entry step after this resolves.
    }
    // catch (err) {
    //   setError(err.response?.data?.detail || "Registration failed");
    //   throw err;
    // }
    catch (err) {
      setError(extractErrorMessage(err, "Registration failed"));
      throw err;
    }
    finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    setLoading(true);
    setError(null);
    try {
      // FastAPI's OAuth2PasswordRequestForm expects form-urlencoded data,
      // not JSON — this is why we build a URLSearchParams body here.
      const form = new URLSearchParams();
      form.append("username", email);
      form.append("password", password);

      const res = await api.post("/auth/login", form, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      setAuthToken(res.data.access_token);
      setUser({ email });
    }
    // catch (err) {
    //   setError(err.response?.data?.detail || "Login failed");
    //   throw err;
    // }
    catch (err) {
      setError(extractErrorMessage(err, "Login failed"));
      throw err;
    }
    finally {
      setLoading(false);
    }
  }

  function logout() {
    setAuthToken(null);
    setUser(null);
  }


  function clearError() {
    setError(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        loginWithGoogle,
        authChecked,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}