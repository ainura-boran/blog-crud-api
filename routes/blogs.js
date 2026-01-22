const express = require("express");
const mongoose = require("mongoose");
const Blog = require("../models/Blog");

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Post -  create
router.post("/", async (req, res) => {
  try {
    const { title, body, author } = req.body;

    if (!title || !body) {
      return res.status(400).json({ message: "title and body are required" });
    }

    const created = await Blog.create({ title, body, author });
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: "Database error", error: err.message });
  }
});

// Get - read
router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    return res.json(blogs);
  } catch (err) {
    return res.status(500).json({ message: "Database error", error: err.message });
  }
});

// Get - read one
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    return res.json(blog);
  } catch (err) {
    return res.status(500).json({ message: "Database error", error: err.message });
  }
});

// Put - update
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, body, author } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    if (!title || !body) {
      return res.status(400).json({ message: "title and body are required" });
    }

    const updated = await Blog.findByIdAndUpdate(
      id,
      { title, body, author },
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ message: "Blog not found" });

    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: "Database error", error: err.message });
  }
});

//Delete - delete
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const deleted = await Blog.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Blog not found" });

    return res.json({ message: "Deleted", id });
  } catch (err) {
    return res.status(500).json({ message: "Database error", error: err.message });
  }
});

module.exports = router;