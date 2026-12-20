
import React, { useEffect, useState } from "react";
import "./TrackOrder.css";

function TrackOrder() {
  

  const [orderId, setOrderId] = useState(
    new URLSearchParams(window.location.search).get("orderId") || ""
  );

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const statuses = [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered",
  ];

  useEffect(() => {
  const id = new URLSearchParams(window.location.search).get("orderId");

    if (id) {
      setOrderId(id);
      fetchOrder(id);
    }
  }, []);

  const fetchOrder = async (id) => {
    if (!id.trim()) {
      setError("Please enter your Order ID");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setOrder(null);

      const token = localStorage.getItem(
        "voguewear_customer_token"
      );

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(
        `http://localhost:5000/orders/track/${encodeURIComponent(id.trim())}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Order not found"
        );
      }

      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIndex = (status) => {
    return statuses.indexOf(status);
  };

  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  return (
    <div className="track-page">
      <div className="track-container">

        <div className="track-heading">
          <span>ORDER INFORMATION</span>
          <h1>Track Your Order</h1>
          <p>
            Enter your order ID to check your delivery status.
          </p>
        </div>

        <div className="track-search">
          <input
            type="text"
            placeholder="Enter Order ID"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
          />

          <button
            onClick={() => fetchOrder(orderId)}
            disabled={loading}
          >
            {loading ? "Searching..." : "Track Order"}
          </button>
        </div>

        {error && (
          <div className="track-error">
            {error}
          </div>
        )}

        {order && (
          <div className="track-result">

            <div className="track-order-header">
              <div>
                <span>ORDER ID</span>
                <h2>{order.orderId}</h2>
                <p>
                  Ordered on{" "}
                  {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>

              <span className="track-current-status">
                {order.orderStatus}
              </span>
            </div>

            {order.orderStatus === "Cancelled" ? (
              <div className="track-cancelled">
                This order has been cancelled.
              </div>
            ) : (
              <div className="track-progress">
                <h3>Order Progress</h3>

                <div className="track-steps">
                  {statuses.map((status, index) => {
                    const currentIndex = getStatusIndex(
                      order.orderStatus
                    );

                    const completed =
                      currentIndex >= index;

                    return (
                      <div
                        className={`track-step ${
                          completed ? "completed" : ""
                        }`}
                        key={status}
                      >
                        <div className="track-step-circle">
                          {completed ? "✓" : index + 1}
                        </div>

                        <span>{status}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="track-products">
              <h3>Order Items</h3>

              {order.items?.map((item, index) => (
                <div
                  className="track-product"
                  key={item._id || index}
                >
                  <img
                    src={
                      item.image ||
                      "https://placehold.co/100x120?text=Product"
                    }
                    alt={item.name}
                  />

                  <div>
                    <h4>{item.name}</h4>
                    <p>Quantity: {item.quantity}</p>
                    <strong>
                      {formatPrice(item.price)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="track-payment">
              <div>
                <span>Payment Method</span>
                <strong>{order.paymentMethod}</strong>
              </div>

              <div>
                <span>Payment Status</span>
                <strong>{order.paymentStatus}</strong>
              </div>

              <div>
                <span>Total Amount</span>
                <strong>
                  {formatPrice(order.totalAmount)}
                </strong>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default TrackOrder;
