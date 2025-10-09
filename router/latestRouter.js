const express = require("express");
const router = express.Router();
const {
  createLatest,
  getLatest,
  updateLatest,
} = require("../controller/latestController");
const { videoStorage } = require("../cloudinary/config");
const multer = require("multer");

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("video")) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const upload = multer({
  storage: videoStorage,
  fileFilter: multerFilter,
});

router
  .route("/")
  .get(getLatest)
  .post(upload.single("video"), createLatest);

router
  .route("/:id")
  .patch(upload.single("video"), updateLatest);

module.exports = router;
