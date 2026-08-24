require("dotenv").config();
const express = require("express");
const app = express();
const healthrouter = require("./routes/health.route");
const config = require("./config/config");
const connectDB = require("./config/databaseConfig");
app.use("/api/v1", healthrouter);
async function startServer() {
  try {
    await connectDB();
    app.listen(config.PORT, () => {
      console.log("EduNexus Backend is running");
    });
  } catch (err) {
    console.log("Faced an error while talking with DB", err);
    process.exit(1);
  }
}
startServer();
