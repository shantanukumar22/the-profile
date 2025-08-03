const express = require("express");
const { body } = require("express-validator");
const {
  getProfile,
  getPublicProfile,
  updateProfile,
  deleteProfile,
} = require("../controllers/profileController");
const auth = require("../middleware/auth");

const router = express.Router();

// Validation rules for basic profile only
const profileValidation = [
  body("profile.displayName")
    .optional()
    .isLength({ max: 50 })
    .withMessage("Display name must be less than 50 characters"),
  body("profile.bio")
    .optional()
    .isLength({ max: 500 })
    .withMessage("Bio must be less than 500 characters"),
  body("profile.location")
    .optional()
    .isLength({ max: 100 })
    .withMessage("Location must be less than 100 characters"),
  body("profile.profilePicture")
    .optional()
    .isURL()
    .withMessage("Profile picture must be a valid URL"),
  body("profile.isPublic")
    .optional()
    .isBoolean()
    .withMessage("isPublic must be a boolean"),
];

// Routes
router.get("/", auth, getProfile);
router.get("/public/:username", getPublicProfile);
router.put("/", auth, profileValidation, updateProfile);
router.delete("/", auth, deleteProfile);

module.exports = router;
