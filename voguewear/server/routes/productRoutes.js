
const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const Product = require("../models/Product");
const verifyAdmin = require("../middleware/verifyAdmin");

const router = express.Router();

const uploadDir = path.join(
  __dirname,
  "..",
  "uploads",
  "products"
);

fs.mkdirSync(uploadDir, { recursive: true });

// IMAGE STORAGE
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    const filename =
      `product-${Date.now()}-${Math.round(Math.random() * 1000000)}${ext}`;

    cb(null, filename);
  },
});

// IMAGE FILTER
const fileFilter = (req, file, cb) => {
  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG and WEBP images are allowed."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
});

// IMAGE URL
const getImageUrls = (req) => {
  return (req.files || []).map((file) => {
    return `${req.protocol}://${req.get("host")}/uploads/products/${file.filename}`;
  });
};

// DELETE UPLOADED IMAGE
const deleteImage = (imageUrl) => {
  try {
    const filename = path.basename(new URL(imageUrl).pathname);
    const filePath = path.join(uploadDir, filename);

    if (
      path.dirname(filePath) === uploadDir &&
      fs.existsSync(filePath)
    ) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.log("Image delete error:", error.message);
  }
};

// GET PRODUCTS
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("FETCH PRODUCT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch products",
    });
  }
});

// ADD PRODUCT
router.post(
  "/",
  verifyAdmin,
  upload.array("images", 5),
  async (req, res) => {
    const uploadedImages = getImageUrls(req);

    try {
      const {
        name,
        description,
        price,
        oldPrice,
        category,
        stock,
        rating,
      } = req.body;

      if (
        !name ||
        price === undefined ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0
      ) {
        uploadedImages.forEach(deleteImage);

        return res.status(400).json({
          success: false,
          message: "Valid product name and price are required.",
        });
      }

      if (uploadedImages.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please upload at least one product image.",
        });
      }

      const product = await Product.create({
        name: name.trim(),
        description: description || "",
        price: Number(price),
        oldPrice: Number(oldPrice) || 0,
        image: uploadedImages[0],
        images: uploadedImages,
        category: category || "Clothing",
        stock: Number(stock) || 0,
        rating: Number(rating) || 0,
      });

      res.status(201).json({
        success: true,
        message: "Product added successfully!",
        product,
      });
    } catch (error) {
      uploadedImages.forEach(deleteImage);

      console.error("ADD PRODUCT ERROR:", error);

      res.status(500).json({
        success: false,
        message: error.message || "Unable to add product",
      });
    }
  }
);

// UPDATE PRODUCT
router.put(
  "/:id",
  verifyAdmin,
  upload.array("images", 5),
  async (req, res) => {
    const uploadedImages = getImageUrls(req);

    try {
      const product = await Product.findById(req.params.id);

      if (!product) {
        uploadedImages.forEach(deleteImage);

        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      const {
        name,
        description,
        price,
        oldPrice,
        category,
        stock,
        rating,
        removeImages,
      } = req.body;

      let images = product.images?.length
        ? [...product.images]
        : product.image
          ? [product.image]
          : [];

      if (removeImages) {
        const removeList = JSON.parse(removeImages);

        if (!Array.isArray(removeList)) {
          throw new Error("Invalid image removal data");
        }

        const removed = images.filter((url) =>
          removeList.includes(url)
        );

        images = images.filter(
          (url) => !removeList.includes(url)
        );

        removed.forEach(deleteImage);
      }

      images.push(...uploadedImages);

      if (images.length > 5) {
        uploadedImages.forEach(deleteImage);

        return res.status(400).json({
          success: false,
          message: "Maximum 5 images are allowed.",
        });
      }

      if (name !== undefined) product.name = name.trim();
      if (description !== undefined) product.description = description;
      if (price !== undefined) product.price = Number(price);
      if (oldPrice !== undefined) product.oldPrice = Number(oldPrice);
      if (category !== undefined) product.category = category;
      if (stock !== undefined) product.stock = Number(stock);
      if (rating !== undefined) product.rating = Number(rating);

      product.images = images;
      product.image = images[0] || "";

      await product.save();

      res.json({
        success: true,
        message: "Product updated successfully!",
        product,
      });
    } catch (error) {
      uploadedImages.forEach(deleteImage);

      console.error("UPDATE PRODUCT ERROR:", error);

      res.status(500).json({
        success: false,
        message: error.message || "Unable to update product",
      });
    }
  }
);

// DELETE PRODUCT
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const images = product.images?.length
      ? product.images
      : [product.image];

    await Product.findByIdAndDelete(req.params.id);

    images.filter(Boolean).forEach(deleteImage);

    res.json({
      success: true,
      message: "Product deleted successfully!",
    });
  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Unable to delete product",
    });
  }
});

// MULTER ERROR HANDLER
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Image size must be maximum 5 MB."
        : "Maximum 5 images are allowed.";

    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  next();
});

module.exports = router;
