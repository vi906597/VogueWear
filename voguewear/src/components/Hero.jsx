
import React from "react";
import "./Hero.css";

function Hero() {
  return (
    <section className="hero">

      {/* Left Content */}
      <div className="hero-content">

        <span className="hero-badge">
          New Collection
        </span>

        <h1>
          Step Up Your
          <span className="style-text">Style</span>
        </h1>

        <p className="hero-description">
          Trendy. Comfortable. Always You.
        </p>

        <a href="#categories" className="hero-button">
          Shop Now <span>→</span>
        </a>

        <div className="hero-dots">
          <span className="dot active-dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </div>

      </div>

      {/* Right Image */}
      <div className="hero-image">

        <img
          src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1200"
          alt="VogueWear fashion collection"
        />

        {/* Features */}
        <div className="hero-features">

          <div className="feature">
            <div className="feature-icon">♛</div>
            <div>
              <h3>Premium Quality</h3>
              <p>Feel the Difference</p>
            </div>
          </div>

          <div className="feature">
            <div className="feature-icon">◇</div>
            <div>
              <h3>Best Prices</h3>
              <p>Shop More, Save More</p>
            </div>
          </div>

          <div className="feature">
            <div className="feature-icon">↶</div>
            <div>
              <h3>Easy Returns</h3>
              <p>Hassle-Free Returns</p>
            </div>
          </div>

        </div>

      </div>

    </section>
  );
}

export default Hero;
