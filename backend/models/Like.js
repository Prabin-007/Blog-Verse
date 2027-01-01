const { Schema, model } = require("mongoose");

// One document per user and post, so a double click can never count twice
const likeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    blog: { type: Schema.Types.ObjectId, ref: "Blog", required: true, index: true },
  },
  { timestamps: true }
);

likeSchema.index({ user: 1, blog: 1 }, { unique: true });

module.exports = model("Like", likeSchema);
