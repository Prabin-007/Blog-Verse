const { Schema, model } = require("mongoose");

const commentSchema = new Schema(
  {
    content: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    blogId: { type: Schema.Types.ObjectId, ref: "Blog", required: true, index: true },
  },
  { timestamps: true }
);

module.exports = model("Comment", commentSchema);
