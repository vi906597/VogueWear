
import React, { useEffect, useState } from "react";
import "./Profile.css";

function Profile() {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("voguewear_customer_token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          "http://localhost:5000/customers/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Profile load failed");
        }

        const profile = data.customer || data;
        setCustomer(profile);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return <div className="profile-loading">Loading Profile...</div>;
  }

  if (error) {
    return <div className="profile-error">{error}</div>;
  }

  if (!customer) {
    return null;
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        <div className="profile-heading">
          <h1>My Profile</h1>
          <p>Manage your personal information</p>
        </div>

        <div className="profile-card">

          <div className="profile-card-header">
            <div className="profile-large-avatar">
              {customer.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div>
              <h2>{customer.name || "Customer"}</h2>
              <p>{customer.email}</p>
            </div>
          </div>

          <div className="profile-details">
            <h3>Personal Information</h3>

            <div className="profile-detail-item">
              <span>Full Name</span>
              <strong>{customer.name || "Not available"}</strong>
            </div>

            <div className="profile-detail-item">
              <span>Email Address</span>
              <strong>{customer.email || "Not available"}</strong>
            </div>

            <div className="profile-detail-item">
              <span>Phone Number</span>
              <strong>{customer.phone || "Not added"}</strong>
            </div>
          </div>

          <button
            className="profile-edit-button"
            onClick={() => alert("Edit Profile coming soon")}
          >
            Edit Profile
          </button>

        </div>
      </div>
    </div>
  );
}

export default Profile;
