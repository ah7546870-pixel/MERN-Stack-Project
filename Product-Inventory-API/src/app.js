import express from "express";
import productsRouter from "./routes/products.js";

const app = express();

app.use(express.json());
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/products", productsRouter);

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: error.message });
  }

  if (error.code === 11000) {
    return res.status(409).json({ error: "A record with that value already exists" });
  }

  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

export default app;
