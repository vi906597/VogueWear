
import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem(
          "voguewear_admin_token"
        );

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [productRes, orderRes, customerRes] =
          await Promise.all([
            fetch("http://localhost:5000/products"),
            fetch("http://localhost:5000/orders", { headers }),
            fetch("http://localhost:5000/customers", { headers }),
          ]);

        const productData = await productRes.json();
        const orderData = await orderRes.json();
        const customerData = await customerRes.json();

        if (!productRes.ok || !orderRes.ok || !customerRes.ok) {
          throw new Error("Unable to load dashboard data");
        }

        setProducts(productData.products || []);
        setOrders(orderData.orders || []);
        setCustomers(customerData.customers || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalRevenue = orders.reduce((total, order) => {
    return total + (
      order.paymentStatus === "Paid" ? order.totalAmount : 0
    );
  }, 0);

  const stats = [
    {
      title: "Total Products",
      value: products.length,
      icon: "📦",
    },
    {
      title: "Total Orders",
      value: orders.length,
      icon: "🛒",
    },
    {
      title: "Total Customers",
      value: customers.length,
      icon: "👥",
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      icon: "💰",
    },
  ];

  if (loading) {
    return (
      <AdminLayout>
        <h2>Loading Dashboard...</h2>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="dashboard-page">
        <div className="dashboard-heading">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to your VogueWear store dashboard.</p>
          </div>
        </div>

        {error && (
          <p className="dashboard-error">{error}</p>
        )}

        <div className="dashboard-stats">
          {stats.map((item) => (
            <div className="dashboard-card" key={item.title}>
              <div>
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>

              <span>{item.icon}</span>
            </div>
          ))}
        </div>

        <div className="dashboard-recent">
          <h2>Recent Orders</h2>

          {orders.length === 0 ? (
            <p className="dashboard-empty">
              No orders available yet.
            </p>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order._id}>
                      <td>{order.orderId}</td>
                      <td>{order.customer?.name}</td>
                      <td>
                        ₹{order.totalAmount?.toLocaleString("en-IN")}
                      </td>
                      <td>{order.paymentStatus}</td>
                      <td>{order.orderStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;
