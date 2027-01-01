const { Schema, model } = require("mongoose");

// A post that a user has opened
const readHistorySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    blog: { type: Schema.Types.ObjectId, ref: "Blog", required: true, index: true },
  },
  { timestamps: true }
);

readHistorySchema.index({ user: 1, blog: 1 }, { unique: true });

module.exports = model("ReadHistory", readHistorySchema);
