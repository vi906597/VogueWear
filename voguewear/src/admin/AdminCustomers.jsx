
import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import "./AdminCustomers.css";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const token = localStorage.getItem(
          "voguewear_admin_token"
        );

        const response = await fetch(
          "http://localhost:5000/customers",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch customers"
          );
        }

        setCustomers(data.customers || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  return (
    <AdminLayout>
      <div className="admin-customers-page">
        <h1>Customers Management</h1>

        <p>View your VogueWear customers and their order history.</p>

        {error && (
          <div className="customers-error">{error}</div>
        )}

        <div className="customers-container">
          <h2>All Customers ({customers.length})</h2>

          {loading ? (
            <p>Loading customers...</p>
          ) : customers.length === 0 ? (
            <p className="customers-empty">
              No customers found yet.
            </p>
          ) : (
            <div className="customers-table-wrapper">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Total Orders</th>
                    <th>Total Spent</th>
                    <th>Last Order</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer._id}>
                      <td>{customer.name || "N/A"}</td>
                      <td>{customer.email || "N/A"}</td>
                      <td>{customer.phone || "N/A"}</td>
                      <td>{customer.totalOrders}</td>
                      <td>
                        ₹
                        {customer.totalSpent?.toLocaleString("en-IN")}
                      </td>
                      <td>
                        {customer.lastOrder
                          ? new Date(
                              customer.lastOrder
                            ).toLocaleDateString("en-IN")
                          : "N/A"}
                      </td>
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

export default AdminCustomers;
