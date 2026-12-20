
import React, { useState, useEffect, useRef } from "react";
import { useCart } from "../context/CartContext";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const { totalItems } = useCart();

  const profileRef = useRef(null);
  const mobileProfileRef = useRef(null);
  const menuRef = useRef(null);
  const menuToggleRef = useRef(null);

  const currentPath = window.location.pathname;

  const [customer, setCustomer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("voguewear_customer"));
    } catch {
      return null;
    }
  });

  // Refresh customer information
  useEffect(() => {
    const updateCustomer = () => {
      try {
        const savedCustomer = localStorage.getItem("voguewear_customer");
        setCustomer(savedCustomer ? JSON.parse(savedCustomer) : null);
      } catch {
        setCustomer(null);
      }
    };

    window.addEventListener("storage", updateCustomer);

    return () => {
      window.removeEventListener("storage", updateCustomer);
    };
  }, []);

  // Close menu and profile when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      const insideDesktopProfile =
        profileRef.current?.contains(event.target);

      const insideMobileProfile =
        mobileProfileRef.current?.contains(event.target);

      const insideMenu =
        menuRef.current?.contains(event.target);

      const insideMenuButton =
        menuToggleRef.current?.contains(event.target);

      if (!insideDesktopProfile && !insideMobileProfile) {
        setProfileOpen(false);
      }

      if (!insideMenu && !insideMenuButton) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const isActive = (path) => currentPath === path;

  const closeMenu = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("voguewear_customer_token");
    localStorage.removeItem("voguewear_customer");

    setCustomer(null);
    setProfileOpen(false);
    setMenuOpen(false);

    window.location.href = "/login";
  };

  const firstName =
    customer?.name?.trim().split(" ")[0] || "Profile";

  // Profile dropdown content
  const profileContent = (
    <>
      <div className="profile-user-info">
        <div className="profile-avatar">
          {customer?.name?.charAt(0).toUpperCase() || "U"}
        </div>

        <div className="profile-user-text">
          <strong>{customer?.name || "Customer"}</strong>
          <small>{customer?.email || ""}</small>
        </div>
      </div>

      <div className="profile-divider" />

      <a href="/profile" onClick={closeMenu}>
        <span>👤</span>
        My Profile
      </a>

      <a href="/my-orders" onClick={closeMenu}>
        <span>📦</span>
        My Orders
      </a>

      <a href="/track-order" onClick={closeMenu}>
        <span>🚚</span>
        Track Order
      </a>

      <div className="profile-divider" />

      <button
        type="button"
        className="profile-logout"
        onClick={handleLogout}
      >
        <span>↪</span>
        Logout
      </button>
    </>
  );

  return (
    <>
      {/* TOP BAR */}
      <div className="top-bar">
        <div>🚚 Free Shipping Above ₹999</div>
        <div>↻ Easy 7 Days Return</div>
        <div>🛡 Secure Payments</div>

        <div className="top-right">
          <a href="/track-order">Track Order</a>
          <a href="/help">Help</a>

          {!customer ? (
            <a
              href="/login"
              className={`login-link ${
                isActive("/login") ? "active" : ""
              }`}
            >
              Login / Register
            </a>
          ) : (
            <div className="nav-profile" ref={profileRef}>
              <button
                type="button"
                className={`profile-trigger ${
                  profileOpen ? "profile-trigger-active" : ""
                }`}
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setMenuOpen(false);
                }}
              >
                <span className="profile-avatar small-avatar">
                  {customer.name?.charAt(0).toUpperCase() || "U"}
                </span>

                <span>{firstName}</span>

                <span className="profile-arrow">
                  {profileOpen ? "⌃" : "⌄"}
                </span>
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  {profileContent}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <nav className="navbar">

        {/* LOGO */}
        <a href="/" className="logo">
          <span className="logo-icon">♧</span>

          <div>
            <h1>
              ZY<span>PEUS</span>
            </h1>
            <p>Wear Your Style</p>
          </div>
        </a>

        {/* DESKTOP LINKS */}
        <div className="nav-links">
          <a href="/" className={isActive("/") ? "active" : ""}>
            Home
          </a>

          <a href="/men" className={isActive("/men") ? "active" : ""}>
            Men
          </a>

          <a href="/women" className={isActive("/women") ? "active" : ""}>
            Women
          </a>

          <a href="/kids" className={isActive("/kids") ? "active" : ""}>
            Kids
          </a>

          <a
            href="/accessories"
            className={isActive("/accessories") ? "active" : ""}
          >
            Accessories
          </a>

          <a href="/sale" className={isActive("/sale") ? "active" : ""}>
            Sale
          </a>
        </div>

        {/* SEARCH */}
        <div className="search-box">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* NAV ICONS */}
        <div className="nav-icons">

          {/* CART */}
          <button
            className={isActive("/cart") ? "icon-active" : ""}
            aria-label={`Shopping cart, ${totalItems} items`}
            onClick={() => {
              window.location.href = "/cart";
            }}
          >
            🛒
            <span className="cart-count">{totalItems}</span>
          </button>

          {/* WISHLIST */}
          <button aria-label="Wishlist">
            ♡
          </button>

          {/* MOBILE PROFILE */}
          {customer && (
            <div className="mobile-profile" ref={mobileProfileRef}>
              <button
                type="button"
                className="mobile-profile-button"
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setMenuOpen(false);
                }}
              >
                <span className="profile-avatar small-avatar">
                  {customer.name?.charAt(0).toUpperCase() || "U"}
                </span>
              </button>

              {profileOpen && (
                <div className="mobile-profile-dropdown">
                  {profileContent}
                </div>
              )}
            </div>
          )}

          {/* HAMBURGER BUTTON */}
          <button
            ref={menuToggleRef}
            type="button"
            className="menu-toggle"
            aria-label="Toggle category menu"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen(!menuOpen);
              setProfileOpen(false);
            }}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* MOBILE CATEGORY MENU */}
        {menuOpen && (
          <div className="mobile-menu" ref={menuRef}>

            <a
              href="/"
              className={isActive("/") ? "active" : ""}
              onClick={closeMenu}
            >
              Home
            </a>

            <a
              href="/men"
              className={isActive("/men") ? "active" : ""}
              onClick={closeMenu}
            >
              Men
            </a>

            <a
              href="/women"
              className={isActive("/women") ? "active" : ""}
              onClick={closeMenu}
            >
              Women
            </a>

            <a
              href="/kids"
              className={isActive("/kids") ? "active" : ""}
              onClick={closeMenu}
            >
              Kids
            </a>

            <a
              href="/accessories"
              className={isActive("/accessories") ? "active" : ""}
              onClick={closeMenu}
            >
              Accessories
            </a>

            <a
              href="/sale"
              className={isActive("/sale") ? "active" : ""}
              onClick={closeMenu}
            >
              Sale
            </a>

          </div>
        )}

      </nav>
    </>
  );
}

export default Navbar;
