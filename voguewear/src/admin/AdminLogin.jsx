

import React, { useState } from "react";
import "./AdminLogin.css";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("voguewear_admin_token", data.token);
      localStorage.setItem(
        "voguewear_admin",
        JSON.stringify(data.admin)
      );

      window.location.href = "/admin/dashboard";
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h1>
          VOGUE<span>WEAR</span>
        </h1>

        <p className="admin-subtitle">ADMIN PANEL</p>

        <h2>Welcome Back!</h2>
        <p className="admin-description">
          Login to manage your store
        </p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="admin-error">{error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "LOGIN TO DASHBOARD"}
          </button>
        </form>

        <p className="admin-footer">
          © 2026 VogueWear. All Rights Reserved.
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;
