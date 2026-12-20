
import React, { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import "./ProductDetails.css";

function ProductDetails() {
  const productId = window.location.pathname.split("/")[2];

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("M");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  const sizes = ["S", "M", "L", "XL", "XXL"];

  // FETCH PRODUCT
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch("http://localhost:5000/products");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load product");
        }

        const foundProduct = data.products.find(
          (item) => item._id === productId
        );

        if (!foundProduct || foundProduct.isActive === false) {
          throw new Error("Product not found");
        }

        const images =
          foundProduct.images?.length > 0
            ? foundProduct.images
            : foundProduct.image
            ? [foundProduct.image]
            : [];

        setProduct({
          ...foundProduct,
          id: foundProduct._id,
          productImages: images,
        });
      } catch (error) {
        console.error(error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // ADD TO CART WITH SELECTED SIZE
  const handleAddToCart = () => {
    addToCart({
      ...product,
      size: selectedSize,
      image: product.productImages[0] || "",
    });

    alert(`${product.name} (Size ${selectedSize}) added to cart!`);
  };

  // BUY NOW WITH SELECTED SIZE
  const handleBuyNow = () => {
    addToCart({
      ...product,
      size: selectedSize,
      image: product.productImages[0] || "",
    });

    window.location.href = "/checkout";
  };

  if (loading) {
    return <div className="details-message">Loading Product...</div>;
  }

  if (error || !product) {
    return (
      <div className="details-message">
        {error || "Product not found"}
        <br />
        <button onClick={() => (window.location.href = "/")}>
          Back to Home
        </button>
      </div>
    );
  }

  const discount =
    product.oldPrice > product.price
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100
        )
      : 0;

  return (
    <section className="product-details-page">

      <button
        className="details-back-btn"
        onClick={() => (window.location.href = "/")}
      >
        ← Back to Home
      </button>

      <div className="details-layout">

        {/* PRODUCT IMAGES */}
        <div className="details-gallery">
          <div className="details-main-image">
            {product.productImages.length > 0 ? (
              <img
                src={product.productImages[selectedImage]}
                alt={product.name}
              />
            ) : (
              <div className="details-no-image">
                No Image Available
              </div>
            )}
          </div>

          {product.productImages.length > 1 && (
            <div className="details-thumbnails">
              {product.productImages.map((image, index) => (
                <button
                  type="button"
                  key={index}
                  className={
                    selectedImage === index
                      ? "details-thumbnail active"
                      : "details-thumbnail"
                  }
                  onClick={() => setSelectedImage(index)}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="details-information">

          <span className="details-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <div className="details-rating">
            ★★★★★
            <span>{product.rating || 0} / 5</span>
          </div>

          <div className="details-price">
            <strong>
              ₹{Number(product.price).toLocaleString("en-IN")}
            </strong>

            {product.oldPrice > product.price && (
              <>
                <del>
                  ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                </del>

                <span className="details-discount">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>

          {/* STOCK */}
          <div className="details-stock">
            {product.stock > 0 ? (
              <span className="in-stock">
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="out-stock">
                Out of Stock
              </span>
            )}
          </div>

          {/* SIZE SELECTION */}
          <div className="details-size-section">
            <h3>Select Size: <span>{selectedSize}</span></h3>

            <div className="details-size-options">
              {sizes.map((size) => (
                <button
                  type="button"
                  key={size}
                  className={
                    selectedSize === size
                      ? "details-size-btn active"
                      : "details-size-btn"
                  }
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* BUY BUTTONS */}
          <div className="details-actions">

            <button
              className="details-add-cart"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
            >
              Add to Cart
            </button>

            <button
              className="details-buy-now"
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
            >
              Buy Now →
            </button>

          </div>

          {/* DESCRIPTION */}
          <div className="details-description">
            <h3>Product Description</h3>
            <p>
              {product.description || "No description available."}
            </p>
          </div>

          <div className="details-extra">
            <p>Category: {product.category}</p>
            <p>Product ID: {product._id}</p>
          </div>

        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
