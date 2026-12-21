const mongoose = require("mongoose");

const addOnSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    rating: { type: Number, default: 4.9 },
    reviews: { type: Number, default: 0 },
    duration: { type: String, default: "4 Hours" },
    maxGuests: { type: Number, default: 25 },
    spaceType: { type: String, default: "Living Room / Terrace" },
    image: { type: String, required: true },
    description: { type: String, default: "" },
    includes: [{ type: String }],
    decorationPhotos: [{ type: String }], // Add your photo URLs here
    decorationVideos: [{ type: String }], // Add your MP4 or YouTube URLs here
    addOns: [addOnSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Experience", experienceSchema);