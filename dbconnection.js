const mongoose = require("mongoose");

async function connectDB() {
  try {
    // await mongoose.connect(process.env.DB_CONN_STR);
    await mongoose.connect(process.env.LOCAL_DB_CONN);
    console.log("Connection Successful");
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
    process.exit();
  }
}
module.exports = connectDB;
