const User = require('../models/User');
const { validationResult } = require('express-validator');

// Get user's own profile (basic profile info only, no devStack)
const getProfile = async (req, res) => {
  try {
    const userProfile = {
      username: req.user.username,
      email: req.user.email,
      profile: req.user.profile,
      lastActive: req.user.lastActive,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt
    };

    res.json({
      success: true,
      profile: userProfile
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile'
    });
  }
};

// Get public profile by username (basic profile info only)
const getPublicProfile = async (req, res) => {
  try {
    const { username } = req.params;
    
    const user = await User.findOne({ 
      username: username.toLowerCase(),
      'profile.isPublic': true 
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Public profile not found'
      });
    }

    const publicProfile = {
      username: user.username,
      profile: user.profile,
      lastActive: user.lastActive
    };

    res.json({
      success: true,
      profile: publicProfile
    });
  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching public profile'
    });
  }
};

// Update basic profile information only
const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { profile } = req.body;
    const user = req.user;

    // Update only profile fields (no devStack here)
    if (profile) {
      Object.keys(profile).forEach(key => {
        if (profile[key] !== undefined) {
          user.profile[key] = profile[key];
        }
      });
    }

    await user.save();

    const updatedProfile = {
      username: user.username,
      email: user.email,
      profile: user.profile,
      lastActive: user.lastActive,
      updatedAt: user.updatedAt
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: updatedProfile
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
};

// Delete profile
const deleteProfile = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    
    res.json({
      success: true,
      message: 'Profile deleted successfully'
    });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting profile'
    });
  }
};

module.exports = {
  getProfile,
  getPublicProfile,
  updateProfile,
  deleteProfile
};