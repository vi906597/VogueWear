
import React from "react";
import "./AdminLayout.css";

function AdminLayout({ children }) {
  const admin = JSON.parse(
    localStorage.getItem("voguewear_admin") || "{}"
  );

  const handleLogout = () => {
    localStorage.removeItem("voguewear_admin_token");
    localStorage.removeItem("voguewear_admin");

    window.location.href = "/admin";
  };

  const currentPath = window.location.pathname;

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: "📊",
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: "📦",
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: "🛒",
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: "👥",
    },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          VOGUE<span>WEAR</span>
          <small>ADMIN PANEL</small>
        </div>

        <nav className="admin-nav">
          {menuItems.map((item) => (
            <a
              key={item.path}
              href={item.path}
              className={
                currentPath === item.path
                  ? "admin-nav-link active"
                  : "admin-nav-link"
              }
            >
              <span>{item.icon}</span>
              {item.name}
            </a>
          ))}
        </nav>

        <button
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          🚪 Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h2>VogueWear Admin</h2>

          <div className="admin-profile">
            <span>👤</span>
            <div>
              <strong>{admin.name || "Admin"}</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        <section className="admin-content">
          {children}
        </section>
      </main>
    </div>
  );
}

export default AdminLayout;
