const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");

const authSchema = mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
    },
    lastName: {
      type: String,
      required: [true, "last name is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      validate: [
        validator.isEmail,
        "Please provide a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
      minlength: [
        8,
        "Password must be at least 8 characters",
      ],
      validate: {
        validator: function (value) {
          if (!/^(?=.*[a-z])/.test(value)) {
            this.invalidate(
              "password",
              "Password must contain a lowercase letter"
            );
            return false;
          }
          if (!/^(?=.*[A-Z])/.test(value)) {
            this.invalidate(
              "password",
              "Password must contain an uppercase letter "
            );
            return false;
          }
          if (!/^(?=.*\d)/.test(value)) {
            this.invalidate(
              "password",
              "Password must contain a digit"
            );
            return false;
          }
          return true;
        },
        message: "Password validation failed",
      },
    },
    confirmPassword: {
      type: String,
      required: [
        function () {
          return this.isNew;
        },
        "Confirm Password is required",
      ],
      validate: {
        validator: function (val) {
          return this.password === val;
        },
        message: "Password and confirm password must match",
      },
    },
    status: {
      type: Boolean,
      default: true,
    },
    image: {
      url: {
        type: String,
        default:
          "https://res.cloudinary.com/djldlfhm1/image/upload/w_150,h_150,c_fill/v1758288369/default_i7l0pk.png",
      },
      public_id: {
        type: String,
        default: "default_image",
      },
    },
  },
  { toJSON: { virtual: true }, toObject: { virtual: true } }
);
authSchema.virtual("fullname").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

authSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  this.confirmPassword = undefined;
  next();
});

authSchema.methods.comparePassword = async function (
  inputPass
) {
  return await bcrypt.compare(inputPass, this.password);
};

const Admin = mongoose.model("Admin", authSchema);
module.exports = Admin;
