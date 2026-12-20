
import React, { useState } from "react";
import "./Login.css";

function Login() {
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (
      activeTab === "register" &&
      form.password !== form.confirmPassword
    ) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const endpoint =
        activeTab === "login"
          ? "/customers/login"
          : "/customers/register";

      const requestData =
        activeTab === "login"
          ? {
              email: form.email,
              password: form.password,
            }
          : {
              name: form.name,
              email: form.email,
              phone: form.phone,
              password: form.password,
            };

      const response = await fetch(
        `http://localhost:5000${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestData),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Something went wrong."
        );
      }

      if (activeTab === "register") {
        setMessage(
          "Account created successfully! Please login."
        );

        setActiveTab("login");

        setForm({
          name: "",
          email: form.email,
          phone: "",
          password: "",
          confirmPassword: "",
        });
      } else {
        // Login token and customer details save करना
        localStorage.setItem(
          "voguewear_customer_token",
          data.token
        );

        localStorage.setItem(
          "voguewear_customer",
          JSON.stringify(data.customer)
        );

        setMessage("Login successful!");

        // Home page पर भेजना
        window.location.href = "/";
      }

    } catch (error) {
      console.error("Authentication Error:", error);
      setMessage(error.message || "Unable to connect to server.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-page">
      <div className="login-container">

        <div className="login-brand">
          <h1>Vogue<span>Wear</span></h1>
          <p>WEAR YOUR STYLE</p>

          <div className="login-brand-content">
            <span className="brand-star">✦</span>
            <h2>Style begins with you.</h2>
            <p>
              Discover your style. Explore the latest fashion.
              Make every outfit count.
            </p>
            <div className="brand-line"></div>
            <small>YOUR STYLE. YOUR STORY.</small>
          </div>
        </div>

        <div className="login-form-area">

          <div className="login-welcome">
            <span>WELCOME TO ZYPEUS</span>
            <h2>
              {activeTab === "login"
                ? "Welcome Back!"
                : "Create Your Account"}
            </h2>
            <p>
              {activeTab === "login"
                ? "Login to continue your shopping journey."
                : "Join Zypeus and discover your style."}
            </p>
          </div>

          <div className="login-tabs">
            <button
              type="button"
              className={activeTab === "login" ? "active" : ""}
              onClick={() => {
                setActiveTab("login");
                setMessage("");
              }}
            >
              Login
            </button>

            <button
              type="button"
              className={activeTab === "register" ? "active" : ""}
              onClick={() => {
                setActiveTab("register");
                setMessage("");
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            {activeTab === "register" && (
              <>
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <label>Mobile Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter 10 digit mobile number"
                  pattern="[6-9][0-9]{9}"
                  maxLength="10"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                minLength="8"
                value={form.password}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {activeTab === "register" && (
              <>
                <label>Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  minLength="8"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            {activeTab === "login" && (
              <div className="login-options">
                <label className="remember-option">
                  <input type="checkbox" />
                  Remember Me
                </label>

                <button
                  type="button"
                  className="forgot-password"
                  onClick={() =>
                    setMessage(
                      "Password reset is not available yet."
                    )
                  }
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {message && (
              <p className="login-message" role="status">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading
                ? "PLEASE WAIT..."
                : activeTab === "login"
                ? "LOGIN TO YOUR ACCOUNT"
                : "CREATE ACCOUNT"}

              <span>→</span>
            </button>

          </form>

          <div className="login-bottom">
            <span>✦</span>
            <p>
              Fashion is what you buy. Style is what you do with it.
            </p>
          </div>

          <a href="/" className="login-home">
            ← Back to Home
          </a>

        </div>
      </div>
    </section>
  );
}

export default Login;
