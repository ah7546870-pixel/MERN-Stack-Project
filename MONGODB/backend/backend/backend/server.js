require("dotenv").config();

const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const userRoutes = require("./routes/users");

const app = express();
const port = Number(process.env.PORT) || 5001;
const allowedOrigins = (
  process.env.FRONTEND_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api/users", userRoutes);

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "File is too large. The maximum size is 10 MB."
          : error.message,
    });
  }

  console.error("Request failed:", error);
  return res.status(500).json({ message: "The upload could not be completed." });
});

const server = app.listen(port, () => {
  console.log(`Upload API listening at http://localhost:${port}`);

  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is not set; database-backed requests are unavailable.");
    return;
  }

  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("Connected to MongoDB."))
    .catch((error) => console.error("MongoDB connection failed:", error.message));
});

function shutdown() {
  server.close(() => {
    mongoose.disconnect().finally(() => process.exit(0));
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
