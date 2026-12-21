require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const sendConfirmationEmail = require("./utils/sendConfirmationEmail");
const User = require("./models/User");
const Order = require("./models/Order");
const Experience = require("./models/Experience");
const app = express();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch((err) => console.error("MongoDB connection error:", err));

// --- AUTH ROUTES ---
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "Email already registered." });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      phone,
      email: email.toLowerCase(),
      password: hashedPassword,
    });
    res.status(201).json({
      id: user._id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      defaultAddress: user.defaultAddress,
      smsUpdates: user.smsUpdates,
      emailUpdates: user.emailUpdates,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: "Invalid email or password." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password." });

    res.json({
      id: user._id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      defaultAddress: user.defaultAddress,
      smsUpdates: user.smsUpdates,
      emailUpdates: user.emailUpdates,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update user profile & settings
app.put("/api/users/:id", async (req, res) => {
  try {
    const { name, phone, defaultAddress, smsUpdates, emailUpdates } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, defaultAddress, smsUpdates, emailUpdates },
      { new: true }
    );
    res.json({
      id: updated._id,
      name: updated.name,
      phone: updated.phone,
      email: updated.email,
      defaultAddress: updated.defaultAddress,
      smsUpdates: updated.smsUpdates,
      emailUpdates: updated.emailUpdates,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- ORDER ROUTES ---
// Get all orders (filtered by userId for customers, or all orders for #admin)
app.get("/api/orders", async (req, res) => {
  try {
    const filter = req.query.userId ? { userId: req.query.userId } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 });

    const formattedOrders = orders.map((order) => ({
      ...order.toObject(),
      id: order.orderId,
      createdAt: new Date(order.createdAt).toLocaleString("en-IN"),
    }));

    res.json(formattedOrders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new order
app.post("/api/orders", async (req, res) => {
  try {
    const { id, createdAt, ...rest } = req.body;
    const order = await Order.create({ orderId: id, ...rest });

    const formattedOrder = {
      ...order.toObject(),
      id: order.orderId,
      createdAt: new Date(order.createdAt).toLocaleString("en-IN"),
    };

    // Send confirmation bill email in the background (won't block booking if email fails)
    sendConfirmationEmail(formattedOrder).catch((err) =>
      console.error("Email send failed:", err.message)
    );

    res.status(201).json(formattedOrder);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (for #admin)
app.patch("/api/orders/:orderId/status", async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Order.findOneAndUpdate(
      { orderId: req.params.orderId },
      { status },
      { new: true }
    );
    res.json({ ...updated.toObject(), id: updated.orderId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- RAZORPAY PAYMENT ROUTES ---
// 1. Create a Razorpay order (locks the exact amount)
app.post("/api/payment/create-order", async (req, res) => {
  try {
    const { amount } = req.body; // amount in INR (e.g., 4499)
    const options = {
      amount: Math.round(amount * 100), // convert to paise
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    };
    const rzpOrder = await razorpay.orders.create(options);
    res.json({
      id: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Verify payment signature after user returns from UPI app
app.post("/api/payment/verify", (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      res.json({ verified: true, transactionId: razorpay_payment_id });
    } else {
      res.status(400).json({ verified: false, message: "Payment verification failed" });
    }
  } catch (err) {
    res.status(500).json({ verified: false, message: err.message });
  }
});

// --- EXPERIENCES / CATALOG ROUTES ---
// Fetch all active events from MongoDB
app.get("/api/experiences", async (req, res) => {
  try {
    const experiences = await Experience.find({ isActive: true }).sort({ createdAt: 1 });
    const categories = ["All", ...new Set(experiences.map((item) => item.category))];
    res.json({ categories, experiences });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- SECURE RAZORPAY CREATE ORDER (reads price from MongoDB) ---
app.post("/api/payment/create-order", async (req, res) => {
  try {
    const { experienceId, addOnIds = [] } = req.body;

    // 1. Fetch the real event from MongoDB
    const exp = await Experience.findOne({ id: experienceId, isActive: true });
    if (!exp) {
      return res.status(400).json({ message: "Invalid experience selected." });
    }

    // 2. Calculate total using ONLY database prices
    let serverTotal = exp.price;
    if (Array.isArray(addOnIds)) {
      for (const addOnId of addOnIds) {
        const addOn = exp.addOns.find((a) => a.id === addOnId);
        if (addOn) serverTotal += addOn.price;
      }
    }

    // 3. Create Razorpay order with the locked amount
    const options = {
      amount: Math.round(serverTotal * 100), // convert INR to paise
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    };

    const rzpOrder = await razorpay.orders.create(options);
    res.json({
      id: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));