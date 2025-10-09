const mongoose = require("mongoose");

const latestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    video: {
      url: {
        type: String,
        required: true,
      },
      id: {
        type: String,
        required: true,
      },
    },
  },
  { timestamps: true }
);
latestSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.createdAt = new Date(
      ret.createdAt
    ).toLocaleDateString("en-GB");
    return ret;
  },
});

const Latest = mongoose.model("Latests", latestSchema);
module.exports = Latest;
