
import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import "./AdminOrders.css";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);

  const orderStatuses = [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const paymentStatuses = [
    "Pending",
    "Paid",
    "Failed",
  ];

  // FETCH ALL ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setMessage("");

      const token = localStorage.getItem(
        "voguewear_admin_token"
      );

      if (!token) {
        throw new Error("Admin login required. Please login again.");
      }

      const response = await fetch(
        "http://localhost:5000/orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to fetch orders"
        );
      }

      setOrders(data.orders || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UPDATE ORDER OR PAYMENT STATUS
  const updateStatus = async (id, updates) => {
    try {
      setUpdatingId(id);
      setMessage("");

      const token = localStorage.getItem(
        "voguewear_admin_token"
      );

      const response = await fetch(
        `http://localhost:5000/orders/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updates),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Status update failed"
        );
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === id ? data.order : order
        )
      );

      setMessage("Order updated successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUpdatingId("");
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // FORMAT PRICE
  const formatPrice = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN");
  };

  return (
    <AdminLayout>
      <div className="admin-orders-page">

        <div className="admin-orders-heading">
          <div>
            <h1>Orders Management</h1>
            <p>Manage customer orders and payments.</p>
          </div>

          <button
            className="orders-refresh-btn"
            onClick={fetchOrders}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh Orders"}
          </button>
        </div>

        {message && (
          <div className="orders-message">
            {message}
          </div>
        )}

        <div className="orders-container">

          <h2>All Orders ({orders.length})</h2>

          {loading ? (
            <p>Loading orders...</p>
          ) : orders.length === 0 ? (
            <p>No orders available yet.</p>
          ) : (
            <div className="orders-table-wrapper">

              <table className="orders-table">

                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Amount</th>
                    <th>Payment Method</th>
                    <th>Payment Status</th>
                    <th>Order Status</th>
                    <th>Details</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <React.Fragment key={order._id}>

                      <tr>
                        <td>{order.orderId}</td>

                        <td>{formatDate(order.createdAt)}</td>

                        <td>
                          {order.customer?.name || "N/A"}
                        </td>

                        <td>
                          {order.customer?.phone || "N/A"}
                        </td>

                        <td>
                          ₹{formatPrice(order.totalAmount)}
                        </td>

                        <td>{order.paymentMethod}</td>

                        {/* PAYMENT STATUS */}
                        <td>
                          <select
                            className="order-status-select"
                            value={order.paymentStatus}
                            disabled={updatingId === order._id}
                            onChange={(e) =>
                              updateStatus(order._id, {
                                paymentStatus: e.target.value,
                              })
                            }
                          >
                            {paymentStatuses.map((status) => (
                              <option
                                key={status}
                                value={status}
                              >
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* ORDER STATUS */}
                        <td>
                          <select
                            className="order-status-select"
                            value={order.orderStatus}
                            disabled={updatingId === order._id}
                            onChange={(e) =>
                              updateStatus(order._id, {
                                orderStatus: e.target.value,
                              })
                            }
                          >
                            {orderStatuses.map((status) => (
                              <option
                                key={status}
                                value={status}
                              >
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <button
                            className="order-details-btn"
                            onClick={() =>
                              setExpandedOrder(
                                expandedOrder === order._id
                                  ? null
                                  : order._id
                              )
                            }
                          >
                            {expandedOrder === order._id
                              ? "Hide"
                              : "View"}
                          </button>
                        </td>
                      </tr>

                      {/* COMPLETE ORDER DETAILS */}
                      {expandedOrder === order._id && (
                        <tr className="order-details-row">
                          <td colSpan="9">

                            <div className="order-details-content">

                              <h3>Customer Information</h3>

                              <div className="order-customer-details">

                                <p>
                                  <strong>Name:</strong>{" "}
                                  {order.customer?.name || "N/A"}
                                </p>

                                <p>
                                  <strong>Phone:</strong>{" "}
                                  {order.customer?.phone || "N/A"}
                                </p>

                                <p>
                                  <strong>Email:</strong>{" "}
                                  {order.customer?.email || "N/A"}
                                </p>

                                <p>
                                  <strong>Address:</strong>{" "}
                                  {order.customer?.address || "N/A"}
                                </p>

                                <p>
                                  <strong>City:</strong>{" "}
                                  {order.customer?.city || "N/A"}
                                </p>

                                <p>
                                  <strong>State:</strong>{" "}
                                  {order.customer?.state || "N/A"}
                                </p>

                                <p>
                                  <strong>PIN Code:</strong>{" "}
                                  {order.customer?.pincode || "N/A"}
                                </p>

                              </div>

                              <h3>Products Ordered</h3>

                              <div className="order-products-list">

                                {order.items?.map((item, index) => (
                                  <div
                                    className="order-product-item"
                                    key={index}
                                  >

                                    {item.image ? (
                                      <img
                                        src={item.image}
                                        alt={item.name}
                                      />
                                    ) : (
                                      <div className="order-no-image">
                                        VW
                                      </div>
                                    )}

                                    <div>
                                      <strong>{item.name}</strong>

                                      {/* PRODUCT SIZE */}
                                      <p>
                                        Size: <strong>{item.size || "M"}</strong>
                                      </p>

                                      <p>
                                        Quantity: {item.quantity}
                                      </p>

                                      <p>
                                        Price: ₹
                                        {formatPrice(item.price)}
                                      </p>

                                      <strong>
                                        Total: ₹
                                        {formatPrice(
                                          item.price * item.quantity
                                        )}
                                      </strong>
                                    </div>

                                  </div>
                                ))}

                              </div>

                              <div className="order-details-total">
                                <strong>Order Total</strong>

                                <strong>
                                  ₹{formatPrice(order.totalAmount)}
                                </strong>
                              </div>

                              <p>
                                <strong>Payment Method:</strong>{" "}
                                {order.paymentMethod}
                              </p>

                              <p>
                                <strong>Payment Status:</strong>{" "}
                                {order.paymentStatus}
                              </p>

                              <p>
                                <strong>Order Status:</strong>{" "}
                                {order.orderStatus}
                              </p>

                              <p>
                                <strong>Order Date:</strong>{" "}
                                {formatDate(order.createdAt)}
                              </p>

                            </div>

                          </td>
                        </tr>
                      )}

                    </React.Fragment>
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

export default AdminOrders;
