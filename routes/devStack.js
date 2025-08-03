const express = require("express");
const { body } = require("express-validator");
const {
  getDevStack,
  getPublicDevStack,
  updateDevStack,
  updateDevStackCategory,
  addToDevStackCategory,
  removeFromDevStackCategory,
  updatePreferences,
  getPreferences,
  clearDevStack,
} = require("../controllers/devstackController");
const auth = require("../middleware/auth");

const router = express.Router();

// Validation rules
const devStackValidation = [
  body("devStack.languages")
    .optional()
    .isArray()
    .withMessage("Languages must be an array")
    .custom((value) => {
      if (value && value.length > 20) {
        throw new Error("Maximum 20 languages allowed");
      }
      return true;
    }),
  body("devStack.frameworks")
    .optional()
    .isArray()
    .withMessage("Frameworks must be an array")
    .custom((value) => {
      if (value && value.length > 20) {
        throw new Error("Maximum 20 frameworks allowed");
      }
      return true;
    }),
  body("devStack.tools")
    .optional()
    .isArray()
    .withMessage("Tools must be an array")
    .custom((value) => {
      if (value && value.length > 20) {
        throw new Error("Maximum 20 tools allowed");
      }
      return true;
    }),
  body("devStack.databases")
    .optional()
    .isArray()
    .withMessage("Databases must be an array")
    .custom((value) => {
      if (value && value.length > 20) {
        throw new Error("Maximum 20 databases allowed");
      }
      return true;
    }),
  body("devStack.favoriteMusic")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Favorite music must be less than 100 characters"),
  body("devStack.favoriteCoffee")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Favorite coffee must be less than 100 characters"),
  body("devStack.workingHours")
    .optional()
    .isLength({ max: 50 })
    .withMessage("Working hours must be less than 50 characters"),
  body("devStack.currentProject")
    .optional()
    .isLength({ max: 200 })
    .withMessage("Current project must be less than 200 characters"),
];

const categoryValidation = [
  body("items")
    .isArray()
    .withMessage("Items must be an array")
    .custom((value) => {
      if (value && value.length > 20) {
        throw new Error("Maximum 20 items allowed per category");
      }
      return true;
    }),
];

const addItemValidation = [
  body("item")
    .notEmpty()
    .isLength({ max: 50 })
    .withMessage("Item is required and must be less than 50 characters"),
];

const removeItemValidation = [
  body("item").notEmpty().withMessage("Item is required"),
];

const preferencesValidation = [
  body("favoriteMusic")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Favorite music must be less than 100 characters"),
  body("favoriteCoffee")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Favorite coffee must be less than 100 characters"),
  body("workingHours")
    .optional()
    .isLength({ max: 50 })
    .withMessage("Working hours must be less than 50 characters"),
  body("currentProject")
    .optional()
    .isLength({ max: 200 })
    .withMessage("Current project must be less than 200 characters"),
];

// Main dev stack routes
router.get("/", auth, getDevStack);
router.get("/public/:username", getPublicDevStack);
router.put("/", auth, devStackValidation, updateDevStack);
router.delete("/", auth, clearDevStack);

// Category-specific routes
router.put(
  "/category/:category",
  auth,
  categoryValidation,
  updateDevStackCategory
);
router.post(
  "/category/:category",
  auth,
  addItemValidation,
  addToDevStackCategory
);
router.delete(
  "/category/:category",
  auth,
  removeItemValidation,
  removeFromDevStackCategory
);

// Preferences routes
router.get("/preferences", auth, getPreferences);
router.put("/preferences", auth, preferencesValidation, updatePreferences);

module.exports = router;

// controllers/linkController.js
const User = require("../models/User");
const { validationResult } = require("express-validator");

// Get all links for a user
const getLinks = async (req, res) => {
  try {
    res.json({
      success: true,
      links: req.user.links,
    });
  } catch (error) {
    console.error("Get links error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching links",
    });
  }
};

// Add a new link
const addLink = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { title, url, type } = req.body;
    const user = req.user;

    // Check if user already has maximum links (e.g., 10)
    if (user.links.length >= 10) {
      return res.status(400).json({
        success: false,
        message: "Maximum number of links reached (10)",
      });
    }

    const newLink = {
      title,
      url,
      type: type || "custom",
    };

    user.links.push(newLink);
    await user.save();

    const addedLink = user.links[user.links.length - 1];

    res.status(201).json({
      success: true,
      message: "Link added successfully",
      link: addedLink,
    });
  } catch (error) {
    console.error("Add link error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding link",
    });
  }
};

// Update a link
const updateLink = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { linkId } = req.params;
    const { title, url, type, isActive } = req.body;
    const user = req.user;

    const link = user.links.id(linkId);
    if (!link) {
      return res.status(404).json({
        success: false,
        message: "Link not found",
      });
    }

    // Update link fields
    if (title !== undefined) link.title = title;
    if (url !== undefined) link.url = url;
    if (type !== undefined) link.type = type;
    if (isActive !== undefined) link.isActive = isActive;

    await user.save();

    res.json({
      success: true,
      message: "Link updated successfully",
      link: link,
    });
  } catch (error) {
    console.error("Update link error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating link",
    });
  }
};

// Delete a link
const deleteLink = async (req, res) => {
  try {
    const { linkId } = req.params;
    const user = req.user;

    const link = user.links.id(linkId);
    if (!link) {
      return res.status(404).json({
        success: false,
        message: "Link not found",
      });
    }

    user.links.pull(linkId);
    await user.save();

    res.json({
      success: true,
      message: "Link deleted successfully",
    });
  } catch (error) {
    console.error("Delete link error:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting link",
    });
  }
};

module.exports = {
  getLinks,
  addLink,
  updateLink,
  deleteLink,
};

module.exports = router;
