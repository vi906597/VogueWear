
const express = require("express");
const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");

const Order = require("../models/Order");
const Product = require("../models/Product");
const verifyAdmin = require("../middleware/verifyAdmin");
const verifyCustomer = require("../middleware/verifyCustomer");

const router = express.Router();

// RAZORPAY INSTANCE
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const allowedSizes = ["S", "M", "L", "XL", "XXL"];

// SAVE NEW CUSTOMER ORDER
router.post("/", async (req, res) => {
  try {
    const {
      customer,
      items,
      paymentMethod,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !customer?.name ||
      !customer?.phone ||
      !customer?.address ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer and product details are required",
      });
    }

    if (!["COD", "Razorpay"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    let totalAmount = 0;
    const orderItems = [];

    // VERIFY PRODUCTS AND SELECTED SIZE
    for (const item of items) {
      const productId = String(item.id || item._id || "").trim();
      const quantity = Number(item.quantity);

      // Do not silently replace a missing size with M
      const size = String(item.size || "").trim().toUpperCase();

      console.log("SIZE RECEIVED FROM CHECKOUT:", {
        product: item.name,
        size: item.size,
      });

      if (
        !mongoose.Types.ObjectId.isValid(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 20
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID or quantity",
        });
      }

      if (!allowedSizes.includes(size)) {
        return res.status(400).json({
          success: false,
          message: `Invalid or missing size for ${item.name || "product"}. Please select a size again.`,
        });
      }

      const product = await Product.findById(productId);

      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: "Product not found or unavailable",
        });
      }

      if (Number(product.stock) < quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is out of stock or has insufficient stock`,
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price",
        });
      }

      totalAmount += price * quantity;

      // SAVE THE CUSTOMER'S ACTUAL SELECTED SIZE
      orderItems.push({
        productId: product._id,
        name: product.name,
        price,
        quantity,
        size,
        image: product.image || product.images?.[0] || "",
      });
    }

    // VERIFY RAZORPAY PAYMENT
    if (paymentMethod === "Razorpay") {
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

      const body = razorpay_order_id + "|" + razorpay_payment_id;

      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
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

      const razorpayOrder =
        await razorpay.orders.fetch(razorpay_order_id);

      if (
        razorpayOrder.currency !== "INR" ||
        Number(razorpayOrder.amount) !== Math.round(totalAmount * 100)
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment amount does not match product total",
        });
      }

      const payment =
        await razorpay.payments.fetch(razorpay_payment_id);

      if (
        payment.order_id !== razorpay_order_id ||
        payment.status !== "captured"
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment is not successfully captured",
        });
      }
    }

    // CREATE ORDER IN MONGODB
    const order = await Order.create({
      orderId:
        paymentMethod === "COD"
          ? "COD-" + Date.now()
          : razorpay_order_id,

      customer: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email || "",
        address: customer.address,
        city: customer.city || "",
        state: customer.state || "",
        pincode: customer.pincode || "",
      },

      items: orderItems,
      totalAmount,
      paymentMethod,

      paymentStatus:
        paymentMethod === "COD" ? "Pending" : "Paid",

      orderStatus: "Pending",
    });

    console.log(
      "ORDER SAVED WITH SIZES:",
      order.items.map((item) => ({
        name: item.name,
        size: item.size,
      }))
    );

    return res.status(201).json({
      success: true,
      message: "Order saved successfully",
      order,
    });
  } catch (error) {
    console.error("Save Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to save order",
    });
  }
});

// TRACK CUSTOMER ORDER
router.get("/track/:orderId", verifyCustomer, async (req, res) => {
  try {
    const Customer = require("../models/Customer");

    const customer = await Customer.findById(req.customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const order = await Order.findOne({
      orderId: req.params.orderId,
      "customer.email": customer.email,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("TRACK ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to track order",
    });
  }
});

// GET ALL ORDERS - ADMIN ONLY
router.get("/", verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({
      createdAt: -1,
    });

    return res.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Fetch Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
    });
  }
});

// UPDATE ORDER STATUS - ADMIN ONLY
router.put("/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;

    const allowedOrderStatuses = [
      "Pending",
      "Confirmed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    const allowedPaymentStatuses = [
      "Pending",
      "Paid",
      "Failed",
    ];

    const updates = {};

    if (orderStatus !== undefined) {
      if (!allowedOrderStatuses.includes(orderStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status",
        });
      }

      updates.orderStatus = orderStatus;
    }

    if (paymentStatus !== undefined) {
      if (!allowedPaymentStatuses.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
        });
      }

      updates.paymentStatus = paymentStatus;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid status provided",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status",
    });
  }
});

module.exports = router;
