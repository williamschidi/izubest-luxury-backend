const AppError = require("../utils/appError");

function devError(res, err) {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    stack: err.stack,
    error: err,
  });
}

function duplicateError(err) {
  const field = Object.values(err.keyValue)[0];
  const error = `The user (${field}) already exist. Please use another name.`;
  return new AppError(error, 400);
}

function castError(err) {
  const errMsg = `Invalid Id (${err.value}). Please provide a valid ID.`;
  return new AppError(errMsg, 400);
}

function validationError(err) {
  const errors = Object.values(err.errors).map(
    (x) => x.message
  );
  const errMsg = errors.join(", ");
  return new AppError(errMsg, 400);
}

function prodError(res, err) {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    res.status(500).json({
      status: err.status,
      message:
        "Something went wrong. Please try again later",
    });
  }
}

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    devError(res, err);
  } else if (process.env.NODE_ENV === "production") {
    if (err.code === 11000) err = duplicateError(err);
    if (err.name === "CastError") err = castError(err);
    if (err.name === "ValidationError")
      err = validationError(err);

    prodError(res, err);
  }
};
