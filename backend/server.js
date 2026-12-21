require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Razorpay = require("razorpay");

const Experience = require("./models/Experience");

const app = express();
app.use(cors());
app.use(express.json());

// --- MONGODB ATLAS CONNECTION ---
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch((err) => console.error("MongoDB connection error:", err));

// --- USER & ORDER SCHEMAS (inline for single-file simplicity) ---
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
  },
  { timestamps: true }
);

userSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    return ret;
  },
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, default: "" },
    userEmail: { type: String, default: "" },
    experienceId: { type: String, default: "" },
    experienceTitle: { type: String, required: true },
    category: { type: String, default: "" },
    image: { type: String, default: "" },
    included: [{ type: String }],
    addOns: [{ type: Object }],
    total: { type: Number, required: true },
    status: { type: String, default: "Order Received" },
    date: { type: String, default: "" },
    timeSlot: { type: String, default: "" },
    spaceType: { type: String, default: "" },
    guests: { type: Number, default: 1 },
    customerName: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    landmark: { type: String, default: "" },
    liftAvailable: { type: String, default: "Yes" },
    notes: { type: String, default: "" },
    paymentMethod: { type: String, default: "Pay on Setup" },
    paymentStatus: { type: String, default: "Pending" },
    transactionId: { type: String, default: "" },
    createdAt: { type: String, default: () => new Date().toLocaleString("en-IN") },
  },
  { timestamps: false }
);

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

// --- RAZORPAY INSTANCE ---
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// --- HEALTH CHECK ---
app.get("/", (req, res) => {
  res.json({ status: "HomeEvents backend is running" });
});

// --- EXPERIENCES / CATALOG ROUTES ---
app.get("/api/experiences", async (req, res) => {
  try {
    const experiences = await Experience.find({ isActive: true }).sort({
      createdAt: 1,
    });
    const categories = [
      "All",
      ...new Set(experiences.map((item) => item.category)),
    ];
    res.json({ categories, experiences });
  } catch (err) {
    console.error("GET EXPERIENCES ERROR:", err);
    res.status(500).json({ message: err.message || "Failed to load experiences" });
  }
});

// --- AUTH / USER ROUTES ---
app.post("/api/users/register", async (req, res) => {
  try {
    const { name, email, password, phone = "" } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
    });

    res.status(201).json(user.toJSON());
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: err.message || "Registration failed" });
  }
});

app.post("/api/users/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    res.json(user.toJSON());
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: err.message || "Login failed" });
  }
});

app.put("/api/users/:id", async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { ...(name && { name }), ...(phone !== undefined && { phone }), ...(address !== undefined && { address }) },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "User not found." });
    }
    res.json(updated.toJSON());
  } catch (err) {
    console.error("UPDATE USER ERROR:", err);
    res.status(500).json({ message: err.message || "Update failed" });
  }
});

// --- ORDER ROUTES ---
app.get("/api/orders", async (req, res) => {
  try {
    const filter = req.query.userId ? { userId: req.query.userId } : {};
    const orders = await Order.find(filter).sort({ _id: -1 });
    res.json(orders);
  } catch (err) {
    console.error("GET ORDERS ERROR:", err);
    res.status(500).json({ message: err.message || "Failed to fetch orders" });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const order = await Order.create(req.body);
    res.status(201).json(order);
  } catch (err) {
    console.error("CREATE ORDER ERROR:", err);
    res.status(500).json({ message: err.message || "Could not save booking" });
  }
});

app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Order.findOneAndUpdate(
      { id: req.params.id },
      { status },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Order not found." });
    }
    res.json(updated);
  } catch (err) {
    console.error("UPDATE STATUS ERROR:", err);
    res.status(500).json({ message: err.message || "Failed to update status" });
  }
});

// --- SECURE RAZORPAY CREATE ORDER (reads price from MongoDB) ---
app.post("/api/payment/create-order", async (req, res) => {
  try {
    const { experienceId, addOnIds = [] } = req.body;

    if (!experienceId) {
      return res.status(400).json({ message: "Missing experienceId." });
    }

    // 1. Fetch the real event from MongoDB
    const exp = await Experience.findOne({ id: experienceId, isActive: true });
    if (!exp) {
      return res.status(400).json({ message: "Invalid experience selected." });
    }

    // 2. Calculate total using ONLY database prices
    let serverTotal = Number(exp.price) || 0;
    if (Array.isArray(addOnIds) && Array.isArray(exp.addOns)) {
      for (const addOnId of addOnIds) {
        const addOn = exp.addOns.find((a) => a.id === addOnId);
        if (addOn) serverTotal += Number(addOn.price) || 0;
      }
    }

    if (serverTotal <= 0) {
      return res.status(400).json({ message: "Invalid order amount." });
    }

    // 3. Create Razorpay order with the locked amount
    const options = {
      amount: Math.round(serverTotal * 100), // INR to paise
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
    console.error("RAZORPAY CREATE ORDER ERROR:", err);
    res.status(500).json({
      message:
        err?.error?.description ||
        err?.message ||
        "Failed to create Razorpay order",
      details: err?.error || null,
    });
  }
});

// --- RAZORPAY VERIFY SIGNATURE ---
app.post("/api/payment/verify", (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature === razorpay_signature) {
      res.json({ verified: true, transactionId: razorpay_payment_id });
    } else {
      res
        .status(400)
        .json({ verified: false, message: "Invalid payment signature." });
    }
  } catch (err) {
    console.error("RAZORPAY VERIFY ERROR:", err);
    res.status(500).json({
      verified: false,
      message: err.message || "Verification failed.",
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));