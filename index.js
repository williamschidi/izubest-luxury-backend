const dotenv = require("dotenv");
dotenv.config({ path: "./config.env" });

const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const collectionRouter = require("./router/collectionRouter");
const authRouter = require("./router/authRouter");
const latestRouter = require("./router/latestRouter");
const errorController = require("./controller/errorController");

const app = express();

const generalLimiter = rateLimit({
  max: 100,
  window: 60 * 60 * 1000,
  message:
    "We have received too many request from this IP. Please try again in one Hour.",
});

app.use(
  cors({
    // origin: "http://localhost:5173",
    origin: "https://izubest-luxury.netlify.app",
    credentials: true,
  })
);

app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());
app.use(helmet());

app.use("/api/v1/collection", collectionRouter);
app.use("/api/v1/admin", generalLimiter, authRouter);
app.use("/api/v1/latest", latestRouter);
app.use(errorController);

module.exports = app;
