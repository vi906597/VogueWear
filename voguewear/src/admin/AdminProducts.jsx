
import React, { useEffect, useState, useRef } from "react";
import AdminLayout from "./AdminLayout";
import "./AdminProducts.css";

const API_URL = "http://localhost:5000";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  oldPrice: "",
  category: "Clothing",
  stock: "",
  rating: "0",
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [selectedImages, setSelectedImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [removedImages, setRemovedImages] = useState([]);

  const fileInputRef = useRef(null);

  // ADMIN TOKEN
  const getToken = () =>
    localStorage.getItem("voguewear_admin_token");

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch products");
      }

      const latestProducts = Array.isArray(data.products)
        ? data.products
        : [];

      setProducts(latestProducts);
    } catch (error) {
      console.error("FETCH PRODUCTS ERROR:", error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // FORM CHANGE
  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // SELECT IMAGES
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);

    const validFiles = files.filter((file) =>
      ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    );

    if (validFiles.length !== files.length) {
      setMessage("Only JPG, PNG and WEBP images are allowed.");
    } else {
      setMessage("");
    }

    const availableSlots = 5 - existingImages.length - selectedImages.length;

    if (availableSlots <= 0) {
      setMessage("Maximum 5 images are allowed.");
      e.target.value = "";
      return;
    }

    const filesToAdd = validFiles.filter(
      (file) => file.size <= 5 * 1024 * 1024
    );

    if (filesToAdd.length !== validFiles.length) {
      setMessage("Each image must be maximum 5 MB.");
    }

    setSelectedImages((previous) =>
      [...previous, ...filesToAdd].slice(0, availableSlots)
    );

    e.target.value = "";
  };

  // REMOVE SELECTED IMAGE
  const removeSelectedImage = (index) => {
    setSelectedImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // REMOVE EXISTING IMAGE
  const removeExistingImage = (image) => {
    setExistingImages((previous) =>
      previous.filter((item) => item !== image)
    );

    setRemovedImages((previous) => [...previous, image]);
  };

  // RESET FORM
  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setExistingImages([]);
    setSelectedImages([]);
    setRemovedImages([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ADD / UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const token = getToken();

    if (!token) {
      setMessage("Admin login expired. Please login again.");
      return;
    }

    if (!form.name.trim()) {
      setMessage("Please enter product name.");
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      setMessage("Please enter a valid price.");
      return;
    }

    const totalImages = existingImages.length + selectedImages.length;

    if (totalImages === 0) {
      setMessage("Please select at least one product image.");
      return;
    }

    if (totalImages > 5) {
      setMessage("Maximum 5 images are allowed.");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      selectedImages.forEach((file) => {
        formData.append("images", file);
      });

      if (editingId) {
        formData.append("removeImages", JSON.stringify(removedImages));
      }

      const url = editingId
        ? `${API_URL}/products/${editingId}`
        : `${API_URL}/products`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save product");
      }

      // UPDATE LIST IMMEDIATELY
      if (data.product) {
        setProducts((previous) => {
          const filtered = previous.filter(
            (item) => item._id !== data.product._id
          );

          return [data.product, ...filtered];
        });
      }

      setMessage(data.message || "Product saved successfully!");

      resetForm();

      // FETCH DATABASE DATA AGAIN
      await fetchProducts();

    } catch (error) {
      console.error("SAVE PRODUCT ERROR:", error);
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // EDIT PRODUCT
  const handleEdit = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      oldPrice: String(product.oldPrice ?? ""),
      category: product.category || "Clothing",
      stock: String(product.stock ?? 0),
      rating: String(product.rating ?? 0),
    });

    const images = product.images?.length
      ? product.images
      : product.image
        ? [product.image]
        : [];

    setExistingImages(images);
    setSelectedImages([]);
    setRemovedImages([]);
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE PRODUCT
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setProducts((previous) =>
        previous.filter((product) => product._id !== id)
      );

      setMessage(data.message || "Product deleted successfully!");

      await fetchProducts();
    } catch (error) {
      console.error("DELETE PRODUCT ERROR:", error);
      setMessage(error.message);
    }
  };

  // CANCEL EDIT
  const cancelEdit = () => {
    resetForm();
    setMessage("");
  };

  return (
    <AdminLayout>
      <div className="admin-products-page">

        <h1>Products Management</h1>
        <p>Manage your VogueWear products here.</p>

        {message && (
          <div className="product-message">
            {message}
          </div>
        )}

        {/* PRODUCT FORM */}
        <form className="product-form" onSubmit={handleSubmit}>

          <h2>
            {editingId ? "Update Product" : "Add New Product"}
          </h2>

          <input
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Product Description"
            value={form.description}
            onChange={handleChange}
          />

          <div className="product-form-grid">

            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={handleChange}
              required
            />

            <input
              name="oldPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="Old Price"
              value={form.oldPrice}
              onChange={handleChange}
            />

            <input
              name="category"
              placeholder="Category"
              value={form.category}
              onChange={handleChange}
              required
            />

            <input
              name="stock"
              type="number"
              min="0"
              placeholder="Stock"
              value={form.stock}
              onChange={handleChange}
            />

            <input
              name="rating"
              type="number"
              min="0"
              max="5"
              step="0.1"
              placeholder="Rating"
              value={form.rating}
              onChange={handleChange}
            />

          </div>

          {/* IMAGE UPLOAD */}
          <div className="product-image-upload">

            <label htmlFor="product-images">
              Product Images (Maximum 5)
            </label>

            <input
              ref={fileInputRef}
              id="product-images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageChange}
              disabled={
                existingImages.length + selectedImages.length >= 5
              }
            />

            <small>
              JPG, PNG or WEBP. Maximum 5 MB per image.
            </small>

            <p>
              Selected Images: {existingImages.length + selectedImages.length}/5
            </p>

            <div className="product-image-preview">

              {existingImages.map((image, index) => (
                <div className="product-preview-item" key={image}>
                  <img src={image} alt={`Product ${index + 1}`} />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(image)}
                  >
                    Remove
                  </button>
                </div>
              ))}

              {selectedImages.map((file, index) => (
                <div
                  className="product-preview-item"
                  key={`${file.name}-${index}`}
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                  />

                  <button
                    type="button"
                    onClick={() => removeSelectedImage(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}

            </div>
          </div>

          <button type="submit" disabled={saving}>
            {saving
              ? "SAVING..."
              : editingId
                ? "UPDATE PRODUCT"
                : "ADD PRODUCT"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-edit-btn"
              onClick={cancelEdit}
            >
              CANCEL EDIT
            </button>
          )}

        </form>

        {/* PRODUCT LIST */}
        <div className="products-list">

          <h2>All Products ({products.length})</h2>

          {loading ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p>No products found.</p>
          ) : (

            <div className="products-table-wrapper">

              <table className="products-table">

                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (

                    <tr key={product._id}>

                      <td>
                        <img
                          src={product.image}
                          alt={product.name}
                        />
                      </td>

                      <td>{product.name}</td>

                      <td>₹{product.price}</td>

                      <td>{product.stock}</td>

                      <td>
                        <button
                          className="edit-product-btn"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-product-btn"
                          onClick={() => handleDelete(product._id)}
                        >
                          Delete
                        </button>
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

export default AdminProducts;
