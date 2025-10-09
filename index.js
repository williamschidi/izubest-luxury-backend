const dotenv = require("dotenv");
dotenv.config({ path: "./config.env" });

const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const collectionRouter = require("./router/collectionRouter");
const authRouter = require("./router/authRouter");
const latestRouter = require("./router/latestRouter");
const errorController = require("./controller/errorController");

const app = express();

app.use(
  cors({
    // origin: "http://localhost:5173",
    origin: "https://izubest-luxury.netlify.app",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use("/api/v1/collection", collectionRouter);
app.use("/api/v1/admin", authRouter);
app.use("/api/v1/latest", latestRouter);
app.use(errorController);

module.exports = app;
