const express = require("express");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const { attachUser } = require("./middlewares/authenticate");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const authRoutes = require("./routes/authRoutes");
const blogRoutes = require("./routes/blogRoutes");
const commentRoutes = require("./routes/commentRoutes");
const userRoutes = require("./routes/userRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// How many servers (such as Vercel and Render) pass a request on before it reaches this app.
// The rate limits need this to see the visitor's real IP address.
app.set("trust proxy", Number(process.env.TRUSTED_PROXY_COUNT) || 0);

app.use(helmet());
app.use(express.json({ limit: "200kb" }));
app.use(cookieParser());
app.use(attachUser);

app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai", aiRoutes);

// TEMPORARY: shows the right TRUSTED_PROXY_COUNT. Remove it once the value is set.
app.get("/api/proxy-count", (req, res) => {
  const addresses = (req.headers["x-forwarded-for"] || "").split(",").map((address) => address.trim());
  // Vercel puts the visitor's address in this header
  const visitor = (req.headers["x-vercel-forwarded-for"] || "").split(",")[0].trim();
  const position = visitor ? addresses.lastIndexOf(visitor) : -1;

  res.json({
    suggestedCount: position === -1 ? "not found" : addresses.length - position,
    addressesInList: addresses.length,
    currentCount: app.get("trust proxy"),
    currentCountIsRight: Boolean(visitor) && req.ip === visitor,
  });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
