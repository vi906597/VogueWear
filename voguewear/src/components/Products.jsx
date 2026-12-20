
import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import "./Products.css";

function Products({ excludeProductId = null }) {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [imageIndexes, setImageIndexes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart, totalItems, totalPrice } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:5000/products");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load products");
        }

        const updatedProducts = data.products
          .filter(
            (product) =>
              product.isActive !== false &&
              product._id !== excludeProductId
          )
          .map((product) => ({
            ...product,
            id: product._id,
            productImages:
              product.images?.length > 0
                ? product.images
                : product.image
                ? [product.image]
                : [],
            discount:
              product.oldPrice > product.price
                ? `${Math.round(
                    ((product.oldPrice - product.price) /
                      product.oldPrice) *
                      100
                  )}% OFF`
                : "",
          }));

        setProducts(updatedProducts);
      } catch (error) {
        console.error(error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [excludeProductId]);

  const openProduct = (productId) => {
    window.location.href = `/product/${productId}`;
  };

  const nextImage = (productId, totalImages) => {
    setImageIndexes((previous) => ({
      ...previous,
      [productId]: ((previous[productId] || 0) + 1) % totalImages,
    }));
  };

  const previousImage = (productId, totalImages) => {
    setImageIndexes((previous) => ({
      ...previous,
      [productId]:
        ((previous[productId] || 0) - 1 + totalImages) %
        totalImages,
    }));
  };

  const toggleWishlist = (id) => {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const handleAddToCart = (product) => {
    addToCart({
      ...product,
      image: product.productImages[0] || "",
    });
  };

  const handleBuyNow = (product) => {
    handleAddToCart(product);
    window.location.href = "/checkout";
  };

  return (
    <section className="products-section" id="products">

      <div className="products-heading">
        <div>
          <span className="section-label">
            {excludeProductId ? "EXPLORE MORE" : "OUR COLLECTION"}
          </span>

          <h2>
            {excludeProductId
              ? "You May Also Like"
              : "Featured Products"}
          </h2>

          <p>
            Discover more products from our fashion collection.
          </p>
        </div>

        <a href="/shop" className="view-all">
          View All →
        </a>
      </div>

      {loading && (
        <p className="cart-message">Loading Products...</p>
      )}

      {error && !loading && (
        <p className="cart-message">{error}</p>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="cart-message">
          No Other Products Available.
        </p>
      )}

      <div className="products-grid">

        {products.map((product) => {
          const images = product.productImages;
          const currentIndex = imageIndexes[product.id] || 0;

          return (
            <div
              className="product-card"
              key={product.id}
              onClick={() => openProduct(product.id)}
              role="link"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  openProduct(product.id);
                }
              }}
            >

              <div className="product-image">

                {images.length > 0 ? (
                  <>
                    <img
                      src={images[currentIndex]}
                      alt={product.name}
                    />

                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="product-image-arrow prev"
                          onClick={(event) => {
                            event.stopPropagation();
                            previousImage(product.id, images.length);
                          }}
                          aria-label="Previous image"
                        >
                          ‹
                        </button>

                        <button
                          type="button"
                          className="product-image-arrow next"
                          onClick={(event) => {
                            event.stopPropagation();
                            nextImage(product.id, images.length);
                          }}
                          aria-label="Next image"
                        >
                          ›
                        </button>

                        <div className="product-image-count">
                          {currentIndex + 1} / {images.length}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <div className="no-product-image">
                    No Image
                  </div>
                )}

                {product.discount && (
                  <span className="discount">
                    {product.discount}
                  </span>
                )}

                <button
                  type="button"
                  className={`wishlist-btn ${
                    wishlist.includes(product.id) ? "liked" : ""
                  }`}
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleWishlist(product.id);
                  }}
                  aria-label="Toggle wishlist"
                >
                  {wishlist.includes(product.id) ? "♥" : "♡"}
                </button>

              </div>

              <div className="product-details">

                <div className="rating">
                  ★★★★★ <span>{product.rating || 0}</span>
                </div>

                <h3>{product.name}</h3>

                <div className="product-price">
                  <strong>
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </strong>

                  {product.oldPrice > product.price && (
                    <del>
                      ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                    </del>
                  )}
                </div>

                <div className="product-buttons">

                  <button
                    type="button"
                    className="add-cart-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleAddToCart(product);
                    }}
                    disabled={product.stock <= 0}
                  >
                    <span>+</span>
                    {product.stock <= 0
                      ? "Out of Stock"
                      : "Add to Cart"}
                  </button>

                  <button
                    type="button"
                    className="buy-now-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleBuyNow(product);
                    }}
                    disabled={product.stock <= 0}
                  >
                    Buy Now <span>→</span>
                  </button>

                </div>

              </div>
            </div>
          );
        })}

      </div>

      {!excludeProductId && (
        <p className="cart-message">
          Cart Items: {totalItems} | Total Price: ₹
          {totalPrice.toLocaleString("en-IN")}
          {" | "}
          Wishlist Items: {wishlist.length}
        </p>
      )}

    </section>
  );
}

export default Products;
