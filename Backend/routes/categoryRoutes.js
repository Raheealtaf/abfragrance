const express = require("express");
const router = express.Router();
const {
  getAllCategories,
  createCategory,
} = require("../controllers/categoryController");

// GET all categories
router.get("/", getAllCategories);

// POST create new category
router.post("/", createCategory);

module.exports = router;
