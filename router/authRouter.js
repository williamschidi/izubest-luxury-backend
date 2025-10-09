const express = require("express");
const { imageStorage } = require("./../cloudinary/config");
const {
  adminSignup,
  adminLogin,
  adminUpdate,
  adminDelete,
  protectedRoute,
  logout,
} = require("../controller/authController");
const multer = require("multer");

const router = express.Router();

const multerFilter = (req, file, cb) => {
  if (File.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const upload = multer({
  storage: imageStorage,
  fileFilter: multerFilter,
});

router.route("/signup").post(adminSignup);
router.route("/login").post(adminLogin);
router
  .route("/update/:id")
  .patch(
    upload.single("image"),
    protectedRoute,
    adminUpdate
  );
router
  .route("/delete/:id")
  .delete(protectedRoute, adminDelete);
router.route("/logout").post(logout);

module.exports = router;
