const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
    },
    colors: {
      type: [String],
      required: [true, "Color(s) is required"],
      trim: true,
    },
    comment: {
      type: String,
      required: [true, "Comment is required"],
    },

    design: { url: String, id: String },
  },
  { timestamps: true }
);

const Collections = mongoose.model(
  "Collections",
  collectionSchema
);
module.exports = Collections;
