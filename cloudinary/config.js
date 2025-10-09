const {
  CloudinaryStorage,
} = require("multer-storage-cloudinary");

const cloudinary = require("cloudinary").v2;
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "profile_pictures",
    allowed_formats: ["jpg", "png", "jpeg", "webp"],
  },
});

const videoStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: "video", resource_type: "video" },
});

module.exports = { cloudinary, imageStorage, videoStorage };
