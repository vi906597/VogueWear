
import React from "react";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    totalItems,
    totalPrice,
  } = useCart();

  return (
    <section className="cart-page">

      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <p>{totalItems} Items in your cart</p>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Your Cart is Empty!</h2>
          <p>Looks like you haven't added anything yet.</p>
          <a href="/">Continue Shopping</a>
        </div>
      ) : (
        <div className="cart-layout">

          <div className="cart-products">

            {cart.map((product) => (
              <div
                className="cart-item"
                key={product.cartKey || product.id}
              >

                <img
                  src={product.image}
                  alt={product.name}
                />

                <div className="cart-item-info">

                  <h3>{product.name}</h3>

                  <p className="cart-item-price">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>

                  <p className="cart-item-size">
                    Size: <strong>{product.size || "M"}</strong>
                  </p>

                  <div className="quantity-control">

                    <button
                      onClick={() =>
                        updateQuantity(
                          product.cartKey || product.id,
                          -1
                        )
                      }
                    >
                      −
                    </button>

                    <span>{product.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(
                          product.cartKey || product.id,
                          1
                        )
                      }
                    >
                      +
                    </button>

                  </div>

                  <button
                    className="remove-btn"
                    onClick={() =>
                      removeFromCart(
                        product.cartKey || product.id
                      )
                    }
                  >
                    Remove
                  </button>

                </div>

                <strong className="item-total">
                  ₹{Number(
                    product.price * product.quantity
                  ).toLocaleString("en-IN")}
                </strong>

              </div>
            ))}

          </div>

          <div className="cart-summary">

            <h2>Order Summary</h2>

            <div>
              <span>Total Items</span>
              <span>{totalItems}</span>
            </div>

            <div>
              <span>Subtotal</span>
              <span>
                ₹{totalPrice.toLocaleString("en-IN")}
              </span>
            </div>

            <div>
              <span>Shipping</span>
              <span>FREE</span>
            </div>

            <hr />

            <div className="grand-total">
              <strong>Total</strong>
              <strong>
                ₹{totalPrice.toLocaleString("en-IN")}
              </strong>
            </div>

            <button
              className="checkout-btn"
              onClick={() => {
                window.location.href = "/checkout";
              }}
            >
              Proceed to Checkout
            </button>

            <a href="/" className="continue-shopping">
              Continue Shopping
            </a>

          </div>

        </div>
      )}

    </section>
  );
}

export default Cart;