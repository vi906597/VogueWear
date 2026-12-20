
import React, { useEffect, useState } from "react";
import "./MyOrders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem(
          "voguewear_customer_token"
        );

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          "http://localhost:5000/customers/my-orders",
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
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  if (loading) {
    return (
      <div className="orders-message">
        Loading your orders...
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-message orders-error">
        {error}
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="orders-container">

        <div className="orders-heading">
          <div>
            <span className="orders-small-title">
              YOUR ACCOUNT
            </span>

            <h1>My Orders</h1>

            <p>
              View and manage all your purchases.
            </p>
          </div>

          <div className="orders-count">
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="empty-orders">
            <div className="empty-orders-icon">🛍️</div>

            <h2>No Orders Yet</h2>

            <p>
              You haven't placed any orders yet.
            </p>

            <a href="/">Start Shopping</a>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div
                className="order-card"
                key={order._id}
              >
                <div className="order-top">
                  <div>
                    <span>ORDER ID</span>
                    <h3>{order.orderId}</h3>
                    <p>
                      Placed on {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`order-status status-${(
                      order.orderStatus || "Pending"
                    ).toLowerCase()}`}
                  >
                    {order.orderStatus || "Pending"}
                  </span>
                </div>

                <div className="order-products">
                  {(order.items || []).map((item, index) => (
                    <div
                      className="order-product"
                      key={item._id || index}
                    >
                      <img
                        src={
                          item.image ||
                          "https://placehold.co/100x120?text=Product"
                        }
                        alt={item.name}
                      />

                      <div className="order-product-info">
                        <h4>{item.name}</h4>
                        <p>Quantity: {item.quantity}</p>
                        <strong>
                          {formatPrice(item.price)}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-bottom">
                  <div>
                    <span>Payment</span>
                    <strong>{order.paymentMethod}</strong>
                  </div>

                  <div>
                    <span>Payment Status</span>
                    <strong>{order.paymentStatus}</strong>
                  </div>

                  <div className="order-total">
                    <span>Total Amount</span>
                    <strong>
                      {formatPrice(order.totalAmount)}
                    </strong>
                  </div>
                </div>

                <div className="order-actions">
                  <a
                    href={`/track-order?orderId=${encodeURIComponent(
                      order.orderId
                    )}`}
                  >
                    Track Order →
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders;
