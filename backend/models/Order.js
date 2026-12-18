const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userEmail: { type: String, required: true },
    experienceTitle: { type: String, required: true },
    category: { type: String },
    image: { type: String },
    included: [{ type: String }],
    addOns: [{ id: String, name: String, price: Number }],
    total: { type: Number, required: true },
    status: { type: String, default: "Order Received" },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    spaceType: { type: String },
    guests: { type: Number },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    landmark: { type: String, default: "" },
    liftAvailable: { type: String, default: "Yes" },
    notes: { type: String, default: "" },
    paymentMethod: { type: String, default: "Pay on Setup" }, // "UPI" | "Card" | "Pay on Setup"
    paymentStatus: { type: String, default: "Pending" },      // "Paid" | "Pending"
    transactionId: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);