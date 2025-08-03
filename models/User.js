// models/User.js
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const linkSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    type: {
      type: String,
      enum: ["github", "linkedin", "portfolio", "blog", "twitter", "custom"],
      default: "custom",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

const devStackSchema = new mongoose.Schema(
  {
    languages: [
      {
        type: String,
        trim: true,
      },
    ],
    frameworks: [
      {
        type: String,
        trim: true,
      },
    ],
    tools: [
      {
        type: String,
        trim: true,
      },
    ],
    databases: [
      {
        type: String,
        trim: true,
      },
    ],
    favoriteMusic: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    favoriteCoffee: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    workingHours: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    currentProject: {
      type: String,
      trim: true,
      maxlength: 200,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-zA-Z0-9_]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    profile: {
      displayName: {
        type: String,
        trim: true,
        maxlength: 50,
      },
      bio: {
        type: String,
        trim: true,
        maxlength: 500,
      },
      location: {
        type: String,
        trim: true,
        maxlength: 100,
      },
      profilePicture: {
        type: String,
        trim: true,
      },
      isPublic: {
        type: Boolean,
        default: true,
      },
    },
    devStack: devStackSchema,
    links: [linkSchema],
    lastActive: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for performance
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ "profile.isPublic": 1, username: 1 });

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to get public profile
userSchema.methods.getPublicProfile = function () {
  return {
    username: this.username,
    profile: this.profile,
    devStack: this.devStack,
    links: this.links.filter((link) => link.isActive),
    lastActive: this.lastActive,
  };
};

// Method to get safe user data (without password)
userSchema.methods.getSafeUserData = function () {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

module.exports = mongoose.model("User", userSchema);
