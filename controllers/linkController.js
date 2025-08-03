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
