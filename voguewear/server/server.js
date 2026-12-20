
const express = require("express");
const cors = require("cors");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const path = require("path");
const mongoose = require("mongoose");

require("dotenv").config();

const connectDB = require("./config/db");
const Product = require("./models/Product");
const customerRoutes = require("./routes/customerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");


const app = express();

// MIDDLEWARE
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());
// CHECK SIZE RECEIVED FROM CHECKOUT
app.use("/orders", (req, res, next) => {
  if (req.method === "POST") {
    console.log("\n========== NEW ORDER SIZE CHECK ==========");

    console.log(
      "ORDER ITEMS:",
      (req.body.items || []).map((item) => ({
        productId: item.id,
        size: item.size,
        quantity: item.quantity,
      }))
    );

    console.log("==========================================\n");
  }

  next();
});

// PRODUCT IMAGE STORAGE
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ROUTES
app.use("/admin", adminRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);
app.use("/customers", customerRoutes);


// RAZORPAY CONNECTION
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ======================================
// CREATE RAZORPAY ORDER
// ======================================
app.post("/create-order", async (req, res) => {
  try {
    const { items } = req.body;

    console.log("RAZORPAY CART ITEMS:", items);

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    let totalAmount = 0;

    for (const item of items) {
      const productId = String(
        item.id || item._id || ""
      ).trim();

      const quantity = Number(item.quantity);

      // VALIDATE PRODUCT ID AND QUANTITY
      if (
        !/^[a-fA-F0-9]{24}$/.test(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 20
      ) {
        console.log("INVALID RAZORPAY ITEM:", item);

        return res.status(400).json({
          success: false,
          message: "Invalid product ID or quantity",
        });
      }

      // FIND PRODUCT IN DATABASE
      const product = await Product.findById(productId);

      if (!product || !product.isActive) {
        console.log("PRODUCT NOT FOUND:", productId);

        return res.status(400).json({
          success: false,
          message: "Product not found or unavailable",
        });
      }

      // CHECK STOCK
      if (Number(product.stock) < quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} has insufficient stock`,
        });
      }

      // GET PRICE FROM DATABASE
      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price",
        });
      }

      totalAmount += price * quantity;
    }

    // CONVERT RUPEES TO PAISE
    const amountInPaise = Math.round(totalAmount * 100);

    if (
      !Number.isSafeInteger(amountInPaise) ||
      amountInPaise <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order amount",
      });
    }

    // CREATE RAZORPAY ORDER
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: "vogue_" + Date.now(),
    });

    console.log("RAZORPAY ORDER CREATED:", order.id);

    return res.status(200).json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      order,
    });

  } catch (error) {
    console.error("RAZORPAY ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error.error?.description ||
        error.message ||
        "Unable to create payment order",
    });
  }
});

// ======================================
// VERIFY PAYMENT
// ======================================
app.post("/verify-payment", (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details missing",
      });
    }

    const body =
      razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(body)
      .digest("hex");

    const expected = Buffer.from(expectedSignature, "hex");
    const received = Buffer.from(razorpay_signature, "hex");

    if (
      expected.length !== received.length ||
      !crypto.timingSafeEqual(expected, received)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    return res.json({
      success: true,
      message: "Payment signature verified",
    });

  } catch (error) {
    console.error("Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Verification error",
    });
  }
});

// ======================================
// HOME ROUTE
// ======================================
app.get("/", (req, res) => {
  res.send("VogueWear Backend is Running!");
});

// ======================================
// START SERVER
// ======================================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`VogueWear Server running on port ${PORT}`);
      console.log("Product image server is ready!");
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
