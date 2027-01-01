const { Schema, model } = require("mongoose");

const blogSchema = new Schema(
  {
    title: { type: String, required: true },
    // Written in Markdown
    body: { type: String, required: true },
    tags: { type: [String], index: true },

    // Worked out from the body on every save, so lists do not need the full text
    openingLine: { type: String, default: "" },
    excerpt: { type: String, default: "" },
    readingMinutes: { type: Number, default: 1 },

    coverImage: {
      url: { type: String },
      publicId: { type: String },
      colour: { type: String },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    likesCount: { type: Number, default: 0 },

    // Made by AI once, then cleared when the body changes
    summary: { type: String, default: "" },
  },
  { timestamps: true }
);

blogSchema.index({ createdAt: -1 });
// Used by the search box
blogSchema.index({ title: "text", tags: "text", body: "text" });

module.exports = model("Blog", blogSchema);
