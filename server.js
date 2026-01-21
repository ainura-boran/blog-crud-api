require("dotenv").config();
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

const blogsRouter = require("./routes/blogs");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.DB_NAME || "blogdb";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use("/blogs", blogsRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

mongoose
  .connect(MONGO_URI, { dbName: DB_NAME })
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running: http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });