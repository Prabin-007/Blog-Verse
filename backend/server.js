// This must come first: the other files read their settings from .env
require("dotenv").config({ quiet: true });

const { checkSettings } = require("./config/env");
const connectDB = require("./config/db");
const { connectRedis } = require("./config/redis");
const app = require("./app");

const PORT = process.env.PORT || 8000;

const stopWithError = (error) => {
  console.error("The server could not start:", error.message);
  process.exit(1);
};

const startServer = async () => {
  checkSettings();
  await connectDB();
  connectRedis();

  // Express 5 also calls this when listening fails, for example because the port is in use
  app.listen(PORT, (error) => {
    if (error) return stopWithError(error);
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch(stopWithError);
