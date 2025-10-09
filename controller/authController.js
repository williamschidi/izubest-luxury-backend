const { cloudinary } = require("../cloudinary/config");
const Admin = require("../model/authSchema");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const jwt = require("jsonwebtoken");

const signToken = (id) => {
  return jwt.sign({ id }, process.env.SECRET_WORD, {
    expiresIn: process.env.EXPIRES,
  });
};

const adminSignup = catchAsync(async (req, res, next) => {
  const {
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
  } = req.body;
  const admin = await Admin.create({
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
  });

  const token = signToken(admin._id);
  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60,
  });

  res.status(200).json({
    status: "Success",
    message: " Admin account successfully created",
    data: {
      name: admin.fullname,
      email: admin.email,
    },
  });
});

const adminLogin = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return new AppError(
      "Please provide email and password",
      400
    );
  }
  const admin = await Admin.findOne({ email }).select(
    "+password"
  );

  if (admin.status === false) {
    return new AppError("Account deactivated", 403);
  }

  const isValid = await admin.comparePassword(password);
  if (!isValid) {
    return new AppError(
      "Wrong email or password. Please provide a valid email or password",
      400
    );
  }
  const token = signToken(admin._id);
  res.cookie("jwt", token, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
  console.log("login", token);

  res.status(200).json({
    status: "success",
    data: {
      Admin: admin.fullname,
    },
  });
});

const adminUpdate = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  let updatedData = req.body;

  const admin = await Admin.findById(id);

  if (req.file) {
    if (admin.image.public_id !== "default_image") {
      await cloudinary.uploader.destroy(
        admin.image.public_id
      );
    }

    const updatedImage = await cloudinary.uploader.upload(
      req.file.path
    );
    updatedData.image = {
      url: updatedImage.secure_url,
      public_id: updatedImage.public_id,
    };
  }

  Object.assign(admin, updatedData);

  await admin.save();
  res.status(200).json({
    status: "success",
    data: {
      admin,
    },
  });
});

const protectedRoute = catchAsync(
  async (req, res, next) => {
    let token;

    token = req.cookies?.jwt;
    console.log("protected", token);

    if (!token) {
      return next(
        new AppError(
          "You are not logged in. Please loggin",
          401
        )
      );
    }

    const decoded = jwt.verify(
      token,
      process.env.SECRET_WORD
    );

    const currentAdmin = await Admin.findById(decoded.id);
    if (!currentAdmin) {
      return new AppError("Admin no longer exist", 401);
    }
    req.user = currentAdmin;
    next();
  }
);

const logout = catchAsync(async (req, res, next) => {
  res.clearCookie("jwt");
  res
    .status(200)
    .json({ message: "Logged out successful" });
});
const adminDelete = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const deleteAdmin = await Admin.findById(id);
  if (!deleteAdmin) {
    return next(
      new AppError("Admin not found. Please try again", 400)
    );
  }
  deleteAdmin.status = false;

  res.status(204).send();
});

module.exports = {
  adminSignup,
  adminLogin,
  adminUpdate,
  protectedRoute,
  logout,
  adminDelete,
};
