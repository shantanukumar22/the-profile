const express = require("express");
const { body } = require("express-validator");
const {
  getLinks,
  addLink,
  updateLink,
  deleteLink,
} = require("../controllers/linkController");
const auth = require("../middleware/auth");

const router = express.Router();

// Validation rules
const linkValidation = [
  body("title")
    .notEmpty()
    .isLength({ max: 50 })
    .withMessage("Title is required and must be less than 50 characters"),
  body("url")
    .isURL()
    .isLength({ max: 500 })
    .withMessage("Please provide a valid URL"),
  body("type")
    .optional()
    .isIn(["github", "linkedin", "portfolio", "blog", "twitter", "custom"])
    .withMessage("Invalid link type"),
];

const linkUpdateValidation = [
  body("title")
    .optional()
    .isLength({ max: 50 })
    .withMessage("Title must be less than 50 characters"),
  body("url")
    .optional()
    .isURL()
    .isLength({ max: 500 })
    .withMessage("Please provide a valid URL"),
  body("type")
    .optional()
    .isIn(["github", "linkedin", "portfolio", "blog", "twitter", "custom"])
    .withMessage("Invalid link type"),
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean"),
];

// Routes
router.get("/", auth, getLinks);
router.post("/", auth, linkValidation, addLink);
router.put("/:linkId", auth, linkUpdateValidation, updateLink);
router.delete("/:linkId", auth, deleteLink);

module.exports = router;