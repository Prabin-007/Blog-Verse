const { Schema, model } = require("mongoose");

// A post that a user saved to read later
const bookmarkSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    blog: { type: Schema.Types.ObjectId, ref: "Blog", required: true, index: true },
  },
  { timestamps: true }
);

bookmarkSchema.index({ user: 1, blog: 1 }, { unique: true });

module.exports = model("Bookmark", bookmarkSchema);
