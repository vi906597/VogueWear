
import React from "react";
import "./OrderSuccess.css";

function OrderSuccess() {
  let order = null;

  try {
    order = JSON.parse(
      localStorage.getItem("voguewear_last_order")
    );
  } catch (error) {
    console.error("Order data error:", error);
  }

  const copyOrderId = async () => {
    if (!order?.orderId) return;

    try {
      await navigator.clipboard.writeText(order.orderId);
      alert("Order ID copied!");
    } catch {
      alert("Could not copy Order ID.");
    }
  };

  if (!order) {
    return (
      <div className="order-success-page">
        <div className="success-empty">
          <h2>No Order Found</h2>
          <a href="/">Continue Shopping</a>
        </div>
      </div>
    );
  }

  const items = order.items || [];

  return (
    <section className="order-success-page">

      {/* SUCCESS HERO */}
      <div className="success-hero">

        

        <div className="success-main">

          <div className="success-check">
            ✓
          </div>

          <h1>
            Order <span>Successfully!</span>
          </h1>

          <h2>
            Thank you for shopping with
            <span> Zypeus</span> ♡
          </h2>

          <p>Your order has been placed successfully.</p>

          <button
            className="success-order-id"
            onClick={copyOrderId}
            type="button"
          >
            Order ID: {order.orderId || "N/A"}
            <span>▢</span>
          </button>

        </div>
      </div>

      {/* ORDER INFORMATION */}
      <div className="success-information">

        <div className="success-order-card">

          <div className="success-card-heading">
            <h2>▤ &nbsp; Order Details</h2>
            <span>{items.length} Products</span>
          </div>

          <div className="success-product-list">
            {items.map((item, index) => (
              <div className="success-product" key={item.id || index}>

                <div className="success-product-image">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <span>VW</span>
                  )}
                </div>

                <div className="success-product-info">
                  <h3>{item.name}</h3>
                  <p>Quantity: {item.quantity}</p>
                </div>

                <strong>
                  ₹{(
                    Number(item.price || 0) *
                    Number(item.quantity || 1)
                  ).toLocaleString("en-IN")}
                </strong>

              </div>
            ))}
          </div>

          <div className="success-total">
            <strong>Total Amount</strong>
            <strong>
              ₹{Number(order.amount || 0).toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="success-extra-details">
            <div>
              <span>Payment Method</span>
              <strong>{order.paymentMethod || "N/A"}</strong>
            </div>

            <div>
              <span>Order Status</span>
              <strong>{order.status || "Order received"}</strong>
            </div>

            <div>
              <span>Order Date</span>
              <strong>{order.date || "N/A"}</strong>
            </div>
          </div>

        </div>

        {/* CONFIRMATION CARD */}
        <div className="success-confirmation">

          <div className="delivery-icon">🚚</div>

          <h2>Your Order is Confirmed!</h2>

          <p>
            Thank you for choosing Zypeus.
            We will notify you once your order is shipped.
          </p>

          <button
            type="button"
            onClick={() =>
              alert("Tracking will be available once your order is shipped.")
            }
          >
            Track Your Order →
          </button>

          <a href="/" className="success-shopping-btn">
            Continue Shopping
          </a>

        </div>

      </div>

      {/* BENEFITS */}
      <div className="success-benefits">

        <div className="success-benefit">
          <span>♢</span>
          <div>
            <strong>Secure Payments</strong>
            <small>100% Secure & Encrypted</small>
          </div>
        </div>

        <div className="success-benefit">
          <span>♧</span>
          <div>
            <strong>Fast Delivery</strong>
            <small>Get Your Order Quickly</small>
          </div>
        </div>

        <div className="success-benefit">
          <span>⟳</span>
          <div>
            <strong>Easy Returns</strong>
            <small>Hassle-Free Returns</small>
          </div>
        </div>

        <div className="success-benefit">
          <span>☏</span>
          <div>
            <strong>24/7 Support</strong>
            <small>We're Here to Help</small>
          </div>
        </div>

      </div>

    </section>
  );
}

export default OrderSuccess;
