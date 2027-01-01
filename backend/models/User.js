const { Schema, model } = require("mongoose");

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    bio: { type: String, default: "" },
    avatar: {
      url: { type: String },
      publicId: { type: String },
    },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },

    // `select: false` keeps these private fields out of normal queries
    // Accounts made with Google have no password until the user sets one by email
    passwordHash: { type: String, select: false },
    googleId: { type: String, unique: true, sparse: true, select: false },
    emailVerified: { type: Boolean, default: false, select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpiresAt: { type: Date, select: false },
  },
  { timestamps: true }
);

module.exports = model("User", userSchema);
