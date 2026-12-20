
import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        {/* Brand */}
        <div className="footer-section footer-brand">
          <h2>
            Vogue<span>Wear</span>
          </h2>
          <p>Wear Your Style</p>
          <p>
            Discover your style with VogueWear.
            Quality fashion for everyone.
          </p>
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h3>Quick Links</h3>
          <a href="/">Home</a>
          <a href="/shop">Shop</a>
          <a href="/about">About Us</a>
          <a href="/contact">Contact Us</a>
        </div>

        {/* Customer Support */}
        <div className="footer-section">
          <h3>Customer Support</h3>
          <a href="/faq">FAQ</a>
          <a href="/shipping">Shipping Policy</a>
          <a href="/returns">Return Policy</a>
          <a href="/privacy">Privacy Policy</a>
        </div>

        {/* Contact */}
        <div className="footer-section">
          <h3>Contact Us</h3>

          <p>
            <strong>Email:</strong>
            <a href="mailto:support@voguewear.com">
              support@voguewear.com
            </a>
          </p>

          <p>
            <strong>Phone:</strong>
            <a href="tel:+919876543210">
              +91 98765 43210
            </a>
          </p>

          <p>
            <strong>Address:</strong>
            India
          </p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} VogueWear. All Rights Reserved.</p>
      </div>

    </footer>
  );
}

export default Footer;
