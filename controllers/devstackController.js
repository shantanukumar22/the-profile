const User = require("../models/User");
const { validationResult } = require("express-validator");

// Get user's development stack
const getDevStack = async (req, res) => {
  try {
    res.json({
      success: true,
      devStack: req.user.devStack,
    });
  } catch (error) {
    console.error("Get dev stack error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching development stack",
    });
  }
};

// Get public development stack by username
const getPublicDevStack = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({
      username: username.toLowerCase(),
      "profile.isPublic": true,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Public development stack not found",
      });
    }

    res.json({
      success: true,
      devStack: user.devStack,
      username: user.username,
    });
  } catch (error) {
    console.error("Get public dev stack error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching public development stack",
    });
  }
};

// Update entire development stack
const updateDevStack = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { devStack } = req.body;
    const user = req.user;

    // Update dev stack fields
    if (devStack) {
      Object.keys(devStack).forEach((key) => {
        if (devStack[key] !== undefined) {
          user.devStack[key] = devStack[key];
        }
      });
    }

    await user.save();

    res.json({
      success: true,
      message: "Development stack updated successfully",
      devStack: user.devStack,
    });
  } catch (error) {
    console.error("Update dev stack error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating development stack",
    });
  }
};

// Update specific dev stack category
const updateDevStackCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { category } = req.params;
    const { items } = req.body;
    const user = req.user;

    // Validate category
    const validCategories = ["languages", "frameworks", "tools", "databases"];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid category. Valid categories: languages, frameworks, tools, databases",
      });
    }

    // Update specific category
    user.devStack[category] = items;
    await user.save();

    res.json({
      success: true,
      message: `${
        category.charAt(0).toUpperCase() + category.slice(1)
      } updated successfully`,
      [category]: user.devStack[category],
    });
  } catch (error) {
    console.error("Update dev stack category error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating development stack category",
    });
  }
};

// Add item to specific dev stack category
const addToDevStackCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { category } = req.params;
    const { item } = req.body;
    const user = req.user;

    // Validate category
    const validCategories = ["languages", "frameworks", "tools", "databases"];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid category. Valid categories: languages, frameworks, tools, databases",
      });
    }

    // Initialize category if it doesn't exist
    if (!user.devStack[category]) {
      user.devStack[category] = [];
    }

    // Check if item already exists
    if (user.devStack[category].includes(item)) {
      return res.status(400).json({
        success: false,
        message: `${item} already exists in ${category}`,
      });
    }

    // Add item to category
    user.devStack[category].push(item);
    await user.save();

    res.json({
      success: true,
      message: `${item} added to ${category} successfully`,
      [category]: user.devStack[category],
    });
  } catch (error) {
    console.error("Add to dev stack category error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding item to development stack category",
    });
  }
};

// Remove item from specific dev stack category
const removeFromDevStackCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { item } = req.body;
    const user = req.user;

    // Validate category
    const validCategories = ["languages", "frameworks", "tools", "databases"];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid category. Valid categories: languages, frameworks, tools, databases",
      });
    }

    // Check if category exists and has items
    if (!user.devStack[category] || !user.devStack[category].includes(item)) {
      return res.status(404).json({
        success: false,
        message: `${item} not found in ${category}`,
      });
    }

    // Remove item from category
    user.devStack[category] = user.devStack[category].filter(
      (stackItem) => stackItem !== item
    );
    await user.save();

    res.json({
      success: true,
      message: `${item} removed from ${category} successfully`,
      [category]: user.devStack[category],
    });
  } catch (error) {
    console.error("Remove from dev stack category error:", error);
    res.status(500).json({
      success: false,
      message: "Error removing item from development stack category",
    });
  }
};

// Update preferences (music, coffee, working hours, current project)
const updatePreferences = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { favoriteMusic, favoriteCoffee, workingHours, currentProject } =
      req.body;
    const user = req.user;

    // Update preferences
    if (favoriteMusic !== undefined)
      user.devStack.favoriteMusic = favoriteMusic;
    if (favoriteCoffee !== undefined)
      user.devStack.favoriteCoffee = favoriteCoffee;
    if (workingHours !== undefined) user.devStack.workingHours = workingHours;
    if (currentProject !== undefined)
      user.devStack.currentProject = currentProject;

    await user.save();

    const preferences = {
      favoriteMusic: user.devStack.favoriteMusic,
      favoriteCoffee: user.devStack.favoriteCoffee,
      workingHours: user.devStack.workingHours,
      currentProject: user.devStack.currentProject,
    };

    res.json({
      success: true,
      message: "Preferences updated successfully",
      preferences,
    });
  } catch (error) {
    console.error("Update preferences error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating preferences",
    });
  }
};

// Get only preferences
const getPreferences = async (req, res) => {
  try {
    const preferences = {
      favoriteMusic: req.user.devStack.favoriteMusic,
      favoriteCoffee: req.user.devStack.favoriteCoffee,
      workingHours: req.user.devStack.workingHours,
      currentProject: req.user.devStack.currentProject,
    };

    res.json({
      success: true,
      preferences,
    });
  } catch (error) {
    console.error("Get preferences error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching preferences",
    });
  }
};

// Clear entire development stack
const clearDevStack = async (req, res) => {
  try {
    const user = req.user;

    // Reset dev stack to empty state
    user.devStack = {
      languages: [],
      frameworks: [],
      tools: [],
      databases: [],
      favoriteMusic: "",
      favoriteCoffee: "",
      workingHours: "",
      currentProject: "",
    };

    await user.save();

    res.json({
      success: true,
      message: "Development stack cleared successfully",
      devStack: user.devStack,
    });
  } catch (error) {
    console.error("Clear dev stack error:", error);
    res.status(500).json({
      success: false,
      message: "Error clearing development stack",
    });
  }
};

module.exports = {
  getDevStack,
  getPublicDevStack,
  updateDevStack,
  updateDevStackCategory,
  addToDevStackCategory,
  removeFromDevStackCategory,
  updatePreferences,
  getPreferences,
  clearDevStack,
};
