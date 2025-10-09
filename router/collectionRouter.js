const express = require("express");
const multer = require("multer");
const { imageStorage } = require("./../cloudinary/config");

const router = express.Router();

const {
  fetchCollections,
  searchCollection,
  createCollection,
  fetchCollection,
  updateCollection,
  deleteCollection,
} = require("./../controller/collectionController");
const {
  protectedRoute,
} = require("../controller/authController");

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new Error("Not a video file!"), false);
  }
};

const upload = multer({
  storage: imageStorage,
  fileFilter: multerFilter,
});
router.route("/search").get(searchCollection);

router.route("/").get(fetchCollections).post(
  upload.single("design"),
  // protectedRoute,
  createCollection
);

router
  .route("/:id")
  .get(fetchCollection)
  .patch(
    upload.single("design"),
    // protectedRoute,
    updateCollection
  )
  .delete(deleteCollection);

module.exports = router;
