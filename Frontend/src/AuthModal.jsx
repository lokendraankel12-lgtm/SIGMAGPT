import { API_BASE_URL } from "./config";
import { useState, useContext } from "react";
import { MyContext } from "./MyContext.jsx";
import "./AuthModal.css";

function AuthModal() {
  const { authModal, setAuthModal, setUser } = useContext(MyContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (!authModal) return null;

  const isSignup = authModal === "signup";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const url = isSignup
      ? `${API_BASE_URL}/api/auth/signup`
      : `${API_BASE_URL}/api/auth/login`;

    const payload = isSignup ? { name, email, password } : { email, password };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Authentication failed");
        return;
      }

      if (data.token) {
        localStorage.setItem("sigmaToken", data.token);
      }

      setUser(data.user);
      setAuthModal(null);
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError("Server error. Please try again.");
    }
  };

  return (
    <div className="auth-overlay" onClick={() => setAuthModal(null)}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <h2>{isSignup ? "Create Account" : "Log In"}</h2>
        {error && <p className="auth-error">{error}</p>}

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">{isSignup ? "Sign Up" : "Log In"}</button>
        </form>

        <p className="auth-switch">
          {isSignup ? "Already have an account? " : "Don't have an account? "}
          <span onClick={() => { setError(""); setAuthModal(isSignup ? "login" : "signup"); }}>
            {isSignup ? "Log In" : "Sign Up"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default AuthModal;