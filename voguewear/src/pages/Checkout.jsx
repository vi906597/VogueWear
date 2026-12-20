
import React, { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import "./Checkout.css";

function Checkout() {
  const { cart, totalItems, totalPrice, clearCart } = useCart();

  const sizes = ["S", "M", "L", "XL", "XXL"];

  const getItemKey = (item) =>
    item.cartKey || `${item.id || item._id}-${item.size || "M"}`;

  const [selectedSizes, setSelectedSizes] = useState(() =>
    Object.fromEntries(
      cart.map((item) => [
        getItemKey(item),
        item.size || "M",
      ])
    )
  );

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("online");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // UPDATE SELECTED SIZE
  const handleSizeChange = (key, size) => {
    setSelectedSizes((previous) => ({
      ...previous,
      [key]: size,
    }));
  };

  useEffect(() => {
    const fetchCustomer = async () => {
      const token = localStorage.getItem("voguewear_customer_token");

      if (!token) {
        setProfileLoading(false);
        return;
      }

      try {
        const response = await fetch("http://localhost:5000/customers/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setForm((prev) => ({
            ...prev,
            name: data.customer.name || "",
            phone: data.customer.phone || "",
            email: data.customer.email || "",
          }));
        } else {
          localStorage.removeItem("voguewear_customer_token");
          localStorage.removeItem("voguewear_customer");
        }
      } catch (error) {
        console.error("Customer Fetch Error:", error);
      } finally {
        setProfileLoading(false);
      }
    };

    fetchCustomer();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const completeOrder = (orderDetails) => {
    try {
      const oldOrders = JSON.parse(
        localStorage.getItem("voguewear_orders") || "[]"
      );

      const updatedOrders = [
        orderDetails,
        ...oldOrders.filter(
          (order) => order.orderId !== orderDetails.orderId
        ),
      ];

      localStorage.setItem(
        "voguewear_orders",
        JSON.stringify(updatedOrders)
      );

      localStorage.setItem(
        "voguewear_last_order",
        JSON.stringify(orderDetails)
      );

      clearCart();
      window.location.href = "/order-success";
    } catch (error) {
      console.error("Local Order Save Error:", error);
      alert("Order placed, but local order history could not be saved.");
      setLoading(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const getResponseData = async (response) => {
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      throw new Error(
        `Server returned an invalid response. HTTP ${response.status}`
      );
    }

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  };

  const saveOrderInDatabase = async (orderData) => {
    const response = await fetch("http://localhost:5000/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    });

    return await getResponseData(response);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const customer = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim().toLowerCase(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
    };

    if (
      !customer.name ||
      !customer.phone ||
      !customer.email ||
      !customer.address ||
      !customer.city ||
      !customer.state ||
      !customer.pincode
    ) {
      alert("Please fill all delivery details.");
      return;
    }

    // CREATE ORDER ITEMS WITH CHECKOUT SELECTED SIZE
    const orderItems = cart.map((item) => ({
      id: String(item.id || item._id || "").trim(),
      size: selectedSizes[getItemKey(item)] || "M",
      quantity: Number(item.quantity),
    }));

    const invalidItem = orderItems.find(
      (item) =>
        !/^[a-fA-F0-9]{24}$/.test(item.id) ||
        !sizes.includes(item.size) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
    );

    if (invalidItem) {
      alert("Invalid product information. Please check size and quantity.");
      return;
    }

    // KEEP SELECTED SIZE IN LOCAL ORDER DETAILS TOO
    const cartWithSelectedSizes = cart.map((item) => ({
      ...item,
      size: selectedSizes[getItemKey(item)] || "M",
    }));

    try {
      setLoading(true);

      // CASH ON DELIVERY
      if (paymentMethod === "cod") {
        const data = await saveOrderInDatabase({
          customer,
          items: orderItems,
          paymentMethod: "COD",
        });

        const codOrder = {
          orderId: data.order.orderId,
          ...customer,
          amount: data.order.totalAmount,
          paymentMethod: "Cash on Delivery",
          status: data.order.orderStatus || "Pending",
          items: cartWithSelectedSizes,
          date: new Date().toLocaleString(),
        };

        completeOrder(codOrder);
        return;
      }

      // CREATE RAZORPAY ORDER
      const response = await fetch("http://localhost:5000/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: orderItems,
        }),
      });

      const data = await getResponseData(response);

      const amount = Number(data.order?.amount);
      const razorpayOrderId = data.order?.id;
      const key = data.key;

      if (
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        !razorpayOrderId ||
        !key ||
        data.order.currency !== "INR"
      ) {
        throw new Error("Invalid Razorpay order details");
      }

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Razorpay Checkout could not load");
      }

      const options = {
        key,
        amount,
        currency: "INR",
        name: "VogueWear",
        description: "Fashion Store Payment",
        order_id: razorpayOrderId,

        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.phone,
        },

        theme: {
          color: "#f5b900",
        },

        handler: async function (paymentResponse) {
          try {
            const savedData = await saveOrderInDatabase({
              customer,
              items: orderItems,
              paymentMethod: "Razorpay",
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            const onlineOrder = {
              orderId: savedData.order.orderId,
              paymentId: paymentResponse.razorpay_payment_id,
              ...customer,
              amount: savedData.order.totalAmount,
              paymentMethod: "Online Payment",
              status: savedData.order.orderStatus || "Pending",
              items: cartWithSelectedSizes,
              date: new Date().toLocaleString(),
            };

            completeOrder(onlineOrder);
          } catch (error) {
            console.error("Order Save Error:", error);
            alert(error.message);
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const paymentObject = new window.Razorpay(options);

      paymentObject.on("payment.failed", function (error) {
        alert(
          "Payment failed: " +
            (error.error?.description || "Please try again.")
        );
        setLoading(false);
      });

      paymentObject.open();
    } catch (error) {
      console.error("Checkout Error:", error);
      alert(error.message);
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="checkout-empty">
        <h2>Your Cart is Empty!</h2>
        <a href="/">Continue Shopping</a>
      </div>
    );
  }

  return (
    <section className="checkout-page">
      <div className="checkout-heading">
        <div className="checkout-heading-icon">▤</div>
        <div>
          <h1>Checkout</h1>
          <p>Complete your delivery information</p>
        </div>
      </div>

      <div className="checkout-layout">
        <form
          id="checkout-form"
          className="checkout-form"
          onSubmit={handleSubmit}
        >
          <div className="checkout-section-title">
            <span className="section-number">1</span>
            <div>
              <h2>Delivery Information</h2>
              <p>Where should we deliver your order?</p>
            </div>
          </div>

          <div className="checkout-field">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-two-columns">
            <div className="checkout-field">
              <label>Mobile Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="10 digit mobile number"
                pattern="[6-9][0-9]{9}"
                maxLength="10"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="checkout-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="checkout-field">
            <label>Full Address</label>
            <textarea
              name="address"
              placeholder="House number, street, area"
              value={form.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-two-columns">
            <div className="checkout-field">
              <label>City</label>
              <input
                type="text"
                name="city"
                placeholder="Enter city"
                value={form.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="checkout-field">
              <label>State</label>
              <input
                type="text"
                name="state"
                placeholder="Enter state"
                value={form.state}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="checkout-field">
            <label>PIN Code</label>
            <input
              type="text"
              name="pincode"
              placeholder="6 digit PIN code"
              pattern="[0-9]{6}"
              maxLength="6"
              value={form.pincode}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-form-divider"></div>

          <div className="checkout-section-title">
            <span className="section-number">2</span>
            <div>
              <h2>Payment Method</h2>
              <p>Choose how you want to pay</p>
            </div>
          </div>

          <label className={`payment-option ${paymentMethod === "online" ? "selected" : ""}`}>
            <input
              type="radio"
              name="payment"
              value="online"
              checked={paymentMethod === "online"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <span className="payment-option-icon">₹</span>
            <span className="payment-option-text">
              <strong>Online Payment</strong>
              <small>UPI / Credit Card / Debit Card / Net Banking</small>
            </span>
            <span className="payment-radio"></span>
          </label>

          <label className={`payment-option ${paymentMethod === "cod" ? "selected" : ""}`}>
            <input
              type="radio"
              name="payment"
              value="cod"
              checked={paymentMethod === "cod"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <span className="payment-option-icon">▣</span>
            <span className="payment-option-text">
              <strong>Cash on Delivery</strong>
              <small>Pay when your order arrives</small>
            </span>
            <span className="payment-radio"></span>
          </label>
        </form>

        <aside className="checkout-summary">
          <div className="summary-heading">
            <span>▤</span>
            <h2>Order Summary</h2>
          </div>

          <div className="summary-content">
            <p className="summary-items-count">
              Your Items ({totalItems})
            </p>

            {cart.map((item) => {
              const itemKey = getItemKey(item);

              return (
                <div className="checkout-product" key={itemKey}>
                  <div className="checkout-product-image">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <span>VW</span>
                    )}
                  </div>

                  <div className="checkout-product-info">
                    <h4>{item.name}</h4>

                    <div className="checkout-size-selector">
                      <label htmlFor={`checkout-size-${itemKey}`}>
                        Select Size:
                      </label>

                      <select
                        id={`checkout-size-${itemKey}`}
                        value={selectedSizes[itemKey] || "M"}
                        onChange={(e) =>
                          handleSizeChange(itemKey, e.target.value)
                        }
                      >
                        {sizes.map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </div>

                    <p>Quantity: {item.quantity}</p>

                    <strong>
                      ₹
                      {(Number(item.price) * Number(item.quantity)).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              );
            })}

            <div className="summary-divider"></div>

            <div className="summary-row">
              <span>Subtotal ({totalItems} Items)</span>
              <strong>₹{totalPrice.toLocaleString("en-IN")}</strong>
            </div>

            <div className="summary-row discount-row">
              <span>Discount</span>
              <strong>₹0</strong>
            </div>

            <div className="summary-row">
              <span>Shipping Charges</span>
              <strong className="free-shipping">Free</strong>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <strong>Total Amount</strong>
              <strong>₹{totalPrice.toLocaleString("en-IN")}</strong>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="place-order-btn"
              disabled={loading || profileLoading}
            >
              {profileLoading
                ? "Loading Details..."
                : loading
                ? "Please Wait..."
                : paymentMethod === "cod"
                ? "Place COD Order →"
                : "Pay Now with Razorpay →"}
            </button>

            <div className="checkout-secure-note">
              <span>🔒</span>
              Secure and encrypted checkout
            </div>
          </div>
        </aside>
      </div>

      <div className="checkout-benefits">
        <div className="benefit-item">
          <span>♢</span>
          <div>
            <strong>Secure Payments</strong>
            <small>100% Secure & Encrypted</small>
          </div>
        </div>

        <div className="benefit-item">
          <span>♧</span>
          <div>
            <strong>Fast Delivery</strong>
            <small>Get Your Order Quickly</small>
          </div>
        </div>

        <div className="benefit-item">
          <span>⟳</span>
          <div>
            <strong>Easy Returns</strong>
            <small>Hassle-Free Returns</small>
          </div>
        </div>

        <div className="benefit-item">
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

export default Checkout;
